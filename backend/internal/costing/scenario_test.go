package costing

import (
	"math"
	"testing"
	"testing/quick"
)

func bp(n int) *int { return &n }

// AUX-05: the historical numbers, checked by hand. Synthetic.
func TestHistoricalFixtures(t *testing.T) {
	// R$ 120,00 of revenue, R$ 42,00 of cost, 5% of fees, R$ 15,00 allotted.
	m, err := Analyze(42_000_000, 12_000, Policy{VariableBps: 500, FixedCents: 1500})
	if err != nil || m.CMVBps != 3500 || m.ContributionCents != 7200 || m.ContributionBps != 6000 || m.ResultCents != 5700 || m.ResultBps != 4750 {
		t.Errorf("%+v %v", m, err)
	}
	if p, _ := PriceForCMV(42_000_000, 3000); p != 14_000 {
		t.Errorf("by CMV: %d", p)
	}
	// (50 + 15) / (1 - 9% - 20%) = 91,549..., up to 91,55; and the margin at it reaches the target.
	pol := Policy{VariableBps: 900, FixedCents: 1500}
	p, err := PriceForMargin(50_000_000, pol, 2000)
	if err != nil || p != 9155 {
		t.Errorf("by margin: %d %v", p, err)
	}
	if m, _ := Analyze(50_000_000, p, pol); m.ResultBps < 2000 {
		t.Errorf("under the target after rounding: %d", m.ResultBps)
	}
	// ECO-08: C = 70, fees 5%, contribution 30%: 107,70; without fees 100,00.
	if p, _ := PriceForContribution(70_000_000, Policy{VariableBps: 500, FixedCents: 999}, 3000); p != 10_770 {
		t.Errorf("by contribution: %d", p)
	}
	if p, _ := PriceForContribution(70_000_000, Policy{}, 3000); p != 10_000 {
		t.Errorf("without fees: %d", p)
	}
	if _, err := PriceForContribution(70_000_000, Policy{VariableBps: 7000}, 3000); err == nil {
		t.Error("a denominator of zero gave a price")
	}
	// ECO-09 and EXT-06: 6.800 + 5.400 - 5.960 = 6.240; 38,49% against 36,84% in theory.
	real, err := RealCost(680_000, 540_000, 596_000)
	c := Compare(real, Period{Confirmed: 1, Complete: 1, RevenueCents: 1_621_200, CompleteCents: 1_621_200, CompleteMicro: 5_972_000_000})
	if err != nil || real != 624_000 || *c.RealBps != 3849 || *c.TheoreticalBps != 3684 || *c.DiffCents != 26_800 || *c.DiffBps != 165 {
		t.Errorf("%d %+v %v", real, c, err)
	}
	// ECO-15: a quote of R$ 5.000 with R$ 3.100 of cost and R$ 250 of expenses leaves R$ 1.650: 33%.
	if m, _ := Analyze(3_100_000_000, 500_000, Policy{VariableBps: 500}); m.ContributionCents != 165_000 || m.ContributionBps != 3300 {
		t.Errorf("quote: %+v", m)
	}
}

// EXT-03 and EXT-04.
func TestPlanningFixtures(t *testing.T) {
	for volume, want := range map[int64]int64{100: 1500, 50: 3000} {
		if a, ok := Allot(150_000, volume); !ok || a.PerUnitCents != want {
			t.Errorf("%d: %+v", volume, a)
		}
	}
	if _, ok := Allot(150_000, 0); ok {
		t.Error("allotted over nothing")
	}
	// 120 - 42 - 5% = 72; 1.500 / 72 is 21 units, and 20 leave 60 short.
	m, _ := Analyze(42_000_000, 12_000, Policy{VariableBps: 500})
	if n, ok := BreakEven(150_000, m.ContributionCents); !ok || n != 21 || 20*m.ContributionCents != 144_000 {
		t.Errorf("break even: %d %v", n, ok)
	}
	for _, c := range []int64{0, -100} {
		if _, ok := BreakEven(150_000, c); ok {
			t.Errorf("break even with contribution %d", c)
		}
	}
	if d, ok := MaxDiscount(42_000_000, 12_000, Policy{VariableBps: 500}, 3000); !ok || d != 12_000-6462 {
		t.Errorf("discount: %d %v", d, ok)
	}
	if _, ok := MaxDiscount(42_000_000, 5000, Policy{}, 3000); ok {
		t.Error("a discount under the floor")
	}
	if c, ok := Shift(42_000_000, 1000); !ok || c != 46_200_000 {
		t.Errorf("+10%%: %d", c)
	}
}

// ECO-05 and ECO-21: properties over many values; overflow is refused, never wrapped.
func TestProperties(t *testing.T) {
	allotted := func(total uint32, volume uint16) bool {
		a, ok := Allot(int64(total), int64(volume))
		return !ok && volume == 0 || a.UnitsAtUpper*a.PerUnitCents+(a.Volume-a.UnitsAtUpper)*a.LowerCents == int64(total)
	}
	priced := func(cost uint32, fee, target uint16) bool {
		p := Policy{VariableBps: int(fee) % 4000}
		m := int(target) % 5000
		price, err := PriceForContribution(int64(cost)*100+1, p, m)
		if err != nil {
			return false
		}
		got, err := Analyze(int64(cost)*100+1, price, p)
		return err == nil && got.ContributionBps >= int64(m)
	}
	for _, f := range []any{allotted, priced} {
		if err := quick.Check(f, nil); err != nil {
			t.Error(err)
		}
	}
	if _, ok := PortionCostMicro(math.MaxInt64, math.MaxInt64, "kg", math.MaxInt64, 1); ok {
		t.Error("overflow accepted")
	}
	if _, ok := Shift(math.MaxInt64, 1000); ok {
		t.Error("overflow accepted")
	}
	if _, err := UnitCostMicro(Mass, "ml", 1, 1, 10_000); err == nil {
		t.Error("mass and volume converted")
	}
}
