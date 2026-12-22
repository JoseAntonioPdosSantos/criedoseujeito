package catalog

import (
	"time"

	"criedoseujeito/api/internal/product"
)

// StampReviews records who reviewed the allergens of an option and when. The
// browser's own claim is never kept: an option newly marked as reviewed gets
// the time and the person of this save; one that already was keeps what was
// recorded; one taken back loses it. before are the documents already stored
// (the published one first, then the draft: the later one wins), so saving the
// same thing again never looks like a change.
func StampReviews(next *Document, by string, at time.Time, before ...*Document) {
	type key struct{ product, attr, option string }
	known := map[key]product.Option{}
	for _, prev := range before {
		if prev == nil {
			continue
		}
		for _, t := range prev.ProductTypes {
			for _, a := range t.Attributes {
				for _, o := range a.Options {
					if o.Reviewed { // reviewed before the record existed stays as it is: no invented date
						known[key{t.ID, a.ID, o.ID}] = o
					} else {
						delete(known, key{t.ID, a.ID, o.ID})
					}
				}
			}
		}
	}
	stamp := at.UTC().Format(time.RFC3339)
	for ti := range next.ProductTypes {
		t := &next.ProductTypes[ti]
		for ai := range t.Attributes {
			a := &t.Attributes[ai]
			for oi := range a.Options {
				o := &a.Options[oi]
				if a.Interaction == product.Size { // a size is a unit of measure, not food: it carries no allergens
					o.Edible, o.Reviewed, o.Contains, o.MayContain = false, false, []string{}, []string{}
				}
				old, had := known[key{t.ID, a.ID, o.ID}]
				switch {
				case !o.Reviewed:
					o.ReviewedAt, o.ReviewedBy = "", ""
				case had:
					o.ReviewedAt, o.ReviewedBy = old.ReviewedAt, old.ReviewedBy
				default:
					o.ReviewedAt, o.ReviewedBy = stamp, by
				}
			}
		}
	}
}
