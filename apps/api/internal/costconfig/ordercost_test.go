package costconfig

import (
	"testing"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

func TestCostOrderNeverInventsAZero(t *testing.T) {
	book := costing.NewBook(nil)
	t1 := product.Type{ID: "a", Name: "Bolo", Active: true, Quantity: product.Quantity{Min: 1, Max: 5, Step: 1}}
	// No lines at all: nothing is known.
	c := CostOrder([]product.Type{t1}, nil, 500, book, nil)
	if c.State != costing.Unavailable || c.CostMicro != nil || c.DeliveryCents != 500 || c.Note == "" {
		t.Errorf("no lines: %+v", c)
	}
	// A product that is gone from the version, and one with no sheets: unknown, never zero, price kept.
	c = CostOrder([]product.Type{t1}, []LineInput{{ProductID: "x", TotalCents: 1000}, {ProductID: "a", TotalCents: 2500, Config: product.Selection{Quantity: 1}}}, 0, book, nil)
	if c.State != costing.Unavailable && c.State != costing.Partial {
		t.Errorf("unknown cost is never complete: %+v", c)
	}
	if c.CostMicro != nil && *c.CostMicro == 0 && c.State == costing.Complete {
		t.Errorf("zero cost taken as known: %+v", c)
	}
	if c.PriceCents != 3500 || len(c.Lines) != 2 || c.Lines[0].State != costing.Unavailable || c.Lines[0].Reason == "" {
		t.Errorf("lines: %+v", c)
	}
}
