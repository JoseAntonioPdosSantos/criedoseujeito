package painel

// The kitchen's protected page (decision 0069): only the owner and the production, no script, never cached, and each
// opening is recorded. It is the only place that shows what is restricted. While something recorded is still owed
// it opens even with the function switched off.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/guide"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/protect"
)

//go:embed kitchen_page.html
var kitchenFile embed.FS

var kitchenPage = template.Must(template.New("").Funcs(template.FuncMap{
	"date": discover.Date,
	"join": func(v []string) string { return strings.Join(v, ", ") },
}).ParseFS(kitchenFile, "kitchen_page.html"))

type kitchenOrder struct {
	Order      ordering.Order
	Protection *protect.Protection
}

// pageOf is the signed in person of a server page, in the shop of the address, with one of the roles.
func (s *server) pageOf(w http.ResponseWriter, r *http.Request, roles ...identity.Role) (identity.Principal, bool) {
	p, err := s.Identity.Authenticate(r.Context(), sessionToken(r), shopContext(r))
	switch {
	case errors.Is(err, identity.ErrNoSession):
		http.Redirect(w, r, "/login", http.StatusSeeOther)
		return p, false
	case errors.Is(err, identity.ErrShopRequired), errors.Is(err, identity.ErrNoShop):
		http.Redirect(w, r, "/painel", http.StatusSeeOther)
		return p, false
	case err != nil:
		s.Fail(w, r, err)
		return p, false
	}
	for _, role := range roles {
		if p.Role == role {
			i := comum.Info(r)
			i.TenantID, i.UserID = p.TenantID, p.UserID
			return p, true
		}
	}
	comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Seu perfil não permite esta ação")
	return p, false
}

// pageHeaders are those of the server pages of the panel: no script, nothing kept.
func pageHeaders(w http.ResponseWriter) {
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
	h.Set("X-Robots-Tag", "noindex, nofollow")
	h.Set("Referrer-Policy", "no-referrer")
}

func pageAction(path string, p identity.Principal) string {
	return path + "?" + url.Values{"loja": {p.TenantID}}.Encode()
}

func stylesheet(w http.ResponseWriter, _ *http.Request) {
	raw, _ := mcpFiles.ReadFile("mcp_pages.css")
	w.Header().Set("Content-Type", "text/css; charset=utf-8")
	_, _ = w.Write(raw)
}

func (s *server) showKitchen(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem string) {
	orders, notices := []kitchenOrder{}, []string{}
	var recorded bool
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		protected, err := protect.Protected(r.Context(), tx)
		if err != nil {
			return err
		}
		recorded = len(protected) > 0
		all, err := ordering.Recent(r.Context(), tx, time.Now())
		if err != nil {
			return err
		}
		since := time.Now().AddDate(0, 0, -2).Format("2006-01-02")
		for _, o := range all {
			if !protected[o.ID] || o.Day < since || o.Status != ordering.Confirmed && o.Status != ordering.Sent {
				continue
			}
			state, err := s.Protect.Status(r.Context(), tx, o.ID)
			if err != nil {
				return err
			}
			orders = append(orders, kitchenOrder{o, state})
		}
		if notices, err = guide.ActiveNotices(r.Context(), tx); err != nil {
			return err
		}
		if len(orders) == 0 {
			return nil
		}
		_, err = tx.Exec(r.Context(), `INSERT INTO order_protection_access (tenant_id, user_id) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1)`, p.UserID)
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if !recorded && !feature.On(r.Context(), s.Pool, feature.Protect) {
		comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
		return
	}
	pageHeaders(w)
	w.WriteHeader(status)
	if err := kitchenPage.ExecuteTemplate(w, "page", map[string]any{"Orders": orders, "Notices": notices, "Problem": problem,
		"Saved": r.URL.Query().Get("salvo") != "", "Action": pageAction("/painel/cozinha", p),
		"States": map[string]string{protect.Pending: "Aguarda revisão", protect.Cleared: "Revisado: pode produzir", protect.Refused: "Não é possível produzir",
			protect.Clarify: "Esclarecer antes", protect.Blocked: "Bloqueado", protect.Withdrawn: "Sem autorização"}}); err != nil {
		s.Log.Error("kitchen page", "requestId", comum.Info(r).ID, "error", err)
	}
}

func (s *server) kitchen(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.pageOf(w, r, identity.RoleOwner, identity.RoleProduction); ok {
		s.showKitchen(w, r, p, http.StatusOK, "")
	}
}

func (s *server) kitchenReview(w http.ResponseWriter, r *http.Request) {
	p, ok := s.pageOf(w, r, identity.RoleOwner, identity.RoleProduction)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showKitchen(w, r, p, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		return s.Protect.Review(r.Context(), tx, f.Get("order"), p.UserID, protect.Check{Decision: f.Get("decision"),
			Ingredients: f.Get("ingredients") != "", Process: f.Get("process") != "", CrossContact: f.Get("contact") != ""})
	})
	switch {
	case errors.Is(err, protect.ErrReview):
		s.showKitchen(w, r, p, http.StatusUnprocessableEntity, "Para confirmar, marque as três conferências. Pedido bloqueado ou sem autorização não pode ser liberado.")
	case errors.Is(err, protect.ErrNotFound):
		s.showKitchen(w, r, p, http.StatusNotFound, "Pedido não encontrado.")
	case err != nil:
		s.Fail(w, r, err)
	default:
		http.Redirect(w, r, pageAction("/painel/cozinha", p)+"&salvo=1", http.StatusSeeOther)
	}
}

func (s *server) registerProtect(mux comum.Mux) {
	mux.HandleFunc("GET /painel/cozinha", s.kitchen)
	mux.HandleFunc("POST /painel/cozinha", s.kitchenReview)
	mux.HandleFunc("GET /painel/cozinha.css", stylesheet)
}
