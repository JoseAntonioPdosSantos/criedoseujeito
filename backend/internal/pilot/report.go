// Package pilot measures what the shop got from the system in a period (decision 0065). It reads only the shop's own
// transaction, publishes nothing and never states a number it cannot stand behind: what is unknown or affected by a
// known cost error is named and left out.
package pilot

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"sort"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/scheduling"
)

// Report is the period in the owner's terms.
type Report struct {
	From   string `json:"from"`
	To     string `json:"to"`
	Orders struct {
		Received  int `json:"received"`
		Confirmed int `json:"confirmed"`
		// ByBuilder are confirmed orders whose whole price came from the builder: nobody typed it.
		ByBuilder int `json:"byBuilder"`
		// ToAgree are confirmed orders with part of the price still to be agreed.
		ToAgree int `json:"toAgree"`
	} `json:"orders"`
	Time   TimeSaved `json:"time"`
	Margin Margin    `json:"margin"`
	Agenda Agenda    `json:"agenda"`
}

// TimeSaved exists only when the owner says how long a quote took her.
type TimeSaved struct {
	MinutesPerQuote *int   `json:"minutesPerQuote"`
	SavedMinutes    *int   `json:"savedMinutes"`
	Method          string `json:"method"`
}

// Margin is the estimate per product, lowest first.
type Margin struct {
	Available bool   `json:"available"`
	Reason    string `json:"reason,omitempty"`
	// Coverage: of the confirmed orders, how many had a recorded cost to read.
	Coverage struct {
		Orders   int `json:"orders"`
		WithCost int `json:"withCost"`
	} `json:"coverage"`
	Products []Product `json:"products"`
	Excluded []Product `json:"excluded"`
	Caveat   string    `json:"caveat"`
}

// Product is one product's sales in the period.
type Product struct {
	Name          string `json:"name"`
	Sales         int    `json:"sales"`
	SalesWithCost int    `json:"salesWithCost"`
	PriceCents    int64  `json:"priceCents,omitempty"`
	CostCents     int64  `json:"costCents,omitempty"`
	// ContributionCents is price less cost less the shop's fees and losses, of the sales with a known cost.
	ContributionCents int64  `json:"contributionCents"`
	ContributionBps   int64  `json:"contributionBps"`
	Loss              bool   `json:"loss"`
	Reason            string `json:"reason,omitempty"`
}

// Agenda is what capacity protected.
type Agenda struct {
	Limited bool `json:"limited"`
	// FullDays are delivery days, from the start of the period to the end of the agenda, with no room left.
	FullDays []string `json:"fullDays"`
	// Refusals are orders refused when sent because the day had filled meanwhile.
	Refusals int `json:"refusals"`
}

const (
	method = "Encomendas confirmadas com preço calculado pela montagem, vezes o tempo que você diz gastar para passar um preço por mensagem. É uma estimativa declarada por você, não uma medição."
	caveat = "Estimativa em conferência: o cálculo de custo está em revisão. Só entra o que está nas fichas; embalagem, mão de obra e energia podem faltar. Não use como número fechado."
)

// Read builds the report between two days of the shop's calendar (inclusive). margins says the plan includes cost
// control; minutes is what the owner says a quote takes, or nil.
func Read(ctx context.Context, tx pgx.Tx, tenantID string, from, to time.Time, minutes *int, margins bool, now time.Time) (Report, error) {
	var r Report
	r.From, r.To = from.Format(scheduling.DateLayout), to.Format(scheduling.DateLayout)
	r.Margin = Margin{Products: []Product{}, Excluded: []Product{}, Caveat: caveat}
	r.Agenda.FullDays = []string{}
	var zone string
	if err := tx.QueryRow(ctx, `SELECT timezone FROM tenant WHERE id = $1::uuid`, tenantID).Scan(&zone); err != nil {
		return r, err
	}
	const period = `o.created_at >= $1::date::timestamp AT TIME ZONE $3 AND o.created_at < ($2::date + 1)::timestamp AT TIME ZONE $3`
	args := []any{r.From, r.To, zone}
	if err := tx.QueryRow(ctx, `SELECT count(*), count(*) FILTER (WHERE status = 'CONFIRMADO'),
		count(*) FILTER (WHERE status = 'CONFIRMADO' AND NOT partial), count(*) FILTER (WHERE status = 'CONFIRMADO' AND partial)
		FROM customer_order o WHERE o.kind = 'ENCOMENDA' AND `+period, args...).Scan(&r.Orders.Received, &r.Orders.Confirmed, &r.Orders.ByBuilder, &r.Orders.ToAgree); err != nil {
		return r, err
	}
	r.Time = TimeSaved{MinutesPerQuote: minutes, Method: method}
	if minutes != nil {
		saved := *minutes * r.Orders.ByBuilder
		r.Time.SavedMinutes = &saved
	}
	r.Margin.Coverage.Orders = r.Orders.Confirmed
	if !margins {
		r.Margin.Reason = "O seu plano não inclui custo e margem por produto."
	} else if err := margin(ctx, tx, &r, period, args); err != nil {
		return r, err
	}
	if err := agenda(ctx, tx, &r, from, period, args, now); err != nil {
		return r, err
	}
	return r, nil
}

// unreliable says why a product's recorded cost cannot be shown, or "". These are the known errors of the cost
// engine, to be fixed on their own: pieces counted twice, and sizes that do not change what is spent.
func unreliable(t product.Type, rules map[string]costing.Consumption) string {
	if t.Lot != nil || slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool { return a.Interaction == product.Split }) {
		return "vendido por quantidade dividida (como o cento): o custo tem um erro conhecido de cálculo"
	}
	if slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool { return a.Interaction == product.Size }) &&
		slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool {
			_, ok := rules[a.ID]
			return a.Active && a.Interaction != product.Size && !ok
		}) {
		return "tem tamanhos e falta dizer quanto vai em cada um: o custo pode não mudar com o tamanho"
	}
	return ""
}

func margin(ctx context.Context, tx pgx.Tx, r *Report, period string, args []any) error {
	draft, err := catalog.Draft(ctx, tx)
	if err != nil {
		return err
	}
	rules, err := costing.Consumptions(ctx, tx)
	if err != nil {
		return err
	}
	types := map[string]product.Type{}
	for _, t := range draft.Document.ProductTypes {
		types[t.ID] = t
	}
	// An order with part of its price still to agree would show less than it earns: it stays out.
	rows, err := tx.Query(ctx, `SELECT c.variable_bps, c.detail FROM customer_order o
		JOIN order_cost_snapshot c ON c.tenant_id = o.tenant_id AND c.order_id = o.id
		WHERE o.kind = 'ENCOMENDA' AND o.status = 'CONFIRMADO' AND NOT o.partial AND `+period+` LIMIT 5000`, args...)
	if err != nil {
		return err
	}
	type acc struct {
		p                  Product
		price, cost, contr int64 // micro-reais
		why                string
	}
	products := map[string]*acc{}
	var bps int64
	var raw []byte
	if _, err := pgx.ForEachRow(rows, []any{&bps, &raw}, func() error {
		var d struct {
			Lines []costconfig.OrderLine `json:"lines"`
		}
		if err := json.Unmarshal(raw, &d); err != nil {
			return err
		}
		known := false
		for _, l := range d.Lines {
			a := products[l.ProductID]
			if a == nil {
				a = &acc{p: Product{Name: l.Name}}
				if t, ok := types[l.ProductID]; !ok {
					a.why = "não está mais no catálogo: o custo não pôde ser conferido"
				} else {
					a.why = unreliable(t, rules[l.ProductID])
				}
				products[l.ProductID] = a
			}
			a.p.Sales++
			if l.State == costing.Complete && l.CostMicro != nil {
				known = true
				a.p.SalesWithCost++
				price := l.PriceCents * costing.MicroPerCent
				a.price += price
				a.cost += *l.CostMicro
				a.contr += price - *l.CostMicro - l.PriceCents*bps
			}
		}
		if known {
			r.Margin.Coverage.WithCost++
		}
		return nil
	}); err != nil {
		return err
	}
	cents := func(micro int64) int64 {
		if micro < 0 {
			return -((-micro + costing.MicroPerCent/2) / costing.MicroPerCent)
		}
		return (micro + costing.MicroPerCent/2) / costing.MicroPerCent
	}
	for _, a := range products {
		switch {
		case a.why != "":
			a.p.Reason, a.p.SalesWithCost = a.why, 0
			r.Margin.Excluded = append(r.Margin.Excluded, a.p)
		case a.p.SalesWithCost == 0 || a.price <= 0:
			a.p.Reason = "sem custo completo: falta ficha ou consumo"
			r.Margin.Excluded = append(r.Margin.Excluded, a.p)
		default:
			a.p.PriceCents, a.p.CostCents, a.p.ContributionCents = cents(a.price), cents(a.cost), cents(a.contr)
			a.p.ContributionBps = a.contr / (a.price / 10_000)
			a.p.Loss = a.contr < 0
			r.Margin.Products = append(r.Margin.Products, a.p)
		}
	}
	byName := func(list []Product) {
		sort.Slice(list, func(i, j int) bool { return list[i].Name < list[j].Name })
	}
	byName(r.Margin.Products)
	byName(r.Margin.Excluded)
	sort.SliceStable(r.Margin.Products, func(i, j int) bool {
		return r.Margin.Products[i].ContributionBps < r.Margin.Products[j].ContributionBps
	})
	r.Margin.Available = len(r.Margin.Products) > 0
	if !r.Margin.Available {
		r.Margin.Reason = "Ainda não há venda confirmada com custo que possamos mostrar."
	}
	return nil
}

func agenda(ctx context.Context, tx pgx.Tx, r *Report, from time.Time, period string, args []any, now time.Time) error {
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM capacity_refusal o WHERE `+period, args...).Scan(&r.Agenda.Refusals); err != nil {
		return err
	}
	s, err := scheduling.Get(ctx, tx)
	if errors.Is(err, scheduling.ErrNotSet) {
		return nil
	}
	if err != nil {
		return err
	}
	if r.Agenda.Limited = s.Limited; !s.Limited {
		return nil
	}
	_, last := s.Range(1, now)
	used, err := ordering.Usage(ctx, tx, s, from, last, now)
	if err != nil {
		return err
	}
	for day := from; !day.After(last); day = day.AddDate(0, 0, 1) {
		// Full: the shop works that day, something was taken and no line has room.
		if !s.Attends(day) || len(used[day.Format(scheduling.DateLayout)]) == 0 {
			continue
		}
		room := false
		for i := range s.Lines {
			room = room || s.Room(i, day, used) > 0
		}
		if !room {
			r.Agenda.FullDays = append(r.Agenda.FullDays, day.Format(scheduling.DateLayout))
		}
	}
	return nil
}
