package usuario

import (
	"errors"
	"io"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/commerce"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/scheduling"
)

// availability lists the days for the cake being built.
func (s *server) availability(w http.ResponseWriter, r *http.Request) {
	// The cake's fields stay at the top level, as before; extras are added.
	var body struct {
		pricing.Selection
		Extras []pricing.ExtraSelection `json:"extras"`
	}
	if !comum.Decode(w, r, &body) {
		return
	}
	in := pricing.Cart{Selection: body.Selection, Extras: body.Extras}
	token := comum.CustomerToken(r)
	if !s.byPrice.Allow(token) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas consultas. Aguarde alguns minutos.")
		return
	}
	out := struct {
		Open    bool     `json:"open"` // false: the shop takes no orders yet
		Days    []string `json:"days"`
		Windows []string `json:"windows"`
		// Timezone is the shop's, in which days and windows are written.
		Timezone string `json:"timezone"`
	}{Open: true}
	who, ok := s.whoChooses(w, r)
	if !ok {
		return
	}
	err := s.Links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) error {
		choice, err := s.choice(r, tx, c, who)
		if err != nil {
			return err
		}
		v, err := catalog.Shown(r.Context(), tx, c.Preview)
		if err != nil {
			return err
		}
		if choice != nil {
			v.Document = choice.Shape(v.Document)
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
		s.choiceError(w, r, who, err, s.OrderError)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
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
	full, ok := s.fullHistory(w, r)
	if !ok {
		return
	}
	err := s.Links.Records(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		now := time.Now()
		orders, err := ordering.OfLink(r.Context(), tx, c.LinkID, now)
		for _, o := range orders {
			mine := forCustomer(o)
			if !full && !c.Preview {
				// By a link or code alone: only what is still going on, and never the address (decision 0063).
				if !ongoing(o.Status, o.Day, now) {
					continue
				}
				mine.Address = ""
			}
			out.Orders = append(out.Orders, mine)
		}
		return err
	})
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) submitOrder(w http.ResponseWriter, r *http.Request) {
	var in ordering.Request
	if !comum.Decode(w, r, &in) {
		return
	}
	token := comum.CustomerToken(r)
	if !s.byOrder.Allow(token) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	var order ordering.Order
	var created bool
	var customer attendance.Customer
	var tenantID string
	who, ok := s.whoChooses(w, r)
	if !ok {
		return
	}
	err := s.Links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) (err error) {
		choice, err := s.choice(r, tx, c, who)
		if err != nil {
			return err
		}
		if choice != nil {
			in.Shape, in.Choosing = choice.Shape, choice.Key()
		}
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
		if err == nil && created {
			if err = gift.Mark(r.Context(), tx, order.ID, choice); err == nil {
				err = s.Protect.Attach(r.Context(), tx, order.ID, choice)
			}
		}
		return err
	})
	// Where the order came from, kept apart: it never changes the answer.
	if err == nil && created {
		if c, noCookie := r.Cookie(comum.QuoteCookie); noCookie == nil && commerce.On() {
			if keep := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error {
				return commerce.Attribute(r.Context(), tx, c.Value, order.ID)
			}); keep != nil {
				s.Log.Error("quote not attributed", "error", keep)
			}
		}
	}
	if errors.Is(err, errSimulated) {
		writeSimulated(w, customer.ShopName, order)
		return
	}
	if errors.Is(err, ordering.ErrFull) && !customer.Preview {
		// The order's transaction was undone; the count of refusals is kept apart and never changes the answer.
		if keep := s.Links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) error {
			return ordering.RecordRefusal(r.Context(), tx, c.LinkID, r.Header.Get("Idempotency-Key"), in.Day)
		}); keep != nil {
			s.Log.Error("refusal not recorded", "error", keep)
		}
	}
	if err != nil {
		s.choiceError(w, r, who, err, s.OrderError)
		return
	}
	comum.Info(r).TenantID = tenantID
	status := http.StatusOK
	if created {
		status = http.StatusCreated
		// Also warns the owner of the number if someone else used the link.
		s.Notify(r, tenantID, customer.Phone, ordering.Message(customer.ShopName, order))
	}
	comum.WriteJSON(w, status, forCustomer(order))
}

// errSimulated rolls back an order sent from the shop's own preview.
var errSimulated = errors.New("httpapi: simulated order")

// writeSimulated answers the preview as a customer would be answered, with the
// message they would get, and says that nothing was kept.
func writeSimulated(w http.ResponseWriter, shop string, o ordering.Order) {
	o.Protocol = "PRÉVIA"
	comum.WriteJSON(w, http.StatusOK, struct {
		customerOrder
		Simulated bool   `json:"simulated"`
		Message   string `json:"message"`
	}{forCustomer(o), true, ordering.Message(shop, o)})
}

// uploadPhoto takes one picture as the body of the request. It is checked and
// written again before anything is kept.
func (s *server) uploadPhoto(w http.ResponseWriter, r *http.Request) {
	token := comum.CustomerToken(r)
	if !s.byPhoto.Allow(token) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas fotos enviadas. Aguarde alguns minutos.")
		return
	}
	data, err := io.ReadAll(http.MaxBytesReader(w, r.Body, photos.MaxUpload))
	if err != nil {
		comum.Problem(w, r, http.StatusRequestEntityTooLarge, "TOO_LARGE", "A foto é grande demais (máximo 8 MB).")
		return
	}
	var out photos.Photo
	err = s.Links.Within(r.Context(), token, func(tx pgx.Tx, c attendance.Customer) (err error) {
		if c.Preview {
			return attendance.ErrPreview
		}
		out, err = photos.Add(r.Context(), tx, s.Store, c.LinkID, data)
		return err
	})
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, out)
}

func (s *server) deletePhoto(w http.ResponseWriter, r *http.Request) {
	err := s.Links.Within(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		return photos.Remove(r.Context(), tx, s.Store, c.LinkID, r.PathValue("id"))
	})
	if err != nil {
		s.OrderError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
