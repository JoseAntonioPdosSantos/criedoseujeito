package costconfig

import (
	"testing"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

// Synthetic fixtures of the seven defects of the cost audit (REG-01..07). Amounts are checked by hand.

// hundred is a product sold by the lot of 100 pieces, divided among kinds.
func hundred() product.Type {
	zero := p64(0)
	kind := func(id string) product.Option {
		return product.Option{ID: id, Name: id, Active: true, Charge: product.Fixed, PriceCents: zero, Contains: []string{}, MayContain: []string{}, Reviewed: true}
	}
	return product.Type{ID: "cento", Name: "Cento", Active: true, BaseCents: p64(9000), Lot: &product.Lot{Size: 100},
		Quantity: product.Quantity{Min: 50, Max: 1000, Step: 50}, Groups: []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{{ID: "tipo", GroupID: "g", Name: "Tipo", Active: true, Interaction: product.Split, Required: true,
			Split: &product.SplitRule{Step: 50, MaxKinds: 4}, Options: []product.Option{kind("k1")}}},
		Rules: []product.Rule{},
	}
}

func hundredSheet(attr, option string, cents int64) costing.Sheet {
	ref := costing.TargetRef{ProductID: "cento", AttrID: attr, OptionID: option}
	micro := p64(cents * costing.MicroPerCent)
	return costing.Sheet{Kind: costing.Target, Target: &ref, Active: true, OutputKind: costing.Unit, Result: costing.TestResult(costing.Complete, micro, micro)}
}

func pieces(n int) product.Selection {
	return product.Selection{Quantity: n, Answers: []product.Answer{{Attr: "tipo", Options: []product.Chosen{{ID: "k1", Quantity: n}}}}}
}

// REG-01: 100 pieces of R$ 0,50 and one box of R$ 2,00 are R$ 52,00, not R$ 5.200,00.
func TestREG01TheHundredIsNotMultipliedTwice(t *testing.T) {
	book := costing.NewBook([]costing.Sheet{hundredSheet("", "", 200), hundredSheet("tipo", "k1", 50)})
	for n, want := range map[int]int64{50: 2700, 100: 5200, 200: 10400, 150: 7900} {
		ev := Evaluate(hundred(), pieces(n), book, nil)
		if ev.TotalMicro == nil || *ev.TotalMicro != want*costing.MicroPerCent {
			t.Errorf("%d pieces: %v, want %d cents (%+v)", n, ev.TotalMicro, want, ev)
		}
	}
}

// REG-02: a cake of 1 kg and one of 2 kg with no rule of what changes are not "complete" at the same cost.
func TestREG02SizesWithoutARuleAreIncomplete(t *testing.T) {
	base1 := sheetBase()
	base1.Incidence = ""
	loose := costing.NewBook([]costing.Sheet{base1,
		sheet("massa", "m1", "", costing.Mass, costing.Complete, p64(10_000_000), p64(10_000)),
		sheet("recheio", "r1", "", costing.Mass, costing.Complete, p64(20_000_000), p64(20_000)),
		sheet("topo", "t1", product.ByKilo, costing.Unit, costing.Complete, p64(3_000_000), p64(3_000_000)),
		sheet("vela", "v1", "", costing.Unit, costing.Complete, p64(500_000), p64(500_000)),
		sheet("caixa", "c1", "", costing.Unit, costing.Complete, p64(2_000_000), p64(2_000_000)),
	}).Declare(costing.Declaration{ProductID: "torta", Packaging: "included"})
	rules := base(t, costing.StrategyEqual)
	for _, size := range []string{"p", "g"} {
		ev := Evaluate(torta(), sel(size, "r1"), loose, rules)
		if ev.State == costing.Complete {
			t.Errorf("%s: base and box say nothing of the size, and the result is complete", size)
		}
	}
	// Saying it once for each is enough, and the part by weight doubles with the weight.
	said := merge(rules, rule(t, "caixa", "sheet", "equal", "", ""))
	base1.Incidence = "unit"
	full := book().Declare(costing.Declaration{ProductID: "torta", Packaging: "included"})
	one, two := Evaluate(torta(), sel("p", "r1"), full, said), Evaluate(torta(), sel("g", "r1"), full, said)
	if one.State != costing.Complete || two.State != costing.Complete {
		t.Fatalf("%s %s: %+v", one.State, two.State, two.Lines)
	}
	if got := cost(t, line(t, two, "massa", "m1")); got != 2*cost(t, line(t, one, "massa", "m1")) {
		t.Errorf("batter: %d", got)
	}
}

// REG-04: a product that charges no base and has no sheet for it says so.
func TestREG04ABaseThatIsMissingIsNeverSilent(t *testing.T) {
	p := hundred()
	p.BaseCents = nil
	ev := Evaluate(p, pieces(100), costing.NewBook([]costing.Sheet{hundredSheet("tipo", "k1", 50)}), nil)
	if ev.State == costing.Complete {
		t.Errorf("no base, no box, and complete: %+v", ev)
	}
}
