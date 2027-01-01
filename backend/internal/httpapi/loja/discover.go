package loja

// The public search between shops (decision 0067) and the central shop window over it (decision 0080): a page that
// works without script, and the same search as JSON. It exists only where MC_FEATURE_DISCOVER=on, needs no sign-in
// and keeps nothing about who searches (what is counted, where turned on, is in signal.go). The page's script only
// folds the filters on a phone and talks to the favorites of the person's own account (decision 0068).

import (
	"embed"
	"errors"
	"html/template"
	"maps"
	"net/http"
	"net/url"
	"slices"
	"strconv"
	"strings"
	"time"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

//go:embed discover_page.html discover_page.css discover_page.js
var discoverFiles embed.FS

var discoverPage = template.Must(template.New("").Funcs(template.FuncMap{
	"reais": func(v any) string {
		switch n := v.(type) {
		case *int64:
			return discover.Reais(*n)
		case int64:
			return discover.Reais(n)
		}
		return ""
	},
	"isFree": func(v *bool) bool { return *v },
	"date":   discover.Date,
	"join":   func(v []string) string { return strings.Join(v, ", ") },
	"count": func(n int, one, many string) string {
		if n == 1 {
			return "1 " + one
		}
		return strconv.Itoa(n) + " " + many
	},
	"rating": func(v float64) string {
		return strings.Replace(strconv.FormatFloat(v, 'f', 1, 64), ".", ",", 1)
	},
}).ParseFS(discoverFiles, "discover_page.html"))

// searchQuery reads a search from the address; the names are the ones of the page's form.
func searchQuery(v url.Values) (discover.Query, error) {
	q := discover.Query{City: v.Get("cidade"), State: v.Get("uf"), District: v.Get("bairro"), Date: v.Get("data"), Text: v.Get("texto"),
		Category: v.Get("categoria"), Modality: v.Get("modalidade"), Avoid: v["evitar"], Cursor: v.Get("cursor"),
		OnRequest: v.Get("sob_consulta") != "", Customizable: v.Get("personalizavel") != ""}
	number := func(name string) (*float64, error) {
		s := strings.ReplaceAll(strings.TrimSpace(v.Get(name)), ",", ".")
		if s == "" {
			return nil, nil
		}
		n, err := strconv.ParseFloat(s, 64)
		if err != nil {
			return nil, &discover.FieldError{Field: name, Message: "Use um número."}
		}
		return &n, nil
	}
	var err error
	if q.Latitude, err = number("lat"); err != nil {
		return q, err
	}
	if q.Longitude, err = number("lon"); err != nil {
		return q, err
	}
	budget, err := number("orcamento")
	if err != nil {
		return q, err
	}
	if budget != nil {
		cents := int64(*budget*100 + 0.5)
		if !(*budget > 0 && *budget <= 1_000_000) {
			return q, &discover.FieldError{Field: "orcamento", Message: "Informe um valor positivo."}
		}
		q.BudgetCents = &cents
	}
	if s := v.Get("limite"); s != "" {
		if q.Limit, err = strconv.Atoi(s); err != nil {
			return q, &discover.FieldError{Field: "limite", Message: "Use um número."}
		}
	}
	return q, nil
}

func (s *server) search(r *http.Request) (discover.Page, error) {
	q, err := searchQuery(r.URL.Query())
	if err != nil {
		return discover.Page{Results: []discover.Result{}}, err
	}
	page, err := discover.Search(r.Context(), s.Pool, q, time.Now())
	if err == nil {
		s.signal(r, q, page)
	}
	return page, err
}

func (s *server) discoverAPI(w http.ResponseWriter, r *http.Request) {
	page, err := s.search(r)
	var field *discover.FieldError
	switch {
	case errors.As(err, &field):
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Dados inválidos",
			map[string]string{"field": field.Field, "message": field.Message})
	case err != nil:
		s.Fail(w, r, err)
	default:
		w.Header().Set("Cache-Control", "no-store")
		comum.WriteJSON(w, http.StatusOK, map[string]any{"criterios": discover.Criteria, "resultados": page.Results, "total": page.Total,
			"proximo_cursor": page.Next, "parcial": page.Partial})
	}
}

// pagedProducts is how many cards a page of the shop window holds, when the address does not say.
const pagedProducts = 24

// choice is a link of the page that changes one thing of the search.
type choice struct {
	Name, URL, Photo string
	Current          bool
}

// with is the address of the page with one parameter changed, back on the first page.
func with(v url.Values, name, value string) string {
	n := url.Values{}
	for k, values := range v {
		for _, x := range values {
			if x != "" && k != "cursor" && k != name {
				n.Add(k, x)
			}
		}
	}
	if value != "" {
		n.Set(name, value)
	}
	if len(n) == 0 {
		return "/encontre"
	}
	return "/encontre?" + n.Encode()
}

func (s *server) discoverHTML(w http.ResponseWriter, r *http.Request) {
	v := r.URL.Query()
	stores := v.Get("ver") == "lojas"
	status, problem := http.StatusOK, ""
	window := discover.Window{}
	q, err := searchQuery(v)
	if err == nil {
		// The shop window opens before a city is chosen.
		q.Anywhere = true
		if q.Limit == 0 {
			q.Limit = pagedProducts
		}
		window, err = discover.Browse(r.Context(), s.Pool, q, !stores, time.Now())
	}
	var field *discover.FieldError
	switch {
	case errors.As(err, &field):
		status, problem = http.StatusUnprocessableEntity, field.Message
	case err != nil:
		s.Log.Error("search page", "requestId", comum.Info(r).ID, "error", err)
		status, problem = http.StatusInternalServerError, "Não foi possível buscar agora. Seus filtros continuam no endereço: tente de novo."
	case strings.TrimSpace(q.City) != "":
		s.signal(r, q, discover.Page{Total: window.Total})
	}

	type allergen struct {
		Key     string
		Checked bool
	}
	avoid := []allergen{}
	for _, a := range catalog.Allergens {
		avoid = append(avoid, allergen{a, slices.Contains(v["evitar"], a)})
	}
	current := discover.Fold(v.Get("categoria"))
	categories := []choice{}
	for _, c := range window.Categories {
		photo := ""
		if c.PhotoID != "" {
			photo = "/api/v1/public/shops/" + url.PathEscape(c.PhotoSlug) + "/products/" + url.PathEscape(c.PhotoID) + "/photo"
		}
		categories = append(categories, choice{c.Name, with(v, "categoria", c.Name) + "#resultados", photo, discover.Fold(c.Name) == current})
	}
	// The landing: nothing was asked yet, apart from which of the two views.
	landing := problem == "" && !slices.ContainsFunc(slices.Collect(maps.Keys(v)), func(k string) bool { return k != "ver" && v.Get(k) != "" })
	hero := []discover.Offer{}
	for _, o := range window.Offers {
		if o.Product.HasPhoto && len(hero) < 3 {
			hero = append(hero, o)
		}
	}
	heading := "Criações para descobrir"
	switch {
	case strings.TrimSpace(v.Get("texto")) != "":
		heading = "Resultados para “" + strings.TrimSpace(v.Get("texto")) + "”"
	case stores:
		heading = "Lojas para descobrir"
	case current != "":
		heading = strings.TrimSpace(v.Get("categoria"))
	}
	next := ""
	if window.Next != "" {
		n := r.URL.Query()
		n.Set("cursor", window.Next)
		next = "/encontre?" + n.Encode() + "#resultados"
	}
	values := map[string]string{}
	for _, name := range []string{"cidade", "uf", "bairro", "data", "texto", "categoria", "orcamento", "modalidade", "sob_consulta", "personalizavel"} {
		values[name] = v.Get(name)
	}
	data := map[string]any{"Q": values, "Avoid": avoid, "Avoiding": len(v["evitar"]) > 0, "Stores": stores, "Window": window,
		"Categories": categories, "AllURL": with(v, "categoria", "") + "#resultados", "AllCurrent": current == "",
		"ProductsURL": with(v, "ver", "") + "#resultados", "StoresURL": with(v, "ver", "lojas") + "#resultados",
		"Landing": landing, "Hero": hero, "Heading": heading, "Next": next, "First": v.Get("cursor") != "", "FirstURL": with(v, "", "") + "#resultados",
		"Problem": problem, "Retry": r.URL.RequestURI(), "Criteria": discover.Criteria, "ProductCriteria": discover.ProductCriteria,
		"Personal": feature.On(r.Context(), s.Pool, feature.Personal)}

	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self'; "+
		"font-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
	h.Set("Referrer-Policy", "no-referrer")
	// What someone searched is not for indexes.
	if len(v) > 0 {
		h.Set("X-Robots-Tag", "noindex")
	}
	w.WriteHeader(status)
	if err := discoverPage.ExecuteTemplate(w, "page", data); err != nil {
		s.Log.Error("search page", "requestId", comum.Info(r).ID, "error", err)
	}
}

func (s *server) registerDiscover(mux comum.Mux) {
	on := discover.On()
	// One search reads many shops, so each address has fewer than the shop pages.
	limit := identity.NewLimiter(120, 15*time.Minute)
	route := func(pattern string, fn http.HandlerFunc) {
		mux.HandleFunc(pattern, func(w http.ResponseWriter, r *http.Request) {
			switch {
			case !on:
				comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			case !limit.Allow(comum.ClientIP(r)):
				comum.TooMany(w, r, "Muitas buscas em pouco tempo. Aguarde um pouco e tente de novo.")
			default:
				fn(w, r)
			}
		})
	}
	route("GET /encontre", s.discoverHTML)
	route("GET /api/v1/public/discover", s.discoverAPI)
	file := func(address, name, contentType string) {
		mux.HandleFunc(address, func(w http.ResponseWriter, r *http.Request) {
			if !on {
				comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
				return
			}
			raw, _ := discoverFiles.ReadFile(name)
			w.Header().Set("Content-Type", contentType)
			_, _ = w.Write(raw)
		})
	}
	file("GET /encontre/estilo.css", "discover_page.css", "text/css; charset=utf-8")
	file("GET /encontre/vitrine.js", "discover_page.js", "text/javascript; charset=utf-8")
}
