// Package intelligence is the aggregated demand of a city (decision 0074): how often people looked for a kind of
// thing, how often nothing was found, which budgets they declared and how many confirmed orders the shops that take
// part had. Only closed months are compiled, once, and only cells past the thresholds are kept, so asking again or
// asking differently tells nothing more. No total is published, and no number is of one shop.
package intelligence

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/plans"
)

// The thresholds. A cell below any of them does not exist.
const (
	MinEvents     = 30
	MinBusinesses = 5
	round         = 10
	// MaxMonths is how far back a report goes.
	MaxMonths = 12
)

// Kinds of cell.
const (
	Search = "SEARCH"
	Gap    = "GAP"
	Budget = "BUDGET"
	Orders = "ORDERS"
)

// Included says whether the plan has the reports; not named does not restrict.
func Included(f plans.Features) bool { return f.Intelligence == nil || *f.Intelligence }

// categories is the whole vocabulary: nothing typed is ever kept.
var categories = []struct {
	name  string
	words []string
}{
	{"bolo", []string{"bolo", "naked", "cupcake", "bentô", "bento"}},
	{"doce", []string{"doce", "brigadeiro", "bombom", "trufa", "cookie", "brownie", "sobremesa"}},
	{"salgado", []string{"salgad", "coxinha", "empada", "quiche"}},
	{"torta", []string{"torta", "tarte", "cheesecake"}},
	{"kit", []string{"kit", "festa", "combo"}},
	{"presente", []string{"presente", "cesta"}},
	{"flor", []string{"flor", "buque"}},
	{"decoracao", []string{"decora", "balao", "topo"}},
}

// Category puts a text into the vocabulary; empty when nothing was asked.
func Category(texts ...string) string {
	asked := false
	for _, t := range texts {
		t = discover.Fold(t)
		asked = asked || t != ""
		for _, c := range categories {
			if slices.ContainsFunc(c.words, func(w string) bool { return strings.Contains(t, discover.Fold(w)) }) {
				return c.name
			}
		}
	}
	if asked {
		return "outras"
	}
	return "sem_categoria"
}

// Band is the price range of a declared budget; empty when none.
func Band(cents *int64) string {
	switch {
	case cents == nil:
		return ""
	case *cents <= 10_000:
		return "ate_100"
	case *cents <= 20_000:
		return "100_a_200"
	case *cents <= 40_000:
		return "200_a_400"
	}
	return "acima_400"
}

// Label is how a category or band is read.
func Label(s string) string {
	if v, ok := map[string]string{"bolo": "Bolos", "doce": "Doces", "salgado": "Salgados", "torta": "Tortas", "kit": "Kits e festas",
		"presente": "Presentes", "flor": "Flores", "decoracao": "Decoração", "outras": "Outras", "sem_categoria": "Sem categoria",
		"ate_100": "Até R$ 100", "100_a_200": "R$ 100 a R$ 200", "200_a_400": "R$ 200 a R$ 400", "acima_400": "Acima de R$ 400"}[s]; ok {
		return v
	}
	return s
}

// Record counts one search. mark is what makes it the same search of the same address on the same day. Only a city
// with a listed shop is kept, so no typed text is stored; uf may be empty when the city is in one state only.
func Record(ctx context.Context, pool *pgxpool.Pool, mark func(string) []byte, address string, q discover.Query, offered bool, now time.Time) error {
	day := now.UTC().Format("2006-01-02")
	city, uf := discover.CityKey(q.City), strings.ToUpper(strings.TrimSpace(q.State))
	category, band := Category(q.Category, q.Text), Band(q.BudgetCents)
	seen := mark(strings.Join([]string{day, address, city, uf, category, band}, "|"))
	_, err := pool.Exec(ctx, `INSERT INTO search_signal (seen, day, city_key, uf, category, band, offered)
		SELECT $1, $2, $3, min(state), $5, $6, $7 FROM discovery_listing WHERE city_key = $3 AND listed AND ($4 = '' OR state = $4)
		HAVING count(DISTINCT state) = 1 ON CONFLICT (seen) DO NOTHING`, seen, day, city, uf, category, band, offered)
	return err
}

type place struct{ city, uf string }

type key struct {
	place
	kind, category string
}

func monthStart(t time.Time) time.Time {
	y, m, _ := t.UTC().Date()
	return time.Date(y, m, 1, 0, 0, 0, 0, time.UTC)
}

// Compile turns each closed month not yet compiled, up to MaxMonths back, into its cells, once.
func Compile(ctx context.Context, pool *pgxpool.Pool, now time.Time) error {
	for i := MaxMonths; i >= 1; i-- {
		if err := compile(ctx, pool, monthStart(now).AddDate(0, -i, 0)); err != nil {
			return err
		}
	}
	_, err := pool.Exec(ctx, `DELETE FROM search_signal WHERE day < $1`, monthStart(now))
	return err
}

type shop struct {
	id, company, city, uf string
}

// listed are the businesses that can be counted: active shops listed in the search.
func listed(ctx context.Context, q interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
}) ([]shop, error) {
	rows, err := q.Query(ctx, `SELECT t.id::text, coalesce(t.company_id, t.id)::text, l.city_key, l.state FROM discovery_listing l JOIN tenant t ON t.id = l.tenant_id
		WHERE l.listed AND t.status = 'ATIVA'`)
	if err != nil {
		return nil, err
	}
	out := []shop{}
	var s shop
	_, err = pgx.ForEachRow(rows, []any{&s.id, &s.company, &s.city, &s.uf}, func() error { out = append(out, s); return nil })
	return out, err
}

// ordersOf counts the confirmed orders of a month of one shop that takes part, by category.
func ordersOf(ctx context.Context, pool *pgxpool.Pool, tenantID string, month time.Time) (map[string]int, error) {
	out := map[string]int{}
	err := db.ReadTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		var in bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM intelligence_optin)`).Scan(&in); err != nil || !in {
			return err
		}
		rows, err := tx.Query(ctx, `SELECT snapshot FROM customer_order WHERE status = $1 AND day >= $2::date AND day < $3::date`,
			ordering.Confirmed, month.Format("2006-01-02"), month.AddDate(0, 1, 0).Format("2006-01-02"))
		if err != nil {
			return err
		}
		snaps := []ordering.Snapshot{}
		var raw []byte
		if _, err := pgx.ForEachRow(rows, []any{&raw}, func() error {
			var s ordering.Snapshot
			err := json.Unmarshal(raw, &s)
			snaps = append(snaps, s)
			return err
		}); err != nil {
			return err
		}
		versions := map[int]map[string]string{}
		for _, s := range snaps {
			names, ok := versions[s.CatalogVersion]
			if !ok {
				v, found, err := catalog.AtVersion(ctx, tx, s.CatalogVersion)
				if err != nil {
					return err
				}
				names = map[string]string{}
				if found {
					for _, t := range v.Document.ProductTypes {
						names[t.ID] = Category(t.Category, t.Name)
					}
				}
				versions[s.CatalogVersion] = names
			}
			// One order counts once in each category it has.
			once := map[string]bool{}
			for _, l := range s.Lines {
				if c := names[l.ProductID]; c != "" && !once[c] {
					once[c] = true
					out[c]++
				}
			}
		}
		return nil
	})
	return out, err
}

func compile(ctx context.Context, pool *pgxpool.Pool, month time.Time) error {
	var done bool
	if err := pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM intelligence_month WHERE month = $1)`, month).Scan(&done); err != nil || done {
		return err
	}
	shops, err := listed(ctx, pool)
	if err != nil {
		return err
	}
	businesses := map[place]map[string]bool{}
	type sum struct {
		total int
		by    map[string]int // by business
	}
	orders := map[key]*sum{}
	for _, s := range shops {
		p := place{s.city, s.uf}
		if businesses[p] == nil {
			businesses[p] = map[string]bool{}
		}
		businesses[p][s.company] = true
		counts, err := ordersOf(ctx, pool, s.id, month)
		if err != nil {
			return err
		}
		for category, n := range counts {
			k := key{p, Orders, category}
			if orders[k] == nil {
				orders[k] = &sum{by: map[string]int{}}
			}
			orders[k].total += n
			orders[k].by[s.company] += n
		}
	}
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		tag, err := tx.Exec(ctx, `INSERT INTO intelligence_month (month) VALUES ($1) ON CONFLICT DO NOTHING`, month)
		if err != nil || tag.RowsAffected() == 0 {
			return err
		}
		cells := map[key]int{}
		rows, err := tx.Query(ctx, `SELECT city_key, uf, category, band, offered, count(*) FROM search_signal
			WHERE day >= $1 AND day < $2 GROUP BY 1, 2, 3, 4, 5`, month, month.AddDate(0, 1, 0))
		if err != nil {
			return err
		}
		var p place
		var category, band string
		var offered bool
		var n int
		if _, err := pgx.ForEachRow(rows, []any{&p.city, &p.uf, &category, &band, &offered, &n}, func() error {
			cells[key{p, Search, category}] += n
			if !offered {
				cells[key{p, Gap, category}] += n
			}
			if band != "" {
				cells[key{p, Budget, band}] += n
			}
			return nil
		}); err != nil {
			return err
		}
		publish := map[key]int{}
		for k, n := range cells {
			if n < MinEvents || len(businesses[k.place]) < MinBusinesses {
				continue
			}
			// A gap close to the whole of the searches would tell the few that found something.
			if k.kind == Gap {
				if found := cells[key{k.place, Search, k.category}] - n; found != 0 && found < MinEvents {
					continue
				}
			}
			publish[k] = n
		}
		for k, s := range orders {
			// Enough orders, enough independent businesses with them and none with more than half.
			biggest := 0
			for _, n := range s.by {
				biggest = max(biggest, n)
			}
			if s.total >= MinEvents && len(s.by) >= MinBusinesses && biggest*2 <= s.total {
				publish[k] = s.total
			}
		}
		for k, n := range publish {
			if _, err := tx.Exec(ctx, `INSERT INTO intelligence_cell (month, city_key, uf, kind, category, count) VALUES ($1, $2, $3, $4, $5, $6)`,
				month, k.city, k.uf, k.kind, k.category, n/round*round); err != nil {
				return err
			}
		}
		return nil
	})
}

// Cell is one published number: about Count, rounded down to tens.
type Cell struct {
	Month    string `json:"mes"` // YYYY-MM
	Kind     string `json:"tipo"`
	Category string `json:"categoria"` // the price band for BUDGET
	Count    int    `json:"aproximadamente"`
}

// Report is what is published of a city.
type Report struct {
	City     string `json:"cidade"`
	UF       string `json:"uf"`
	From     string `json:"de"`
	To       string `json:"ate"`
	Compiled int    `json:"meses_fechados"`
	Cells    []Cell `json:"celulas"`
}

// Method is said with every report.
const Method = "Meses fechados. Uma célula só aparece com pelo menos " + "30" + " ocorrências e 5 empresas independentes na cidade (nas encomendas, " +
	"nenhuma com mais da metade), arredondada para baixo em dezenas. Busca não é venda nem previsão. O que não aparece é amostra insuficiente, não zero."

// Query is what may be asked: a city and how many closed months.
type Query struct {
	City, UF string
	Months   int
}

var ErrCity = errors.New("intelligence: city and state are required")

// Read is the published cells of a city.
func Read(ctx context.Context, tx pgx.Tx, q Query, now time.Time) (Report, error) {
	q.UF = strings.ToUpper(strings.TrimSpace(q.UF))
	city := discover.CityKey(q.City)
	if city == "" || len(q.UF) != 2 {
		return Report{}, ErrCity
	}
	if q.Months < 1 || q.Months > MaxMonths {
		q.Months = 6
	}
	from, to := monthStart(now).AddDate(0, -q.Months, 0), monthStart(now).AddDate(0, -1, 0)
	r := Report{City: strings.TrimSpace(q.City), UF: q.UF, From: from.Format("2006-01"), To: to.Format("2006-01"), Cells: []Cell{}}
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM intelligence_month WHERE month BETWEEN $1 AND $2`, from, to).Scan(&r.Compiled); err != nil {
		return r, err
	}
	rows, err := tx.Query(ctx, `SELECT month, kind, category, count FROM intelligence_cell WHERE city_key = $1 AND uf = $2 AND month BETWEEN $3 AND $4
		ORDER BY month DESC, kind, count DESC, category`, city, q.UF, from, to)
	if err != nil {
		return r, err
	}
	var month time.Time
	var c Cell
	_, err = pgx.ForEachRow(rows, []any{&month, &c.Kind, &c.Category, &c.Count}, func() error {
		c.Month = month.Format("2006-01")
		r.Cells = append(r.Cells, c)
		return nil
	})
	return r, err
}

// CSV writes a report as text. Every value comes from the fixed vocabulary or is a number.
func CSV(r Report) string {
	var b strings.Builder
	b.WriteString("mes;tipo;categoria;aproximadamente\n")
	for _, c := range r.Cells {
		b.WriteString(c.Month + ";" + c.Kind + ";" + Label(c.Category) + ";" + strconv.Itoa(c.Count) + "\n")
	}
	return b.String()
}

// Joined says whether the shop of the transaction takes part.
func Joined(ctx context.Context, tx pgx.Tx) (in bool, err error) {
	err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM intelligence_optin)`).Scan(&in)
	return
}

// Join records or withdraws the shop's yes. Months already compiled are not redone.
func Join(ctx context.Context, tx pgx.Tx, userID string, in bool) error {
	if !in {
		_, err := tx.Exec(ctx, `DELETE FROM intelligence_optin`)
		return err
	}
	_, err := tx.Exec(ctx, `INSERT INTO intelligence_optin (tenant_id, joined_by) VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1)
		ON CONFLICT (tenant_id) DO NOTHING`, userID)
	return err
}
