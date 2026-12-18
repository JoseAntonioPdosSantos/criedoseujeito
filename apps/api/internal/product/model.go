// Package product is the engine for products built from configuration: a
// product type is a list of attributes with options, rules and prices, all data
// kept in the shop's catalogue. Nothing here names a kind of product, an
// attribute or an option; only the ways of interacting and of charging are
// fixed. It is pure: no database, no clock, no floating point. Money is in
// cents and weight in grams. See docs/decisions/0013.
package product

import (
	"slices"
	"sort"
)

// How the customer answers an attribute.
const (
	Single = "single" // one option
	Multi  = "multi"  // several different options
	Layers = "layers" // an ordered list; the same option may repeat
	Split  = "split"  // the product's quantity divided among options, in lots (savouries by the hundred)
	Size   = "size"   // one option that carries a weight
	Text   = "text"   // free text, no options
)

// How an option is charged.
const (
	Fixed     = "fixed"
	PerKg     = "per_kg"
	PerUnit   = "per_unit"
	OnRequest = "on_request"
	// BySize takes the value from Option.Prices, by the size that was chosen.
	BySize = "by_size"
)

// ByKilo is the column of Option.Prices for the sizes sold by the kilo: its
// value is per kilogram. Every other column is the id of a size option.
const ByKilo = "*"

// Highest, in Attribute.PriceRule, charges only the dearest of the options chosen.
const Highest = "highest"

// RepeatTier makes an attribute be answered once for each tier of the product.
const RepeatTier = "tier"

// Rule kinds.
const (
	Requires = "requires" // choosing If needs Then chosen as well
	Excludes = "excludes" // If and Then cannot both be chosen
)

const (
	maxCents    = 10_000_000
	maxText     = 200
	maxOptions  = 200
	maxAttrs    = 40
	maxTiers    = 10
	maxQuantity = 100_000
	maxUnits    = 1000 // of one per-unit option
)

// Type is one product the shop sells, such as a cake model.
// Drawings are the 3D drawings the platform makes.
var Drawings = []string{"cake", "wedding", "traditional", "mini", "pot", "savory", "sweets", "box"}

type Type struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Summary  string `json:"summary"`
	Active   bool   `json:"active"`
	Position int    `json:"position"`
	// Origin is the library model it was copied from; nil when the shop made it.
	Origin *Origin `json:"origin,omitempty"`
	// Category groups the product on the public shop ("Bolos", "Salgados"). Empty
	// leaves it only under "Todos". The categories of a shop are the ones its
	// offered products name, in the order the first of each appears.
	Category string `json:"category,omitempty"`
	// Featured puts the product in the highlights of the public shop (up to three
	// are shown, in the shop's order). Only a product on offer can be shown.
	Featured bool `json:"featured,omitempty"`
	// Drawing is which 3D drawing stands for the product (one of Drawings); empty
	// follows the model it was copied from.
	Drawing string `json:"drawing,omitempty"`
	// Price sources besides the options: a fixed base and a base per kilogram.
	BaseCents      *int64 `json:"baseCents"`
	BasePerKgCents *int64 `json:"basePerKgCents"`
	// PriceOnRequest is a product the shop prices with each customer: it is sold
	// without a price, and the estimate says the value is agreed afterwards.
	PriceOnRequest bool `json:"priceOnRequest,omitempty"`
	// Quantity bounds how many the customer may order; zero values mean 1 to 99.
	Quantity Quantity `json:"quantity"`
	// Tiers is nil for a product with a single body.
	Tiers *TierRange `json:"tiers,omitempty"`
	// TierFees are charges that depend on how many tiers the product has, such
	// as assembling them; each may also add lead time and agenda points.
	TierFees []TierFee `json:"tierFees,omitempty"`
	// Points are the agenda points of each product ordered (of each lot, with Lot).
	Points int `json:"points,omitempty"`
	// Lot makes Quantity a count of units sold by the lot: BaseCents is the price
	// of Size units and the price follows the quantity in proportion.
	Lot *Lot `json:"lot,omitempty"`
	// WeightBands give lead time and agenda points by the weight of the finished
	// product, ascending by UpToG; the last band covers anything heavier.
	WeightBands []WeightBand `json:"weightBands,omitempty"`
	// Weighing says how the final price follows the weight of the finished
	// product; nil is a closed price.
	Weighing   *Weighing   `json:"weighing,omitempty"`
	LeadDays   int         `json:"leadDays,omitempty"`
	Groups     []Group     `json:"groups"`
	Attributes []Attribute `json:"attributes"`
	Rules      []Rule      `json:"rules"`
	// Presets are ready-made starting points of this product (decision 0031).
	Presets []Preset `json:"presets,omitempty"`
}

// Origin says which library model and version a type was copied from.
type Origin struct {
	TemplateKey string `json:"templateKey"`
	Version     int    `json:"version"`
}

type Quantity struct {
	Min  int `json:"min"`
	Max  int `json:"max"`
	Step int `json:"step"`
}

// TierFee is the charge for a number of tiers.
type TierFee struct {
	Tiers         int    `json:"tiers"`
	Cents         *int64 `json:"cents"`
	ExtraLeadDays int    `json:"extraLeadDays,omitempty"`
	ExtraPoints   int    `json:"extraPoints,omitempty"`
	// MinG is the lightest product that can have this many tiers (0: any).
	MinG int `json:"minG,omitempty"`
	// SplitBps is each tier's share of a size that is chosen once for the whole
	// product, bottom first, adding to 10000; empty shares it evenly.
	SplitBps []int `json:"splitBps,omitempty"`
	// Off takes this number of tiers out of the ones on sale.
	Off bool `json:"off,omitempty"`
}

// Lot is how many units BaseCents pays for.
type Lot struct {
	Size int `json:"size"`
}

// SplitRule shapes how a quantity is divided among the options of a split attribute.
type SplitRule struct {
	Step     int `json:"step"`     // each part is a multiple of this
	MinEach  int `json:"minEach"`  // the least of an option once chosen; 0 means one step
	MaxKinds int `json:"maxKinds"` // how many different options per lot
}

// WeightBand covers products up to UpToG grams.
type WeightBand struct {
	UpToG    int `json:"upToG"`
	LeadDays int `json:"leadDays"`
	Points   int `json:"points"`
}

// Weighing lets the final price move with the weight, within a tolerance in
// hundredths of a percent (1000 is 10%).
type Weighing struct {
	ToleranceBps int `json:"toleranceBps"`
}

type TierRange struct {
	Min int `json:"min"`
	Max int `json:"max"`
}

// Group gathers attributes under a heading and orders the steps.
type Group struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Position int    `json:"position"`
}

// Attribute is one question put to the customer.
type Attribute struct {
	ID          string `json:"id"`
	GroupID     string `json:"groupId"`
	Name        string `json:"name"`
	Hint        string `json:"hint,omitempty"`
	Active      bool   `json:"active"`
	Position    int    `json:"position"`
	Interaction string `json:"interaction"`
	Required    bool   `json:"required"`
	// Min and Max bound how many options (multi, layers); zero Max means any.
	Min    int    `json:"min"`
	Max    int    `json:"max"`
	Repeat string `json:"repeat,omitempty"`
	// Visual links the attribute to a drawing role (sponge, filling, frosting,
	// color, finish, decoration); empty when there is no art for it.
	Visual      string      `json:"visual,omitempty"`
	VisibleWhen []Condition `json:"visibleWhen,omitempty"`
	// PriceRule says how several chosen options are charged: empty adds them
	// up, Highest charges only the dearest. Per-unit options are always added.
	PriceRule string `json:"priceRule,omitempty"`
	// Split is set when Interaction is Split.
	Split   *SplitRule `json:"split,omitempty"`
	Options []Option   `json:"options"`
}

// Condition holds when one of the options In is chosen for attribute Attr.
type Condition struct {
	Attr string   `json:"attr"`
	In   []string `json:"in"`
}

// Option is one choice of an attribute.
type Option struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Active   bool   `json:"active"`
	Position int    `json:"position"`
	Look     string `json:"look,omitempty"`
	Charge   string `json:"charge"`
	// PriceCents absent means "not priced yet", never free.
	PriceCents  *int64 `json:"priceCents"`
	Included    int    `json:"included,omitempty"`    // per_unit: free units
	MaxQuantity int    `json:"maxQuantity,omitempty"` // per_unit
	WeightG     int    `json:"weightG,omitempty"`     // size: optional when nothing depends on the weight
	ByWeight    bool   `json:"byWeight,omitempty"`    // size: sold by the kilo, not by the unit
	// Prices is the price table of a BySize option, one cell per column.
	Prices      map[string]Price `json:"prices,omitempty"`
	MinQuantity int              `json:"minQuantity,omitempty"` // per_unit: the least once chosen
	Step        int              `json:"step,omitempty"`        // per_unit: lots it comes in
	Category    string           `json:"category,omitempty"`    // heading the options are filed under
	Note        string           `json:"note,omitempty"`        // a few words shown beside the name
	LeadDays    int              `json:"leadDays,omitempty"`
	ExtraPoints int              `json:"extraPoints,omitempty"`
	Edible      bool             `json:"edible"`
	Reviewed    bool             `json:"allergensReviewed"`
	// ReviewedAt and ReviewedBy say when and by whom the allergens were reviewed. The server
	// writes them (a browser cannot), and clears them when the review is taken back.
	ReviewedAt string   `json:"allergensReviewedAt,omitempty"`
	ReviewedBy string   `json:"allergensReviewedBy,omitempty"`
	Contains   []string `json:"contains"`
	MayContain []string `json:"mayContain"`
}

// Price is one cell of a price table. Off means the shop does not make the
// option in that size; OnRequest that it works the value out later. Cents absent,
// without either, means "not priced yet", never free.
type Price struct {
	Cents     *int64 `json:"cents"`
	OnRequest bool   `json:"onRequest,omitempty"`
	Off       bool   `json:"off,omitempty"`
}

// Column is where a size option is found in the price tables.
func (o Option) Column() string {
	if o.ByWeight {
		return ByKilo
	}
	return o.ID
}

// SizeColumns are the columns a price table of this product has: one for each
// size sold by the unit and one for all the sizes sold by the kilo.
func (t Type) SizeColumns() []string {
	out := []string{}
	for _, a := range t.Ordered() {
		if a.Interaction != Size || !a.Active {
			continue
		}
		for _, o := range a.ActiveOptions() {
			if !slices.Contains(out, o.Column()) {
				out = append(out, o.Column())
			}
		}
	}
	return out
}

// Ref points at an option of an attribute.
type Ref struct {
	Attr   string `json:"attr"`
	Option string `json:"option"`
}

// Rule ties options together across attributes.
type Rule struct {
	Kind string `json:"kind"`
	If   Ref    `json:"if"`
	Then []Ref  `json:"then"`
	Note string `json:"note,omitempty"`
}

// QuantityRange is the range with the defaults filled in.
func (t Type) QuantityRange() Quantity {
	q := t.Quantity
	if q.Min < 1 {
		q.Min = 1
	}
	if q.Max < q.Min {
		q.Max = max(q.Min, 99)
	}
	if q.Step < 1 {
		q.Step = 1
	}
	return q
}

// Ordered returns the attributes in the order the customer meets them: by group,
// then position, then id, so the order never depends on how they were stored.
func (t Type) Ordered() []Attribute {
	rank := map[string]int{}
	for _, g := range t.Groups {
		rank[g.ID] = g.Position
	}
	out := slices.Clone(t.Attributes)
	sort.SliceStable(out, func(i, j int) bool {
		a, b := out[i], out[j]
		if rank[a.GroupID] != rank[b.GroupID] {
			return rank[a.GroupID] < rank[b.GroupID]
		}
		if a.Position != b.Position {
			return a.Position < b.Position
		}
		return a.ID < b.ID
	})
	return out
}

func (a Attribute) hasOptions() bool { return a.Interaction != Text }

// ActiveOptions are the options the shop offers, in order.
func (a Attribute) ActiveOptions() []Option {
	out := []Option{}
	for _, o := range a.Options {
		if o.Active {
			out = append(out, o)
		}
	}
	sort.SliceStable(out, func(i, j int) bool {
		if out[i].Position != out[j].Position {
			return out[i].Position < out[j].Position
		}
		return out[i].ID < out[j].ID
	})
	return out
}

// Offerable says the customer can be asked this attribute at all: it is on and,
// when it takes options, has at least one on. Empty steps never reach the customer.
func (a Attribute) Offerable() bool {
	if !a.Active {
		return false
	}
	return !a.hasOptions() || len(a.ActiveOptions()) > 0
}

func (a Attribute) option(id string) (Option, bool) {
	i := slices.IndexFunc(a.Options, func(o Option) bool { return o.ID == id })
	if i < 0 {
		return Option{}, false
	}
	return a.Options[i], true
}

// Tiered reports how many tiers the product may have: 1 for a single body.
func (t Type) tierBounds() (lo, hi int) {
	if t.Tiers == nil {
		return 1, 1
	}
	return t.Tiers.Min, t.Tiers.Max
}

// fee is what the product says about a number of tiers.
func (t Type) fee(tiers int) (TierFee, bool) {
	i := slices.IndexFunc(t.TierFees, func(f TierFee) bool { return f.Tiers == tiers })
	if i < 0 {
		return TierFee{}, false
	}
	return t.TierFees[i], true
}

// split shares a weight between tiers. With the shares given, the last tier takes
// what rounding leaves, so the parts always add up to the whole.
func (f TierFee) split(grams, tiers int) []int {
	out := make([]int, tiers)
	left := grams
	for i := range out {
		switch {
		case i == tiers-1:
			out[i] = left
		case len(f.SplitBps) == tiers:
			out[i] = grams * f.SplitBps[i] / 10000
		default:
			out[i] = grams / tiers
		}
		left -= out[i]
	}
	return out
}
