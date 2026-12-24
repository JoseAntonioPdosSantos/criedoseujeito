package loja

import (
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/antiabuse"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/verify"
)

// visit counts a visit for the day. The mark mixes the day in: it cannot follow anyone across days.
func (s *server) visit(r *http.Request, tenantID string, customized bool) {
	if s.ownShop(r, tenantID) {
		return
	}
	mark := s.Vault.Mark("visitor", time.Now().UTC().Format("2006-01-02")+"|"+tenantID+"|"+comum.ClientIP(r)+"|"+r.UserAgent())
	if err := db.WithTenant(r.Context(), s.Pool, tenantID, func(tx pgx.Tx) error {
		return safety.Visit(r.Context(), tx, tenantID, mark[:16], customized)
	}); err != nil {
		s.Log.Warn("visit not counted", "requestId", comum.Info(r).ID, "error", err)
	}
}

// publicReputation is what anyone sees: published reviews, the two origins told apart.
func (s *server) publicReputation(w http.ResponseWriter, r *http.Request) {
	id, ok := s.storefrontTenant(w, r)
	if !ok {
		return
	}
	q := r.URL.Query()
	page, _ := strconv.Atoi(q.Get("page"))
	f := reputation.Filter{Product: q.Get("product"), Page: min(max(page, 0), 1000)}
	switch q.Get("filter") {
	case "linked":
		f.Origin = "ORDER"
	case "external":
		f.Origin = "EXTERNAL"
	}
	var out struct {
		Summary  reputation.Summary  `json:"summary"`
		Reviews  []reputation.Review `json:"reviews"`
		More     bool                `json:"more"`
		Channels []string            `json:"channels"` // how an external review can be confirmed
		SiteKey  string              `json:"turnstileSiteKey"`
		// Products: the stars of each, by product.
		Products map[string]reputation.Numbers `json:"products"`
		Seals    []string                      `json:"seals"`
	}
	out.Channels = s.Channels()
	if s.Turnstile != nil {
		out.SiteKey = s.Turnstile.SiteKey
	}
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) (err error) {
		if out.Summary, err = reputation.Summarize(r.Context(), tx, f.Product); err != nil {
			return err
		}
		out.Reviews, out.More, err = reputation.List(r.Context(), tx, f)
		out.Reviews = reputation.Public(out.Reviews)
		if err != nil {
			return err
		}
		if out.Products, err = reputation.ProductNumbers(r.Context(), tx); err != nil {
			return err
		}
		out.Seals, err = reputation.Seals(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// human checks the challenge of a public form. It answers the refusal itself.
func (s *server) human(w http.ResponseWriter, r *http.Request, token, action string) bool {
	err := s.Turnstile.Verify(r.Context(), token, action, comum.ClientIP(r))
	switch {
	case errors.Is(err, antiabuse.ErrRefused):
		s.FieldProblem(w, r, "captcha", "Confirme que você é uma pessoa e tente de novo.")
	case err != nil:
		comum.Problem(w, r, http.StatusServiceUnavailable, "CAPTCHA_UNAVAILABLE", "A verificação de segurança está fora do ar. Tente de novo em instantes.")
	}
	return err == nil
}

// write finds the shop of a public form and limits who fills it.
func (s *server) write(w http.ResponseWriter, r *http.Request) (string, bool) {
	return s.storefrontTenantWith(w, r, s.byWrite)
}

func (s *server) externalCode(w http.ResponseWriter, r *http.Request) {
	id, ok := s.write(w, r)
	if !ok {
		return
	}
	var in struct {
		Contact string `json:"contact"`
		Captcha string `json:"captcha"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	contact, err := s.ReadContact(in.Contact)
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	if !s.human(w, r, in.Captcha, "review") {
		return
	}
	if !s.byContact.Allow(contact.Value) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde uma hora.")
		return
	}
	err = db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		if err := comum.NotTheShops(r.Context(), tx, contact); err != nil {
			return err
		}
		return s.SendCode(r.Context(), tx, verify.Review, s.Subject(id, contact), contact, "publicar a sua avaliação")
	})
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) externalReview(w http.ResponseWriter, r *http.Request) {
	id, ok := s.write(w, r)
	if !ok {
		return
	}
	var in struct {
		Contact string `json:"contact"`
		Code    string `json:"code"`
		Channel string `json:"channel"`
		reputation.Text
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	contact, err := s.ReadContact(in.Contact)
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	var out reputation.Review
	right := false
	err = db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		if right, err = s.Vault.Check(r.Context(), tx, verify.Review, s.Subject(id, contact), contact.Value, strings.TrimSpace(in.Code)); err != nil || !right {
			return err // a wrong try counts, so the transaction is kept
		}
		if err := comum.NotTheShops(r.Context(), tx, contact); err != nil {
			return err
		}
		out, err = reputation.External(r.Context(), tx, id, s.Mark(contact), in.Channel, in.Text)
		return err
	})
	if err == nil && !right {
		err = verify.ErrWrongCode
	}
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, out)
}

func (s *server) reportReview(w http.ResponseWriter, r *http.Request) {
	id, ok := s.write(w, r)
	if !ok {
		return
	}
	var in struct {
		Reason  string `json:"reason"`
		Detail  string `json:"detail"`
		Captcha string `json:"captcha"`
	}
	if !comum.Decode(w, r, &in) || !s.human(w, r, in.Captcha, "report") {
		return
	}
	review := r.PathValue("id")
	if len(review) != 36 || strings.Trim(review, "0123456789abcdef-") != "" {
		s.Feedback(w, r, reputation.ErrNotFound)
		return
	}
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		return reputation.Report(r.Context(), tx, id, review, s.Vault.Mark("reporter", comum.ClientIP(r)), in.Reason, in.Detail, false)
	})
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// complain records a report of the shop and gives the code that follows it. The contact is optional and kept
// encrypted, only for the platform.
func (s *server) complain(w http.ResponseWriter, r *http.Request) {
	id, ok := s.write(w, r)
	if !ok {
		return
	}
	var in struct {
		Reason  string `json:"reason"`
		Detail  string `json:"detail"`
		Contact string `json:"contact"`
		Captcha string `json:"captcha"`
	}
	if !comum.Decode(w, r, &in) || !s.human(w, r, in.Captcha, "complaint") {
		return
	}
	var sealed []byte
	if contact := strings.TrimSpace(in.Contact); contact != "" {
		if len(contact) > 254 {
			s.FieldProblem(w, r, "contact", "Contato longo demais.")
			return
		}
		sealed = s.Vault.Seal(contact, id)
	}
	code := strings.ToLower(rand.Text()[:12])
	follow := sha256.Sum256([]byte(code))
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		return reputation.Complain(r.Context(), tx, id, s.Vault.Mark("reporter", comum.ClientIP(r)), follow[:], sealed, in.Reason, in.Detail)
	})
	if err != nil {
		s.Feedback(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusCreated, map[string]string{"code": code})
}

// complaintStatus is how the person who reported follows it, by the code only.
func (s *server) complaintStatus(w http.ResponseWriter, r *http.Request) {
	id, ok := s.write(w, r)
	if !ok {
		return
	}
	var in struct {
		Code string `json:"code"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	follow := sha256.Sum256([]byte(strings.ToLower(strings.TrimSpace(in.Code))))
	var status, resolution string
	err := db.WithTenant(r.Context(), s.Pool, id, func(tx pgx.Tx) error {
		return tx.QueryRow(r.Context(), `SELECT status, resolution FROM shop_complaint WHERE follow_hash = $1`, follow[:]).Scan(&status, &resolution)
	})
	if errors.Is(err, pgx.ErrNoRows) {
		s.Feedback(w, r, reputation.ErrNotFound)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"status": status, "resolution": resolution})
}
