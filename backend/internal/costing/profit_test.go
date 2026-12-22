package costing

import "testing"

func bps(n int) *int { return &n }

// The spec's fixtures. Costs in micro-reais: R$ 42,00 is 42_000_000.
func TestAnalyzeFixtures(t *testing.T) {
	// cost 42, price 120, fees 5%, allotted fixed 15
	m, err := Analyze(42_000_000, 12_000, Policy{VariableBps: 500, FixedCents: 1500})
	if err != nil {
		t.Fatal(err)
	}
	want := Metrics{PriceCents: 12_000, CostCents: 4200, CMVBps: 3500, VariableCents: 600, ContributionCents: 7200, ContributionBps: 6000,
		FixedCents: 1500, ResultCents: 5700, ResultBps: 4750}
	if m != want {
		t.Errorf("got %+v\nwant %+v", m, want)
	}
	// Without fees and fixed costs the contribution is the result.
	m, _ = Analyze(42_000_000, 12_000, Policy{})
	if m.ContributionCents != 7800 || m.ResultCents != 7800 || m.VariableCents != 0 {
		t.Errorf("%+v", m)
	}
}

func TestPriceByCMV(t *testing.T) {
	// cost 42, CMV target 30% => R$ 140,00
	if p, err := PriceForCMV(42_000_000, 3000); err != nil || p != 14_000 {
		t.Errorf("%d %v", p, err)
	}
	// Never below the target: rounds up to the cent.
	if p, _ := PriceForCMV(10_000_000, 3000); p != 3334 { // 33,333... -> 33,34
		t.Errorf("rounding: %d", p)
	}
	m, _ := Analyze(10_000_000, 3334, Policy{})
	if m.CMVBps > 3000 {
		t.Errorf("the CMV of the suggested price is above the target: %d", m.CMVBps)
	}
	if _, err := PriceForCMV(1, 0); err == nil {
		t.Error("a zero target")
	}
}

func TestPriceByMargin(t *testing.T) {
	// cost 50, allotted 15, fees 9%, margin 20% => 65 / 0,71 = R$ 91,55
	p := Policy{VariableBps: 900, FixedCents: 1500}
	price, err := PriceForMargin(50_000_000, p, 2000)
	if err != nil || price != 9155 {
		t.Fatalf("%d %v", price, err)
	}
	// And the result margin at that price is the margin asked for, or just above.
	m, _ := Analyze(50_000_000, price, p)
	if m.ResultBps < 2000 || m.ResultBps > 2005 {
		t.Errorf("result margin at the suggested price: %d bps", m.ResultBps)
	}
	// Fees and margin that take the whole price: no price exists.
	if _, err := PriceForMargin(50_000_000, Policy{VariableBps: 8000}, 2000); err == nil {
		t.Error("fees + margin = 100% was accepted")
	}
	if _, err := PriceForMargin(50_000_000, Policy{VariableBps: 5000}, 6000); err == nil {
		t.Error("fees + margin > 100% was accepted")
	}
}

func TestAnalyzeAtALoss(t *testing.T) {
	// Selling under the cost: negative result and margin, rounded away from zero, not clamped.
	m, err := Analyze(42_000_000, 3000, Policy{VariableBps: 500, FixedCents: 1000})
	if err != nil {
		t.Fatal(err)
	}
	if m.ResultCents != 3000-4200-150-1000 || m.ResultBps >= 0 || m.CMVBps != 14_000 {
		t.Errorf("%+v", m)
	}
}

func TestAnalyzeRefusesWhatMakesNoSense(t *testing.T) {
	for name, c := range map[string][2]int64{"zero price": {1, 0}, "negative price": {1, -5}, "huge price": {1, maxPriceCents + 1}, "negative cost": {-1, 100}} {
		if _, err := Analyze(c[0], c[1], Policy{}); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
}

func TestParsePolicy(t *testing.T) {
	p, err := ParsePolicy(PolicyInput{VariableRate: "5", FixedCents: 1500, TargetCMV: "30", TargetMargin: "20,5", Revision: 2})
	if err != nil || p.VariableBps != 500 || p.FixedCents != 1500 || *p.TargetCMVBps != 3000 || *p.TargetMarBps != 2050 || p.Revision != 2 {
		t.Fatalf("%+v %v", p, err)
	}
	// Empty targets stay empty (not zero).
	p, err = ParsePolicy(PolicyInput{})
	if err != nil || p.TargetCMVBps != nil || p.TargetMarBps != nil || p.VariableBps != 0 {
		t.Errorf("%+v %v", p, err)
	}
	for name, in := range map[string]PolicyInput{
		"fees over 90%":       {VariableRate: "90,01"},
		"fees unreadable":     {VariableRate: "x"},
		"negative fixed":      {FixedCents: -1},
		"huge fixed":          {FixedCents: 100_000_001},
		"cmv zero":            {TargetCMV: "0"},
		"cmv over 100%":       {TargetCMV: "100,01"},
		"margin over 95%":     {TargetMargin: "95,01"},
		"margin three places": {TargetMargin: "10,123"},
	} {
		if _, err := ParsePolicy(in); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
	if _, err := ParsePolicy(PolicyInput{TargetMargin: "0"}); err != nil {
		t.Errorf("a zero margin target is valid: %v", err)
	}
}
