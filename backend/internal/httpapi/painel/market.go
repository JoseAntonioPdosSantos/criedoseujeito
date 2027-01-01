package painel

// The demand of a city in aggregates (decision 0074), for the owner: a server page without script and its export.

import (
	"embed"
	"errors"
	"html/template"
	"net/http"
	"net/url"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/intelligence"
	"criedoseujeito/api/internal/plans"
)

//go:embed market_page.html
var marketFile embed.FS

var marketPages = template.Must(template.New("").Funcs(template.FuncMap{"label": intelligence.Label}).ParseFS(marketFile, "market_page.html"))

// Each shop asks a bounded number of times.
var marketReads, marketExports = identity.NewLimiter(60, time.Hour), identity.NewLimiter(6, 24*time.Hour)

var marketTitles = []struct{ Kind, Title string }{
	{intelligence.Search, "Buscas por categoria"}, {intelligence.Gap, "Buscas sem nenhuma opção"},
	{intelligence.Budget, "Orçamento informado nas buscas"}, {intelligence.Orders, "Encomendas confirmadas das lojas participantes"},
}

func (s *server) marketOwner(w http.ResponseWriter, r *http.Request) (identity.Principal, bool) {
	if !feature.On(r.Context(), s.Pool, feature.Intelligence) {
		notFound(w, r)
		return identity.Principal{}, false
	}
	p, ok := s.pageOf(w, r, identity.RoleOwner)
	if !ok {
		return p, false
	}
	current, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return p, false
	}
	if !current.Includes(intelligence.Included) {
		comum.Problem(w, r, http.StatusForbidden, "PLAN_LIMIT", "O seu plano não inclui os relatórios de demanda.")
		return p, false
	}
	return p, true
}

func marketQuery(r *http.Request) intelligence.Query {
	v := r.URL.Query()
	months, err := strconv.Atoi(v.Get("meses"))
	if err != nil || months < 1 || months > intelligence.MaxMonths {
		months = 6
	}
	return intelligence.Query{City: v.Get("cidade"), UF: v.Get("uf"), Months: months}
}

type marketBlock struct {
	Title string
	Cells []intelligence.Cell
}

func (s *server) showMarket(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	q := marketQuery(r)
	view := map[string]any{"Action": pageAction("/painel/mercado", p), "Shop": p.TenantID, "Method": intelligence.Method, "City": q.City, "UF": q.UF}
	status := http.StatusOK
	if q.City != "" && !marketReads.Allow(p.TenantID) {
		comum.TooMany(w, r, "Muitas consultas em pouco tempo. Aguarde um pouco.")
		return
	}
	err := db.ReadTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		if view["Joined"], err = intelligence.Joined(r.Context(), tx); err != nil || q.City == "" {
			return err
		}
		report, err := intelligence.Read(r.Context(), tx, q, time.Now())
		if errors.Is(err, intelligence.ErrCity) {
			status, view["Problem"] = http.StatusUnprocessableEntity, "Informe a cidade e o estado (duas letras)."
			return nil
		}
		blocks := []marketBlock{}
		for _, t := range marketTitles {
			b := marketBlock{Title: t.Title}
			for _, c := range report.Cells {
				if c.Kind == t.Kind {
					b.Cells = append(b.Cells, c)
				}
			}
			blocks = append(blocks, b)
		}
		view["Report"], view["Blocks"] = report, blocks
		view["Export"] = "/painel/mercado/demanda.csv?" + url.Values{"loja": {p.TenantID}, "cidade": {q.City}, "uf": {q.UF}, "meses": {strconv.Itoa(q.Months)}}.Encode()
		return err
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	s.render(w, r, marketPages, "market", status, view)
}

func (s *server) marketPage(w http.ResponseWriter, r *http.Request) {
	if p, ok := s.marketOwner(w, r); ok {
		s.showMarket(w, r, p)
	}
}

func (s *server) marketAction(w http.ResponseWriter, r *http.Request) {
	p, ok := s.marketOwner(w, r)
	if !ok {
		return
	}
	if !form(w, r) {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Pedido inválido")
		return
	}
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		return intelligence.Join(r.Context(), tx, p.UserID, r.PostForm.Get("action") == "join")
	})
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	http.Redirect(w, r, pageAction("/painel/mercado", p), http.StatusSeeOther)
}

func (s *server) marketExport(w http.ResponseWriter, r *http.Request) {
	p, ok := s.marketOwner(w, r)
	if !ok {
		return
	}
	current, err := plans.Of(r.Context(), s.Pool, p.TenantID)
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	if !current.Includes(func(f plans.Features) bool { return f.Export }) {
		comum.Problem(w, r, http.StatusForbidden, "PLAN_LIMIT", "O seu plano não inclui exportação.")
		return
	}
	if !marketExports.Allow(p.TenantID) {
		comum.TooMany(w, r, "O limite de exportações de hoje acabou.")
		return
	}
	var report intelligence.Report
	err = db.ReadTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		report, err = intelligence.Read(r.Context(), tx, marketQuery(r), time.Now())
		return err
	})
	if errors.Is(err, intelligence.ErrCity) {
		comum.Problem(w, r, http.StatusBadRequest, "VALIDATION_ERROR", "Informe a cidade e o estado.")
		return
	}
	if err != nil {
		s.Fail(w, r, err)
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	w.Header().Set("Content-Disposition", `attachment; filename="demanda.csv"`)
	w.Header().Set("Cache-Control", "no-store")
	_, _ = w.Write([]byte(intelligence.CSV(report)))
}

func (s *server) registerMarket(mux comum.Mux) {
	mux.HandleFunc("GET /painel/mercado", s.marketPage)
	mux.HandleFunc("POST /painel/mercado", s.marketAction)
	mux.HandleFunc("GET /painel/mercado/demanda.csv", s.marketExport)
}
