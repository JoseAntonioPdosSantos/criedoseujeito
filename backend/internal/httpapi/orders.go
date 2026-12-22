package httpapi

import (
	"context"
	"errors"
	"fmt"
	"io"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/retention"
	"criedoseujeito/api/internal/scheduling"
)

type scheduleBody struct {
	Open     bool                `json:"open"` // false: never saved, no orders
	Settings scheduling.Settings `json:"settings"`
	// What the agenda screen shows besides the settings.
	Products []scheduleProduct  `json:"products,omitempty"`
	Preview  []ordering.DayView `json:"preview,omitempty"`
}

// scheduleProduct is a product on sale, to say which production makes it.
type scheduleProduct struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

func (s *server) getSchedule(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := scheduleBody{Open: true}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		out.Settings, err = scheduling.Get(r.Context(), tx)
		switch {
		case errors.Is(err, scheduling.ErrNotSet):
			out = scheduleBody{Settings: scheduling.Suggestion()}
		case err != nil:
			return err
		default:
			if out.Preview, err = ordering.Preview(r.Context(), tx, out.Settings, 14, time.Now()); err != nil {
				return err
			}
		}
		draft, err := catalog.Draft(r.Context(), tx)
		if err != nil {
			return err
		}
		for _, t := range draft.Document.ProductTypes {
			if t.Active {
				out.Products = append(out.Products, scheduleProduct{ID: t.ID, Name: t.Name})
			}
		}
		return nil
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) putSchedule(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in scheduling.Settings
	if !decode(w, r, &in) {
		return
	}
	settings, err := in.Normalize()
	if err != nil {
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Agenda inválida",
			map[string]string{"field": "schedule", "message": err.Error()})
		return
	}
	if err := s.shopTx(r, p, "SCHEDULE_UPDATED", func(tx pgx.Tx) error {
		return scheduling.Save(r.Context(), tx, settings)
	}); err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, scheduleBody{Open: true, Settings: settings})
}

func (s *server) listOrders(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out struct {
		Orders []ordering.Order `json:"orders"`
	}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		out.Orders, err = ordering.Recent(r.Context(), tx, time.Now())
		return err
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) decideOrder(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in ordering.Decision
	if !decode(w, r, &in) {
		return
	}
	var out struct {
		Order ordering.Order `json:"order"`
		// Notified says the customer was told on WhatsApp.
		Notified bool   `json:"notified"`
		Message  string `json:"message"`
	}
	var shop string
	err := s.shopTx(r, p, "ORDER_DECIDED", func(tx pgx.Tx) (err error) {
		if shop, err = shopName(r.Context(), tx); err != nil {
			return err
		}
		out.Order, err = ordering.Decide(r.Context(), tx, r.PathValue("id"), p.UserID, in, time.Now())
		if err != nil {
			return err
		}
		// What the order cost is kept now, in the same transaction, so a confirmed order always has its record.
		if out.Order.Status == ordering.Confirmed && in.Action == "confirm" {
			return recordOrderCost(r.Context(), tx, out.Order)
		}
		return nil
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	out.Message = ordering.Message(shop, out.Order)
	out.Notified = s.notify(r, p.TenantID, out.Order.Contact.Phone, out.Message)
	writeJSON(w, http.StatusOK, out)
}

func shopName(ctx context.Context, tx pgx.Tx) (name string, err error) {
	err = tx.QueryRow(ctx, `SELECT display_name FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&name)
	return name, err
}

// notify tells the customer after the change was saved. A failure never undoes
// it: the panel offers to send the message by hand.
func (s *server) notify(r *http.Request, tenantID, phone, text string) bool {
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 8*time.Second)
	defer cancel()
	if err := s.whatsapp.Send(ctx, tenantID, phone, text); err != nil {
		s.log.Warn("order notice not sent", "requestId", info(r).id, "tenantId", tenantID, "error", err)
		return false
	}
	return true
}

// availability lists the days for the cake being built.
func (s *server) availability(w http.ResponseWriter, r *http.Request) {
	// The cake's fields stay at the top level, as before; extras are added.
	var body struct {
		pricing.Selection
		Extras []pricing.ExtraSelection `json:"extras"`
	}
	if !decode(w, r, &body) {
		return
	}
	in := pricing.Cart{Selection: body.Selection, Extras: body.Extras}
	token := customerToken(r)
	if !s.byPrice.Allow(token) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas consultas. Aguarde alguns minutos.")
		return
	}
	out := struct {
		Open    bool     `json:"open"` // false: the shop takes no orders yet
		Days    []string `json:"days"`
		Windows []string `json:"windows"`
		// Timezone is the shop's, in which days and windows are written.
		Timezone string `json:"timezone"`
	}{Open: true}
	err := s.links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) error {
		v, err := catalog.Shown(r.Context(), tx, c.Preview)
		if err != nil {
			return err
		}
		zone, err := scheduling.ZoneOf(r.Context(), tx)
		if err != nil {
			return err
		}
		out.Timezone = zone.String()
		out.Days, out.Windows, err = ordering.Availability(r.Context(), tx, &v.Document, in, time.Now())
		if errors.Is(err, scheduling.ErrNotSet) {
			out.Open, out.Days, out.Windows = false, []string{}, []string{}
			return nil
		}
		return err
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

// customerOrder is what the customer sees of an order of their own.
type customerOrder struct {
	Protocol   string     `json:"protocol"`
	Status     string     `json:"status"`
	Day        string     `json:"day"`
	Window     string     `json:"window"`
	StartsAt   *time.Time `json:"startsAt"`
	EndsAt     *time.Time `json:"endsAt"`
	TotalCents int64      `json:"totalCents"`
	Partial    bool       `json:"partial"`
	Note       string     `json:"note"`
	// What was ordered, in words, and the answers behind it: with them the
	// customer orders the same again and changes what they want.
	Items []orderedItem            `json:"items"`
	Lines []pricing.ExtraSelection `json:"lines"`
	// How it was received and what the customer wrote, unless erased.
	// Ready is what a ready-made reservation held, to reserve it again.
	Ready       []ordering.ReadyLine `json:"ready"`
	ZoneID      string               `json:"zoneId"`
	Address     string               `json:"address"`
	CakeMessage string               `json:"cakeMessage"`
	Notes       string               `json:"notes"`
}

type orderedItem struct {
	Title      string           `json:"title"`
	Details    []pricing.Detail `json:"details"`
	TotalCents int64            `json:"totalCents"`
}

func forCustomer(o ordering.Order) customerOrder {
	out := customerOrder{Protocol: o.Protocol, Status: o.Status, Day: o.Day, Window: o.Window, StartsAt: o.StartsAt, EndsAt: o.EndsAt, TotalCents: o.TotalCents,
		Partial: o.Partial, Note: o.Note, Items: []orderedItem{}, Lines: []pricing.ExtraSelection{}, Ready: []ordering.ReadyLine{}}
	if o.Kind == ordering.Ready && len(o.Ready) > 0 {
		out.Ready = o.Ready
	}
	for _, e := range o.Snapshot.Extras {
		out.Items = append(out.Items, orderedItem{e.Title, e.Details, e.Total})
	}
	// Only what can be ordered again: a ready-made reservation has no lines.
	if o.Kind == "ENCOMENDA" && len(o.Snapshot.Lines) == len(o.Snapshot.Extras) {
		out.Lines = o.Snapshot.Lines
	}
	if o.Snapshot.Selection.Delivery {
		out.ZoneID = o.Snapshot.Selection.ZoneID
	}
	if !o.Erased {
		out.Address, out.CakeMessage, out.Notes = o.Contact.Address, o.Contact.CakeMessage, o.Contact.Notes
	}
	return out
}

func (s *server) customerOrders(w http.ResponseWriter, r *http.Request) {
	out := struct {
		Orders []customerOrder `json:"orders"`
	}{[]customerOrder{}}
	err := s.links.Within(r.Context(), customerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		orders, err := ordering.OfLink(r.Context(), tx, c.LinkID, time.Now())
		for _, o := range orders {
			out.Orders = append(out.Orders, forCustomer(o))
		}
		return err
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) submitOrder(w http.ResponseWriter, r *http.Request) {
	var in ordering.Request
	if !decode(w, r, &in) {
		return
	}
	token := customerToken(r)
	if !s.byOrder.Allow(token) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	var order ordering.Order
	var created bool
	var customer attendance.Customer
	var tenantID string
	err := s.links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) (err error) {
		customer = c
		if err := tx.QueryRow(r.Context(), `SELECT nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&tenantID); err != nil {
			return err
		}
		if c.Preview {
			if order, err = ordering.Simulate(r.Context(), tx, c.LinkID, c.Phone, r.Header.Get("Idempotency-Key"), in, time.Now()); err != nil {
				return err
			}
			return errSimulated
		}
		order, created, err = ordering.Submit(r.Context(), tx, c.LinkID, c.Phone, r.Header.Get("Idempotency-Key"), in, time.Now())
		return err
	})
	if errors.Is(err, errSimulated) {
		writeSimulated(w, customer.ShopName, order)
		return
	}
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	info(r).tenantID = tenantID
	status := http.StatusOK
	if created {
		status = http.StatusCreated
		// Also warns the owner of the number if someone else used the link.
		s.notify(r, tenantID, customer.Phone, ordering.Message(customer.ShopName, order))
	}
	writeJSON(w, status, forCustomer(order))
}

// errSimulated rolls back an order sent from the shop's own preview.
var errSimulated = errors.New("httpapi: simulated order")

// writeSimulated answers the preview as a customer would be answered, with the
// message they would get, and says that nothing was kept.
func writeSimulated(w http.ResponseWriter, shop string, o ordering.Order) {
	o.Protocol = "PRÉVIA"
	writeJSON(w, http.StatusOK, struct {
		customerOrder
		Simulated bool   `json:"simulated"`
		Message   string `json:"message"`
	}{forCustomer(o), true, ordering.Message(shop, o)})
}

func (s *server) orderError(w http.ResponseWriter, r *http.Request, err error) {
	var field *ordering.FieldError
	var tooMany *ordering.TooManyError
	switch {
	case errors.As(err, &field):
		problem(w, r, http.StatusUnprocessableEntity, "VALIDATION_ERROR", field.Message,
			map[string]string{"field": field.Field, "message": field.Message})
	case errors.Is(err, ordering.ErrCatalogChanged):
		problem(w, r, http.StatusConflict, "CATALOG_CHANGED", "A confeitaria atualizou o cardápio. Revise seu bolo.")
	case errors.Is(err, attendance.ErrPreview):
		problem(w, r, http.StatusConflict, "PREVIEW", "Esta é a prévia da loja: nada é enviado.")
	case errors.Is(err, ordering.ErrSalesClosed):
		problem(w, r, http.StatusConflict, "SALES_CLOSED", "A pronta entrega de hoje já foi encerrada.")
	case errors.Is(err, ordering.ErrSoldOut):
		problem(w, r, http.StatusConflict, "SOLD_OUT", "Acabou ou restam menos do que você pediu. Confira a lista.")
	case errors.Is(err, ordering.ErrPriceChanged):
		problem(w, r, http.StatusConflict, "PRICE_CHANGED", "O valor mudou. Confira antes de enviar.")
	case errors.Is(err, ordering.ErrUnavailable), errors.Is(err, scheduling.ErrNotSet):
		problem(w, r, http.StatusConflict, "SLOT_UNAVAILABLE", "Essa data não está mais disponível. Escolha outra.")
	case errors.As(err, &tooMany):
		problem(w, r, http.StatusConflict, "TOO_MANY_ORDERS", fmt.Sprintf(
			"Você já tem %d pedidos aguardando resposta da confeitaria. Quando ela responder a um deles, você poderá enviar outro.", tooMany.Max))
	case errors.Is(err, ordering.ErrKeyReused):
		problem(w, r, http.StatusConflict, "IDEMPOTENCY_KEY_REUSED", "Recarregue a página e envie de novo.")
	case errors.Is(err, photos.ErrTooMany):
		problem(w, r, http.StatusConflict, "TOO_MANY_PHOTOS", "No máximo 3 fotos por pedido.")
	case errors.Is(err, photos.ErrNotFound):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Foto não encontrada")
	case errors.Is(err, photos.ErrImage):
		problem(w, r, http.StatusUnprocessableEntity, "INVALID_IMAGE", "Não foi possível usar esta foto. Envie uma imagem JPEG, PNG ou WebP.")
	case errors.Is(err, ordering.ErrNotFound):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Pedido não encontrado")
	case errors.Is(err, retention.ErrNotFound):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Cliente não encontrado")
	case errors.Is(err, retention.ErrInProgress):
		problem(w, r, http.StatusConflict, "CUSTOMER_HAS_ORDERS", "Este cliente tem pedido em andamento. Conclua, recuse ou cancele antes de apagar os dados.")
	case errors.Is(err, ordering.ErrState):
		problem(w, r, http.StatusConflict, "INVALID_STATE", "O pedido já mudou de situação. Atualize a lista.")
	case errors.Is(err, ordering.ErrAgreement):
		problem(w, r, http.StatusConflict, "VALUE_NOT_AGREED", "Combine com o cliente o valor dos itens a calcular e marque a confirmação.")
	default:
		s.catalogError(w, r, err)
	}
}

// uploadPhoto takes one picture as the body of the request. It is checked and
// written again before anything is kept.
func (s *server) uploadPhoto(w http.ResponseWriter, r *http.Request) {
	token := customerToken(r)
	if !s.byPhoto.Allow(token) {
		w.Header().Set("Retry-After", "900")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas fotos enviadas. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	var out photos.Photo
	err = s.links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) (err error) {
		if c.Preview {
			return attendance.ErrPreview
		}
		out, err = photos.Add(r.Context(), tx, s.store, c.LinkID, data)
		return err
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, out)
}

func (s *server) deletePhoto(w http.ResponseWriter, r *http.Request) {
	err := s.links.Within(r.Context(), customerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		return photos.Remove(r.Context(), tx, s.store, c.LinkID, r.PathValue("id"))
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// orderPhoto shows a picture to the shop it belongs to. It is never public:
// the shop is the one of the session, whatever the address says.
func (s *server) orderPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var data []byte
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		data, err = photos.Open(r.Context(), tx, s.store, r.PathValue("id"), r.PathValue("photo"))
		return err
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "image/jpeg")
	h.Set("Content-Disposition", "inline")
	h.Set("Cache-Control", "private, no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; sandbox")
	w.Write(data)
}

// eraseCustomer empties everything personal about one customer, at their
// request. The orders stay as history, with nobody's name on them.
func (s *server) eraseCustomer(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var report retention.Report
	var gone []retention.Gone
	err := s.shopTx(r, p, "CUSTOMER_ERASED", func(tx pgx.Tx) (err error) {
		report, gone, err = retention.EraseCustomer(r.Context(), tx, r.PathValue("id"), time.Now())
		return err
	})
	if err != nil {
		s.orderError(w, r, err)
		return
	}
	retention.Delete(s.store, gone) // only now that the change is saved
	writeJSON(w, http.StatusOK, report)
}

// setLimit chooses how many orders of one customer may wait for an answer.
func (s *server) setLimit(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		MaxWaiting int `json:"maxWaiting"`
	}
	if !decode(w, r, &in) {
		return
	}
	err := s.shopTx(r, p, "CUSTOMER_LIMIT_UPDATED", func(tx pgx.Tx) error {
		return s.links.SetLimit(r.Context(), tx, r.PathValue("id"), in.MaxWaiting)
	})
	switch {
	case errors.Is(err, attendance.ErrBadLimit):
		problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Limite inválido",
			map[string]string{"field": "maxWaiting", "message": "use um número de 0 a 50 (0 = sem limite)"})
	case errors.Is(err, attendance.ErrUnavailable):
		problem(w, r, http.StatusNotFound, "NOT_FOUND", "Cliente não encontrado")
	case err != nil:
		s.fail(w, r, err)
	default:
		writeJSON(w, http.StatusOK, in)
	}
}
