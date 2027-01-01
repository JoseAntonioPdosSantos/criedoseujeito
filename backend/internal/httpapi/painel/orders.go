package painel

import (
	"context"
	"errors"
	"net/http"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/photos"
	"criedoseujeito/api/internal/protect"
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
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) putSchedule(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in scheduling.Settings
	if !comum.Decode(w, r, &in) {
		return
	}
	settings, err := in.Normalize()
	if err != nil {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Agenda inválida",
			map[string]string{"field": "schedule", "message": err.Error()})
		return
	}
	if err := s.shopTx(r, p, "SCHEDULE_UPDATED", func(tx pgx.Tx) error {
		return scheduling.Save(r.Context(), tx, settings)
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, scheduleBody{Open: true, Settings: settings})
}

func (s *server) listOrders(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out struct {
		Orders []ordering.Order `json:"orders"`
	}
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		if out.Orders, err = ordering.Recent(r.Context(), tx, time.Now()); err != nil {
			return err
		}
		// Which orders wait for the kitchen, with nothing of why (decision 0069).
		protected, err := protect.Protected(r.Context(), tx)
		if err != nil {
			return err
		}
		for i := range out.Orders {
			if protected[out.Orders[i].ID] {
				status, err := s.Protect.Status(r.Context(), tx, out.Orders[i].ID)
				if err != nil {
					return err
				}
				out.Orders[i].Kitchen = "PENDING"
				if status != nil && status.State == protect.Cleared {
					out.Orders[i].Kitchen = "CLEARED"
				}
			}
		}
		// The kitchen's warning does not depend on the function being on: a present already accepted keeps it.
		presents, err := gift.Presents(r.Context(), tx)
		if err != nil || len(presents) == 0 {
			return err
		}
		review, err := gift.Review(r.Context(), tx)
		for i := range out.Orders {
			out.Orders[i].Gift = presents[out.Orders[i].ID]
			out.Orders[i].GiftReview = review[out.Orders[i].ID]
		}
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) decideOrder(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ordering.Decision
		// GiftChecked: the shop looked at composition and preparation of a present.
		GiftChecked bool `json:"giftChecked"`
	}
	if !comum.Decode(w, r, &in) {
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
		out.Order, err = s.decideOrderTx(r.Context(), tx, r.PathValue("id"), p.UserID, in.Decision, in.GiftChecked)
		return err
	})
	switch {
	case errors.Is(err, protect.ErrHeld):
		comum.Problem(w, r, http.StatusConflict, "KITCHEN_REVIEW", "Antes de aceitar, quem produz precisa revisar este pedido na cozinha protegida.")
		return
	case errors.Is(err, gift.ErrStale):
		comum.Problem(w, r, http.StatusConflict, "GIFT_STALE",
			"Não é possível confirmar este presente como foi escolhido. Recuse o pedido e combine um novo com o cliente.")
		return
	case errors.Is(err, gift.ErrCheck):
		comum.Problem(w, r, http.StatusConflict, "GIFT_CHECK", "Marque que você conferiu a composição e o preparo deste presente.")
		return
	case err != nil:
		s.OrderError(w, r, err)
		return
	}
	out.Message = ordering.Message(shop, out.Order)
	out.Notified = s.Notify(r, p.TenantID, out.Order.Contact.Phone, out.Message)
	comum.WriteJSON(w, http.StatusOK, out)
}

// checkGift records that the shop looked again at a confirmed present after something it was judged on changed. The
// present is judged again by the server; when it no longer can be served, the shop is told only that.
func (s *server) checkGift(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		GiftChecked bool `json:"giftChecked"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := s.shopTx(r, p, "GIFT_CHECKED", func(tx pgx.Tx) error {
		o, err := ordering.Get(r.Context(), tx, r.PathValue("id"), time.Now())
		if err != nil {
			return err
		}
		review, err := gift.Review(r.Context(), tx)
		if err != nil {
			return err
		}
		if !review[o.ID] {
			return nil
		}
		return s.Gift.Accept(r.Context(), tx, o.ID, p.UserID, o.Snapshot.Lines, in.GiftChecked)
	})
	switch {
	case errors.Is(err, gift.ErrStale):
		comum.Problem(w, r, http.StatusConflict, "GIFT_STALE",
			"Não é possível produzir este presente como foi escolhido. Não substitua nada por conta própria: cancele o pedido e fale com o cliente.")
	case errors.Is(err, gift.ErrCheck):
		comum.Problem(w, r, http.StatusConflict, "GIFT_CHECK", "Marque que você conferiu a composição e o preparo deste presente.")
	case err != nil:
		s.OrderError(w, r, err)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func shopName(ctx context.Context, tx pgx.Tx) (name string, err error) {
	err = tx.QueryRow(ctx, `SELECT display_name FROM tenant WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`).Scan(&name)
	return name, err
}

// orderPhoto shows a picture to the shop it belongs to. It is never public:
// the shop is the one of the session, whatever the address says.
func (s *server) orderPhoto(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var data []byte
	err := s.shopTx(r, p, "", func(tx pgx.Tx) (err error) {
		data, err = photos.Open(r.Context(), tx, s.Store, r.PathValue("id"), r.PathValue("photo"))
		return err
	})
	if err != nil {
		s.OrderError(w, r, err)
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
		s.OrderError(w, r, err)
		return
	}
	retention.Delete(s.Store, gone) // only now that the change is saved
	comum.WriteJSON(w, http.StatusOK, report)
}

// setLimit chooses how many orders of one customer may wait for an answer.
func (s *server) setLimit(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		MaxWaiting int `json:"maxWaiting"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := s.shopTx(r, p, "CUSTOMER_LIMIT_UPDATED", func(tx pgx.Tx) error {
		return s.Links.SetLimit(r.Context(), tx, r.PathValue("id"), in.MaxWaiting)
	})
	switch {
	case errors.Is(err, attendance.ErrBadLimit):
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Limite inválido",
			map[string]string{"field": "maxWaiting", "message": "use um número de 0 a 50 (0 = sem limite)"})
	case errors.Is(err, attendance.ErrUnavailable):
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Cliente não encontrado")
	case err != nil:
		s.Fail(w, r, err)
	default:
		comum.WriteJSON(w, http.StatusOK, in)
	}
}
