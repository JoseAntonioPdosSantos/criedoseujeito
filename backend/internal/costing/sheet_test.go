package costing

import (
	"strings"
	"testing"
)

// Fixtures only: nothing here is real data. Costs are micro-reais per g, ml or un.
func graph() *Graph {
	return &Graph{
		ingredients: map[string]ingredientCost{
			"flour":  {"Farinha", Mass, 6_500, true, 0, false, false},  // R$ 6,50/kg
			"milk":   {"Leite", Volume, 5_000, true, 0, false, false},  // R$ 5,00/L
			"egg":    {"Ovo", Unit, 600_000, true, 0, false, false},    // R$ 0,60 cada
			"cocoa":  {"Cacau", Mass, 40_000, true, 0, false, false},   // R$ 40,00/kg
			"old":    {"Antigo", Mass, 10_000, false, 0, false, false}, // inativo
			"flour2": {"Farinha de arroz", Mass, 9_000, true, 0, false, false},
		},
		sheets: map[string]sheet{},
	}
}

func (g *Graph) add(id, name string, kind Kind, unit string, qtyMilli int64, manual *int64, lines ...line) {
	g.sheets[id] = sheet{id: id, name: name, active: true, outKind: kind, outUnit: unit, outQtyMilli: qtyMilli, manualCents: manual, lines: lines}
}

func eval(g *Graph, id string) Result {
	return g.evaluate(id, 0, map[string]Result{}, map[string]bool{})
}
func ptr(n int64) *int64 { return &n }

func TestSheetCostFromSupplies(t *testing.T) {
	g := graph()
	// Massa: 300 g de farinha, 2 ovos e 200 ml de leite rendem 1 kg.
	g.add("batter", "Massa", Mass, "kg", 1000, nil,
		line{RefIngredient, "flour", 300_000, "g", 10_000, ""},
		line{RefIngredient, "egg", 2_000, "un", 10_000, ""},
		line{RefIngredient, "milk", 200_000, "ml", 10_000, ""})
	r := eval(g, "batter")
	// 300 g * 0,0065 = 1,95 ; 2 ovos = 1,20 ; 200 ml * 0,005 = 1,00 ; total R$ 4,15
	if r.State != Complete || r.TotalMicro == nil || *r.TotalMicro != 4_150_000 {
		t.Fatalf("total = %+v", r)
	}
	// rende 1 kg = 1000 g: R$ 0,00415 por g
	if r.UnitCostMicro == nil || *r.UnitCostMicro != 4_150 {
		t.Errorf("unit cost = %v", r.UnitCostMicro)
	}
	if len(r.Lines) != 3 || *r.Lines[0].CostMicro != 1_950_000 || *r.Lines[1].CostMicro != 1_200_000 || *r.Lines[2].CostMicro != 1_000_000 {
		t.Errorf("lines = %+v", r.Lines)
	}
}

func TestCorrectionFactorAndUnits(t *testing.T) {
	g := graph()
	// 1 kg de cacau com fator de correção de 110%: usa 10% a mais do que o líquido.
	g.add("a", "A", Mass, "g", 1000, nil, line{RefIngredient, "cocoa", 1_000, "kg", 11_000, ""})
	if r := eval(g, "a"); *r.TotalMicro != 44_000_000 { // 1000 g * 0,04 * 1,10 = R$ 44,00
		t.Errorf("with correction = %d", *r.TotalMicro)
	}
	// A mesma quantidade em gramas e em kg dá o mesmo custo.
	g.add("b", "B", Mass, "g", 1000, nil, line{RefIngredient, "cocoa", 250_000, "g", 10_000, ""})
	g.add("c", "C", Mass, "g", 1000, nil, line{RefIngredient, "cocoa", 250, "kg", 10_000, ""})
	if *eval(g, "b").TotalMicro != *eval(g, "c").TotalMicro || *eval(g, "b").TotalMicro != 10_000_000 {
		t.Errorf("250 g vs 0,25 kg: %d %d", *eval(g, "b").TotalMicro, *eval(g, "c").TotalMicro)
	}
	// Meio grama não se perde em divisão inteira.
	g.add("d", "D", Mass, "g", 1000, nil, line{RefIngredient, "cocoa", 500, "g", 10_000, ""}) // 0,5 g
	if *eval(g, "d").TotalMicro != 20_000 {
		t.Errorf("half a gram = %d", *eval(g, "d").TotalMicro)
	}
}

func TestSheetUsingARecipe(t *testing.T) {
	g := graph()
	// Brigadeiro: R$ 30,00 por 1 kg (custo manual).
	g.add("brig", "Brigadeiro", Mass, "kg", 1000, ptr(3000))
	// Recheio usa 300 g do brigadeiro e 100 g de cacau.
	g.add("fill", "Recheio", Mass, "kg", 1000, nil,
		line{RefSheet, "brig", 300_000, "g", 10_000, ""},
		line{RefIngredient, "cocoa", 100_000, "g", 10_000, ""})
	r := eval(g, "fill")
	// 300 g de R$ 30/kg = R$ 9,00; 100 g de cacau = R$ 4,00
	if r.State != Complete || *r.TotalMicro != 13_000_000 {
		t.Errorf("recipe in recipe: %+v", r)
	}
	if !eval(g, "brig").Manual {
		t.Error("a manual cost is marked as manual")
	}
	// Mudar o custo da receita muda a ficha que a usa.
	g.add("brig", "Brigadeiro", Mass, "kg", 1000, ptr(4000))
	if r := eval(g, "fill"); *r.TotalMicro != 16_000_000 {
		t.Errorf("after the recipe got dearer: %d", *r.TotalMicro)
	}
	// Uma receita que rende 500 g custa a metade por grama de uma que rende 1 kg com o mesmo gasto.
	g.add("half", "Metade", Mass, "g", 500_000, ptr(3000))
	g.add("use", "Uso", Mass, "g", 1000, nil, line{RefSheet, "half", 250_000, "g", 10_000, ""})
	if r := eval(g, "use"); *r.TotalMicro != 15_000_000 { // metade da receita = R$ 15,00
		t.Errorf("share of a recipe: %d", *r.TotalMicro)
	}
	if r := eval(g, "half"); *r.UnitCostMicro != 60_000 { // R$ 30 / 500 g
		t.Errorf("unit cost of the half recipe: %d", *r.UnitCostMicro)
	}
}

// Unknown is never zero.
func TestUnknownCostIsNeverZero(t *testing.T) {
	g := graph()
	g.add("empty", "Vazia", Mass, "kg", 1000, nil)
	r := eval(g, "empty")
	if r.State != Unavailable || r.TotalMicro != nil || r.UnitCostMicro != nil || len(r.Missing) == 0 {
		t.Errorf("empty sheet = %+v", r)
	}
	// Uma receita sem custo faz a ficha que a usa ficar parcial: o que se sabe soma, o resto é dito.
	g.add("fill", "Recheio", Mass, "kg", 1000, nil,
		line{RefSheet, "empty", 100_000, "g", 10_000, ""},
		line{RefIngredient, "cocoa", 100_000, "g", 10_000, ""})
	r = eval(g, "fill")
	if r.State != Partial || r.TotalMicro == nil || *r.TotalMicro != 4_000_000 || !contains(r.Missing, "Vazia") {
		t.Errorf("partial = %+v", r)
	}
	// Só receitas sem custo: indisponível, não zero.
	g.add("only", "Só", Mass, "kg", 1000, nil, line{RefSheet, "empty", 100_000, "g", 10_000, ""})
	if r := eval(g, "only"); r.State != Unavailable || r.TotalMicro != nil {
		t.Errorf("only unknown = %+v", r)
	}
	// Parcial passa adiante: quem usa uma receita parcial também é parcial.
	g.add("top", "Topo", Mass, "kg", 1000, nil, line{RefSheet, "fill", 500_000, "g", 10_000, ""})
	if r := eval(g, "top"); r.State != Partial {
		t.Errorf("a partial recipe makes the user partial: %+v", r)
	}
	// Custo manual zero é zero de verdade (uma escolha), diferente de não saber.
	g.add("free", "Grátis", Unit, "un", 1000, ptr(0))
	if r := eval(g, "free"); r.State != Complete || *r.TotalMicro != 0 {
		t.Errorf("a manual zero: %+v", r)
	}
}

func TestInactiveInputsAreWarnedNotHidden(t *testing.T) {
	g := graph()
	g.add("x", "X", Mass, "kg", 1000, nil, line{RefIngredient, "old", 100_000, "g", 10_000, ""})
	r := eval(g, "x")
	if r.State != Complete || *r.TotalMicro != 1_000_000 || r.Lines[0].Warning != "inactive" {
		t.Errorf("inactive supply: %+v", r)
	}
}

func TestCyclesAreRefusedAndHarmless(t *testing.T) {
	g := graph()
	g.add("a", "A", Mass, "kg", 1000, nil, line{RefSheet, "b", 100_000, "g", 10_000, ""})
	g.add("b", "B", Mass, "kg", 1000, nil, line{RefSheet, "a", 100_000, "g", 10_000, ""})
	// Mesmo que um ciclo chegasse ao banco, o cálculo termina e diz que não sabe.
	if r := eval(g, "a"); r.State != Unavailable || r.TotalMicro != nil {
		t.Errorf("cycle = %+v", r)
	}
	// Na hora de salvar, a ficha A não pode usar a B se a B usa a A.
	g2 := graph()
	g2.add("a", "A", Mass, "kg", 1000, nil, line{RefIngredient, "flour", 1_000, "g", 10_000, ""})
	g2.add("b", "B", Mass, "kg", 1000, nil, line{RefSheet, "a", 100_000, "g", 10_000, ""})
	if _, err := g2.checkLines("a", []Line{{Ref: RefSheet, RefID: "b", Qty: "100", Unit: "g"}}); err == nil || !strings.Contains(err.Error(), "contar a si mesma") && !strings.Contains(err.Error(), "si mesma") {
		t.Errorf("a recipe containing itself through another: %v", err)
	}
	if _, err := g2.checkLines("a", []Line{{Ref: RefSheet, RefID: "a", Qty: "100", Unit: "g"}}); err == nil {
		t.Error("a recipe containing itself")
	}
}

func TestLinesValidation(t *testing.T) {
	g := graph()
	g.add("rec", "Receita", Mass, "kg", 1000, ptr(100))
	g.add("liq", "Calda", Volume, "L", 1000, ptr(100))
	g.sheets["off"] = sheet{id: "off", name: "Parada", active: false, outKind: Mass, outUnit: "kg", outQtyMilli: 1000}
	g.add("tgt", "", Mass, "kg", 1000, ptr(100)) // ficha de componente: nunca é usada em outra
	for name, l := range map[string]Line{
		"unidade de volume para um sólido": {Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "L"},
		"unidade de peso para um líquido":  {Ref: RefIngredient, RefID: "milk", Qty: "1", Unit: "kg"},
		"unidade de contagem para peso":    {Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "un"},
		"quantidade zero":                  {Ref: RefIngredient, RefID: "flour", Qty: "0", Unit: "g"},
		"quantidade vazia":                 {Ref: RefIngredient, RefID: "flour", Qty: "", Unit: "g"},
		"quatro casas decimais":            {Ref: RefIngredient, RefID: "flour", Qty: "1,2345", Unit: "g"},
		"unidade desconhecida":             {Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "oz"},
		"insumo inexistente":               {Ref: RefIngredient, RefID: "nada", Qty: "1", Unit: "g"},
		"insumo inativo":                   {Ref: RefIngredient, RefID: "old", Qty: "1", Unit: "g"},
		"receita inexistente":              {Ref: RefSheet, RefID: "nada", Qty: "1", Unit: "g"},
		"receita inativa":                  {Ref: RefSheet, RefID: "off", Qty: "1", Unit: "g"},
		"receita de outro tipo de medida":  {Ref: RefSheet, RefID: "liq", Qty: "1", Unit: "kg"},
		"ficha de componente como receita": {Ref: RefSheet, RefID: "tgt", Qty: "1", Unit: "g"},
		"tipo de referência inválido":      {Ref: "x", RefID: "flour", Qty: "1", Unit: "g"},
		"correção abaixo de 100%":          {Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "g", Correction: "99"},
		"correção acima de 1000%":          {Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "g", Correction: "1000,01"},
		"correção ilegível":                {Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "g", Correction: "dez"},
	} {
		if _, err := g.checkLines("", []Line{l}); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
	// A mesma coisa duas vezes: some as quantidades numa linha só.
	dup := Line{Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "g"}
	if _, err := g.checkLines("", []Line{dup, dup}); err == nil {
		t.Error("a repeated line was accepted")
	}
	many := make([]Line, 51)
	for i := range many {
		many[i] = Line{Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "g"}
	}
	if _, err := g.checkLines("", many); err == nil {
		t.Error("51 lines were accepted")
	}
	// O que vale passa, com e sem fator de correção, com receita e com insumo.
	ok, err := g.checkLines("", []Line{
		{Ref: RefIngredient, RefID: "flour", Qty: "1,5", Unit: "kg", Correction: "100"},
		{Ref: RefIngredient, RefID: "milk", Qty: "200", Unit: "ml", Correction: "110,5"},
		{Ref: RefSheet, RefID: "rec", Qty: "300", Unit: "g"}})
	if err != nil || len(ok) != 3 || ok[0].qtyMilli != 1500 || ok[1].corrBps != 11_050 || ok[2].corrBps != 10_000 {
		t.Errorf("valid lines: %+v %v", ok, err)
	}
}

func TestSheetInput(t *testing.T) {
	g := graph()
	flour := []Line{{Ref: RefIngredient, RefID: "flour", Qty: "1", Unit: "kg"}}
	cases := map[string]SheetInput{
		"receita sem nome":               {Kind: Recipe, OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"receita com nome longo":         {Kind: Recipe, Name: strings.Repeat("x", 81), OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"tipo inválido":                  {Kind: "x", OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"ficha sem componente":           {Kind: Target, OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"opção sem atributo":             {Kind: Target, Target: &TargetRef{ProductID: "p", OptionID: "o"}, OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"coluna sem opção":               {Kind: Target, Target: &TargetRef{ProductID: "p", AttrID: "a", Column: "g"}, OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"rendimento zero":                {Kind: Recipe, Name: "R", OutputQty: "0", OutputUnit: "kg", Lines: flour},
		"unidade de rendimento inválida": {Kind: Recipe, Name: "R", OutputQty: "1", OutputUnit: "xx", Lines: flour},
		"nem composição nem custo":       {Kind: Recipe, Name: "R", OutputQty: "1", OutputUnit: "kg"},
		"manual e composição juntos":     {Kind: Recipe, Name: "R", OutputQty: "1", OutputUnit: "kg", Lines: flour, ManualCostCents: ptr(100)},
		"custo manual negativo":          {Kind: Recipe, Name: "R", OutputQty: "1", OutputUnit: "kg", ManualCostCents: ptr(-1)},
		"custo manual acima do limite":   {Kind: Recipe, Name: "R", OutputQty: "1", OutputUnit: "kg", ManualCostCents: ptr(100_000_001)},
	}
	for name, in := range cases {
		if _, err := checkSheet(g, "", in); err == nil {
			t.Errorf("%s was accepted", name)
		}
	}
	for name, in := range map[string]SheetInput{
		"receita com composição":   {Kind: Recipe, Name: "  Brigadeiro   de  panela ", OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"receita com custo manual": {Kind: Recipe, Name: "R", OutputQty: "0,5", OutputUnit: "L", ManualCostCents: ptr(0), Note: "doação"},
		"ficha da base do produto": {Kind: Target, Target: &TargetRef{ProductID: "p"}, OutputQty: "1", OutputUnit: "un", ManualCostCents: ptr(250)},
		"ficha de uma opção":       {Kind: Target, Target: &TargetRef{ProductID: "p", AttrID: "a", OptionID: "o"}, OutputQty: "1", OutputUnit: "kg", Lines: flour},
		"ficha de um tamanho":      {Kind: Target, Target: &TargetRef{ProductID: "p", AttrID: "a", OptionID: "o", Column: "*"}, OutputQty: "1", OutputUnit: "kg", Lines: flour},
	} {
		if _, err := checkSheet(g, "", in); err != nil {
			t.Errorf("%s: %v", name, err)
		}
	}
	if r, _ := checkSheet(g, "", SheetInput{Kind: Recipe, Name: "  Brigadeiro   de  panela ", OutputQty: "1", OutputUnit: "kg", Lines: flour}); r.name != "Brigadeiro de panela" {
		t.Errorf("name = %q", r.name)
	}
}

func contains(list []string, s string) bool {
	for _, x := range list {
		if x == s {
			return true
		}
	}
	return false
}
