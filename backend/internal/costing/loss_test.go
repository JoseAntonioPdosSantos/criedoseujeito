package costing

import "testing"

// REG-07: a yield of 80% counts once; a different loss has its own stage, and the two compose.
func TestREG07TheSameLossIsNotCountedTwice(t *testing.T) {
	g := graph()
	// R$ 10,00 per kg bought, 90% of it usable: R$ 11,111... per usable kg.
	unit, err := UnitCostMicro(Mass, "kg", 1000, 1000, 9000)
	if err != nil {
		t.Fatal(err)
	}
	g.ingredients["fruit"] = ingredientCost{name: "Fruta", kind: Mass, unitCostMicro: unit, active: true, yieldBps: 9000}
	line := Line{Ref: RefIngredient, RefID: "fruit", Qty: "720", Unit: "g", Correction: "125"}
	if _, err := g.checkLines("", []Line{line}); err == nil {
		t.Error("a yield and a correction with no stage were accepted")
	}
	line.LossStage = "finish" // 80% at the finishing, after 90% at the preparation: 72% in all
	lines, err := g.checkLines("", []Line{line})
	if err != nil {
		t.Fatal(err)
	}
	g.add("s", "S", Mass, "g", 1_000_000, nil, lines...)
	r := eval(g, "s")
	// 720 g of the finished thing take 1.000 g bought: R$ 10,00.
	if r.TotalMicro == nil || *r.TotalMicro < 9_999_000 || *r.TotalMicro > 10_001_000 || len(r.LossReview) != 0 {
		t.Errorf("%+v", r)
	}
	// What was saved before this rule is flagged for review, not silently converted.
	old := lines[0]
	old.stage = ""
	g.add("old", "Old", Mass, "g", 1_000_000, nil, old)
	if r := eval(g, "old"); len(r.LossReview) != 1 || *r.TotalMicro < 9_999_000 {
		t.Errorf("legacy: %+v", r)
	}
}
