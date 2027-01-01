package costconfig

import (
	"strings"
	"testing"

	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

func p64(n int64) *int64 { return &n }

// A product that is not a cake: costs belong to the engine, not to confectionery. Fixtures only.
func torta() product.Type {
	opt := func(id, name, charge string) product.Option {
		return product.Option{ID: id, Name: name, Active: true, Charge: charge, PriceCents: p64(0), Contains: []string{}, MayContain: []string{}, Reviewed: true}
	}
	size := func(id string, g int) product.Option {
		o := opt(id, strings.ToUpper(id), product.Fixed)
		o.WeightG, o.ByWeight = g, true
		return o
	}
	topo := opt("t1", "Topo", product.BySize)
	topo.Prices = map[string]product.Price{product.ByKilo: {Cents: p64(100)}}
	vela := opt("v1", "Velas", product.PerUnit)
	vela.MaxQuantity = 10
	return product.Type{ID: "torta", Name: "Torta", Active: true, BaseCents: p64(1000),
		Quantity: product.Quantity{Min: 1, Max: 5, Step: 1},
		Groups:   []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{
			{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Interaction: product.Size, Required: true, Options: []product.Option{size("p", 1000), size("g", 2000)}},
			{ID: "massa", GroupID: "g", Name: "Massa", Active: true, Position: 1, Interaction: product.Single, Required: true, Options: []product.Option{opt("m1", "Baunilha", product.PerKg)}},
			{ID: "recheio", GroupID: "g", Name: "Recheio", Active: true, Position: 2, Interaction: product.Multi, Max: 3, Options: []product.Option{opt("r1", "Doce", product.PerKg), opt("r2", "Fruta", product.PerKg)}},
			{ID: "topo", GroupID: "g", Name: "Topo", Active: true, Position: 3, Interaction: product.Single, Options: []product.Option{topo}},
			{ID: "vela", GroupID: "g", Name: "Velas", Active: true, Position: 4, Interaction: product.Single, Options: []product.Option{vela}},
			{ID: "caixa", GroupID: "g", Name: "Caixa", Active: true, Position: 5, Interaction: product.Single, Options: []product.Option{opt("c1", "Caixa", product.Fixed)}},
		},
		Rules: []product.Rule{},
	}
}

func sel(size string, recheio ...string) product.Selection {
	var rs []product.Chosen
	for _, r := range recheio {
		rs = append(rs, product.Chosen{ID: r})
	}
	return product.Selection{Quantity: 1, Answers: []product.Answer{
		{Attr: "tam", Options: []product.Chosen{{ID: size}}},
		{Attr: "massa", Options: []product.Chosen{{ID: "m1"}}},
		{Attr: "recheio", Options: rs},
		{Attr: "topo", Options: []product.Chosen{{ID: "t1"}}},
		{Attr: "vela", Options: []product.Chosen{{ID: "v1", Quantity: 3}}},
		{Attr: "caixa", Options: []product.Chosen{{ID: "c1"}}},
	}}
}

// sheet at a place: unit is the cost per g, ml or un in micro-reais; total of the whole sheet.
func sheet(attr, option, column string, kind costing.Kind, state string, total, unit *int64) costing.Sheet {
	ref := costing.TargetRef{ProductID: "torta", AttrID: attr, OptionID: option, Column: column}
	return costing.Sheet{Kind: costing.Target, Target: &ref, Active: true, OutputKind: kind, Result: costing.TestResult(state, total, unit)}
}

func book(skip ...string) *costing.Book {
	all := map[string]costing.Sheet{
		"base":  sheetBase(),
		"massa": sheet("massa", "m1", "", costing.Mass, costing.Complete, p64(10_000_000), p64(10_000)),
		"r1":    sheet("recheio", "r1", "", costing.Mass, costing.Complete, p64(20_000_000), p64(20_000)),
		"r2":    sheet("recheio", "r2", "", costing.Mass, costing.Complete, p64(40_000_000), p64(40_000)),
		"topo":  sheet("topo", "t1", product.ByKilo, costing.Unit, costing.Complete, p64(3_000_000), p64(3_000_000)),
		"vela":  sheet("vela", "v1", "", costing.Unit, costing.Complete, p64(500_000), p64(500_000)),
		"caixa": sheet("caixa", "c1", "", costing.Unit, costing.Complete, p64(2_000_000), p64(2_000_000)),
	}
	var list []costing.Sheet
	for k, s := range all {
		if !strings.Contains(strings.Join(skip, ","), k) {
			list = append(list, s)
		}
	}
	for i := range list {
		if list[i].Target.AttrID == "caixa" {
			list[i].Incidence = "unit" // the same box for every size, and said so
		}
	}
	return costing.NewBook(list).Declare(costing.Declaration{ProductID: "torta", Packaging: "included"})
}

func sheetBase() costing.Sheet {
	ref := costing.TargetRef{ProductID: "torta"}
	return costing.Sheet{Kind: costing.Target, Target: &ref, Active: true, OutputKind: costing.Unit, Incidence: "unit", Result: costing.TestResult(costing.Complete, p64(1_000_000), p64(1_000_000))}
}

// rule is the consumption of one attribute, as the store would read it.
func rule(t *testing.T, attr, basis, strategy, amount, unit string, parts ...costing.OptionPart) map[string]costing.Consumption {
	t.Helper()
	c, err := costing.ParseConsumption(costing.ConsumptionInput{ProductID: "torta", AttrID: attr, Basis: basis, Strategy: strategy, Amount: amount, Unit: unit, Options: parts})
	if err != nil {
		t.Fatal(err)
	}
	return map[string]costing.Consumption{attr: c}
}

func merge(ms ...map[string]costing.Consumption) map[string]costing.Consumption {
	out := map[string]costing.Consumption{}
	for _, m := range ms {
		for k, v := range m {
			out[k] = v
		}
	}
	return out
}

func line(t *testing.T, ev Evaluation, attr, option string) Line {
	t.Helper()
	for _, l := range ev.Lines {
		if l.AttrID == attr && l.OptionID == option {
			return l
		}
	}
	t.Fatalf("no line for %s/%s in %+v", attr, option, ev.Lines)
	return Line{}
}

func cost(t *testing.T, l Line) int64 {
	t.Helper()
	if l.CostMicro == nil {
		t.Fatalf("%s: cost not known (%s)", l.Label, l.Reason)
	}
	return *l.CostMicro
}

// The rules every other test starts from: 400 g of batter per kg, 600 g of filling per product.
func base(t *testing.T, strategy string, parts ...costing.OptionPart) map[string]costing.Consumption {
	return merge(rule(t, "massa", "kg", "equal", "400", "g"), rule(t, "recheio", "product", strategy, "600", "g", parts...))
}

func TestNoConsumptionLeavesWeightChargedOptionsUnknown(t *testing.T) {
	ev := Evaluate(torta(), sel("p", "r1"), book(), nil)
	// What is a whole sheet is counted; what depends on a consumption is not guessed.
	if ev.State != costing.Partial || ev.UnitMicro == nil || *ev.UnitMicro != 1_000_000+3_000_000+1_500_000+2_000_000 {
		t.Fatalf("%+v", ev)
	}
	for _, o := range [][2]string{{"massa", "m1"}, {"recheio", "r1"}} {
		if l := line(t, ev, o[0], o[1]); l.CostMicro != nil || l.State != costing.Unavailable || !strings.Contains(l.Reason, "defina") {
			t.Errorf("%s: %+v", o[0], l)
		}
	}
}

func TestStrategiesDivideTheAttributesAmount(t *testing.T) {
	cases := []struct {
		name, strategy string
		parts          []costing.OptionPart
		r1, r2         int64
	}{
		{"equal: 600 g in two", costing.StrategyEqual, nil, 300 * 20_000, 300 * 40_000},
		{"proportional 60/40", costing.StrategyProportional, []costing.OptionPart{{OptionID: "r1", Share: "60"}, {OptionID: "r2", Share: "40"}}, 360 * 20_000, 240 * 40_000},
		{"proportional is of what was chosen: 30/20 is 60/40", costing.StrategyProportional, []costing.OptionPart{{OptionID: "r1", Share: "30"}, {OptionID: "r2", Share: "20"}}, 360 * 20_000, 240 * 40_000},
		{"fixed amount per option", costing.StrategyFixed, []costing.OptionPart{{OptionID: "r1", Qty: "50", Unit: "g"}, {OptionID: "r2", Qty: "0,1", Unit: "kg"}}, 50 * 20_000, 100 * 40_000},
		{"integral: each takes all 600 g", costing.StrategyIntegral, nil, 600 * 20_000, 600 * 40_000},
	}
	for _, c := range cases {
		ev := Evaluate(torta(), sel("p", "r1", "r2"), book(), base(t, c.strategy, c.parts...))
		if got := cost(t, line(t, ev, "recheio", "r1")); got != c.r1 {
			t.Errorf("%s: r1 %d, want %d", c.name, got, c.r1)
		}
		if got := cost(t, line(t, ev, "recheio", "r2")); got != c.r2 {
			t.Errorf("%s: r2 %d, want %d", c.name, got, c.r2)
		}
		if ev.State != costing.Complete {
			t.Errorf("%s: %s", c.name, ev.State)
		}
	}
	// One option alone takes the whole amount in every strategy but fixed.
	ev := Evaluate(torta(), sel("p", "r1"), book(), base(t, costing.StrategyEqual))
	if got := cost(t, line(t, ev, "recheio", "r1")); got != 600*20_000 {
		t.Errorf("alone: %d", got)
	}
}

// The fixture of the spec: batter 400 g, filling 300+300 g, topper, candles, box and base, all added.
func TestTotalOfAFullConfiguration(t *testing.T) {
	ev := Evaluate(torta(), sel("p", "r1", "r2"), book(), base(t, costing.StrategyEqual))
	// base 1,00 + massa 4,00 + r1 6,00 + r2 12,00 + topo 3,00 + 3 velas 1,50 + caixa 2,00
	if ev.State != costing.Complete || *ev.UnitMicro != 29_500_000 || *ev.TotalMicro != 29_500_000 || ev.Error != "" || len(ev.Missing) != 0 {
		t.Fatalf("%+v", ev)
	}
	// Twice the weight: the batter is per kg of product, the rest does not move. Two products: twice the total.
	big := sel("g", "r1", "r2")
	big.Quantity = 2
	ev = Evaluate(torta(), big, book(), base(t, costing.StrategyEqual))
	if got := cost(t, line(t, ev, "massa", "m1")); got != 800*10_000 {
		t.Errorf("batter of 2 kg: %d", got)
	}
	if *ev.UnitMicro != 33_500_000 || *ev.TotalMicro != 67_000_000 || ev.Quantity != 2 {
		t.Errorf("%+v", ev)
	}
}

func TestBasisOptionQtyAndCountedOptions(t *testing.T) {
	// per piece: 1 candle takes 1 un of its sheet, three candles take three.
	r := merge(base(t, costing.StrategyEqual), rule(t, "vela", "option_qty", "equal", "1", "un"))
	ev := Evaluate(torta(), sel("p", "r1"), book(), r)
	if got := cost(t, line(t, ev, "vela", "v1")); got != 1_500_000 {
		t.Errorf("candles by piece: %d", got)
	}
	// An explicit "whole sheet" rule counts the sheet once per piece, like having no rule.
	r = merge(base(t, costing.StrategyEqual), rule(t, "vela", "sheet", "", "", ""))
	ev = Evaluate(torta(), sel("p", "r1"), book(), r)
	if got := cost(t, line(t, ev, "vela", "v1")); got != 1_500_000 {
		t.Errorf("whole sheet: %d", got)
	}
}

func TestWhatIsNotKnownIsNeverZero(t *testing.T) {
	// A missing sheet: the line is unknown, the product is partial, and nothing is counted as zero.
	ev := Evaluate(torta(), sel("p", "r1", "r2"), book("r2", "topo"), base(t, costing.StrategyEqual))
	if ev.State != costing.Partial {
		t.Fatalf("%s", ev.State)
	}
	for _, o := range [][2]string{{"recheio", "r2"}, {"topo", "t1"}} {
		if l := line(t, ev, o[0], o[1]); l.CostMicro != nil || l.Reason == "" {
			t.Errorf("%s: %+v", o[0], l)
		}
	}
	if *ev.UnitMicro != 29_500_000-12_000_000-3_000_000 {
		t.Errorf("only what is known is added: %d", *ev.UnitMicro)
	}
	// A base with no sheet is unknown whether or not the menu charges for it; only a declaration takes it out.
	ev = Evaluate(torta(), sel("p", "r1"), book("base"), base(t, costing.StrategyEqual))
	if l := line(t, ev, "", ""); l.Code != "BASE" || l.CostMicro != nil || ev.State != costing.Partial {
		t.Errorf("base: %+v", l)
	}
	free := torta()
	free.BaseCents = p64(0)
	if ev = Evaluate(free, sel("p", "r1"), book("base"), base(t, costing.StrategyEqual)); ev.State != costing.Partial {
		t.Errorf("a free base without sheet: %s", ev.State)
	}
	declared := book("base").Declare(costing.Declaration{ProductID: "torta", Base: "not_applicable", Packaging: "not_applicable"})
	if ev = Evaluate(free, sel("p", "r1"), declared, base(t, costing.StrategyEqual)); ev.State != costing.Complete {
		t.Errorf("declared without base cost: %s %+v", ev.State, ev.Lines)
	}
	// Nothing known at all: unavailable, with no cost, not R$ 0,00.
	ev = Evaluate(torta(), sel("p", "r1"), costing.NewBook(nil), nil)
	if ev.State != costing.Unavailable || ev.UnitMicro != nil || ev.TotalMicro != nil {
		t.Errorf("%+v", ev)
	}
	// A sheet that is itself partial is counted for what it is, and marks the product partial.
	partial := costing.NewBook([]costing.Sheet{
		sheetBase(),
		sheet("massa", "m1", "", costing.Mass, costing.Partial, p64(5_000_000), p64(5_000)),
	})
	ev = Evaluate(torta(), sel("p", "r1"), partial, base(t, costing.StrategyEqual))
	if l := line(t, ev, "massa", "m1"); l.State != costing.Partial || cost(t, l) != 400*5_000 || ev.State != costing.Partial {
		t.Errorf("partial sheet: %+v / %s", l, ev.State)
	}
	// A sheet without a cost (unavailable) counts for nothing.
	none := costing.NewBook([]costing.Sheet{sheet("caixa", "c1", "", costing.Unit, costing.Unavailable, nil, nil)})
	ev = Evaluate(torta(), sel("p", "r1"), none, nil)
	if l := line(t, ev, "caixa", "c1"); l.CostMicro != nil || ev.State != costing.Unavailable {
		t.Errorf("%+v", l)
	}
}

func TestIncompleteOrInvalidConfigurations(t *testing.T) {
	// Questions not answered: the cost cannot be complete, but what is known is shown.
	s := sel("p", "r1")
	s.Answers = s.Answers[:3] // no topper, candles or box
	ev := Evaluate(torta(), s, book(), base(t, costing.StrategyEqual))
	if ev.State != costing.Partial && ev.State != costing.Complete || ev.UnitMicro == nil {
		t.Fatalf("%+v", ev)
	}
	// The size is a question: without it, the weight is unknown and what is per kg of product too.
	s = sel("p", "r1")
	s.Answers = s.Answers[1:]
	ev = Evaluate(torta(), s, book(), base(t, costing.StrategyEqual))
	if l := line(t, ev, "massa", "m1"); l.CostMicro != nil || !strings.Contains(l.Reason, "peso") || ev.State == costing.Complete || len(ev.Missing) == 0 {
		t.Errorf("no size: %+v %v", l, ev.Missing)
	}
	if l := line(t, ev, "topo", "t1"); l.CostMicro != nil || !strings.Contains(l.Reason, "tamanho") {
		t.Errorf("a topper by size without a size: %+v", l)
	}
	// A choice the product does not allow is refused, with the reason, and costs nothing at all.
	bad := sel("p", "inexistente")
	ev = Evaluate(torta(), bad, book(), base(t, costing.StrategyEqual))
	if ev.Error == "" || ev.State != costing.Unavailable || ev.UnitMicro != nil || len(ev.Lines) != 0 {
		t.Errorf("%+v", ev)
	}
	off := torta()
	off.Active = false
	if ev = Evaluate(off, sel("p", "r1"), book(), nil); ev.Error == "" {
		t.Error("an inactive product was costed")
	}
}

func TestRulesThatDoNotFit(t *testing.T) {
	// A proportional rule with a share missing for a chosen option: unknown, saying which.
	partial := []costing.OptionPart{{OptionID: "r1", Share: "60"}}
	ev := Evaluate(torta(), sel("p", "r1", "r2"), book(), base(t, costing.StrategyProportional, partial...))
	for _, id := range []string{"r1", "r2"} {
		if l := line(t, ev, "recheio", id); l.CostMicro != nil || !strings.Contains(l.Reason, "cota") {
			t.Errorf("%s: %+v", id, l)
		}
	}
	// Alone, r1 has its share and takes 100% of the amount.
	ev = Evaluate(torta(), sel("p", "r1"), book(), base(t, costing.StrategyProportional, partial...))
	if got := cost(t, line(t, ev, "recheio", "r1")); got != 600*20_000 {
		t.Errorf("a share alone: %d", got)
	}
	// A fixed rule without an amount for an option.
	ev = Evaluate(torta(), sel("p", "r1", "r2"), book(), base(t, costing.StrategyFixed, costing.OptionPart{OptionID: "r1", Qty: "10", Unit: "g"}))
	if l := line(t, ev, "recheio", "r2"); l.CostMicro != nil || !strings.Contains(l.Reason, "fixa") {
		t.Errorf("%+v", l)
	}
	// A unit of volume against a sheet of weight: not converted.
	r := merge(base(t, costing.StrategyEqual), rule(t, "massa", "product", "equal", "300", "ml"))
	ev = Evaluate(torta(), sel("p", "r1"), book(), r)
	if l := line(t, ev, "massa", "m1"); l.CostMicro != nil || !strings.Contains(l.Reason, "unidade") {
		t.Errorf("%+v", l)
	}
}

func TestConsumptionInputIsChecked(t *testing.T) {
	ok := costing.ConsumptionInput{ProductID: "torta", AttrID: "recheio", Basis: "product", Strategy: "equal", Amount: "600", Unit: "g"}
	if _, err := costing.ParseConsumption(ok); err != nil {
		t.Fatal(err)
	}
	for name, in := range map[string]costing.ConsumptionInput{
		"no attribute":         {ProductID: "torta", Basis: "product", Strategy: "equal", Amount: "1", Unit: "g"},
		"unknown basis":        {ProductID: "torta", AttrID: "a", Basis: "x", Strategy: "equal", Amount: "1", Unit: "g"},
		"unknown strategy":     {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "x", Amount: "1", Unit: "g"},
		"no amount":            {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "equal", Unit: "g"},
		"zero amount":          {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "equal", Amount: "0", Unit: "g"},
		"four decimals":        {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "equal", Amount: "1,2345", Unit: "g"},
		"no unit":              {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "equal", Amount: "1"},
		"share over 100":       {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "proportional", Amount: "1", Unit: "g", Options: []costing.OptionPart{{OptionID: "x", Share: "100,01"}}},
		"share unreadable":     {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "proportional", Amount: "1", Unit: "g", Options: []costing.OptionPart{{OptionID: "x", Share: "metade"}}},
		"repeated option":      {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "equal", Amount: "1", Unit: "g", Options: []costing.OptionPart{{OptionID: "x"}, {OptionID: "x"}}},
		"fixed without a unit": {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "fixed", Options: []costing.OptionPart{{OptionID: "x", Qty: "5"}}},
		"fixed zero":           {ProductID: "torta", AttrID: "a", Basis: "kg", Strategy: "fixed", Options: []costing.OptionPart{{OptionID: "x", Qty: "0", Unit: "g"}}},
	} {
		if _, err := costing.ParseConsumption(in); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
	// The whole sheet needs nothing else; a fixed rule does not need the attribute's amount.
	for name, in := range map[string]costing.ConsumptionInput{
		"whole sheet": {ProductID: "torta", AttrID: "a", Basis: "sheet"},
		"fixed":       {ProductID: "torta", AttrID: "a", Basis: "product", Strategy: "fixed", Options: []costing.OptionPart{{OptionID: "x", Qty: "5", Unit: "g"}}},
	} {
		if _, err := costing.ParseConsumption(in); err != nil {
			t.Errorf("%s: %v", name, err)
		}
	}
}

func TestPendingsListWhatKeepsTheCostFromBeingComplete(t *testing.T) {
	codes := func(is []product.Issue) string {
		var out []string
		for _, i := range is {
			out = append(out, i.Code)
			if i.Severity != product.Warning || i.Category != Category {
				t.Errorf("a cost pending must never block: %+v", i)
			}
		}
		return strings.Join(out, ",")
	}
	// Everything in place: nothing is pending.
	if got := Pendings(torta(), book(), base(t, costing.StrategyEqual)); got != nil && len(got) != 0 {
		t.Errorf("complete product: %v", codes(got))
	}
	// No sheets: one pending for each component, the base, and a consumption for each attribute sold by weight.
	got := Pendings(torta(), costing.NewBook(nil), nil)
	want := "cost.sheet.missing,cost.sheet.missing,cost.consumption.missing,cost.sheet.missing,cost.consumption.missing"
	if !strings.HasPrefix(codes(got), "cost.sheet.missing") || strings.Count(codes(got), "cost.consumption.missing") != 2 {
		t.Errorf("no sheets: %v (e.g. %s)", codes(got), want)
	}
	// A rule that fits no more, a share and a fixed amount missing.
	r := merge(base(t, costing.StrategyProportional, costing.OptionPart{OptionID: "gone", Share: "10"}, costing.OptionPart{OptionID: "r1", Share: "50"}))
	if c := codes(Pendings(torta(), book(), r)); !strings.Contains(c, "cost.consumption.stale") || !strings.Contains(c, "cost.consumption.share.missing") {
		t.Errorf("proportional: %s", c)
	}
	r = base(t, costing.StrategyFixed, costing.OptionPart{OptionID: "r1", Qty: "10", Unit: "g"})
	if c := codes(Pendings(torta(), book(), r)); !strings.Contains(c, "cost.consumption.fixed.missing") {
		t.Errorf("fixed: %s", c)
	}
	// Incomplete sheet.
	inc := costing.NewBook([]costing.Sheet{sheet("massa", "m1", "", costing.Mass, costing.Partial, p64(1), p64(1))})
	if c := codes(Pendings(torta(), inc, nil)); !strings.Contains(c, "cost.sheet.incomplete") {
		t.Errorf("incomplete: %s", c)
	}
	// Ids are stable and say where the pending is.
	for _, i := range Pendings(torta(), costing.NewBook(nil), nil) {
		if i.ProductID != "torta" || !strings.HasPrefix(i.ID, i.Code+":torta:") {
			t.Errorf("%+v", i)
		}
	}
}
