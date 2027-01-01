// Package supply is the shop's buying side (decision 0073): the gross need of supplies worked out from the technical
// sheets and the confirmed orders, offers and private quotes of suppliers, and joint purchases. It reads the contracts
// of costing and costconfig and changes no cost calculation. There is no stock on record, so a need is never a
// shortage; nothing here buys, reserves or pays.
//
// Contracts: Forecast is read in the shop's transaction; the market and the groups are the shop's and the supplier's
// sides of quotes and joint purchases.
package supply

import (
	"context"
	"encoding/json"
	"math"
	"math/big"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/product"
)

// Bounds of one forecast.
const (
	MaxDays   = 62
	maxOrders = 1000
	maxDepth  = 6
)

// Need is what the period takes of one supply. Amounts are in thousandths of g, ml or un. Use is what goes into the
// products; Buy is what has to be bought to have it, by the supply's yield.
type Need struct {
	ID       string       `json:"insumo"`
	Name     string       `json:"nome"`
	Kind     costing.Kind `json:"medida"`
	Unit     string       `json:"unidade"` // g, ml or un
	UseMilli int64        `json:"usar_milesimos"`
	BuyMilli int64        `json:"comprar_milesimos"`
}

// Left is a product whose lines are out of the need, and why.
type Left struct {
	Product string `json:"produto"`
	Reason  string `json:"motivo"`
	Lines   int    `json:"itens"`
}

// Plan is the forecast of a period. While Partial or Out is above zero the needs are a floor, not the whole.
type Plan struct {
	From     string `json:"inicio"`
	To       string `json:"fim"`
	Orders   int    `json:"pedidos_confirmados"`
	Lines    int    `json:"itens_de_pedido"`
	Complete int    `json:"itens_completos"`
	Partial  int    `json:"itens_incompletos"`
	Out      int    `json:"itens_fora"`
	Left     []Left `json:"fora"`
	Needs    []Need `json:"insumos"`
}

// Whole says whether every line of every order was worked out whole.
func (p Plan) Whole() bool { return p.Partial == 0 && p.Out == 0 }

// quantities is what one full output of a sheet takes of each supply, in millionths of the canonical unit.
type quantities struct {
	of    map[string]int64
	state string // costing.Complete, Partial or Unavailable
}

type sheets struct {
	byID map[string]costing.Sheet
	memo map[string]quantities
}

// factor is how many canonical units one of the unit is.
func factor(unit string) int64 {
	if unit == "kg" || unit == "L" {
		return 1000
	}
	return 1
}

func mulDiv(a, b, c int64) (int64, bool) {
	if c <= 0 {
		return 0, false
	}
	n := new(big.Int).Mul(big.NewInt(a), big.NewInt(b))
	n.Add(n, big.NewInt(c/2))
	n.Quo(n, big.NewInt(c))
	return n.Int64(), n.IsInt64()
}

// of explodes a sheet into supplies, recipes included. A manual cost has no composition: nothing is known of it.
func (s *sheets) of(sh costing.Sheet, depth int) (quantities, error) {
	if q, ok := s.memo[sh.ID]; ok {
		return q, nil
	}
	q := quantities{of: map[string]int64{}, state: costing.Unavailable}
	if sh.ManualCostCents != nil || len(sh.Lines) == 0 || depth > maxDepth {
		return q, nil
	}
	s.memo[sh.ID] = q // a cycle reads as unknown
	known, whole := 0, true
	for _, l := range sh.Lines {
		qty, err := costing.ParseDecimal(l.Qty, 3)
		if err != nil {
			return q, err
		}
		corr, err := costing.ParseDecimal(l.Correction, 2)
		if err != nil {
			return q, err
		}
		// millionths of the canonical unit, with the correction of the line
		amount, ok := mulDiv(qty*factor(l.Unit), corr, 10)
		if !ok {
			whole = false
			continue
		}
		if l.Ref == costing.RefIngredient {
			q.of[l.RefID] += amount
			known++
			continue
		}
		sub, ok := s.byID[l.RefID]
		if !ok {
			whole = false
			continue
		}
		inner, err := s.of(sub, depth+1)
		if err != nil {
			return q, err
		}
		out, err := costing.ParseDecimal(sub.OutputQty, 3)
		if err != nil {
			return q, err
		}
		if inner.state == costing.Unavailable || out <= 0 {
			whole = false
			continue
		}
		// amount is millionths; the recipe's output in the same measure is out*factor*1000
		for id, v := range inner.of {
			part, ok := mulDiv(v, amount, out*factor(sub.OutputUnit)*1000)
			if !ok {
				whole = false
				continue
			}
			q.of[id] += part
		}
		known++
		whole = whole && inner.state == costing.Complete
	}
	switch {
	case known == 0:
	case whole && known == len(sh.Lines):
		q.state = costing.Complete
	default:
		q.state = costing.Partial
	}
	s.memo[sh.ID] = q
	return q, nil
}

// book is the sheets of the catalogue seen as the amount of one supply instead of its cost. The allocation to each
// option is then the one of costconfig, unchanged.
func book(targets []costing.Sheet, parts map[string]quantities, declared []costing.Declaration, ingredient string) *costing.Book {
	out := make([]costing.Sheet, len(targets))
	for i, sh := range targets {
		q := parts[sh.ID]
		sh.Result = costing.Result{State: q.state, Lines: []costing.LineResult{}, Missing: []string{}}
		if q.state != costing.Unavailable {
			total := q.of[ingredient]
			sh.Result.TotalMicro = &total
			if n, err := costing.ParseDecimal(sh.OutputQty, 3); err == nil && n > 0 {
				if per, ok := mulDiv(total, 1000, n*factor(sh.OutputUnit)); ok {
					sh.Result.UnitCostMicro = &per
				}
			}
		}
		out[i] = sh
	}
	return costing.NewBook(out).Declare(declared...)
}

type orderLine struct {
	product string
	config  *product.Selection
	version int
}

// Forecast works out the need of the confirmed orders with delivery or pickup between the two days.
func Forecast(ctx context.Context, tx pgx.Tx, from, to time.Time) (Plan, error) {
	p := Plan{From: from.Format("2006-01-02"), To: to.Format("2006-01-02"), Left: []Left{}, Needs: []Need{}}
	rows, err := tx.Query(ctx, `SELECT kind, snapshot FROM customer_order WHERE status = $1 AND day BETWEEN $2::date AND $3::date
		ORDER BY day, id LIMIT $4`, ordering.Confirmed, p.From, p.To, maxOrders+1)
	if err != nil {
		return p, err
	}
	lines := []orderLine{}
	left := map[[2]string]int{}
	var kind string
	var raw []byte
	if _, err := pgx.ForEachRow(rows, []any{&kind, &raw}, func() error {
		if p.Orders++; p.Orders > maxOrders {
			return nil
		}
		var snap ordering.Snapshot
		if err := json.Unmarshal(raw, &snap); err != nil {
			return err
		}
		switch {
		case kind == ordering.Ready:
			left[[2]string{"Pronta entrega", "a pronta entrega não guarda a montagem"}]++
		case len(snap.Lines) == 0:
			left[[2]string{"Pedido sem montagem guardada", "não há como saber o que leva"}]++
		default:
			for _, l := range snap.Lines {
				lines = append(lines, orderLine{l.ProductID, l.Config, snap.CatalogVersion})
			}
		}
		return nil
	}); err != nil {
		return p, err
	}
	if p.Orders > maxOrders {
		p.Orders = maxOrders
		left[[2]string{"Pedidos além do limite", "escolha um período menor"}]++
	}

	all, err := costing.All(ctx, tx)
	if err != nil {
		return p, err
	}
	rules, err := costing.Consumptions(ctx, tx)
	if err != nil {
		return p, err
	}
	s := &sheets{byID: map[string]costing.Sheet{}, memo: map[string]quantities{}}
	for _, sh := range all {
		s.byID[sh.ID] = sh
	}
	parts := map[string]quantities{}
	used := map[string]bool{}
	byProduct, err := costing.Declarations(ctx, tx)
	if err != nil {
		return p, err
	}
	declared := []costing.Declaration{}
	for _, d := range byProduct {
		declared = append(declared, d)
	}
	active := []costing.Sheet{}
	for _, sh := range all {
		if sh.Kind != costing.Target || !sh.Active {
			continue
		}
		q, err := s.of(sh, 0)
		if err != nil {
			return p, err
		}
		parts[sh.ID], active = q, append(active, sh)
		for id := range q.of {
			used[id] = true
		}
	}
	ids := make([]string, 0, len(used))
	for id := range used {
		ids = append(ids, id)
	}
	slices.Sort(ids)
	books := make([]*costing.Book, len(ids))
	for i, id := range ids {
		books[i] = book(active, parts, declared, id)
	}
	// The lines are judged by a book of no supply when there is none, so coverage is still said.
	probe := book(active, parts, declared, "")

	versions := map[int]map[string]product.Type{}
	total := make([]int64, len(ids))
	for _, l := range lines {
		p.Lines++
		types, ok := versions[l.version]
		if !ok {
			v, found, err := catalog.AtVersion(ctx, tx, l.version)
			if err != nil {
				return p, err
			}
			types = map[string]product.Type{}
			if found {
				for _, t := range v.Document.ProductTypes {
					types[t.ID] = t
				}
			}
			versions[l.version] = types
		}
		t, ok := types[l.product]
		if !ok || l.config == nil {
			left[[2]string{"Produto fora do cardápio", "a versão do pedido não está disponível"}]++
			continue
		}
		offered, sells := product.Offer(t)
		if !sells {
			left[[2]string{t.Name, "não estava à venda"}]++
			continue
		}
		ev := costconfig.Evaluate(offered, *l.config, probe, rules[l.product])
		switch {
		case ev.Error != "" || ev.State == costing.Unavailable:
			left[[2]string{t.Name, "sem ficha que diga o que leva"}]++
			continue
		case ev.State == costing.Complete:
			p.Complete++
		default:
			p.Partial++
		}
		for i := range ids {
			if v := costconfig.Evaluate(offered, *l.config, books[i], rules[l.product]).TotalMicro; v != nil && total[i] <= math.MaxInt64-*v {
				total[i] += *v
			}
		}
	}
	for k, n := range left {
		p.Left = append(p.Left, Left{Product: k[0], Reason: k[1], Lines: n})
		p.Out += n
	}
	slices.SortFunc(p.Left, func(a, b Left) int { return strings.Compare(a.Product+a.Reason, b.Product+b.Reason) })

	for i, id := range ids {
		if total[i] == 0 {
			continue
		}
		g, err := costing.Get(ctx, tx, id)
		if err != nil {
			return p, err
		}
		yield, err := costing.ParseDecimal(g.YieldPercent, 2)
		if err != nil || yield <= 0 {
			return p, err
		}
		use := (total[i] + 999) / 1000 // up: a need is not rounded to less than it is
		buy, _ := mulDiv(use, 10_000, yield)
		p.Needs = append(p.Needs, Need{ID: id, Name: g.Name, Kind: g.Kind, Unit: g.Kind.Canonical(), UseMilli: use, BuyMilli: max(buy, use)})
	}
	slices.SortFunc(p.Needs, func(a, b Need) int { return strings.Compare(a.Name, b.Name) })
	return p, nil
}
