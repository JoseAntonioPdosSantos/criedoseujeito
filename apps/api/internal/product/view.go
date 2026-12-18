package product

import "strconv"

import "slices"

// Offer is what the customer's app receives for a type: only what is on and
// complete, in the order the customer meets it. Attributes that are off, or on
// without any option on, are left out, and so are groups left empty, options
// that are off and rules that point at something not offered. The app never sees
// a step that cannot be answered. It returns false when the type is off or has
// nothing to ask and nothing to charge.
func Offer(t Type) (Type, bool) {
	if !t.Active {
		return Type{}, false
	}
	out := t
	out.Attributes = []Attribute{}
	out.Groups = []Group{}
	out.Rules = []Rule{}
	out.Presets = nil // the customer gets only the ones OfferPresets lets through
	kept := map[string]Attribute{}
	for _, a := range t.Ordered() {
		if !a.Offerable() {
			continue
		}
		a.Options = a.ActiveOptions()
		out.Attributes = append(out.Attributes, a)
		kept[a.ID] = a
	}
	// A condition on a step that is not offered can never hold: drop the step.
	for changed := true; changed; {
		changed = false
		for i := 0; i < len(out.Attributes); i++ {
			a := out.Attributes[i]
			if slices.ContainsFunc(a.VisibleWhen, func(c Condition) bool { _, ok := kept[c.Attr]; return !ok }) {
				delete(kept, a.ID)
				out.Attributes = slices.Delete(out.Attributes, i, i+1)
				i--
				changed = true
			}
		}
	}
	inGroup := map[string]bool{}
	for _, a := range out.Attributes {
		inGroup[a.GroupID] = true
	}
	for _, g := range t.Groups {
		if inGroup[g.ID] {
			out.Groups = append(out.Groups, g)
		}
	}
	slices.SortStableFunc(out.Groups, func(a, b Group) int { return a.Position - b.Position })
	offered := func(r Ref) bool {
		a, ok := kept[r.Attr]
		if !ok {
			return false
		}
		return slices.ContainsFunc(a.Options, func(o Option) bool { return o.ID == r.Option })
	}
	// A rule is sent only when everything it names is offered. The server still
	// refuses a selection that breaks a rule, whether the app knew it or not.
	for _, r := range t.Rules {
		if offered(r.If) && !slices.ContainsFunc(r.Then, func(x Ref) bool { return !offered(x) }) {
			out.Rules = append(out.Rules, r)
		}
	}
	return out, len(out.Attributes) > 0 || t.BaseCents != nil || t.BasePerKgCents != nil
}

// SnapshotItem is what one answer looked like when it was chosen.
type SnapshotItem struct {
	Attr    string   `json:"attr"`
	Tier    int      `json:"tier,omitempty"`
	Options []string `json:"options,omitempty"`
	Text    string   `json:"text,omitempty"`
}

// Snapshot keeps names, choices and prices of an order line as they were, so the
// order does not depend on the catalogue afterwards.
type Snapshot struct {
	EngineVersion string         `json:"engineVersion"`
	ProductID     string         `json:"productId"`
	Product       string         `json:"product"`
	Origin        *Origin        `json:"origin,omitempty"`
	Quantity      int            `json:"quantity"`
	Tiers         int            `json:"tiers"`
	Items         []SnapshotItem `json:"items"`
	Chosen        []Chosen       `json:"chosen,omitempty"` // option ids, to tell what sells most
	Result        Result         `json:"result"`
}

// TakeSnapshot prices a selection and freezes it with the names in use now.
func TakeSnapshot(t Type, sel Selection, allergenOrder []string) (Snapshot, error) {
	res, err := Compute(t, sel, allergenOrder)
	if err != nil {
		return Snapshot{}, err
	}
	snap := Snapshot{EngineVersion: EngineVersion, ProductID: t.ID, Product: t.Name, Origin: t.Origin,
		Quantity: sel.Quantity, Tiers: max(1, sel.Tiers), Items: []SnapshotItem{}, Result: res}
	for _, attr := range t.Ordered() {
		for _, a := range sel.Answers {
			if a.Attr != attr.ID {
				continue
			}
			item := SnapshotItem{Attr: attr.Name, Tier: a.Tier, Text: a.Text}
			for _, c := range a.Options {
				o, _ := attr.option(c.ID)
				name := o.Name
				if c.Quantity > 0 {
					name = strconv.Itoa(c.Quantity) + " " + name
				}
				item.Options = append(item.Options, name)
				snap.Chosen = append(snap.Chosen, Chosen{ID: c.ID})
			}
			snap.Items = append(snap.Items, item)
		}
	}
	return snap, nil
}
