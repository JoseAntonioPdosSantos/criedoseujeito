package painel

import (
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"rsc.io/qr"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/protect"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/shoplife"
)

func (s *server) declareDelivered(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	id := r.PathValue("id")
	if !isID(id) {
		s.Feedback(w, r, reputation.ErrNotFound)
		return
	}
	var held bool
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		// A present held for a new check is not handed over before it.
		review, err := gift.Review(r.Context(), tx)
		if held = review[id]; err != nil || held {
			return err
		}
		if err := s.Protect.Gate(r.Context(), tx, id); err != nil {
			return err
		}
		return reputation.Declare(r.Context(), tx, id, p.UserID)
	})
	if errors.Is(err, protect.ErrHeld) {
		comum.Problem(w, r, http.StatusConflict, "KITCHEN_REVIEW", "Revise este pedido na cozinha protegida antes de entregar.")
		return
	}
	if held {
		comum.Problem(w, r, http.StatusConflict, "GIFT_REVIEW", "Reconfira a composição e o preparo deste presente antes de entregar.")
		return
	}
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func isID(id string) bool { return len(id) == 36 && strings.Trim(id, "0123456789abcdef-") == "" }

// deliveries tells the orders' page what was declared and what each customer said, kept apart.
func (s *server) deliveries(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	out := map[string]reputation.Delivery{}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		rows, err := tx.Query(r.Context(), `SELECT order_id::text, declared_at, answer, answered_at, evidence FROM order_delivery
			ORDER BY coalesce(answered_at, declared_at) DESC LIMIT 500`)
		if err != nil {
			return err
		}
		var id string
		var d reputation.Delivery
		_, err = pgx.ForEachRow(rows, []any{&id, &d.DeclaredAt, &d.Answer, &d.AnsweredAt, &d.Evidence}, func() error { out[id] = d; return nil })
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// shopReputation is the shop's own view: every review with its state, the numbers and the movement.
func (s *server) shopReputation(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	q := r.URL.Query()
	page, _ := strconv.Atoi(q.Get("page"))
	f := reputation.Filter{All: true, Page: min(max(page, 0), 1000)}
	if v := q.Get("origin"); v == "ORDER" || v == "EXTERNAL" {
		f.Origin = v
	}
	if v := q.Get("status"); v == reputation.Published || v == reputation.Pending || v == reputation.Hidden || v == reputation.Rejected {
		f.Status = v
	}
	f.Rating, _ = strconv.Atoi(q.Get("rating"))
	f.Days, _ = strconv.Atoi(q.Get("days"))
	f.Rating, f.Days = min(max(f.Rating, 0), 5), min(max(f.Days, 0), 3650)
	f.Product, f.Waiting = q.Get("product"), q.Get("waiting") == "1"
	var out struct {
		Insights reputation.Insights `json:"insights"`
		Slug     string              `json:"slug"`
		Summary  reputation.Summary  `json:"summary"`
		Reviews  []reputation.Review `json:"reviews"`
		More     bool                `json:"more"`
		Movement []safety.Window     `json:"movement"`
		External struct {
			Path  string `json:"path"`
			Ready bool   `json:"ready"` // there is a way to confirm a contact, and the shop is public
		} `json:"external"`
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		var public bool
		if err = tx.QueryRow(r.Context(), `SELECT t.slug, `+shoplife.Visible+` FROM tenant t WHERE t.id = $1`, p.TenantID).Scan(&out.Slug, &public); err != nil {
			return err
		}
		out.External.Path, out.External.Ready = "/"+out.Slug+"#avaliar", public && len(s.Channels()) > 0
		if out.Summary, err = reputation.Summarize(r.Context(), tx, ""); err != nil {
			return err
		}
		if out.Reviews, out.More, err = reputation.List(r.Context(), tx, f); err != nil {
			return err
		}
		if out.Insights, err = reputation.Study(r.Context(), tx); err != nil {
			return err
		}
		out.Movement, err = safety.Movement(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) replyReview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Text string `json:"text"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	id := r.PathValue("id")
	if !isID(id) {
		s.Feedback(w, r, reputation.ErrNotFound)
		return
	}
	if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		return reputation.Reply(r.Context(), tx, id, p.UserID, in.Text)
	}); err != nil {
		s.Feedback(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) contestReview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Reason string `json:"reason"`
		Detail string `json:"detail"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	id := r.PathValue("id")
	if !isID(id) {
		s.Feedback(w, r, reputation.ErrNotFound)
		return
	}
	if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		return reputation.Report(r.Context(), tx, p.TenantID, id, s.Vault.Mark("reporter", "shop|"+p.TenantID), in.Reason, in.Detail, true)
	}); err != nil {
		s.Feedback(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// reviewQR draws the code of the page where an outside customer leaves a review.
func (s *server) reviewQR(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var slug string
	if err := s.Pool.QueryRow(r.Context(), `SELECT slug FROM tenant WHERE id = $1`, p.TenantID).Scan(&slug); err != nil {
		s.Fail(w, r, err)
		return
	}
	code, err := qr.Encode(s.PublicURL+"/"+slug+"#avaliar", qr.M)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	code.Scale = 8
	w.Header().Set("Content-Type", "image/png")
	w.Header().Set("Content-Disposition", `inline; filename="avaliar-`+slug+`-`+time.Now().Format("2006")+`.png"`)
	_, _ = w.Write(code.PNG())
}
