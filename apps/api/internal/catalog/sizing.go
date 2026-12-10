package catalog

import "slices"

// Sizing is how big a cake can be. The customer picks the weight and the
// number of tiers separately: the weight is split between tiers by the shop's
// own proportions, and lead time and production points come from bands of
// weight. Nothing here is a price.
type Sizing struct {
	StepG int        `json:"stepG"` // the weight moves in steps of this many grams
	MinG  int        `json:"minG"`  // lightest cake sold
	MaxG  int        `json:"maxG"`  // heaviest cake sold
	Tiers []TierRule `json:"tiers"` // one rule per number of tiers, 1 to 3
	Bands []Band     `json:"bands"` // lead time and points by weight, ascending
}

// TierRule is what a shop sets for cakes with a given number of tiers.
type TierRule struct {
	Count         int   `json:"count"`
	Active        bool  `json:"active"`
	MinG          int   `json:"minG"`          // lightest cake that can have this many tiers
	SplitBps      []int `json:"splitBps"`      // share of each tier, bottom first, summing 10000
	AssemblyCents int64 `json:"assemblyCents"` // fixed charge for assembling the tiers
	ExtraLeadDays int   `json:"extraLeadDays"` // added to the band's lead time
	ExtraPoints   int   `json:"extraPoints"`   // added to the band's production points
}

// Band covers cakes up to UpToG grams.
type Band struct {
	UpToG    int `json:"upToG"`
	LeadDays int `json:"leadDays"`
	Points   int `json:"points"`
}

// DefaultSizing is a starting point a shop is expected to adjust.
func DefaultSizing() Sizing {
	return Sizing{
		StepG: 500, MinG: 1000, MaxG: 10_000,
		Tiers: []TierRule{
			{Count: 1, Active: true, MinG: 1000, SplitBps: []int{10000}},
			{Count: 2, Active: true, MinG: 2500, SplitBps: []int{6000, 4000}, AssemblyCents: 3000, ExtraLeadDays: 1, ExtraPoints: 1},
			{Count: 3, Active: true, MinG: 4500, SplitBps: []int{5000, 3000, 2000}, AssemblyCents: 5000, ExtraLeadDays: 2, ExtraPoints: 2},
		},
		Bands: []Band{{UpToG: 2000, LeadDays: 2, Points: 1}, {UpToG: 4000, LeadDays: 3, Points: 2}, {UpToG: 10_000, LeadDays: 5, Points: 3}},
	}
}

// Rule is the rule for a number of tiers.
func (s Sizing) Rule(tiers int) (TierRule, bool) {
	i := slices.IndexFunc(s.Tiers, func(r TierRule) bool { return r.Count == tiers && r.Active })
	if i < 0 {
		return TierRule{}, false
	}
	return s.Tiers[i], true
}

// Allowed says whether a weight can be sold with a number of tiers.
func (s Sizing) Allowed(weightG, tiers int) bool {
	r, ok := s.Rule(tiers)
	return ok && s.StepG > 0 && weightG%s.StepG == 0 && weightG >= max(s.MinG, r.MinG) && weightG <= s.MaxG
}

// Split divides the weight between the tiers, bottom first. The last tier takes
// what rounding leaves, so the parts always add up to the whole.
func (r TierRule) Split(weightG int) []int {
	out := make([]int, len(r.SplitBps))
	left := weightG
	for i, bps := range r.SplitBps {
		out[i] = weightG * bps / 10000
		if i == len(out)-1 {
			out[i] = left
		}
		left -= out[i]
	}
	return out
}

// Band is the band a weight falls in; the last one covers anything heavier.
func (s Sizing) Band(weightG int) Band {
	for _, b := range s.Bands {
		if weightG <= b.UpToG {
			return b
		}
	}
	if n := len(s.Bands); n > 0 {
		return s.Bands[n-1]
	}
	return Band{}
}

func (s Sizing) valid(p *problems) {
	p.between("passo de peso (gramas)", s.StepG, 100, 2000)
	p.between("peso mínimo (gramas)", s.MinG, 100, 30_000)
	p.between("peso máximo (gramas)", s.MaxG, 100, 30_000)
	if s.StepG > 0 && (s.MinG%s.StepG != 0 || s.MaxG%s.StepG != 0) {
		p.add("peso mínimo e máximo devem ser múltiplos do passo")
	}
	if s.MinG > s.MaxG {
		p.add("o peso mínimo passa do máximo")
	}
	if len(s.Tiers) > maxTiers {
		p.add("no máximo %d regras de andares", maxTiers)
	}
	seen := map[int]bool{}
	for _, r := range s.Tiers {
		what := "regra de andares"
		p.between(what+", número de andares", r.Count, 1, maxTiers)
		if seen[r.Count] {
			p.add("%s: andares repetidos (%d)", what, r.Count)
		}
		seen[r.Count] = true
		p.between(what+", peso mínimo", r.MinG, 100, 30_000)
		p.between(what+", dias extras", r.ExtraLeadDays, 0, 365)
		p.between(what+", pontos extras", r.ExtraPoints, 0, 100)
		p.money(what+", montagem", &r.AssemblyCents)
		sum := 0
		for _, bps := range r.SplitBps {
			p.between(what+", parte de um andar", bps, 500, 10000)
			sum += bps
		}
		if len(r.SplitBps) != r.Count || sum != 10000 {
			p.add("%d andares: a divisão do peso deve ter %d partes somando 100%%", r.Count, r.Count)
		}
	}
	if len(s.Bands) == 0 || len(s.Bands) > 10 {
		p.add("cadastre de 1 a 10 faixas de peso")
	}
	last := 0
	for _, b := range s.Bands {
		if b.UpToG <= last {
			p.add("as faixas de peso devem estar em ordem crescente")
		}
		last = b.UpToG
		p.between("faixa, dias de antecedência", b.LeadDays, 0, 365)
		p.between("faixa, pontos de produção", b.Points, 1, 100)
	}
	if len(s.Bands) > 0 && last < s.MaxG {
		p.add("a última faixa deve cobrir até o peso máximo")
	}
}
