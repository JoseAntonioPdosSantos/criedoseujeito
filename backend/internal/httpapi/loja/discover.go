package loja

// The public search between shops (decision 0067): a page with no script and the same search as JSON. It exists
// only where MC_FEATURE_DISCOVER=on, needs no sign-in and keeps nothing about who searches (what is counted, where
// turned on, is in signal.go).

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
)

//go:embed discover_page.html discover_page.css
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
	"rating": func(v float64) string {
		return strings.Replace(strconv.FormatFloat(v, 'f', 1, 64), ".", ",", 1)
	},
}).ParseFS(discoverFiles, "discover_page.html"))

// searchQuery reads a search from the address; the names are the ones of the page's form.
func searchQuery(v url.Values) (discover.Query, error) {
	q := discover.Query{City: v.Get("cidade"), State: v.Get("uf"), District: v.Get("bairro"), Date: v.Get("data"), Text: v.Get("texto"),
		Category: v.Get("categoria"), Modality: v.Get("modalidade"), Avoid: v["evitar"], Cursor: v.Get("cursor")}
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

func (s *server) discoverHTML(w http.ResponseWriter, r *http.Request) {
	v := r.URL.Query()
	status, problem := http.StatusOK, ""
	page := discover.Page{}
	searched := strings.TrimSpace(v.Get("cidade")) != ""
	if searched {
		var err error
		page, err = s.search(r)
		var field *discover.FieldError
		switch {
		case errors.As(err, &field):
			status, problem, searched = http.StatusUnprocessableEntity, field.Message, false
		case err != nil:
			s.Fail(w, r, err)
			return
		}
	}
	type allergen struct {
		Key     string
		Checked bool
	}
	avoid := []allergen{}
	for _, a := range catalog.Allergens {
		checked := false
		for _, x := range v["evitar"] {
			checked = checked || x == a
		}
		avoid = append(avoid, allergen{a, checked})
	}
	next := ""
	if page.Next != "" {
		n := r.URL.Query()
		n.Set("cursor", page.Next)
		next = "/encontre?" + n.Encode()
	}
	h := w.Header()
	h.Set("Content-Type", "text/html; charset=utf-8")
	h.Set("Cache-Control", "no-store")
	h.Set("Content-Security-Policy", "default-src 'none'; style-src 'self'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
	// What someone searched is not for indexes.
	if len(v) > 0 {
		h.Set("X-Robots-Tag", "noindex")
		h.Set("Referrer-Policy", "no-referrer")
	}
	w.WriteHeader(status)
	if err := discoverPage.ExecuteTemplate(w, "page", map[string]any{"Q": map[string]string{"cidade": v.Get("cidade"), "uf": v.Get("uf"),
		"bairro": v.Get("bairro"), "data": v.Get("data"), "texto": v.Get("texto"), "orcamento": v.Get("orcamento"), "modalidade": v.Get("modalidade")},
		"Avoid": avoid, "Searched": searched, "Page": page, "Next": next, "Problem": problem, "Criteria": discover.Criteria}); err != nil {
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
	mux.HandleFunc("GET /encontre/estilo.css", func(w http.ResponseWriter, r *http.Request) {
		if !on {
			comum.Problem(w, r, http.StatusNotFound, "NOT_FOUND", "Não encontrado")
			return
		}
		raw, _ := discoverFiles.ReadFile("discover_page.css")
		w.Header().Set("Content-Type", "text/css; charset=utf-8")
		_, _ = w.Write(raw)
	})
}
