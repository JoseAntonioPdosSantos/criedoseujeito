package painel

// The shop's side of the search between shops (decision 0067): the opt-in, what is missing to be listed and what
// the public would read. Only the owner, and only where MC_FEATURE_DISCOVER=on; elsewhere the routes do not exist.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"net/url"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

//go:embed discover_page.html
var discoverFile embed.FS

var discoverPage = template.Must(template.New("").Funcs(template.FuncMap{
	"coordinate": func(v *float64) string {
		if v == nil {
			return ""
		}
		return strconv.FormatFloat(*v, 'f', 2, 64)
	},
}).ParseFS(discoverFile, "discover_page.html"))

type discoveryView struct {
	Profile discover.Profile `json:"profile"`
	Status  discover.Status  `json:"status"`
	// Preview is what the public reads of the shop, as it would be listed.
	Shop     discover.Shop      `json:"shop"`
	Products []discover.Product `json:"products"`
}

func (s *server) discovery(r *http.Request, p identity.Principal) (v discoveryView, err error) {
	err = db.ReadTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		l, st, err := discover.Load(r.Context(), tx)
		v = discoveryView{l.Profile, st, l.Shop, l.Products}
		return err
	})
	return v, err
}

func (s *server) saveDiscovery(r *http.Request, p identity.Principal, in discover.Profile) error {
	return s.shopTx(r, p, "DISCOVERY_UPDATED", func(tx pgx.Tx) error {
		_, err := discover.Save(r.Context(), tx, p.UserID, in)
		return err
	})
}

func (s *server) getDiscovery(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	v, err := s.discovery(r, p)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, v)
}

func (s *server) putDiscovery(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in discover.Profile
	if !comum.Decode(w, r, &in) {
		return
	}
	err := s.saveDiscovery(r, p, in)
	var field *discover.FieldError
	if errors.As(err, &field) {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos",
			map[string]string{"field": field.Field, "message": field.Message})
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.getDiscovery(w, r, p)
}

// discoveryOwner is the owner of the page's shop, or the answer already sent.
func (s *server) discoveryOwner(w http.ResponseWriter, r *http.Request) (identity.Principal, bool) {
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
	case p.Role != identity.RoleOwner:
		comum.Problem(w, r, http.StatusForbidden, "FORBIDDEN", "Seu perfil não permite esta ação")
		return p, false
	}
	i := comum.Info(r)
	i.TenantID, i.UserID = p.TenantID, p.UserID
	return p, true
}

func (s *server) showDiscovery(w http.ResponseWriter, r *http.Request, p identity.Principal, status int, problem string) {
	v, err := s.discovery(r, p)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
	h.Set("X-Robots-Tag", "noindex, nofollow")
	w.WriteHeader(status)
	if err := discoverPage.ExecuteTemplate(w, "page", map[string]any{"V": v, "Problem": problem, "Saved": r.URL.Query().Get("salvo") != "",
		"Action": "/painel/descoberta?" + url.Values{"loja": {p.TenantID}}.Encode(),
		"States": map[string]string{discover.Off: "Fora da busca", discover.Pending: "Aderiu, falta completar", discover.Eligible: "Aparece na busca",
			discover.Ineligible: "Não aparece agora", discover.Blocked: "Retirada pela plataforma"}}); err != nil {
		s.Log.Error("discovery page", "requestId", comum.Info(r).ID, "error", err)
	}
}

func (s *server) discoveryPage(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.discoveryOwner(w, r); ok {
		s.showDiscovery(w, r, p, http.StatusOK, "")
	}
}

func (s *server) discoveryForm(w http.ResponseWriter, r *http.Request) {
	p, ok := s.discoveryOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		s.showDiscovery(w, r, p, http.StatusBadRequest, "Pedido inválido.")
		return
	}
	f := r.PostForm
	in := discover.Profile{OptedIn: f.Get("action") != "leave", Pickup: f.Get("pickup") != "", Delivery: f.Get("delivery") != "",
		IBGECode: f.Get("ibgeCode")}
	number := func(name string) (*float64, bool) {
		v := strings.ReplaceAll(strings.TrimSpace(f.Get(name)), ",", ".")
		if v == "" {
			return nil, true
		}
		n, err := strconv.ParseFloat(v, 64)
		return &n, err == nil
	}
	lat, latOK := number("latitude")
	lon, lonOK := number("longitude")
	radius, radiusOK := number("radiusKm")
	if !latOK || !lonOK || !radiusOK {
		s.showDiscovery(w, r, p, http.StatusUnprocessableEntity, "Use números no raio e nas coordenadas.")
		return
	}
	in.Latitude, in.Longitude = lat, lon
	if radius != nil {
		in.RadiusKm = int(*radius)
	}
	if f.Get("action") == "leave" {
		// Leaving keeps what was filled in.
		current, err := s.discovery(r, p)
		if err != nil {
			s.Fail(w, r, err)
			return
		}
		in = current.Profile
		in.OptedIn = false
	}
	err := s.saveDiscovery(r, p, in)
	var field *discover.FieldError
	if errors.As(err, &field) {
		s.showDiscovery(w, r, p, http.StatusUnprocessableEntity, field.Message)
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, "/painel/descoberta?"+url.Values{"loja": {p.TenantID}, "salvo": {"1"}}.Encode(), http.StatusSeeOther)
}

func (s *server) registerDiscover(mux comum.Mux) {
	on := discover.On()
	route := func(pattern string, h http.Handler) {
		if !on {
			h = http.NotFoundHandler()
		}
		mux.Handle(pattern, h)
	}
	route("GET /api/v1/shop/discovery", s.staff(s.getDiscovery, identity.RoleOwner))
	route("PUT /api/v1/shop/discovery", s.staff(s.putDiscovery, identity.RoleOwner))
	route("GET /painel/descoberta", http.HandlerFunc(s.discoveryPage))
	route("POST /painel/descoberta", http.HandlerFunc(s.discoveryForm))
	route("GET /painel/descoberta.css", http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		raw, _ := mcpFiles.ReadFile("mcp_pages.css")
		w.Header().Set("Content-Type", "text/css; charset=utf-8")
		_, _ = w.Write(raw)
	}))
}
