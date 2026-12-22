package pricing

import (
	"slices"
	"strings"

	"criedoseujeito/api/internal/catalog"
)

// maxExtras bounds the lines of one order besides the cake.
const maxExtras = 12

// Cart is everything the customer wants in one order: any number of product
// lines, and how to receive them.
type Cart struct {
	Selection Selection        `json:"selection"`
	Extras    []ExtraSelection `json:"extras"`
}

// CartResult is the price of a whole order.
type CartResult struct {
	Extras        []ExtraQuote `json:"extras"`
	DeliveryCents int64        `json:"deliveryCents"`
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
	// A page opened before the cake became a product still sends it apart.
	if c.Selection.WeightG > 0 || c.Selection.TierCount > 0 {
		return r, invalid("selection", "o cardápio mudou: recarregue a página")
	}
	var parts []Allergens
	if c.Selection.Delivery {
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
	r.Notice = notice(d)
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
	if len(c.Extras) == 0 {
		r.Missing = append(r.Missing, "escolher o que levar")
	}
	r.Allergens = merge(parts...)
	r.Complete = len(r.Missing) == 0
	return r, nil
}

func deliveryOnly(d *catalog.Document, zoneID string) (Line, int64, error) {
	line := Line{Code: "DELIVERY", Label: "Entrega: região a combinar", Type: catalog.OnRequest}
	var fee int64
	if zoneID != "" {
		i := slices.IndexFunc(d.Zones, func(z catalog.Zone) bool { return z.ID == zoneID && z.Active })
		if i < 0 {
			return line, 0, invalid("zoneId", "região indisponível")
		}
		z := d.Zones[i]
		line.Label = "Entrega: " + z.Name
		if z.FeeCents != nil {
			fee = *z.FeeCents
			amount := fee
			line.Type, line.UnitCents, line.AmountCents = "delivery", fee, &amount
		}
	}
	return line, fee, nil
}

func notice(d *catalog.Document) string {
	return strings.TrimSpace(CrossContact + " " + d.AllergenNote)
}
