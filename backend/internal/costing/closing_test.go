package costing

import (
	"errors"
	"testing"
	"time"
)

func i64(v int64) *int64 { return &v }

// The specification's fixture: opening R$ 6.800 + purchases R$ 5.400 - closing R$ 5.960 = R$ 6.240, which is
// 38,49% of a revenue of R$ 16.212; the theoretical cost is R$ 5.972, 36,84%; the difference is R$ 268, 1,65 p.p.
func TestRealCMVAgainstTheoreticalSpecFixture(t *testing.T) {
	real, err := RealCost(680000, 540000, 596000)
	if err != nil || real != 624000 {
		t.Fatalf("real cost %d %v", real, err)
	}
	p := Period{Confirmed: 40, Complete: 40, RevenueCents: 1621200, CompleteCents: 1621200, CompleteMicro: 597200 * MicroPerCent}
	c := Compare(real, p)
	if !c.Comparable || *c.RealBps != 3849 || *c.TheoreticalBps != 3684 || *c.TheoreticalCents != 597200 || *c.DiffCents != 26800 || *c.DiffBps != 165 {
		t.Errorf("%+v real %d theoretical %d diff %d/%d", c, *c.RealBps, *c.TheoreticalBps, *c.DiffCents, *c.DiffBps)
	}
}

func TestComparisonOnlyWhenEveryOrderHasACompleteCost(t *testing.T) {
	// One of the orders has no known cost: the theoretical side is of other sales, so no difference is told.
	p := Period{Confirmed: 3, Complete: 2, RevenueCents: 90000, CompleteCents: 60000, CompleteMicro: 20000 * MicroPerCent}
	c := Compare(30000, p)
	if c.Comparable || c.DiffCents != nil || c.DiffBps != nil || c.NotComparableReason == "" {
		t.Errorf("partial coverage: %+v", c)
	}
	if c.RealBps == nil || *c.RealBps != 3333 || c.TheoreticalBps == nil || *c.TheoreticalBps != 3333 {
		t.Errorf("each side keeps its own figure: %+v", c)
	}
	// No complete order at all: no theoretical figure, and unknown is not zero.
	c = Compare(30000, Period{Confirmed: 2, RevenueCents: 90000})
	if c.TheoreticalCents != nil || c.TheoreticalBps != nil || c.Comparable {
		t.Errorf("nothing known: %+v", c)
	}
	// No sales: no percentage at all.
	c = Compare(30000, Period{})
	if c.RealBps != nil || c.Comparable || c.NotComparableReason == "" {
		t.Errorf("no sales: %+v", c)
	}
	// A real cost below the theoretical one is a negative difference.
	c = Compare(10000, Period{Confirmed: 1, Complete: 1, RevenueCents: 50000, CompleteCents: 50000, CompleteMicro: 15000 * MicroPerCent})
	if !c.Comparable || *c.DiffCents != -5000 || *c.DiffBps != -1000 {
		t.Errorf("negative: %+v %d", c, *c.DiffBps)
	}
}

func TestClosingValidation(t *testing.T) {
	today := time.Date(2026, 12, 19, 15, 0, 0, 0, time.UTC)
	ok := ClosingInput{From: "2026-12-01", To: "2026-12-19", OpeningCents: 1000, PurchasesCents: 500, ClosingCents: 700, Note: "  novembro  "}
	got, err := ok.Validate(today)
	if err != nil || got.Note != "novembro" {
		t.Fatalf("valid: %+v %v", got, err)
	}
	for name, mut := range map[string]func(*ClosingInput){
		"início inválido":      func(c *ClosingInput) { c.From = "01/12/2026" },
		"fim antes do início":  func(c *ClosingInput) { c.To = "2026-11-30" },
		"período no futuro":    func(c *ClosingInput) { c.To = "2026-12-20" },
		"mais de um ano":       func(c *ClosingInput) { c.From = "2025-01-01" },
		"valor negativo":       func(c *ClosingInput) { c.PurchasesCents = -1 },
		"valor gigante":        func(c *ClosingInput) { c.OpeningCents = 10_000_000_001 },
		"estoque final demais": func(c *ClosingInput) { c.ClosingCents = 1501 },
		"observação longa":     func(c *ClosingInput) { c.Note = string(make([]rune, 301)) },
	} {
		in := ok
		mut(&in)
		var fe *FieldError
		if _, err := in.Validate(today); !errors.As(err, &fe) {
			t.Errorf("%s: %v", name, err)
		}
	}
	// The last day may be today; and stock that ends exactly at what was available costs nothing.
	in := ok
	in.ClosingCents = 1500
	if _, err := in.Validate(today); err != nil {
		t.Errorf("zero cost: %v", err)
	}
}
