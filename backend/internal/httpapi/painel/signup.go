package painel

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/contracts"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/shoplife"
	"criedoseujeito/api/internal/tenant"
	"criedoseujeito/api/internal/whatsapp"
)

type signupRequest struct {
	ShopName    string `json:"shopName"`
	OwnerName   string `json:"ownerName"`
	Email       string `json:"email"`
	Password    string `json:"password"`
	AcceptTerms bool   `json:"acceptTerms"`
	Kind        string `json:"kind"` // PF or PJ
	CNPJ        string `json:"cnpj"`
	Phone       string `json:"phone"`
	Captcha     string `json:"captcha"`
	Slug        string `json:"slug"` // the address shown as free on the page
}

// signup takes the request of the public page. With the e-mail confirmation on, it sends a code and creates nothing
// until that comes back; off, the shop is opened at once. Anyone may call it, so it is limited by address, and in all, and it never reuses an account that exists.
func (s *server) signup(w http.ResponseWriter, r *http.Request) {
	var in signupRequest
	if !comum.Decode(w, r, &in) {
		return
	}
	if ip := comum.ClientIP(r); !s.bySignup.Allow(ip) || !s.bySignupAll.Allow("all") {
		w.Header().Set("Retry-After", "3600")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitos cadastros em pouco tempo. Tente de novo mais tarde.")
		return
	}
	if !in.AcceptTerms {
		s.FieldProblem(w, r, "acceptTerms", "Para criar a loja, aceite os termos de uso.")
		return
	}
	pending := tenant.Signup{ShopName: in.ShopName, OwnerName: in.OwnerName, Email: in.Email, Source: tenant.SourceSelf,
		Details: tenant.Details{Kind: in.Kind, CNPJ: in.CNPJ, Phone: in.Phone, Address: in.Slug, TermsVersion: tenant.TermsVersion, Unpublished: s.Rules.Gate}}
	var field *tenant.FieldError
	if err := pending.CheckSelf(); errors.As(err, &field) {
		s.FieldProblem(w, r, field.Field, field.Message)
		return
	}
	if !s.human(w, r, in.Captcha, "signup") {
		return
	}
	if pending.Kind == "PJ" && s.Companies.Registry != nil {
		company, err := s.Companies.Registry.Lookup(r.Context(), pending.CNPJ)
		switch {
		case errors.Is(err, registry.ErrNotFound):
			s.FieldProblem(w, r, "cnpj", "Não encontramos esse CNPJ no cadastro. Confira os números.")
			return
		case err == nil:
			pending.LegalName = company.LegalName
		}
		// The register being down does not stop a signup: the company is consulted again later.
	}
	pending.NewUserID = identity.NewUserID()
	hash, err := identity.HashPassword(pending.NewUserID, in.Password)
	if err != nil {
		s.FieldProblem(w, r, "password", identity.ErrWeakPassword.Error())
		return
	}
	pending.PasswordHash = hash
	if !s.ConfirmEmail {
		s.openShop(w, r, pending, in.Password)
		return
	}
	if s.Mail == nil {
		comum.Problem(w, r, http.StatusServiceUnavailable, "SIGNUP_UNAVAILABLE", "O cadastro está indisponível no momento: o envio de e-mail não foi configurado.")
		return
	}
	code, err := tenant.Request(r.Context(), s.Pool, pending)
	switch {
	case errors.Is(err, tenant.ErrEmailTaken):
		emailTaken(w, r)
		return
	case errors.Is(err, tenant.ErrCodeTooSoon):
		comum.Problem(w, r, http.StatusTooManyRequests, "CODE_TOO_SOON", "Um código acabou de ser enviado. Aguarde um minuto para pedir outro.")
		return
	case err != nil:
		s.Fail(w, r, err)
		return
	}
	text := "Seu código para criar a loja é " + code + ".\n\nEle vale por " + strconv.Itoa(tenant.CodeMinutes) +
		" minutos. Se não foi você que pediu, ignore esta mensagem."
	if err := s.Mail.Send(r.Context(), pending.Email, "Código de ativação da sua loja", text); err != nil {
		_ = tenant.Forget(r.Context(), s.Pool, pending.Email)
		s.Log.Error("signup code not sent", "requestId", comum.Info(r).ID, "error", err)
		comum.Problem(w, r, http.StatusBadGateway, "EMAIL_NOT_SENT", "Não conseguimos enviar o e-mail. Confira o endereço e tente de novo.")
		return
	}
	comum.WriteJSON(w, http.StatusAccepted, map[string]string{"email": pending.Email})
}

func emailTaken(w http.ResponseWriter, r *http.Request) {
	comum.Problem(w, r, http.StatusConflict, "EMAIL_TAKEN", "Este e-mail já tem cadastro. Entre pelo painel.")
}

// signupConfirm opens the shop of the request whose code this is, and signs its owner in.
func (s *server) signupConfirm(w http.ResponseWriter, r *http.Request) {
	var in struct{ Email, Password, Code string }
	if !comum.Decode(w, r, &in) {
		return
	}
	if !s.byConfirm.Allow(comum.ClientIP(r)) {
		comum.TooMany(w, r, "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	email := strings.ToLower(strings.TrimSpace(in.Email))
	pending, err := tenant.Pending(r.Context(), s.Pool, email, strings.TrimSpace(in.Code), func(userID, hash string) bool {
		ok, err := identity.CheckPassword(hash, userID, in.Password)
		return ok && err == nil
	})
	switch {
	case errors.Is(err, tenant.ErrCode):
		s.FieldProblem(w, r, "code", "O código não confere ou venceu.")
		return
	case errors.Is(err, tenant.ErrCodeSpent):
		s.FieldProblem(w, r, "code", "Muitas tentativas. Peça um código novo.")
		return
	case err != nil:
		s.Fail(w, r, err)
		return
	}
	if s.openShop(w, r, pending, in.Password) {
		if err := tenant.Forget(r.Context(), s.Pool, email); err != nil {
			s.Log.Warn("pending signup kept", "requestId", comum.Info(r).ID, "error", err)
		}
	}
}

// openShop creates the shop of a checked signup, signs its owner in and answers. It says whether the shop opened.
func (s *server) openShop(w http.ResponseWriter, r *http.Request, in tenant.Signup, password string) bool {
	slug, err := tenant.Register(r.Context(), s.Pool, in)
	switch {
	case errors.Is(err, tenant.ErrEmailTaken):
		emailTaken(w, r)
		return false
	case errors.Is(err, tenant.ErrSlugTaken):
		comum.Problem(w, r, http.StatusConflict, "SLUG_TAKEN", "Este endereço acabou de ser usado por outra loja. Escolha outro.")
		return false
	case errors.Is(err, plans.ErrClosed), errors.Is(err, plans.ErrUnknown):
		// A setting of the platform, not something the person can fix: said plainly, and logged to be seen.
		s.Log.Error("signup closed: the plan of new shops does not take them", "requestId", comum.Info(r).ID, "error", err)
		comum.Problem(w, r, http.StatusServiceUnavailable, "SIGNUP_UNAVAILABLE", "O cadastro de novas lojas está indisponível no momento. Tente novamente mais tarde.")
		return false
	case err != nil:
		s.Fail(w, r, err)
		return false
	}
	s.SeedShop(r, slug)
	s.afterSignup(r, slug, in)
	token, _, err := s.Identity.Login(r.Context(), in.Email, password)
	if err != nil {
		s.Fail(w, r, err)
		return true
	}
	setCookie(w, token, int(identity.SessionTTL.Seconds()))
	// The shop exists and has the plan of new shops; where the platform asks, its owner now chooses and accepts.
	next := "/painel/comecar"
	if settings, err := contracts.ReadSettings(r.Context(), s.Pool); err != nil {
		s.Log.Error("signup: commercial settings", "requestId", comum.Info(r).ID, "error", err)
	} else if settings.ChoosePlanAtSignup {
		next = "/painel/plano?escolher=1"
	}
	comum.WriteJSON(w, http.StatusCreated, map[string]string{"slug": slug, "next": next})
	return true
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
		Visible     bool               `json:"visible"`   // the shop appears to the public
		Schedule    bool               `json:"schedule"`  // days and capacity set
		Link        bool               `json:"link"`      // a customer link was made
		WhatsappOn  bool               `json:"whatsapp"`  // paired
		ProblemsLen int                `json:"problemCount"`
		OnSale      []catalog.SaleItem `json:"onSale"` // the products switched on
		// The optional review: the private preview was opened, or the owner said it is not needed now.
		Reviewed      bool `json:"reviewed"`
		ReviewSkipped bool `json:"reviewSkipped"`
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		if err := tx.QueryRow(r.Context(), `
			SELECT t.slug, t.display_name,
			  coalesce(p.city <> '' OR p.whatsapp_e164 IS NOT NULL, false),
			  EXISTS (SELECT 1 FROM catalog WHERE revision > 1 OR status <> 'DRAFT'), EXISTS (SELECT 1 FROM catalog WHERE status = 'PUBLISHED'),
			  EXISTS (SELECT 1 FROM schedule), EXISTS (SELECT 1 FROM customer_link WHERE NOT preview), `+shoplife.Visible+`,
			  EXISTS (SELECT 1 FROM customer_link WHERE preview), t.review_skipped_at IS NOT NULL
			FROM tenant t LEFT JOIN store_profile p ON p.tenant_id = t.id WHERE t.id = nullif(current_setting('app.tenant_id', true), '')::uuid`).
			Scan(&out.Slug, &out.Name, &out.Profile, &out.Products, &out.Published, &out.Schedule, &out.Link, &out.Visible, &out.Reviewed, &out.ReviewSkipped); err != nil {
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
		s.Fail(w, r, err)
		return
	}
	out.WhatsappOn = s.WhatsApp.Status(r.Context(), p.TenantID).State == whatsapp.StateConnected
	comum.WriteJSON(w, http.StatusOK, out)
}

// skipReview records that the owner chose to go on without trying the shop. It never blocks publishing.
func (s *server) skipReview(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	err := s.shopTx(r, p, "REVIEW_SKIPPED", func(tx pgx.Tx) error {
		_, err := tx.Exec(r.Context(), `UPDATE tenant SET review_skipped_at = coalesce(review_skipped_at, now())
			WHERE id = nullif(current_setting('app.tenant_id', true), '')::uuid`)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
