package painel

import (
	"errors"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/org"
	"criedoseujeito/api/internal/tenant"
)

const sessionCookie = comum.StaffCookie

const maxCatalog = 2 << 20 // a full catalogue: many groups of up to 200 options

// ShopHeader names the shop a page works on. Images and downloads, which carry no header, name it in "loja".
const ShopHeader = "X-Shop"

// shopContext is the shop the request asks for, or "". It is only a request: the membership decides.
func shopContext(r *http.Request) string {
	if v := r.Header.Get(ShopHeader); v != "" {
		return v
	}
	return r.URL.Query().Get("loja")
}

// staff requires a session, a shop the person may work on and, when roles are given, one of them.
func (s *server) staff(next func(http.ResponseWriter, *http.Request, identity.Principal), roles ...identity.Role) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		p, err := s.Identity.Authenticate(r.Context(), sessionToken(r), shopContext(r))
		switch {
		case errors.Is(err, identity.ErrNoSession):
			comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "Entre novamente")
			return
		case errors.Is(err, identity.ErrNoShop):
			comum.Problem(w, r, http.StatusForbidden, "SHOP_ACCESS", "Você não tem acesso a esta loja")
			return
		case errors.Is(err, identity.ErrShopRequired):
			comum.Problem(w, r, http.StatusConflict, "SHOP_REQUIRED", "Escolha a loja")
			return
		}
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		i := comum.Info(r)
		i.TenantID, i.UserID = p.TenantID, p.UserID
		allowed := len(roles) == 0
		for _, role := range roles {
			allowed = allowed || p.Role == role
		}
		if !allowed {
			comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Seu perfil não permite esta ação")
			return
		}
		next(w, r, p)
	})
}

func (s *server) login(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
	}
	if !comum.Decode(w, r, &body) {
		return
	}
	ip := comum.ClientIP(r)
	key := ip + "|" + strings.ToLower(strings.TrimSpace(body.Email))
	if !s.ByIP.Allow(ip) || !s.ByLogin.Allow(key) {
		w.Header().Set("Retry-After", "900")
		comum.Problem(w, r, http.StatusTooManyRequests, "RATE_LIMITED", "Muitas tentativas. Aguarde alguns minutos.")
		return
	}
	token, p, err := s.Identity.Login(r.Context(), body.Email, body.Password)
	if errors.Is(err, identity.ErrCredentials) {
		comum.Problem(w, r, http.StatusUnauthorized, "UNAUTHENTICATED", "E-mail ou senha incorretos")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.ByLogin.Reset(key)
	setCookie(w, token, int(identity.SessionTTL.Seconds()))
	comum.WriteJSON(w, http.StatusOK, me(p))
}

func (s *server) logout(w http.ResponseWriter, r *http.Request, _ org.Actor) {
	if err := s.Identity.Logout(r.Context(), sessionToken(r)); err != nil {
		s.Fail(w, r, err)
		return
	}
	setCookie(w, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func me(p identity.Principal) map[string]any {
	return map[string]any{"email": p.Email, "role": p.Role, "shop": p.TenantID}
}

func (s *server) me(w http.ResponseWriter, _ *http.Request, p identity.Principal) {
	comum.WriteJSON(w, http.StatusOK, me(p))
}

func (s *server) getSettings(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out tenant.Settings
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = tenant.Get(r.Context(), tx)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) putSettings(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in, out tenant.Settings
	if !comum.Decode(w, r, &in) {
		return
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if err := tenant.Update(r.Context(), tx, in); err != nil {
			return err
		}
		if err := discover.Reindex(r.Context(), tx); err != nil {
			return err
		}
		if _, err := tx.Exec(r.Context(), `
			INSERT INTO audit_log (tenant_id, actor_id, action, request_id)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, 'SETTINGS_UPDATED', $2)`, p.UserID, comum.Info(r).ID); err != nil {
			return err
		}
		out, err = tenant.Get(r.Context(), tx)
		return err
	})
	var field *tenant.FieldError
	if errors.As(err, &field) {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos",
			map[string]string{"field": field.Field, "message": field.Message})
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func sessionToken(r *http.Request) string {
	c, err := r.Cookie(sessionCookie)
	if err != nil {
		return ""
	}
	return c.Value
}

func setCookie(w http.ResponseWriter, value string, maxAge int) {
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookie, Value: value, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: true, SameSite: http.SameSiteLaxMode,
	})
}

// signupsPerIP is how many shops one address may open in an hour. MC_SIGNUP_IP_LIMIT
// raises it for the browser tests, which open many shops from one address.
func signupsPerIP() int {
	if n, err := strconv.Atoi(os.Getenv("MC_SIGNUP_IP_LIMIT")); err == nil && n >= 10 {
		return n
	}
	return 10
}
