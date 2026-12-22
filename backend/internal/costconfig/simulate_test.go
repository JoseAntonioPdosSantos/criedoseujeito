package costconfig

import (
	"strings"
	"testing"

	"criedoseujeito/api/internal/costing"
)

func complete(micro int64) Evaluation {
	return Evaluation{State: costing.Complete, UnitMicro: &micro, TotalMicro: &micro, Quantity: 1, Lines: []Line{}, Missing: []string{}}
}

func bpsp(n int) *int { return &n }

func TestSimulateUsesTheMenuPriceAndTheSuggestions(t *testing.T) {
	pol := costing.Policy{VariableBps: 500, FixedCents: 1500, TargetCMVBps: bpsp(3000), TargetMarBps: bpsp(2000)}
	sim := Simulate(complete(42_000_000), &EnginePrice{TotalCents: 12_000, Closed: true}, nil, pol)
	if sim.Price.Source != "menu" || *sim.Price.UsedCents != 12_000 || sim.Metrics == nil || sim.Metrics.CMVBps != 3500 || sim.Metrics.ResultCents != 5700 {
		t.Fatalf("%+v %+v", sim.Price, sim.Metrics)
	}
	// 35% CMV is above the 30% target: the owner is told, and the price for the target is R$ 140,00.
	if len(sim.Alerts) != 1 || !strings.Contains(sim.Alerts[0], "35,00%") || !strings.Contains(sim.Alerts[0], "30,00%") {
		t.Errorf("alerts: %v", sim.Alerts)
	}
	if sim.ByCMV == nil || *sim.ByCMV.PriceCents != 14_000 || sim.ByCMV.Metrics.CMVBps > 3000 {
		t.Errorf("by CMV: %+v", sim.ByCMV)
	}
	// (42 + 15) / (1 - 0,05 - 0,20) = 76,00
	if sim.ByMargin == nil || *sim.ByMargin.PriceCents != 7600 || sim.ByMargin.Metrics.ResultBps < 2000 {
		t.Errorf("by margin: %+v", sim.ByMargin)
	}
	// The price typed wins over the menu's, and the menu's is still reported.
	typed := int64(20_000)
	sim = Simulate(complete(42_000_000), &EnginePrice{TotalCents: 12_000, Closed: true}, &typed, pol)
	if sim.Price.Source != "informed" || *sim.Price.UsedCents != 20_000 || *sim.Price.EngineCents != 12_000 || len(sim.Alerts) != 0 {
		t.Errorf("%+v alerts %v", sim.Price, sim.Alerts)
	}
}

// A margin is never shown on a cost that is not complete.
func TestSimulateNeverShowsAMarginOnAnIncompleteCost(t *testing.T) {
	micro := int64(10_000_000)
	partial := Evaluation{State: costing.Partial, UnitMicro: &micro, TotalMicro: &micro, Quantity: 1,
		Lines: []Line{{Label: "Recheio: Doce", Reason: "sem ficha"}}, Missing: []string{"tamanho"}}
	pol := costing.Policy{TargetCMVBps: bpsp(3000), TargetMarBps: bpsp(2000)}
	for name, ev := range map[string]Evaluation{"partial": partial, "unavailable": {State: costing.Unavailable, Lines: []Line{}, Missing: []string{}, Error: "produto indisponível"}} {
		sim := Simulate(ev, &EnginePrice{TotalCents: 12_000, Closed: true}, nil, pol)
		if sim.Metrics != nil || sim.ByCMV != nil || sim.ByMargin != nil || len(sim.Alerts) != 0 {
			t.Errorf("%s: %+v", name, sim)
		}
		if len(sim.Cost.Reasons) == 0 || len(sim.Notes) == 0 {
			t.Errorf("%s: no explanation: %+v", name, sim)
		}
	}
	// What is known of a partial cost is reported as such, but the state tells it is not a cost.
	sim := Simulate(partial, nil, nil, pol)
	if sim.Cost.State != costing.Partial || sim.Cost.TotalCents == nil || *sim.Cost.TotalCents != 1000 {
		t.Errorf("%+v", sim.Cost)
	}
}

func TestSimulateWithoutAPriceOrTargets(t *testing.T) {
	// No closed price on the menu and none typed: the suggestions still work, the margin does not.
	sim := Simulate(complete(42_000_000), &EnginePrice{TotalCents: 5000, Closed: false}, nil, costing.Policy{TargetCMVBps: bpsp(3000)})
	if sim.Metrics != nil || sim.Price.UsedCents != nil || sim.ByCMV == nil || sim.ByCMV.PriceCents == nil || len(sim.Notes) == 0 {
		t.Errorf("%+v", sim)
	}
	// A target not set is said, not guessed.
	if sim.ByMargin == nil || sim.ByMargin.PriceCents != nil || sim.ByMargin.Unavailable == "" {
		t.Errorf("%+v", sim.ByMargin)
	}
	// Fees and margin of 100%: no price exists, and the reason is in words.
	sim = Simulate(complete(42_000_000), nil, nil, costing.Policy{VariableBps: 8000, TargetMarBps: bpsp(2000)})
	if sim.ByMargin.PriceCents != nil || !strings.Contains(sim.ByMargin.Unavailable, "100%") {
		t.Errorf("%+v", sim.ByMargin)
	}
	// A sale at a loss is flagged.
	loss := int64(1000)
	sim = Simulate(complete(42_000_000), nil, &loss, costing.Policy{})
	if sim.Metrics == nil || sim.Metrics.ResultCents >= 0 || !strings.Contains(strings.Join(sim.Alerts, " "), "prejuízo") {
		t.Errorf("%+v %v", sim.Metrics, sim.Alerts)
	}
	// Sold by weight: the menu's price is an estimate, and it is said.
	sim = Simulate(complete(42_000_000), &EnginePrice{TotalCents: 12_000, Closed: true, Estimated: true}, nil, costing.Policy{})
	if !strings.Contains(strings.Join(sim.Notes, " "), "pesagem") {
		t.Errorf("%v", sim.Notes)
	}
}
