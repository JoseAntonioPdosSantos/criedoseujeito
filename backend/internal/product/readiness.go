package product

import (
	"errors"
	"slices"
)

// Report is how ready a product is to be sold, as the panel shows it.
type Report struct {
	State  string  `json:"state"`  // configuring, attention or ready
	Total  int     `json:"total"`  // the required checks that apply to this product
	Passed int     `json:"passed"` // those that hold now
	Issues []Issue `json:"issues"`
}

// Readiness judges a product as if it were on: what blocks publishing, what is
// worth a look and what could be better. Blocking issues are exactly what
// publishing refuses; the rest never stop it.
func Readiness(t Type, v Vocab) Report {
	t.Active = true
	issues := []Issue{} // never null in JSON: the pages loop over it
	var ve *ValidationError
	if err := Check(t, true, v); errors.As(err, &ve) {
		issues = append(issues, ve.Issues...)
	}
	issues = append(issues, AllergenIssues(t)...)
	blocking := len(issues)
	if !t.PriceOnRequest && !anyPositivePrice(t) && blocking == 0 {
		i := Issue{Code: "price.all_zero", Severity: Warning, Category: CatPricing, Resolution: ResNavigate, ProductID: t.ID,
			Message: "Todos os valores estão em R$ 0,00: o cliente verá estimativa zerada."}
		i.stamp()
		issues = append(issues, i)
	}
	total := checksOf(t)
	if total < blocking {
		total = blocking
	}
	r := Report{Total: total, Passed: total - blocking, Issues: issues}
	switch {
	case blocking > 0:
		r.State = "configuring"
	case len(issues) > 0:
		r.State = "attention"
	default:
		r.State = "ready"
	}
	return r
}

// AllergenIssues are the foods whose allergens the shop has not reviewed: an
// empty list is never taken as "none", only the shop's review says so.
func AllergenIssues(t Type) []Issue {
	var out []Issue
	for _, a := range t.Attributes {
		if !a.Active {
			continue
		}
		for _, o := range a.ActiveOptions() {
			if o.Edible && !o.Reviewed && a.Interaction != Size {
				i := Issue{Code: "allergen.unreviewed", Severity: Blocking, Category: CatAllergens, Resolution: ResAllergen, Bulk: true,
					ProductID: t.ID, AttrID: a.ID, OptionID: o.ID, Message: "Alergênicos por revisar",
					Legacy: t.Name + " › " + a.Name + " › " + o.Name + ": revise os alergênicos"}
				i.stamp()
				out = append(out, i)
			}
		}
	}
	return out
}

// checksOf counts the required checks that apply to the product: the
// denominator of its progress.
func checksOf(t Type) int {
	n := len(t.Rules)
	if !t.PriceOnRequest {
		n++ // somewhere for the price to come from
	}
	for _, a := range t.Attributes {
		if !a.Active {
			continue
		}
		if a.Required && a.Interaction != Text {
			n++ // something to choose from
		}
		for _, o := range a.ActiveOptions() {
			if o.Charge != OnRequest && a.Interaction != Split {
				n++ // a price, or a complete table
			}
			if o.Edible && a.Interaction != Size {
				n++ // a reviewed declaration of allergens
			}
		}
	}
	return n
}

func anyPositivePrice(t Type) bool {
	pos := func(v *int64) bool { return v != nil && *v > 0 }
	if pos(t.BaseCents) || pos(t.BasePerKgCents) || slices.ContainsFunc(t.TierFees, func(f TierFee) bool { return pos(f.Cents) }) {
		return true
	}
	for _, a := range t.Attributes {
		for _, o := range a.ActiveOptions() {
			if pos(o.PriceCents) {
				return true
			}
			for _, c := range o.Prices {
				if pos(c.Cents) {
					return true
				}
			}
		}
	}
	return false
}
