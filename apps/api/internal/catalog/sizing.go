package catalog

import "slices"

// Sizing is how big a cake of the old fixed kind could be; it is only read to
// convert that cake into a product. The customer picks the weight and the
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
