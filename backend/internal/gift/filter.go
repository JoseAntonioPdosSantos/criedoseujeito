// Package gift is what a consumer keeps to receive presents and to take care of their own choices: consents,
// tastes, declared food allergies, private invitations and permissions, and the one engine that says which parts
// of a shop's menu can be offered to a person (decision 0058). Nothing here says that anything is safe: it only
// takes out what cannot be told apart from a risk.
package gift

import (
	"slices"
	"strings"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// Restriction is what a person declared. Other is an allergy that is not in the platform's list: nothing can be
// compared with it, so nothing is compatible.
type Restriction struct {
	Allergens []string `json:"allergens"`
	Other     bool     `json:"other"`
}

func (r Restriction) Empty() bool { return len(r.Allergens) == 0 && !r.Other }

// searchLimit bounds the search for a combination the rules allow. A product that needs more is left out.
const searchLimit = 20_000

// Filter is the catalogue with what cannot be offered under a restriction switched off. It is fail closed: an
// edible option is kept only when the shop reviewed it, any option only when it declares none of the allergens, as
// present or as possible, and a product only when it can still be built. What the shop marks as not edible (a
// shape, a candle) is not asked to be reviewed, as everywhere else in the platform. The catalogue given is not changed.
//
// A general note of the shop about allergens is free text the engine cannot read, so with one nothing is kept.
func Filter(d catalog.Document, r Restriction) catalog.Document {
	if r.Empty() {
		return d
	}
	unreadable := r.Other || strings.TrimSpace(d.AllergenNote) != ""
	types := make([]product.Type, len(d.ProductTypes))
	for i, t := range d.ProductTypes {
		types[i] = filterType(t, r, unreadable)
	}
	d.ProductTypes = types
	return d
}

func clean(o product.Option, r Restriction) bool {
	if o.Edible && !o.Reviewed {
		return false
	}
	for _, code := range append(slices.Clone(o.Contains), o.MayContain...) {
		// A code the platform does not know cannot be compared with anything.
		if !slices.Contains(catalog.Allergens, code) || slices.Contains(r.Allergens, code) {
			return false
		}
	}
	return true
}

func copyOf(t product.Type) product.Type {
	t.Attributes = slices.Clone(t.Attributes)
	for i := range t.Attributes {
		t.Attributes[i].Options = slices.Clone(t.Attributes[i].Options)
	}
	return t
}

func filterType(t product.Type, r Restriction, unreadable bool) product.Type {
	t = copyOf(t)
	off := func() product.Type { t.Active = false; return t }
	if unreadable {
		return off()
	}
	offered := map[string]bool{} // attributes the customer was asked before the restriction
	for i := range t.Attributes {
		a := &t.Attributes[i]
		offered[a.ID] = a.Offerable()
		if a.Interaction == product.Size || a.Interaction == product.Text {
			continue // a size is not an ingredient
		}
		for j := range a.Options {
			if a.Options[j].Active && !clean(a.Options[j], r) {
				a.Options[j].Active = false
			}
		}
	}
	// A rule that needs something no longer offered makes what needs it unavailable too: the engine drops a rule
	// that points outside the menu, so it must not be left to it.
	for changed := true; changed; {
		changed = false
		for _, rule := range t.Rules {
			if rule.Kind != product.Requires || !active(t, rule.If) {
				continue
			}
			if slices.ContainsFunc(rule.Then, func(x product.Ref) bool { return !active(t, x) }) {
				deactivate(&t, rule.If)
				changed = true
			}
		}
	}
	// The composition is known only through the options: a product the customer does not have to choose an
	// edible part of says nothing about what it is made of.
	known := false
	var must []product.Attribute
	for _, a := range t.Attributes {
		if !offered[a.ID] || !a.Required {
			continue
		}
		left := len(a.ActiveOptions())
		if a.Interaction == product.Text {
			continue
		}
		if left == 0 || (a.Interaction == product.Multi && left < a.Min) {
			return off()
		}
		if len(a.VisibleWhen) == 0 {
			must = append(must, a)
			known = known || (a.Interaction != product.Size && slices.ContainsFunc(a.ActiveOptions(), func(o product.Option) bool { return o.Edible }))
		}
	}
	if !known {
		return off()
	}
	// A choice that leaves a required step without any answer is not offered.
	steps := 0
	for _, a := range must {
		for _, o := range a.ActiveOptions() {
			if !solvable(t, must, []product.Ref{{Attr: a.ID, Option: o.ID}}, &steps) {
				deactivate(&t, product.Ref{Attr: a.ID, Option: o.ID})
			}
		}
	}
	for _, a := range must {
		i := slices.IndexFunc(t.Attributes, func(x product.Attribute) bool { return x.ID == a.ID })
		if len(t.Attributes[i].ActiveOptions()) == 0 {
			return off()
		}
	}
	return t
}

func active(t product.Type, ref product.Ref) bool {
	for _, a := range t.Attributes {
		if a.ID == ref.Attr {
			return a.Active && slices.ContainsFunc(a.Options, func(o product.Option) bool { return o.ID == ref.Option && o.Active })
		}
	}
	return false
}

func deactivate(t *product.Type, ref product.Ref) {
	for i := range t.Attributes {
		if t.Attributes[i].ID != ref.Attr {
			continue
		}
		for j := range t.Attributes[i].Options {
			if t.Attributes[i].Options[j].ID == ref.Option {
				t.Attributes[i].Options[j].Active = false
			}
		}
	}
}

// solvable says whether every required step still has an answer that goes with the ones picked.
func solvable(t product.Type, must []product.Attribute, picked []product.Ref, steps *int) bool {
	var next *product.Attribute
	for i := range must {
		if !slices.ContainsFunc(picked, func(p product.Ref) bool { return p.Attr == must[i].ID }) {
			next = &must[i]
			break
		}
	}
	if next == nil {
		return true
	}
	for _, o := range next.Options {
		ref := product.Ref{Attr: next.ID, Option: o.ID}
		if *steps++; *steps > searchLimit {
			return false
		}
		if active(t, ref) && !excluded(t, picked, ref) && solvable(t, must, append(slices.Clone(picked), ref), steps) {
			return true
		}
	}
	return false
}

func excluded(t product.Type, picked []product.Ref, ref product.Ref) bool {
	for _, rule := range t.Rules {
		if rule.Kind != product.Excludes {
			continue
		}
		for _, p := range picked {
			if (rule.If == p && slices.Contains(rule.Then, ref)) || (rule.If == ref && slices.Contains(rule.Then, p)) {
				return true
			}
		}
	}
	return false
}

// Tastes are the flavours a person can mark, matched with the drawing of an option (catalog.Looks).
var Tastes = []string{"chocolate", "vanilla", "strawberry", "red-fruits", "brigadeiro", "dulce-de-leche", "coconut",
	"lemon", "orange", "carrot", "red-velvet", "milk-powder", "mousse"}

// Prefer puts what the person likes first and what they would rather avoid last. It never takes anything out nor
// brings anything back: it only orders what is already offered.
func Prefer(d catalog.Document, likes, avoids []string) catalog.Document {
	if len(likes) == 0 && len(avoids) == 0 {
		return d
	}
	types := make([]product.Type, len(d.ProductTypes))
	for i, t := range d.ProductTypes {
		types[i] = copyOf(t)
		for _, a := range types[i].Attributes {
			for j := range a.Options {
				switch {
				case slices.Contains(likes, a.Options[j].Look):
					a.Options[j].Position -= 1_000_000
				case slices.Contains(avoids, a.Options[j].Look):
					a.Options[j].Position += 1_000_000
				}
			}
		}
	}
	d.ProductTypes = types
	return d
}
