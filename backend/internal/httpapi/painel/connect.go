package painel

// Integrations (decision 0075): the developers' pages and the shop's page of notices. Server pages without script.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/connect"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/mcpauth"
)

//go:embed connect_pages.html openapi.json
var connectFiles embed.FS

var connectPages = template.Must(template.New("").Funcs(template.FuncMap{
	"join":  func(v []string) string { return strings.Join(v, ", ") },
	"event": eventName,
	"state": func(s string) string {
		return map[string]string{"ACTIVE": "Ativo", "PAUSED": "Pausado", "DISABLED": "Desligado após falhas seguidas", "SUBMITTED": "Em revisão",
			"APPROVED": "Aprovado", "SUSPENDED": "Suspenso", "WITHDRAWN": "Retirado"}[s]
	},
}).ParseFS(connectFiles, "connect_pages.html"))

func eventName(e string) string {
	if v, ok := map[string]string{"order.created": "Pedido recebido", "order.confirmed": "Pedido confirmado", "order.refused": "Pedido recusado",
		"order.cancelled": "Pedido cancelado", "order.expired": "Pedido vencido sem resposta"}[e]; ok {
		return v
	}
	return e
}

func sandbox() bool { return os.Getenv("MC_CONNECT_SANDBOX") == "on" }

func (s *server) connectOpen(w http.ResponseWriter, r *http.Request) bool {
	if !feature.On(r.Context(), s.Pool, feature.Connect) {
		notFound(w, r)
		return false
	}
	return true
}

func (s *server) connectOwner(w http.ResponseWriter, r *http.Request) (identity.Principal, bool) {
	if !s.connectOpen(w, r) {
		return identity.Principal{}, false
	}
	return s.pageOf(w, r, identity.RoleOwner)
}

func (s *server) developers(w http.ResponseWriter, r *http.Request) {
	if s.connectOpen(w, r) {
		s.render(w, r, connectPages, "docs", http.StatusOK, map[string]any{"Sandbox": sandbox(), "Events": connect.Events})
	}
}

func (s *server) openapi(w http.ResponseWriter, r *http.Request) {
	if !s.connectOpen(w, r) {
		return
	}
	raw, _ := connectFiles.ReadFile("openapi.json")
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_, _ = w.Write(raw)
}

func (s *server) showApps(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem string) {
	list, err := connect.Mine(r.Context(), s.Pool, p.UserID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.render(w, r, connectPages, "apps", status, map[string]any{"Sandbox": sandbox(), "Problem": problem, "Saved": r.URL.Query().Get("salvo") != "",
		"Apps": list, "Scopes": mcpauth.Offered(), "Action": pageAction("/desenvolvedores/aplicativos", p)})
}

func (s *server) appsPage(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.connectOwner(w, r); ok {
		s.showApps(w, r, p, http.StatusOK, "")
	}
}

func connectRefusal(err error) (int, string, bool) {
	var field *connect.FieldError
	switch {
	case errors.As(err, &field):
		return http.StatusUnprocessableEntity, field.Message, true
	case errors.Is(err, connect.ErrDestination):
		return http.StatusUnprocessableEntity, "Use um endereço https público, sem usuário e senha.", true
	case errors.Is(err, connect.ErrEvents):
		return http.StatusUnprocessableEntity, "Escolha ao menos um aviso.", true
	case errors.Is(err, connect.ErrQuota):
		return http.StatusConflict, "Você chegou ao limite.", true
	case errors.Is(err, connect.ErrNotFound):
		return http.StatusConflict, "Isso mudou ou já não existe. Confira abaixo.", true
	}
	return 0, "", false
}

func (s *server) appsAction(w http.ResponseWriter, r *http.Request) {
	p, ok := s.connectOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showApps(w, r, p, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	var err error
	switch f.Get("action") {
	case "submit":
		var confirmed bool
		if confirmed, err = mcpauth.EmailConfirmed(r.Context(), s.Pool, p.UserID); err == nil && !confirmed {
			s.showApps(w, r, p, http.StatusForbidden, "Confirme o seu e-mail antes de registrar um aplicativo.")
			return
		}
		if err == nil {
			err = connect.Submit(r.Context(), s.Pool, p.UserID, connect.App{Name: f.Get("name"), Purpose: f.Get("purpose"), PrivacyURL: f.Get("privacy"),
				SupportEmail: f.Get("support"), RedirectURIs: strings.Fields(f.Get("redirect")), Scopes: f["scope"]})
		}
	case "withdraw":
		err = connect.Withdraw(r.Context(), s.Pool, p.UserID, f.Get("app"))
	default:
		err = connect.ErrNotFound
	}
	if status, message, refused := connectRefusal(err); refused {
		s.showApps(w, r, p, status, message)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, pageAction("/desenvolvedores/aplicativos", p)+"&salvo=1", http.StatusSeeOther)
}

func (s *server) showIntegrations(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem, secret string) {
	view := map[string]any{"Sandbox": sandbox(), "Problem": problem, "Secret": secret, "Saved": r.URL.Query().Get("salvo") != "",
		"Events": connect.Events, "Action": pageAction("/painel/integracoes", p), "Shop": p.TenantID}
	err := db.ReadTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		view["Hooks"], err = connect.Subscriptions(r.Context(), tx, time.Now().AddDate(0, 0, -30))
		return err
	})
	if err == nil {
		view["Apps"], err = connect.Listed(r.Context(), s.Pool)
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.render(w, r, connectPages, "shop", status, view)
}

func (s *server) integrations(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.connectOwner(w, r); ok {
		s.showIntegrations(w, r, p, http.StatusOK, "", "")
	}
}

func (s *server) integrationsAction(w http.ResponseWriter, r *http.Request) {
	p, ok := s.connectOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showIntegrations(w, r, p, http.StatusBadRequest, "Pedido inválido.", "")
		return
	}
	f := r.PostForm
	action, id, now := f.Get("action"), f.Get("hook"), time.Now()
	// A new destination or secret hands the shop's events to whoever holds it: the password is asked again.
	if action == "add" || action == "rotate" {
		if !s.ByLogin.Allow("integrations|" + p.UserID) {
			s.showIntegrations(w, r, p, http.StatusTooManyRequests, tooMany, "")
			return
		}
		ok, err := s.Identity.CheckPasswordOf(r.Context(), p.UserID, f.Get("password"))
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		if !ok {
			s.showIntegrations(w, r, p, http.StatusUnauthorized, "Senha incorreta.", "")
			return
		}
		s.ByLogin.Reset("integrations|" + p.UserID)
	}
	secret := ""
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		switch action {
		case "add":
			secret, err = connect.Subscribe(r.Context(), tx, s.Vault, p.UserID, strings.TrimSpace(f.Get("url")), f["event"])
		case "rotate":
			secret, err = connect.Rotate(r.Context(), tx, s.Vault, id, now)
		case "pause", "resume":
			err = connect.SetStatus(r.Context(), tx, id, action == "resume")
		case "delete":
			err = connect.Delete(r.Context(), tx, id)
		case "replay":
			err = connect.Replay(r.Context(), tx, p.UserID, id, now)
		default:
			err = connect.ErrNotFound
		}
		return err
	})
	if status, message, refused := connectRefusal(err); refused {
		s.showIntegrations(w, r, p, status, message, "")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if secret != "" { // shown once, never in an address
		s.showIntegrations(w, r, p, http.StatusOK, "", secret)
		return
	}
	http.Redirect(w, r, pageAction("/painel/integracoes", p)+"&salvo=1", http.StatusSeeOther)
}

func (s *server) registerConnect(mux comum.Mux) {
	mux.HandleFunc("GET /desenvolvedores", s.developers)
	mux.HandleFunc("GET /desenvolvedores/openapi.json", s.openapi)
	mux.HandleFunc("GET /desenvolvedores/estilo.css", stylesheet)
	mux.HandleFunc("GET /desenvolvedores/aplicativos", s.appsPage)
	mux.HandleFunc("POST /desenvolvedores/aplicativos", s.appsAction)
	mux.HandleFunc("GET /painel/integracoes", s.integrations)
	mux.HandleFunc("POST /painel/integracoes", s.integrationsAction)
}
