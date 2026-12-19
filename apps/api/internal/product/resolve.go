package product

// Resolve reads a selection the way the cost engine needs it: which options were chosen,
// in which tier, how many, which size column prices them and how much each part weighs. It only
// reads: Compute stays the one place that prices, and a test keeps the weights of the two in step.

// Part is one size an option priced by size is read for.
type Part struct {
	Column string `json:"column"`
	Grams  int    `json:"grams"`
}

// PickedOption is one option chosen. Quantity is how many (1 unless the option is counted).
type PickedOption struct {
	ID       string `json:"id"`
	Quantity int    `json:"quantity"`
	Charge   string `json:"charge"`
	Parts    []Part `json:"parts,omitempty"` // only for options priced by size
}

// Pick is the answer to one attribute, in one tier when the attribute repeats.
type Pick struct {
	Attr        string         `json:"attr"`
	Tier        int            `json:"tier"`
	Repeats     bool           `json:"repeats"`
	Interaction string         `json:"interaction"`
	WeightG     int            `json:"weightG"` // the tier's weight when it repeats, else the whole product's
	Options     []PickedOption `json:"options"`
}

// Resolved is a selection read against its product.
type Resolved struct {
	Units        int      `json:"units"`
	Tiers        int      `json:"tiers"`
	WeightG      int      `json:"weightG"`
	TierWeightsG []int    `json:"tierWeightsG"`
	Picks        []Pick   `json:"picks"`
	Missing      []string `json:"missing"` // what the customer still has to answer
}

// Resolve reads sel against t. It refuses what the product does not allow, like Compute does,
// but does not look at prices: a product with a price still to set can be read for its cost.
func Resolve(t Type, sel Selection) (Resolved, error) {
	s, err := open(t, sel)
	if err != nil {
		return Resolved{}, err
	}
	out := Resolved{Units: s.units, Tiers: s.tiers, Picks: []Pick{}, Missing: s.missing()}
	rule, _ := t.fee(s.tiers)
	weights := make([]int, s.tiers)
	var whole *Option
	tierSize := make([]*Option, s.tiers)
	for _, attr := range s.order {
		if attr.Interaction != Size || !s.shown(attr, 0) {
			continue
		}
		for tier := range weights {
			ids := s.chosenIDs(attr, tier)
			if len(ids) == 0 {
				continue
			}
			o, _ := attr.option(ids[0])
			if attr.Repeat == RepeatTier {
				tierSize[tier] = &o
				weights[tier] += o.WeightG
			} else if tier == 0 {
				whole = &o
				for i, w := range rule.split(o.WeightG, s.tiers) {
					weights[i] += w
				}
			}
		}
	}
	for _, w := range weights {
		out.WeightG += w
	}
	out.TierWeightsG = weights

	for _, attr := range s.order {
		n := 1
		if attr.Repeat == RepeatTier {
			n = s.tiers
		}
		for tier := 0; tier < n; tier++ {
			a, ok := s.answer(attr.ID, tier)
			if !ok || len(a.Options) == 0 {
				continue
			}
			grams := out.WeightG
			if attr.Repeat == RepeatTier {
				grams = weights[tier]
			}
			p := Pick{Attr: attr.ID, Tier: tier, Repeats: attr.Repeat == RepeatTier, Interaction: attr.Interaction, WeightG: grams, Options: []PickedOption{}}
			for _, c := range a.Options {
				o, _ := attr.option(c.ID)
				q := 1
				if c.Quantity > 0 {
					q = c.Quantity
				}
				po := PickedOption{ID: o.ID, Quantity: q, Charge: o.Charge}
				if o.Charge == BySize {
					parts, err := sizeParts(attr, tier, s.tiers, whole, tierSize, weights, out.WeightG)
					if err != nil {
						return Resolved{}, err
					}
					for _, part := range parts {
						po.Parts = append(po.Parts, Part{Column: part.size.Column(), Grams: part.grams})
					}
				}
				p.Options = append(p.Options, po)
			}
			out.Picks = append(out.Picks, p)
		}
	}
	return out, nil
}
