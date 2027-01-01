package painel

// Access by assistants through the Model Context Protocol (decision 0066): the protocol endpoint, the OAuth 2.1
// authorization that gives it a credential, and the page where the person sees and ends what was allowed. Off,
// with every route answering as if it did not exist, unless MC_FEATURE_MCP=on.

import (
	"bytes"
	"embed"
	"encoding/json"
	"errors"
	"html/template"
	"mime"
	"net/http"
	"net/url"
	"os"
	"slices"
	"strings"
	"sync"
	"time"

	"criedoseujeito/api/internal/commerce"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/mcpauth"
	"criedoseujeito/api/internal/mcpbusiness"
	"criedoseujeito/api/internal/mcpserver"
)

//go:embed mcp_pages.html mcp_pages.css mcp_pages.js
var mcpFiles embed.FS

var mcpPages = template.Must(template.New("").Funcs(template.FuncMap{
	"when": func(t time.Time) template.HTML {
		// The browser rewrites it in the person's own zone; without script it stays as written.
		return template.HTML(`<time datetime="` + t.UTC().Format(time.RFC3339) + `">` + t.In(brasilia).Format("02/01/2006 15:04") + ` (Brasília)</time>`)
	},
	"activity": activityLabel,
}).ParseFS(mcpFiles, "mcp_pages.html"))

// activityLabel says a line of the trail in words.
func activityLabel(a mcpauth.Activity) string {
	what, outcome := a.Action, ""
	switch a.Action {
	case "consent.granted":
		return "Acesso autorizado"
	case "consent.revoked":
		return "Conexão encerrada " + map[string]string{"person": "por uma pessoa da loja", "application": "pelo aplicativo",
			"reused": "porque uma credencial foi usada duas vezes", "replaced": "por uma nova autorização"}[a.Outcome]
	}
	for _, t := range mcpTitles() {
		if t.Name == a.Action {
			what = t.Title
		}
	}
	switch a.Outcome {
	case "ok":
		outcome = "respondida"
	case mcpbusiness.CodeForbidden:
		outcome = "recusada: sem permissão"
	case mcpbusiness.CodePlanLimit:
		outcome = "recusada: fora do plano"
	case mcpbusiness.CodeInvalid:
		outcome = "recusada: pedido inválido"
	case mcpbusiness.CodeApproval, mcpbusiness.CodeExpired:
		outcome = "não feita: sem aprovação válida"
	case mcpbusiness.CodeConflict, mcpbusiness.CodeIdempotent:
		outcome = "não feita: os dados ou a chave não conferem"
	default:
		outcome = "sem resposta"
	}
	return what + ", " + outcome
}

var mcpTitles = sync.OnceValue(func() []*mcpbusiness.Tool { return mcpbusiness.With(true, true) })

// The consent pages have no script to ask the browser its zone: times are shown in the platform's.
var brasilia = func() *time.Location {
	if loc, err := time.LoadLocation("America/Sao_Paulo"); err == nil {
		return loc
	}
	return time.FixedZone("-03", -3*60*60)
}()

const (
	mcpPath      = "/mcp/business"
	commercePath = "/mcp/commerce"
	metadataPath = "/.well-known/oauth-protected-resource"
)

type assistants struct {
	*server
	issuer, resource string
	byToken          *identity.Limiter
}

func (s *server) registerMCP(mux comum.Mux) {
	a := &assistants{server: s, issuer: s.PublicURL, resource: s.PublicURL + mcpPath,
		byToken: identity.NewDurable(s.Pool, "oauth-token", 60, time.Minute)}
	on := os.Getenv("MC_FEATURE_MCP") == "on" && s.PublicURL != "" && s.Vault != nil
	var protocol http.Handler = http.NotFoundHandler()
	if on {
		protocol = mcpserver.New(mcpserver.Config{
			Pool: s.Pool, Vault: s.Vault, Log: s.Log, Resource: a.resource, Origin: s.PublicURL,
			MetadataURL: s.PublicURL + metadataPath + mcpPath,
			ClientIP:    comum.ClientIP,
			Decide:      s.answerOrder,
			RequestID:   func(r *http.Request) string { return comum.Info(r).ID },
			Seen: func(r *http.Request, tenantID, userID string) {
				i := comum.Info(r)
				i.TenantID, i.UserID = tenantID, userID
			},
		})
	}
	route := func(pattern string, h http.HandlerFunc) {
		if !on {
			h = http.NotFound
		}
		mux.HandleFunc(pattern, h)
	}
	route("POST "+mcpPath, protocol.ServeHTTP)
	route("GET "+metadataPath, a.resourceMetadata)
	route("GET "+metadataPath+mcpPath, a.resourceMetadata)
	route("GET /.well-known/oauth-authorization-server", a.serverMetadata)
	route("GET /oauth/authorize", a.authorize)
	route("POST /oauth/authorize", a.decide)
	route("POST /oauth/token", a.token)
	route("POST /oauth/revoke", a.revoke)
	route("GET /oauth/conexoes", a.connections)
	route("POST /oauth/conexoes", a.endConnection)
	file := func(name, kind string) http.HandlerFunc {
		return func(w http.ResponseWriter, _ *http.Request) {
			raw, _ := mcpFiles.ReadFile(name)
			w.Header().Set("Content-Type", kind+"; charset=utf-8")
			_, _ = w.Write(raw)
		}
	}
	// Commerce has no person and no credential, and its own switch.
	var public http.Handler = http.NotFoundHandler()
	selling := commerce.On() && s.PublicURL != "" && s.Vault != nil
	if selling {
		public = mcpserver.NewPublic(mcpserver.Config{Pool: s.Pool, Vault: s.Vault, Log: s.Log, Origin: s.PublicURL, ClientIP: comum.ClientIP})
	}
	mux.Handle("POST "+commercePath, public)
	acting := func(h http.HandlerFunc) http.HandlerFunc {
		if !mcpauth.Writing() {
			return http.NotFound
		}
		return h
	}
	route("GET /oauth/acoes/{id}", acting(a.action))
	route("POST /oauth/acoes/{id}", acting(a.decideAction))
	route("GET /oauth/estilo.css", file("mcp_pages.css", "text/css"))
	route("GET /oauth/hora.js", file("mcp_pages.js", "text/javascript"))
}

func (a *assistants) resourceMetadata(w http.ResponseWriter, _ *http.Request) {
	comum.WriteJSON(w, http.StatusOK, map[string]any{
		"resource": a.resource, "authorization_servers": []string{a.issuer}, "scopes_supported": mcpauth.ScopeNames(),
		"bearer_methods_supported": []string{"header"}, "resource_name": "Crie do Seu Jeito — sua loja",
	})
}

func (a *assistants) serverMetadata(w http.ResponseWriter, _ *http.Request) {
	comum.WriteJSON(w, http.StatusOK, map[string]any{
		"issuer": a.issuer, "authorization_endpoint": a.issuer + "/oauth/authorize", "token_endpoint": a.issuer + "/oauth/token",
		"revocation_endpoint": a.issuer + "/oauth/revoke", "response_types_supported": []string{"code"},
		"grant_types_supported": []string{"authorization_code", "refresh_token"}, "code_challenge_methods_supported": []string{"S256"},
		"token_endpoint_auth_methods_supported": []string{"none"}, "revocation_endpoint_auth_methods_supported": []string{"none"},
		"scopes_supported": mcpauth.ScopeNames(), "authorization_response_iss_parameter_supported": true,
	})
}

// request is an authorization request that may be answered to its redirect address.
type authRequest struct {
	Client                     mcpauth.Client
	Redirect, State, Challenge string
	Scopes                     []string
	params                     url.Values
}

// Query carries the request through the forms.
func (q authRequest) Fields() map[string]string {
	out := map[string]string{}
	for _, k := range []string{"response_type", "client_id", "redirect_uri", "scope", "state", "code_challenge", "code_challenge_method", "resource"} {
		if v := q.params.Get(k); v != "" {
			out[k] = v
		}
	}
	return out
}

type pageData struct {
	View    string // login, consent, connections, action or message
	Title   string
	Message string
	Problem string
	Request *authRequest
	Host    string // where the browser goes back to
	Email   string
	Shops   []mcpauth.Shop
	Shop    mcpauth.Shop
	Scopes  []mcpauth.Scope
	List    []mcpauth.Connection
	Trail   []mcpauth.Activity
	// Purposes are what a connection may be for.
	Purposes []mcpauth.Purpose
	// Writes says the consent asked includes changes; Action is the change to approve.
	Writes bool
	Action *mcpbusiness.Action
	Here   string // the action page's own address
}

func (a *assistants) page(w http.ResponseWriter, r *http.Request, status int, d pageData) {
	var body bytes.Buffer
	if err := mcpPages.ExecuteTemplate(&body, "page", d); err != nil {
		a.Fail(w, r, err)
		return
	}
	// The browser applies form-action to where a form's answer sends it, too.
	back := ""
	if d.Request != nil {
		if u, err := url.Parse(d.Request.Redirect); err == nil {
			back = " " + u.Scheme + "://" + u.Host
		}
	}
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; script-src 'self'; form-action 'self'"+back+"; base-uri 'none'; frame-ancestors 'none'")
	h.Set("Referrer-Policy", "same-origin")
	h.Set("X-Robots-Tag", "noindex, nofollow")
	w.WriteHeader(status)
	_, _ = w.Write(body.Bytes())
}

func (a *assistants) message(w http.ResponseWriter, r *http.Request, status int, title, text string) {
	a.page(w, r, status, pageData{View: "message", Title: title, Message: text})
}

// back sends the browser to the application with the answer.
func (a *assistants) back(w http.ResponseWriter, r *http.Request, redirect, state string, answer url.Values) {
	u, err := url.Parse(redirect)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	q := u.Query()
	for k, v := range answer {
		q[k] = v
	}
	if state != "" {
		q.Set("state", state)
	}
	q.Set("iss", a.issuer)
	u.RawQuery = q.Encode()
	w.Header().Set("Referrer-Policy", "no-referrer")
	http.Redirect(w, r, u.String(), http.StatusSeeOther)
}

// read checks an authorization request. Until the application and its address are known good, nothing is sent
// anywhere: the person is told here.
func (a *assistants) read(w http.ResponseWriter, r *http.Request, v url.Values) (authRequest, bool) {
	q := authRequest{Redirect: v.Get("redirect_uri"), State: v.Get("state"), Challenge: v.Get("code_challenge"), params: v}
	client, err := mcpauth.GetClient(r.Context(), a.Pool, v.Get("client_id"))
	if err != nil && !errors.Is(err, mcpauth.ErrClient) {
		a.Fail(w, r, err)
		return q, false
	}
	if err != nil || !client.AllowsRedirect(q.Redirect) || len(q.State) > 500 {
		a.message(w, r, http.StatusBadRequest, "Pedido de conexão inválido",
			"Este aplicativo não está registrado, ou o endereço de volta não é o registrado. Nada foi autorizado.")
		return q, false
	}
	q.Client = client
	refuse := func(code string) (authRequest, bool) {
		a.back(w, r, q.Redirect, q.State, url.Values{"error": {code}})
		return q, false
	}
	if v.Get("response_type") != "code" {
		return refuse("unsupported_response_type")
	}
	if v.Get("code_challenge_method") != "S256" || !mcpauth.ValidChallenge(q.Challenge) {
		return refuse("invalid_request")
	}
	if v.Get("resource") != a.resource {
		return refuse("invalid_target")
	}
	asked := strings.Fields(v.Get("scope"))
	for _, s := range mcpauth.Offered() {
		if len(asked) == 0 || slices.Contains(asked, s.Name) {
			q.Scopes = append(q.Scopes, s.Name)
		}
	}
	// An application reviewed for some permissions shows and gets only those (decision 0075).
	q.Scopes = client.Within(q.Scopes)
	if len(q.Scopes) == 0 {
		return refuse("invalid_scope")
	}
	return q, true
}

func (a *assistants) person(w http.ResponseWriter, r *http.Request) (identity.Person, bool, bool) {
	p, err := a.Identity.Person(r.Context(), sessionToken(r))
	if errors.Is(err, identity.ErrNoSession) {
		return p, false, true
	}
	if err != nil {
		a.Fail(w, r, err)
		return p, false, false
	}
	comum.Info(r).UserID = p.UserID
	return p, true, true
}

func (a *assistants) authorize(w http.ResponseWriter, r *http.Request) {
	q, ok := a.read(w, r, r.URL.Query())
	if !ok {
		return
	}
	p, signed, ok := a.person(w, r)
	switch {
	case !ok:
	case !signed:
		a.page(w, r, http.StatusOK, pageData{View: "login", Title: "Entre para conectar", Request: &q})
	default:
		a.consent(w, r, http.StatusOK, q, p, "")
	}
}

func (a *assistants) consent(w http.ResponseWriter, r *http.Request, status int, q authRequest, p identity.Person, problem string) {
	confirmed, err := mcpauth.EmailConfirmed(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if !confirmed {
		a.message(w, r, http.StatusForbidden, "Confirme seu e-mail primeiro",
			"Para conectar um assistente, o e-mail da conta precisa estar confirmado. Na tela de entrada do painel, use \"Esqueci minha senha\": o link enviado ao seu e-mail confirma o endereço. Depois, tente conectar de novo.")
		return
	}
	shops, err := mcpauth.Shops(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if len(shops) == 0 {
		a.message(w, r, http.StatusForbidden, "Sem loja para conectar", "Só quem é dono ou atende uma loja ativa pode conectar um assistente.")
		return
	}
	var scopes []mcpauth.Scope
	for _, s := range mcpauth.Scopes {
		if slices.Contains(q.Scopes, s.Name) {
			scopes = append(scopes, s)
		}
	}
	host := q.Redirect
	if u, err := url.Parse(q.Redirect); err == nil {
		host = u.Host
	}
	a.page(w, r, status, pageData{View: "consent", Title: "Autorizar acesso", Problem: problem, Request: &q, Host: host,
		Email: p.Email, Shops: shops, Scopes: scopes, Purposes: mcpauth.Purposes,
		Writes: slices.ContainsFunc(scopes, func(s mcpauth.Scope) bool { return s.Write })})
}

// form reads a small form body.
func form(w http.ResponseWriter, r *http.Request) bool {
	t, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
	if err != nil || t != "application/x-www-form-urlencoded" {
		return false
	}
	r.Body = http.MaxBytesReader(w, r.Body, 8<<10)
	return r.ParseForm() == nil
}

// attempt counts a password attempt with the same limits as signing in to the panel.
func (a *assistants) attempt(r *http.Request, email string) (string, bool) {
	ip := comum.ClientIP(r)
	key := ip + "|" + strings.ToLower(strings.TrimSpace(email))
	return key, a.ByIP.Allow(ip) && a.ByLogin.Allow(key)
}

const tooMany = "Muitas tentativas. Aguarde alguns minutos."

// signIn opens the panel's own session from the form of one of these pages.
func (a *assistants) signIn(w http.ResponseWriter, r *http.Request) (problem string, ok bool) {
	email := r.PostForm.Get("email")
	key, allowed := a.attempt(r, email)
	if !allowed {
		return tooMany, true
	}
	token, _, err := a.Identity.Login(r.Context(), email, r.PostForm.Get("password"))
	if errors.Is(err, identity.ErrCredentials) {
		return "E-mail ou senha incorretos.", true
	}
	if err != nil {
		a.Fail(w, r, err)
		return "", false
	}
	a.ByLogin.Reset(key)
	setCookie(w, token, int(identity.SessionTTL.Seconds()))
	return "", true
}

func (a *assistants) decide(w http.ResponseWriter, r *http.Request) {
	if !form(w, r) {
		a.message(w, r, http.StatusBadRequest, "Pedido inválido", "Volte ao aplicativo e tente conectar de novo.")
		return
	}
	q, ok := a.read(w, r, r.PostForm)
	if !ok {
		return
	}
	again := "/oauth/authorize?" + func() string {
		v := url.Values{}
		for k, x := range q.Fields() {
			v.Set(k, x)
		}
		return v.Encode()
	}()
	if r.PostForm.Get("step") == "login" {
		problem, ok := a.signIn(w, r)
		switch {
		case !ok:
		case problem != "":
			a.page(w, r, http.StatusUnauthorized, pageData{View: "login", Title: "Entre para conectar", Request: &q, Problem: problem})
		default:
			http.Redirect(w, r, again, http.StatusSeeOther)
		}
		return
	}
	p, signed, ok := a.person(w, r)
	if !ok {
		return
	}
	if !signed {
		http.Redirect(w, r, again, http.StatusSeeOther)
		return
	}
	if r.PostForm.Get("decision") != "allow" {
		a.back(w, r, q.Redirect, q.State, url.Values{"error": {"access_denied"}})
		return
	}
	chosen := r.PostForm["allow"]
	chosen = slices.DeleteFunc(slices.Clone(chosen), func(s string) bool { return !slices.Contains(q.Scopes, s) })
	if len(chosen) == 0 {
		a.consent(w, r, http.StatusUnprocessableEntity, q, p, "Marque ao menos uma permissão, ou negue o pedido.")
		return
	}
	// The password again: what is being given outlives this session.
	key, allowed := a.attempt(r, p.Email)
	if !allowed {
		a.consent(w, r, http.StatusTooManyRequests, q, p, tooMany)
		return
	}
	right, err := a.Identity.CheckPasswordOf(r.Context(), p.UserID, r.PostForm.Get("password"))
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if !right {
		a.consent(w, r, http.StatusUnauthorized, q, p, "Senha incorreta.")
		return
	}
	a.ByLogin.Reset(key)
	confirmed, err := mcpauth.EmailConfirmed(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if !confirmed {
		a.consent(w, r, http.StatusForbidden, q, p, "")
		return
	}
	shop := r.PostForm.Get("shop")
	shops, err := mcpauth.Shops(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if !slices.ContainsFunc(shops, func(s mcpauth.Shop) bool { return s.ID == shop }) {
		a.consent(w, r, http.StatusForbidden, q, p, "Escolha uma das suas lojas.")
		return
	}
	purpose, known := mcpauth.PurposeNamed(r.PostForm.Get("purpose"))
	if !known || len(purpose.Within(chosen)) == 0 {
		a.consent(w, r, http.StatusUnprocessableEntity, q, p, "Nenhuma permissão marcada serve para esta finalidade.")
		return
	}
	code, _, err := mcpauth.Open(r.Context(), a.Pool, mcpauth.Consent{UserID: p.UserID, TenantID: shop, Client: q.Client,
		Scopes: chosen, Resource: a.resource, Redirect: q.Redirect, Challenge: q.Challenge, Purpose: purpose.Name})
	switch {
	case errors.Is(err, mcpauth.ErrDenied):
		a.consent(w, r, http.StatusForbidden, q, p, "Esta loja não permite a conexão agora: verifique o plano e o seu perfil.")
		return
	case errors.Is(err, mcpauth.ErrDisabled):
		a.back(w, r, q.Redirect, q.State, url.Values{"error": {"temporarily_unavailable"}})
		return
	case err != nil:
		a.Fail(w, r, err)
		return
	}
	comum.Info(r).TenantID = shop
	a.back(w, r, q.Redirect, q.State, url.Values{"code": {code}})
}

func oauthError(w http.ResponseWriter, status int, code string) {
	comum.WriteJSON(w, status, map[string]string{"error": code})
}

func (a *assistants) token(w http.ResponseWriter, r *http.Request) {
	if !a.byToken.Allow(comum.ClientIP(r)) {
		w.Header().Set("Retry-After", "60")
		oauthError(w, http.StatusTooManyRequests, "temporarily_unavailable")
		return
	}
	if !form(w, r) {
		oauthError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	f := r.PostForm
	client, err := mcpauth.GetClient(r.Context(), a.Pool, f.Get("client_id"))
	if errors.Is(err, mcpauth.ErrClient) {
		oauthError(w, http.StatusUnauthorized, "invalid_client")
		return
	}
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	resource := f.Get("resource")
	if resource != "" && resource != a.resource {
		oauthError(w, http.StatusBadRequest, "invalid_target")
		return
	}
	var t mcpauth.Tokens
	switch f.Get("grant_type") {
	case "authorization_code":
		t, err = mcpauth.Exchange(r.Context(), a.Pool, f.Get("code"), client.ID, f.Get("redirect_uri"), f.Get("code_verifier"), resource)
	case "refresh_token":
		t, err = mcpauth.Refresh(r.Context(), a.Pool, f.Get("refresh_token"), client.ID, resource)
	default:
		oauthError(w, http.StatusBadRequest, "unsupported_grant_type")
		return
	}
	if errors.Is(err, mcpauth.ErrGrant) || errors.Is(err, mcpauth.ErrDenied) {
		oauthError(w, http.StatusBadRequest, "invalid_grant")
		return
	}
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	w.Header().Set("Pragma", "no-cache")
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]any{"access_token": t.Access, "token_type": "Bearer", "expires_in": t.ExpiresIn,
		"refresh_token": t.Refresh, "scope": strings.Join(t.Scopes, " ")})
}

func (a *assistants) revoke(w http.ResponseWriter, r *http.Request) {
	if !a.byToken.Allow(comum.ClientIP(r)) {
		oauthError(w, http.StatusTooManyRequests, "temporarily_unavailable")
		return
	}
	if !form(w, r) || r.PostForm.Get("token") == "" {
		oauthError(w, http.StatusBadRequest, "invalid_request")
		return
	}
	if err := mcpauth.RevokeToken(r.Context(), a.Pool, r.PostForm.Get("token"), r.PostForm.Get("client_id")); err != nil {
		a.Fail(w, r, err)
		return
	}
	w.WriteHeader(http.StatusOK)
}

func (a *assistants) connections(w http.ResponseWriter, r *http.Request) {
	p, signed, ok := a.person(w, r)
	if !ok {
		return
	}
	if !signed {
		a.page(w, r, http.StatusOK, pageData{View: "login", Title: "Assistentes conectados"})
		return
	}
	shops, err := mcpauth.Shops(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if len(shops) == 0 {
		a.message(w, r, http.StatusForbidden, "Sem loja", "Só quem é dono ou atende uma loja ativa vê as conexões.")
		return
	}
	shop := shops[0]
	for _, s := range shops {
		if s.ID == r.URL.Query().Get("loja") {
			shop = s
		}
	}
	comum.Info(r).TenantID = shop.ID
	list, trail, err := mcpauth.Connections(r.Context(), a.Pool, p.UserID, shop.ID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	a.page(w, r, http.StatusOK, pageData{View: "connections", Title: "Assistentes conectados", Email: p.Email, Shops: shops,
		Shop: shop, List: list, Trail: trail})
}

func (a *assistants) endConnection(w http.ResponseWriter, r *http.Request) {
	if !form(w, r) {
		a.message(w, r, http.StatusBadRequest, "Pedido inválido", "Volte e tente de novo.")
		return
	}
	if r.PostForm.Get("step") == "login" {
		problem, ok := a.signIn(w, r)
		switch {
		case !ok:
		case problem != "":
			a.page(w, r, http.StatusUnauthorized, pageData{View: "login", Title: "Assistentes conectados", Problem: problem})
		default:
			http.Redirect(w, r, "/oauth/conexoes", http.StatusSeeOther)
		}
		return
	}
	p, signed, ok := a.person(w, r)
	if !ok {
		return
	}
	if !signed {
		http.Redirect(w, r, "/oauth/conexoes", http.StatusSeeOther)
		return
	}
	shop := r.PostForm.Get("shop")
	shops, err := mcpauth.Shops(r.Context(), a.Pool, p.UserID)
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	if !slices.ContainsFunc(shops, func(s mcpauth.Shop) bool { return s.ID == shop }) {
		a.message(w, r, http.StatusForbidden, "Sem acesso", "Você não tem acesso a esta loja.")
		return
	}
	comum.Info(r).TenantID = shop
	err = mcpauth.Revoke(r.Context(), a.Pool, p.UserID, shop, r.PostForm.Get("grant"))
	if errors.Is(err, mcpauth.ErrNotFound) {
		a.message(w, r, http.StatusNotFound, "Conexão não encontrada", "Ela pode já ter sido encerrada.")
		return
	}
	if err != nil {
		a.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, "/oauth/conexoes?"+url.Values{"loja": {shop}}.Encode(), http.StatusSeeOther)
}
