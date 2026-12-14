package pricing

import (
	"errors"
	"slices"
	"strconv"
	"strings"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// ExtraSelection is one product line of an order. It carries ids, quantities and
// free text only: no price, weight or shop comes from the browser.
type ExtraSelection struct {
	Kind string `json:"kind"` // always "configured"
	// ProductID names a product of the shop's own configuration, and Config has
	// the answers of the customer (see package product).
	ProductID string             `json:"productId"`
	Config    *product.Selection `json:"config"`
}

// Detail is a choice written in words.
type Detail struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

// ExtraQuote is the price and the words of one extra line.
type ExtraQuote struct {
	Kind      string    `json:"kind"`
	Title     string    `json:"title"`
	Details   []Detail  `json:"details"`
	Lines     []Line    `json:"lines"`
	Total     int64     `json:"totalCents"`
	Partial   bool      `json:"partial"`
	Complete  bool      `json:"complete"`
	Missing   []string  `json:"missing"`
	LeadDays  int       `json:"leadDays"`
	Points    int       `json:"points"`
	Allergens Allergens `json:"allergens"`
	WeightG   int       `json:"weightG,omitempty"`
	// Snapshot is the configured product as it was chosen, with the names and
	// prices in use now (configured lines only).
	Snapshot *product.Snapshot `json:"snapshot,omitempty"`
	// Floor and Ceiling are the range the weighing may move the total to; both
	// zero means the price is closed (the total).
	Floor   int64 `json:"floorCents,omitempty"`
	Ceiling int64 `json:"ceilingCents,omitempty"`
}

func newExtra(kind, title string) ExtraQuote {
	return ExtraQuote{Kind: kind, Title: title, Details: []Detail{}, Lines: []Line{}, Missing: []string{},
		Allergens: Allergens{Contains: []string{}, MayContain: []string{}}}
}

// ComputeExtra prices one line: a product the shop built with the
// configuration engine. Missing choices leave it incomplete; choices that do
// not exist or are not offered are errors.
func ComputeExtra(d *catalog.Document, s ExtraSelection) (ExtraQuote, error) {
	if s.Kind != catalog.Configured {
		return ExtraQuote{}, invalid("kind", "produto indisponível")
	}
	return configured(d, s)
}

func (q *ExtraQuote) add(code, label, kind string, unit int64, qty int, price *int64) {
	l := Line{Code: code, Label: label, Type: kind, UnitCents: unit, Quantity: qty, AmountCents: price}
	if price == nil {
		q.Partial = true
	} else {
		q.Total += *price
	}
	q.Lines = append(q.Lines, l)
}

// configured prices a line of a product built with the configuration engine.
// The product must be on and complete as customers are offered it; the answers
// carry ids and text only, and the price is the engine's.
func configured(d *catalog.Document, s ExtraSelection) (ExtraQuote, error) {
	i := slices.IndexFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == s.ProductID })
	if i < 0 || s.Config == nil {
		return ExtraQuote{}, invalid("productId", "produto indisponível")
	}
	t, ok := product.Offer(d.ProductTypes[i])
	if !ok {
		return ExtraQuote{}, invalid("productId", "produto indisponível")
	}
	q := newExtra(catalog.Configured, t.Name)
	snap, err := product.TakeSnapshot(t, *s.Config, catalog.Allergens)
	if err != nil {
		var ce *product.ChoiceError
		if errors.As(err, &ce) {
			return q, invalid(ce.Field, ce.Message)
		}
		return q, err
	}
	r := snap.Result
	q.Total, q.Partial, q.Complete = r.TotalCents, r.Partial, r.Complete
	q.Missing = r.Missing
	q.LeadDays, q.Points, q.WeightG = r.LeadDays, r.Points, r.WeightG
	if r.Terms.Mode == "by_weight" {
		q.Floor, q.Ceiling = r.Terms.FloorCents, r.Terms.CeilingCents
	}
	q.Allergens = Allergens{Contains: r.Allergens.Contains, MayContain: r.Allergens.MayContain, Unknown: r.Allergens.Unknown}
	for _, l := range r.Lines {
		q.Lines = append(q.Lines, Line{Code: l.Code, Label: l.Label, Type: l.Charge, UnitCents: l.UnitCents, WeightG: l.WeightG,
			Quantity: l.Quantity, AmountCents: l.AmountCents})
	}
	if s.Config.Quantity > 1 {
		q.Details = append(q.Details, Detail{"Quantidade", strconv.Itoa(s.Config.Quantity)})
	}
	if snap.Tiers > 1 {
		q.Details = append(q.Details, Detail{"Andares", strconv.Itoa(snap.Tiers)})
	}
	for _, it := range snap.Items {
		label := it.Attr
		if it.Tier > 0 || (snap.Tiers > 1 && slices.ContainsFunc(t.Attributes, func(a product.Attribute) bool { return a.Name == it.Attr && a.Repeat == product.RepeatTier })) {
			label += " (andar " + strconv.Itoa(it.Tier+1) + ")"
		}
		value := strings.Join(it.Options, ", ")
		if it.Text != "" {
			value = it.Text
		}
		q.Details = append(q.Details, Detail{label, value})
	}
	q.Snapshot = &snap
	return q, nil
}
