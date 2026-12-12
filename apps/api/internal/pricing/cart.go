package pricing

import (
	"slices"
	"strings"

	"meucake/api/internal/catalog"
)

// maxExtras bounds the lines of one order besides the cake.
const maxExtras = 12

// Cart is everything the customer wants in one order: the festive cake, if
// they build one, and any number of other product lines. Delivery is part of
// the selection either way.
type Cart struct {
	Selection Selection        `json:"selection"`
	Extras    []ExtraSelection `json:"extras"`
}

// HasCake says whether the cart holds a festive cake. A selection with no size
// is only the delivery choice.
func (c Cart) HasCake() bool { return c.Selection.WeightG > 0 || c.Selection.TierCount > 0 }

// CartResult is the price of a whole order.
type CartResult struct {
	Cake          *Result      `json:"cake"`
	Extras        []ExtraQuote `json:"extras"`
	DeliveryCents int64        `json:"deliveryCents"` // already inside the cake total when there is a cake
	DeliveryLine  *Line        `json:"deliveryLine"`
	TotalCents    int64        `json:"totalCents"`
	FloorCents    int64        `json:"floorCents"`
	CeilingCents  int64        `json:"ceilingCents"`
	Partial       bool         `json:"partial"`
	Complete      bool         `json:"complete"`
	Missing       []string     `json:"missing"`
	LeadDays      int          `json:"leadDays"`
	Points        int          `json:"points"`
	Allergens     Allergens    `json:"allergens"`
	Notice        string       `json:"allergenNotice"`
}

// ComputeCart prices the whole order from ids and quantities.
func ComputeCart(d *catalog.Document, c Cart) (CartResult, error) {
	r := CartResult{Extras: []ExtraQuote{}, Missing: []string{}}
	if len(c.Extras) > maxExtras {
		return r, invalid("extras", "itens demais no pedido")
	}
	var parts []Allergens
	if c.HasCake() {
		if !d.Products.Sells(catalog.FestiveCake) {
			return r, invalid("selection", "bolo confeitado indisponível")
		}
		cake, err := Compute(d, c.Selection)
		if err != nil {
			return r, err
		}
		r.Cake = &cake
		r.TotalCents, r.FloorCents, r.CeilingCents = cake.TotalCents, cake.Terms.FloorCents, cake.Terms.CeilingCents
		r.Partial, r.Missing = cake.Partial, slices.Clone(cake.Missing)
		r.LeadDays, r.Points = cake.LeadDays, cake.Points
		r.DeliveryCents = cake.DeliveryCents
		parts = append(parts, cake.Allergens)
		r.Notice = cake.AllergenNotice
	} else if c.Selection.Delivery {
		line, fee, err := deliveryOnly(d, c.Selection.ZoneID)
		if err != nil {
			return r, err
		}
		r.DeliveryLine, r.DeliveryCents = &line, fee
		r.TotalCents += fee
		r.FloorCents += fee
		r.CeilingCents += fee
		r.Partial = line.AmountCents == nil
	}
	if r.Notice == "" {
		r.Notice = notice(d)
	}
	for _, e := range c.Extras {
		q, err := ComputeExtra(d, e)
		if err != nil {
			return r, err
		}
		r.Extras = append(r.Extras, q)
		r.TotalCents += q.Total
		r.FloorCents += q.Total
		r.CeilingCents += q.Total
		if q.Ceiling > 0 {
			r.FloorCents += q.Floor - q.Total
			r.CeilingCents += q.Ceiling - q.Total
		}
		r.Partial = r.Partial || q.Partial
		for _, m := range q.Missing {
			r.Missing = append(r.Missing, q.Title+": "+m)
		}
		r.LeadDays = max(r.LeadDays, q.LeadDays)
		r.Points += q.Points
		parts = append(parts, q.Allergens)
	}
	if !c.HasCake() && len(c.Extras) == 0 {
		r.Missing = append(r.Missing, "escolher o que levar")
	}
	r.Allergens = merge(parts...)
	r.Complete = len(r.Missing) == 0
	return r, nil
}

func deliveryOnly(d *catalog.Document, zoneID string) (Line, int64, error) {
	b := builder{d: d, r: &Result{Lines: []Line{}}}
	if err := b.delivery(zoneID); err != nil {
		return Line{}, 0, err
	}
	return b.r.Lines[0], b.r.DeliveryCents, nil
}

func notice(d *catalog.Document) string {
	return strings.TrimSpace(CrossContact + " " + d.AllergenNote)
}
