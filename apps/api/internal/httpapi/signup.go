package httpapi

import (
	"errors"
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/whatsapp"
)

// signup opens a shop from the public page and signs its owner in. Anyone may
// call it, so it is limited by address, and in all, and it never reuses an
// account that already exists.
func (s *server) signup(w http.ResponseWriter, r *http.Request) {
	var in struct {
		ShopName    string `json:"shopName"`
		OwnerName   string `json:"ownerName"`
		Email       string `json:"email"`
		Password    string `json:"password"`
		AcceptTerms bool   `json:"acceptTerms"`
	}
	if !decode(w, r, &in) {
		return
	}
	if ip := clientIP(r); !s.bySignup.Allow(ip) || !s.bySignupAll.Allow("all") {
		w.Header().Set("Retry-After", "3600")
		problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitos cadastros em pouco tempo. Tente de novo mais tarde.")
		return
	}
	if !in.AcceptTerms {
		s.fieldProblem(w, r, "acceptTerms", "Para criar a loja, aceite os termos de uso.")
		return
	}
	hash, err := identity.HashPassword(in.Password)
	if err != nil {
		s.fieldProblem(w, r, "password", "Use uma senha de 6 a 200 caracteres.")
		return
	}
	slug, err := tenant.Register(r.Context(), s.pool, tenant.Signup{
		ShopName: in.ShopName, OwnerName: in.OwnerName, Email: in.Email, PasswordHash: hash, Source: tenant.SourceSelf})
	var field *tenant.FieldError
	switch {
	case errors.As(err, &field):
		s.fieldProblem(w, r, field.Field, field.Message)
		return
	case errors.Is(err, tenant.ErrEmailTaken):
		problem(w, r, http.StatusConflict, "EMAIL_TAKEN", "Este e-mail já tem cadastro. Entre pelo painel.")
		return
	case err != nil:
		s.fail(w, r, err)
		return
	}
	s.seedShop(r, slug)
	token, _, err := s.identity.Login(r.Context(), in.Email, in.Password)
	if err != nil {
		s.fail(w, r, err)
		return
	}
	setCookie(w, token, int(identity.SessionTTL.Seconds()))
	writeJSON(w, http.StatusCreated, map[string]string{"slug": slug, "next": "/painel/comecar"})
}

func (s *server) fieldProblem(w http.ResponseWriter, r *http.Request, field, message string) {
	problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos", map[string]string{"field": field, "message": message})
}

// onboarding says which first steps of a new shop are done, from what the shop
// has saved. The guide page draws it; nothing here changes anything.
func (s *server) onboarding(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out struct {
		Slug        string             `json:"slug"`
		Name        string             `json:"name"`
		Profile     bool               `json:"profile"`   // city or WhatsApp given
		Products    bool               `json:"products"`  // the shop saved its catalogue (the first draft, with the models, does not count)
		Ready       bool               `json:"ready"`     // nothing blocks publishing
		Published   bool               `json:"published"` // customers can order
		Schedule    bool               `json:"schedule"`  // days and capacity set
		Link        bool               `json:"link"`      // a customer link was made
		WhatsappOn  bool               `json:"whatsapp"`  // paired
		ProblemsLen int                `json:"problemCount"`
		OnSale      []catalog.SaleItem `json:"onSale"` // the products switched on
	}
	err := db.WithTenant(r.Context(), s.pool, p.TenantID, func(tx pgx.Tx) error {
		if err := tx.QueryRow(r.Context(), `
			SELECT t.slug, t.display_name,
			  coalesce(p.city <> '' OR p.whatsapp_e164 IS NOT NULL, false),
			  EXISTS (SELECT 1 FROM catalog WHERE revision > 1 OR status <> 'DRAFT'), EXISTS (SELECT 1 FROM catalog WHERE status = 'PUBLISHED'),
			  EXISTS (SELECT 1 FROM schedule), EXISTS (SELECT 1 FROM customer_link WHERE NOT preview)
			FROM tenant t LEFT JOIN store_profile p ON p.tenant_id = t.id WHERE t.id = nullif(current_setting('app.tenant_id', true), '')::uuid`).
			Scan(&out.Slug, &out.Name, &out.Profile, &out.Products, &out.Published, &out.Schedule, &out.Link); err != nil {
			return err
		}
		view, err := viewCatalog(r, tx)
		if err != nil {
			return err
		}
		out.ProblemsLen = len(view.Problems)
		out.Ready = out.ProblemsLen == 0
		out.OnSale = view.Draft.Document.OnSale()
		return nil
	})
	if err != nil {
		s.fail(w, r, err)
		return
	}
	out.WhatsappOn = s.whatsapp.Status(p.TenantID).State == whatsapp.StateConnected
	writeJSON(w, http.StatusOK, out)
}
