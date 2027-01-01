package usuario

import (
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"net/http"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/attendance"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/verify"
)

// ownOrder runs fn with one order of the session's customer. The shop's preview answers for no one.
func (s *server) ownOrder(w http.ResponseWriter, r *http.Request, fn func(pgx.Tx, attendance.Customer, reputation.Order) error) bool {
	full, ok := s.fullHistory(w, r)
	if !ok {
		return false
	}
	err := s.Links.Records(r.Context(), comum.CustomerToken(r), func(tx pgx.Tx, c attendance.Customer) error {
		if c.Preview {
			return reputation.ErrNotYet
		}
		o, err := reputation.OwnOrder(r.Context(), tx, c.LinkID, r.PathValue("protocol"))
		if err != nil {
			return err
		}
		// A concluded order is history: by a link or code alone it is not there (decision 0063).
		if !full && !ongoing(o.Status, o.Day.Format("2006-01-02"), time.Now()) {
			return reputation.ErrNotFound
		}
		return fn(tx, c, o)
	})
	switch {
	case err == nil:
		return true
	case errors.Is(err, attendance.ErrUnavailable):
		s.OrderError(w, r, err)
	default:
		s.Feedback(w, r, err)
	}
	return false
}

func (s *server) orderFeedback(w http.ResponseWriter, r *http.Request) {
	var out struct {
		Answerable bool                `json:"answerable"`
		Delivery   reputation.Delivery `json:"delivery"`
		Channels   []string            `json:"channels"`
		Items      []reputation.Item   `json:"items"`
		Reviewed   []int               `json:"reviewed"` // -1 is the shop
		// Complaint is the last one this customer made about the shop.
		Complaint *complaintState `json:"complaint"`
	}
	ok := s.ownOrder(w, r, func(tx pgx.Tx, c attendance.Customer, o reputation.Order) (err error) {
		var last complaintState
		switch err := tx.QueryRow(r.Context(), `SELECT status, resolution FROM shop_complaint WHERE reporter_mac = $1 ORDER BY created_at DESC LIMIT 1`,
			s.Vault.Mark("reporter", c.LinkID)).Scan(&last.Status, &last.Resolution); {
		case err == nil:
			out.Complaint = &last
		case !errors.Is(err, pgx.ErrNoRows):
			return err
		}
		out.Answerable, out.Delivery, out.Channels, out.Reviewed = o.Answerable(time.Now()), o.Delivery, s.Channels(), []int{}
		if out.Items, err = reputation.Items(r.Context(), tx, o.ID); err != nil {
			return err
		}
		rows, err := tx.Query(r.Context(), `SELECT CASE WHEN scope = 'SHOP' THEN -1 ELSE item END FROM review WHERE order_id = $1::uuid`, o.ID)
		if err != nil {
			return err
		}
		var n int
		_, err = pgx.ForEachRow(rows, []any{&n}, func() error { out.Reviewed = append(out.Reviewed, n); return nil })
		return err
	})
	if ok {
		comum.WriteJSON(w, http.StatusOK, out)
	}
}

// deliveryCode sends a code to the customer's own contact, so the answer does not rest on the link alone.
func (s *server) deliveryCode(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Contact string `json:"contact"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byFeedback.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde alguns minutos.")
		return
	}
	contact, err := s.ReadContact(in.Contact)
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	if s.ownOrder(w, r, func(tx pgx.Tx, _ attendance.Customer, o reputation.Order) error {
		if !o.Answerable(time.Now()) {
			return reputation.ErrNotYet
		}
		if err := comum.NotTheShops(r.Context(), tx, contact); err != nil {
			return err
		}
		return s.SendCode(r.Context(), tx, verify.Delivery, o.ID, contact, "confirmar o recebimento do pedido "+o.Protocol)
	}) {
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) answerDelivery(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Answer  string `json:"answer"`
		Comment string `json:"comment"`
		Contact string `json:"contact"`
		Code    string `json:"code"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	var contact comum.Contact
	if in.Code != "" {
		var err error
		if contact, err = s.ReadContact(in.Contact); err != nil {
			s.Feedback(w, r, err)
			return
		}
	}
	wrong := false
	ok := s.ownOrder(w, r, func(tx pgx.Tx, _ attendance.Customer, o reputation.Order) error {
		evidence, mark := reputation.ByLink, []byte(nil)
		if in.Code != "" {
			right, err := s.Vault.Check(r.Context(), tx, verify.Delivery, o.ID, contact.Value, strings.TrimSpace(in.Code))
			if err != nil || !right {
				wrong = !right
				return err // the try counts, so the transaction is kept
			}
			if err := comum.NotTheShops(r.Context(), tx, contact); err != nil {
				return err
			}
			evidence, mark = contact.Evidence, s.Mark(contact)
		}
		return reputation.Answer(r.Context(), tx, o, in.Answer, evidence, mark, strings.TrimSpace(in.Comment), time.Now())
	})
	switch {
	case !ok:
	case wrong:
		s.Feedback(w, r, verify.ErrWrongCode)
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) orderReview(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Item *int `json:"item"` // absent: the shop
		reputation.Text
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	item := -1
	if in.Item != nil {
		if item = *in.Item; item < 0 {
			s.FieldProblem(w, r, "item", "Item inválido.")
			return
		}
	}
	if !s.byFeedback.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas avaliações em pouco tempo. Aguarde alguns minutos.")
		return
	}
	var out reputation.Review
	if s.ownOrder(w, r, func(tx pgx.Tx, _ attendance.Customer, o reputation.Order) (err error) {
		out, err = reputation.OrderReview(r.Context(), tx, o, item, in.Text)
		return err
	}) {
		comum.WriteJSON(w, http.StatusCreated, out)
	}
}

type complaintState struct {
	Status     string `json:"status"`
	Resolution string `json:"resolution"`
}

// orderComplaint takes a complaint about the shop from who ordered there, even with the shop off the air.
func (s *server) orderComplaint(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Reason string `json:"reason"`
		Detail string `json:"detail"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byFeedback.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	// The code that follows it is not shown here: the customer sees the state on the order.
	follow := sha256.Sum256([]byte(rand.Text()))
	if s.ownOrder(w, r, func(tx pgx.Tx, c attendance.Customer, o reputation.Order) error {
		return reputation.Complain(r.Context(), tx, o.Tenant, s.Vault.Mark("reporter", c.LinkID), follow[:], nil, in.Reason, in.Detail)
	}) {
		w.WriteHeader(http.StatusNoContent)
	}
}
