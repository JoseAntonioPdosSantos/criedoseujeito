package painel

import (
	"errors"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/antiabuse"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/safety"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/verify"
)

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

// signupOptions says what the signup page has to show.
func (s *server) signupOptions(w http.ResponseWriter, r *http.Request) {
	site := ""
	if s.Turnstile != nil {
		site = s.Turnstile.SiteKey
	}
	comum.WriteJSON(w, http.StatusOK, map[string]any{"turnstileSiteKey": site, "companyLookup": s.Companies.Registry != nil, "shopDomain": s.ShopDomain, "termsVersion": tenant.TermsVersion})
}

// signupSlug previews the address a shop of this name would get: the one asked for and the first free one.
func (s *server) signupSlug(w http.ResponseWriter, r *http.Request) {
	// Asked while a name is typed, so the room is wide; still, addresses are not to be swept.
	if !s.bySlug.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas consultas em pouco tempo. Tente de novo mais tarde.")
		return
	}
	free, wanted, err := tenant.FreeSlug(r.Context(), s.Pool, r.URL.Query().Get("name"))
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"slug": free, "wanted": wanted})
}

type companyView struct {
	LegalName string `json:"legalName"`
	TradeName string `json:"tradeName"`
	Status    string `json:"status"`
	City      string `json:"city"`
	State     string `json:"state"`
	Source    string `json:"source"`
	Official  bool   `json:"official"`
}

// signupCompany consults a CNPJ for the signup page. The number goes in the body, to stay out of logs.
func (s *server) signupCompany(w http.ResponseWriter, r *http.Request) {
	var in struct {
		CNPJ string `json:"cnpj"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byCompany.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas consultas em pouco tempo. Tente de novo mais tarde.")
		return
	}
	answer := func(state string, company *companyView) {
		comum.WriteJSON(w, http.StatusOK, map[string]any{"state": state, "company": company})
	}
	doc, err := tenant.NormalizeDocument(in.CNPJ)
	if err != nil || len(doc) != 14 {
		answer("invalid", nil)
		return
	}
	if s.Companies.Registry == nil {
		answer("unavailable", nil)
		return
	}
	c, err := s.Companies.Registry.Lookup(r.Context(), doc)
	switch {
	case errors.Is(err, registry.ErrNotFound):
		answer("not_found", nil)
	case err != nil:
		answer("unavailable", nil)
	default:
		state := "found"
		if c.Status != registry.Active {
			state = "inactive"
		}
		answer(state, &companyView{c.LegalName, c.TradeName, c.Status, c.City, c.State, c.Source, c.Official})
	}
}

// afterSignup records the consultation of a new company and the event of a new shop. Neither is worth failing
// the signup for.
func (s *server) afterSignup(r *http.Request, slug string, in tenant.Signup) {
	ctx := r.Context()
	var tenantID string
	if err := s.Pool.QueryRow(ctx, `SELECT id::text FROM tenant WHERE slug = $1`, slug).Scan(&tenantID); err != nil {
		s.Log.Warn("after signup", "requestId", comum.Info(r).ID, "error", err)
		return
	}
	err := db.WithTenant(ctx, s.Pool, tenantID, func(tx pgx.Tx) error {
		return safety.Emit(ctx, tx, tenantID, "1", safety.ShopSignedUp, "signup", map[string]any{"kind": in.Kind})
	})
	if err == nil && in.CNPJ != "" && s.Companies.Registry != nil {
		if _, err = s.Companies.Consult(ctx, tenantID, in.CNPJ); errors.Is(err, registry.ErrUnavailable) || errors.Is(err, registry.ErrNotFound) {
			err = nil
		}
	}
	if err != nil {
		s.Log.Warn("after signup", "requestId", comum.Info(r).ID, "error", err)
	}
}

func (s *server) publicationView(w http.ResponseWriter, r *http.Request, p identity.Principal, status int) {
	out, err := safety.Status(r.Context(), s.Pool, s.Vault, s.Rules, p.TenantID, p.UserID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	out.PhoneChannel = s.Phone != nil
	comum.WriteJSON(w, status, out)
}

func (s *server) publication(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	s.publicationView(w, r, p, http.StatusOK)
}

func (s *server) publish(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	_, err := safety.Publish(r.Context(), s.Pool, s.Vault, s.Rules, p.TenantID, p.UserID)
	switch {
	case errors.Is(err, safety.ErrIncomplete):
		comum.Problem(w, r, http.StatusConflict, "REQUIREMENTS_MISSING", "Ainda falta um item para publicar a loja.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		// Publishing without having opened the preview is a review left aside, and it is written down as such.
		if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
			_, err := tx.Exec(r.Context(), `UPDATE tenant SET review_skipped_at = coalesce(review_skipped_at, now())
				WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid AND NOT EXISTS (SELECT 1 FROM customer_link WHERE preview)`)
			return err
		}); err != nil {
			s.Log.Error("publish: record the review left aside", "requestId", comum.Info(r).ID, "error", err)
		}
		s.publicationView(w, r, p, http.StatusOK)
	}
}

// saveIdentity keeps the owner's CPF. Only the last digits are ever shown again.
func (s *server) saveIdentity(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		CPF string `json:"cpf"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	digits, err := tenant.NormalizeDocument(in.CPF)
	if err != nil || len(digits) != 11 {
		s.FieldProblem(w, r, "cpf", "Confira o CPF: os dois últimos números conferem os demais.")
		return
	}
	// Another document, another proof.
	if err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		var same bool
		if err := tx.QueryRow(r.Context(), `SELECT coalesce((SELECT cpf_mac = $2 FROM account_identity WHERE user_id = $1), false)`,
			p.UserID, s.Vault.Mark("cpf", digits)).Scan(&same); err != nil || same {
			return err
		}
		if _, err := tx.Exec(r.Context(), `UPDATE tenant SET identity_proved_at = NULL WHERE id = $1`, p.TenantID); err != nil {
			return err
		}
		return db.AsPlatform(r.Context(), tx, func() error {
			_, err := tx.Exec(r.Context(), `UPDATE tenant SET identity_proved_at = NULL
				WHERE id IN (SELECT tenant_id FROM membership WHERE user_id = $1 AND role = 'OWNER' AND status = 'ACTIVE')`, p.UserID)
			return err
		})
	}); err != nil {
		s.Fail(w, r, err)
		return
	}
	if err := safety.SaveCPF(r.Context(), s.Pool, s.Vault, p.UserID, digits); err != nil {
		s.Fail(w, r, err)
		return
	}
	s.publicationView(w, r, p, http.StatusOK)
}

// saveBusiness chooses PF or PJ and, for a company, its CNPJ. It is how a shop from before tells what it is.
func (s *server) saveBusiness(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Kind string `json:"kind"`
		CNPJ string `json:"cnpj"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.Kind != "PF" && in.Kind != "PJ" {
		s.FieldProblem(w, r, "kind", "Escolha pessoa física ou jurídica.")
		return
	}
	doc := ""
	if in.Kind == "PJ" {
		var err error
		if doc, err = tenant.NormalizeDocument(in.CNPJ); err != nil || len(doc) != 14 {
			s.FieldProblem(w, r, "cnpj", "Confira o CNPJ.")
			return
		}
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		if _, err := tx.Exec(r.Context(), `UPDATE tenant SET kind = $2 WHERE id = $1`, p.TenantID, in.Kind); err != nil {
			return err
		}
		if _, err := tx.Exec(r.Context(), `UPDATE tenant SET representation_proved_at = NULL
			WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM company_claim c WHERE c.tenant_id = $1 AND c.cnpj = $2)`, p.TenantID, doc); err != nil {
			return err
		}
		if doc == "" {
			return nil
		}
		if _, err := tx.Exec(r.Context(), `UPDATE store_profile SET document = $1`, doc); err != nil {
			return err
		}
		_, err := tx.Exec(r.Context(), `INSERT INTO company_claim (tenant_id, cnpj) VALUES ($1, $2)
			ON CONFLICT (tenant_id) DO UPDATE SET cnpj = excluded.cnpj, checked_at = NULL WHERE company_claim.cnpj <> excluded.cnpj`, p.TenantID, doc)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if doc != "" {
		if _, err := s.Companies.Consult(r.Context(), p.TenantID, doc); err != nil &&
			!errors.Is(err, registry.ErrUnavailable) && !errors.Is(err, registry.ErrNotFound) {
			s.Fail(w, r, err)
			return
		}
	}
	s.publicationView(w, r, p, http.StatusOK)
}

func (s *server) refreshCompany(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	if !s.byRefresh.Allow(p.TenantID) {
		comum.TooMany(w, r, "Muitas consultas. Aguarde uma hora.")
		return
	}
	var cnpj string
	if err := s.Pool.QueryRow(r.Context(), `SELECT cnpj FROM company_claim WHERE tenant_id = $1`, p.TenantID).Scan(&cnpj); err != nil {
		comum.Problem(w, r, http.StatusConflict, "NO_COMPANY", "Informe o CNPJ primeiro.")
		return
	}
	if _, err := s.Companies.Consult(r.Context(), p.TenantID, cnpj); errors.Is(err, registry.ErrUnavailable) {
		comum.Problem(w, r, http.StatusServiceUnavailable, "REGISTRY_UNAVAILABLE", "A consulta do cadastro está indisponível. Tente mais tarde.")
		return
	} else if errors.Is(err, registry.ErrNotFound) {
		comum.Problem(w, r, http.StatusConflict, "NO_COMPANY", "O cadastro não tem esse CNPJ.")
		return
	} else if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.publicationView(w, r, p, http.StatusOK)
}

// phoneCode sends a code to the owner's phone by the platform's channel, never by the shop's own WhatsApp.
func (s *server) phoneCode(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Phone string `json:"phone"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if s.Phone == nil {
		comum.Problem(w, r, http.StatusServiceUnavailable, "PHONE_UNAVAILABLE", "A confirmação de celular ainda não está disponível.")
		return
	}
	number, err := tenant.NormalizeWhatsapp(in.Phone)
	if err != nil || number == "" {
		s.FieldProblem(w, r, "phone", "Informe o celular com DDD.")
		return
	}
	if !s.byCode.Allow(p.UserID) || !s.byCode.Allow(number) {
		comum.TooMany(w, r, "Muitos códigos pedidos. Aguarde uma hora.")
		return
	}
	var code string
	err = pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) error {
		if code, err = s.Vault.Issue(r.Context(), tx, verify.StaffPhone, p.UserID, number); err != nil {
			return err
		}
		return s.Phone.SendCode(r.Context(), number, code) // not sent, not kept
	})
	switch {
	case errors.Is(err, verify.ErrTooSoon):
		comum.Problem(w, r, http.StatusTooManyRequests, "CODE_TOO_SOON", "Um código acabou de ser enviado. Aguarde um minuto.")
	case err != nil:
		s.Log.Error("phone code not sent", "requestId", comum.Info(r).ID, "error", strings.ReplaceAll(err.Error(), number, "…"))
		comum.Problem(w, r, http.StatusBadGateway, "CODE_NOT_SENT", "Não conseguimos enviar o código. Tente de novo.")
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}

func (s *server) phoneConfirm(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Phone string `json:"phone"`
		Code  string `json:"code"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	number, err := tenant.NormalizeWhatsapp(in.Phone)
	if err != nil || number == "" {
		s.FieldProblem(w, r, "phone", "Informe o celular com DDD.")
		return
	}
	var ok bool
	err = pgx.BeginFunc(r.Context(), s.Pool, func(tx pgx.Tx) error {
		if ok, err = s.Vault.Check(r.Context(), tx, verify.StaffPhone, p.UserID, number, strings.TrimSpace(in.Code)); err != nil || !ok {
			return err
		}
		_, err = tx.Exec(r.Context(), `INSERT INTO account_identity (user_id, phone, phone_verified_at) VALUES ($1, $2, now())
			ON CONFLICT (user_id) DO UPDATE SET phone = excluded.phone, phone_verified_at = now(), updated_at = now()`, p.UserID, number)
		return err
	})
	switch {
	case err != nil:
		s.Fail(w, r, err)
	case !ok:
		s.FieldProblem(w, r, "code", "O código não confere ou venceu.")
	default:
		s.publicationView(w, r, p, http.StatusOK)
	}
}

// contest is a shop off the air asking the platform to look again.
func (s *server) contest(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		Message string `json:"message"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	in.Message = strings.TrimSpace(in.Message)
	if n := len([]rune(in.Message)); n < 10 || n > 500 {
		s.FieldProblem(w, r, "message", "Escreva de 10 a 500 letras.")
		return
	}
	if !s.byRefresh.Allow("contest:" + p.TenantID) {
		comum.TooMany(w, r, "Já recebemos a sua contestação. Aguarde a análise.")
		return
	}
	var blocked bool
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		if err := tx.QueryRow(r.Context(), `SELECT blocked FROM tenant WHERE id = $1`, p.TenantID).Scan(&blocked); err != nil || !blocked {
			return err
		}
		return db.AsPlatform(r.Context(), tx, func() error { return safety.Contest(r.Context(), tx, p.TenantID, in.Message) })
	})
	switch {
	case err != nil:
		s.Fail(w, r, err)
	case !blocked:
		s.FieldProblem(w, r, "message", "A sua loja não está fora do ar.")
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}
