package costing

import (
	"math/big"
	"strconv"
	"strings"
	"unicode/utf8"
)

// What a technical sheet is made of, and what it costs. This file is pure (no database) and
// knows nothing about any segment: a sheet is a composition of supplies and other recipes.

// States of a cost. A cost that is not known is never zero: it is partial (some parts are known) or
// unavailable (none is).
const (
	Complete    = "complete"
	Partial     = "partial"
	Unavailable = "unavailable"
)

// Sheet kinds.
const (
	Recipe = "recipe" // reusable, with a name; other sheets can use it
	Target = "target" // the cost of one component of the catalogue
)

// What a line points at.
const (
	RefIngredient = "ingredient"
	RefSheet      = "sheet"
)

const (
	maxLines  = 50
	maxDepth  = 6 // recipes inside recipes
	minCorr   = 10_000
	maxCorr   = 100_000
	MaxSheets = 3000 // per shop: enough for a large catalogue, small enough to load whole
)

// Line is one component of a composition: how much of a supply, or of another recipe, it takes.
type Line struct {
	Ref        string `json:"ref"` // ingredient or sheet
	RefID      string `json:"refId"`
	Qty        string `json:"qty"` // "1.5", in Unit
	Unit       string `json:"unit"`
	Correction string `json:"correction"` // percent, "100" for no extra: "110" takes 10% more than the net quantity
	// LossStage says which loss the correction is, when the supply already has a yield under 100%.
	LossStage string `json:"lossStage,omitempty"`
}

// Where a target sheet is in the catalogue: product, attribute, option and, for an option priced by
// size, the column. Without attribute and option it is the product's own base.
type TargetRef struct {
	ProductID string `json:"productId"`
	AttrID    string `json:"attrId"`
	OptionID  string `json:"optionId"`
	Column    string `json:"column"`
}

// line, in the integers the arithmetic uses.
type line struct {
	ref      string
	refID    string
	qtyMilli int64
	unit     string
	corrBps  int
	stage    string
}

// sheet is what the arithmetic needs of a sheet.
type sheet struct {
	id          string
	name        string
	active      bool
	outKind     Kind
	outUnit     string
	outQtyMilli int64
	manualCents *int64
	lines       []line
}

// Graph is every supply and sheet of a shop that a calculation may need.
type Graph struct {
	ingredients map[string]ingredientCost
	sheets      map[string]sheet
}

type ingredientCost struct {
	name          string
	kind          Kind
	unitCostMicro int64
	active        bool
	yieldBps      int
	packaging     bool
	fixed         bool
}

// LineResult is what one line costs. CostMicro is nil when it is not known.
type LineResult struct {
	CostMicro *int64 `json:"costMicro"`
	State     string `json:"state"`
	Warning   string `json:"warning,omitempty"` // inactive, cycle, incomplete
	Name      string `json:"name"`
}

// Result is the cost of a sheet. UnitCostMicro is per canonical output unit (g, ml or un), in
// micro-reais; with state partial it is what is known so far, never the whole cost.
type Result struct {
	State         string       `json:"state"`
	TotalMicro    *int64       `json:"totalMicro"`
	UnitCostMicro *int64       `json:"unitCostMicro"`
	Manual        bool         `json:"manual"`
	Lines         []LineResult `json:"lines"`
	Missing       []string     `json:"missing"`
	// FixedMicro is the part of TotalMicro that does not move with what is sold (fixed direct resources).
	FixedMicro int64 `json:"fixedMicro,omitempty"`
	// HasPackaging says a packaging supply is somewhere in the composition.
	HasPackaging bool `json:"hasPackaging,omitempty"`
	// LossReview says a line may count twice the loss the supply's yield already counts.
	LossReview []string `json:"lossReview,omitempty"`
}

func big64(n int64) *big.Int { return big.NewInt(n) }

// roundDiv is num/den rounded half up, for non-negative numbers.
func roundDiv(num, den *big.Int) *big.Int {
	n := new(big.Int).Lsh(num, 1)
	n.Add(n, den)
	return n.Quo(n, new(big.Int).Lsh(den, 1))
}

func clamp(n *big.Int) (int64, bool) {
	if !n.IsInt64() {
		return 0, false
	}
	return n.Int64(), true
}

// amountMilli is a quantity in thousandths of the canonical unit (g, ml or un).
func amountMilli(qtyMilli int64, unit string) *big.Int {
	return new(big.Int).Mul(big64(qtyMilli), big64(units[unit].factor))
}

func (g *Graph) evaluate(id string, depth int, memo map[string]Result, stack map[string]bool) Result {
	if r, ok := memo[id]; ok {
		return r
	}
	s := g.sheets[id]
	r := Result{State: Unavailable, Lines: []LineResult{}, Missing: []string{}}
	if stack[id] || depth > maxDepth {
		r.Missing = append(r.Missing, "referência circular ou profunda demais")
		return r
	}
	stack[id] = true
	defer delete(stack, id)

	if s.manualCents != nil {
		total := new(big.Int).Mul(big64(*s.manualCents), big64(MicroPerCent))
		t, ok := clamp(total)
		if !ok {
			r.Missing = append(r.Missing, "custo grande demais")
			return r
		}
		r.Manual, r.State, r.TotalMicro = true, Complete, &t
	} else {
		sum, fixed, known := new(big.Int), new(big.Int), 0
		for _, l := range s.lines {
			lr, cost := g.line(l, depth, memo, stack)
			r.Lines = append(r.Lines, lr)
			if cost != nil {
				sum.Add(sum, cost)
				known++
				g.describe(&r, l, cost, fixed, memo)
			}
			if lr.State != Complete {
				r.Missing = append(r.Missing, lr.Name)
			}
		}
		switch {
		case len(s.lines) == 0:
			r.Missing = append(r.Missing, "nenhum insumo na composição")
		case known == 0:
		default:
			t, ok := clamp(sum)
			if !ok {
				r.Missing = append(r.Missing, "custo grande demais")
				break
			}
			r.TotalMicro, r.State = &t, Partial
			r.FixedMicro, _ = clamp(fixed)
			if known == len(s.lines) && len(r.Missing) == 0 {
				r.State = Complete
			}
		}
	}
	if r.TotalMicro != nil && s.outQtyMilli > 0 {
		// per canonical unit: total / (output quantity in canonical units)
		out := amountMilli(s.outQtyMilli, s.outUnit)
		if u, ok := clamp(roundDiv(new(big.Int).Mul(big64(*r.TotalMicro), big64(1000)), out)); ok {
			r.UnitCostMicro = &u
		}
	}
	memo[id] = r
	return r
}

// describe adds to a sheet what a line brings besides its cost: packaging, fixed cost and losses to review.
func (g *Graph) describe(r *Result, l line, cost, fixed *big.Int, memo map[string]Result) {
	if l.ref == RefIngredient {
		ing := g.ingredients[l.refID]
		r.HasPackaging = r.HasPackaging || ing.packaging
		if ing.fixed {
			fixed.Add(fixed, cost)
		}
		if l.corrBps > minCorr && ing.yieldBps > 0 && ing.yieldBps < 10_000 && l.stage == "" {
			r.LossReview = append(r.LossReview, ing.name)
		}
		return
	}
	sub := memo[l.refID]
	r.HasPackaging = r.HasPackaging || sub.HasPackaging
	r.LossReview = append(r.LossReview, sub.LossReview...)
	if sub.TotalMicro != nil && *sub.TotalMicro > 0 && sub.FixedMicro > 0 {
		share := new(big.Int).Mul(cost, big64(sub.FixedMicro))
		fixed.Add(fixed, roundDiv(share, big64(*sub.TotalMicro)))
	}
}

// line costs one line: the unit cost of what it points at times the amount, with the correction.
func (g *Graph) line(l line, depth int, memo map[string]Result, stack map[string]bool) (LineResult, *big.Int) {
	amount := amountMilli(l.qtyMilli, l.unit)
	corr := big64(int64(l.corrBps))
	switch l.ref {
	case RefIngredient:
		ing, ok := g.ingredients[l.refID]
		if !ok {
			return LineResult{State: Unavailable, Name: "insumo removido", Warning: "missing"}, nil
		}
		lr := LineResult{State: Complete, Name: ing.name}
		if !ing.active {
			lr.Warning = "inactive"
		}
		// unit cost (µR$ per g, ml or un) * amount (thousandths) * correction / (1000 * 10000)
		c := new(big.Int).Mul(big64(ing.unitCostMicro), amount)
		c.Mul(c, corr)
		c = roundDiv(c, big64(1000*10_000))
		v, ok := clamp(c)
		if !ok {
			return LineResult{State: Unavailable, Name: ing.name, Warning: "overflow"}, nil
		}
		lr.CostMicro = &v
		return lr, c
	case RefSheet:
		sub, ok := g.sheets[l.refID]
		if !ok {
			return LineResult{State: Unavailable, Name: "receita removida", Warning: "missing"}, nil
		}
		lr := LineResult{State: Unavailable, Name: sub.name}
		if !sub.active {
			lr.Warning = "inactive"
		}
		res := g.evaluate(l.refID, depth+1, memo, stack)
		if res.TotalMicro == nil || sub.outQtyMilli == 0 {
			if lr.Warning == "" {
				lr.Warning = "incomplete"
			}
			return lr, nil
		}
		// the share of the recipe this line takes: amount / output amount, times its total
		out := amountMilli(sub.outQtyMilli, sub.outUnit)
		c := new(big.Int).Mul(big64(*res.TotalMicro), amount)
		c.Mul(c, corr)
		c = roundDiv(c, new(big.Int).Mul(out, big64(10_000)))
		v, ok := clamp(c)
		if !ok {
			return lr, nil
		}
		lr.CostMicro, lr.State = &v, res.State
		if res.State != Complete && lr.Warning == "" {
			lr.Warning = "incomplete"
		}
		return lr, c
	}
	return LineResult{State: Unavailable, Name: "?"}, nil
}

// Reaches reports whether sheet from uses, directly or through other recipes, the sheet target. It
// is what stops a recipe from containing itself.
func (g *Graph) reaches(from, target string, seen map[string]bool) bool {
	if from == target {
		return true
	}
	if seen[from] {
		return false
	}
	seen[from] = true
	for _, l := range g.sheets[from].lines {
		if l.ref == RefSheet && g.reaches(l.refID, target, seen) {
			return true
		}
	}
	return false
}

// checkLines validates the lines typed for a sheet and turns them into integers. owner is the id of
// the sheet being saved ("" while it is new).
func (g *Graph) checkLines(owner string, in []Line) ([]line, error) {
	if len(in) > maxLines {
		return nil, bad("lines", "Uma ficha tem até 50 linhas")
	}
	out := make([]line, 0, len(in))
	seen := map[string]bool{}
	for n, l := range in {
		field := "lines"
		q, err := ParseDecimal(l.Qty, 3)
		if err != nil || q < 1 || q > 1_000_000_000 {
			return nil, bad(field, "Linha "+itoa(n+1)+": informe a quantidade (maior que zero, até 3 casas decimais)")
		}
		u, ok := units[l.Unit]
		if !ok {
			return nil, bad(field, "Linha "+itoa(n+1)+": escolha a unidade")
		}
		corr := minCorr
		if strings.TrimSpace(l.Correction) != "" {
			c, err := ParseDecimal(l.Correction, 2) // percent with two places: 100 is 10000 basis points
			if err != nil || c < minCorr || c > maxCorr {
				return nil, bad(field, "Linha "+itoa(n+1)+": o fator de correção vai de 100% a 1000%")
			}
			corr = int(c)
		}
		key := l.Ref + ":" + l.RefID
		if seen[key] {
			return nil, bad(field, "Linha "+itoa(n+1)+": este item já está na composição; some as quantidades em uma linha só")
		}
		seen[key] = true
		stage := strings.TrimSpace(l.LossStage)
		switch stage {
		case "", "prep", "cut", "process", "finish":
		default:
			return nil, bad(field, "Linha "+itoa(n+1)+": etapa de perda inválida")
		}
		switch l.Ref {
		case RefIngredient:
			ing, ok := g.ingredients[l.RefID]
			if !ok {
				return nil, bad(field, "Linha "+itoa(n+1)+": insumo não encontrado")
			}
			if u.kind != ing.kind {
				return nil, bad(field, "Linha "+itoa(n+1)+": a unidade "+l.Unit+" não serve para "+ing.name+" (peso, volume e unidade não se convertem)")
			}
			if !ing.active {
				return nil, bad(field, "Linha "+itoa(n+1)+": "+ing.name+" está inativo")
			}
			if corr > minCorr && ing.yieldBps > 0 && ing.yieldBps < 10_000 && stage == "" {
				return nil, bad(field, "Linha "+itoa(n+1)+": "+ing.name+" já tem rendimento abaixo de 100%. Diga em que etapa é esta outra perda, ou deixe o fator em 100%")
			}
		case RefSheet:
			sub, ok := g.sheets[l.RefID]
			if !ok || sub.name == "" { // only recipes can be used
				return nil, bad(field, "Linha "+itoa(n+1)+": receita não encontrada")
			}
			if !sub.active {
				return nil, bad(field, "Linha "+itoa(n+1)+": a receita "+sub.name+" está inativa")
			}
			if u.kind != sub.outKind {
				return nil, bad(field, "Linha "+itoa(n+1)+": a unidade "+l.Unit+" não serve para a receita "+sub.name)
			}
			if owner != "" && g.reaches(l.RefID, owner, map[string]bool{}) {
				return nil, bad(field, "Linha "+itoa(n+1)+": a receita "+sub.name+" usa esta ficha; uma receita não pode conter a si mesma")
			}
		default:
			return nil, bad(field, "Linha "+itoa(n+1)+": escolha um insumo ou uma receita")
		}
		out = append(out, line{ref: l.Ref, refID: l.RefID, qtyMilli: q, unit: l.Unit, corrBps: corr, stage: stage})
	}
	return out, nil
}

func itoa(n int) string { return strconv.Itoa(n) }

// cleanName is a name as the shop types it: spaces squeezed, at most 80 letters.
func cleanName(s string) (string, bool) {
	s = strings.Join(strings.Fields(s), " ")
	return s, utf8.RuneCountInString(s) <= 80
}
