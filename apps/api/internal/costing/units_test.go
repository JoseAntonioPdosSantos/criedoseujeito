package costing_test

import (
	"errors"
	"testing"

	"criedoseujeito/api/internal/costing"
)

// The examples of the specification are the fixtures: nothing here is real data.
func TestUnitCost(t *testing.T) {
	for _, c := range []struct {
		name  string
		kind  costing.Kind
		unit  string
		price int64
		qty   int64 // thousandths of the purchase unit
		yield int
		want  int64 // micro-reais per g, ml or un
	}{
		{"1 kg de farinha a R$ 6,50", costing.Mass, "kg", 650, 1000, 10000, 6_500}, // R$ 0,0065 por g
		{"R$ 40/kg com 80% de rendimento vira R$ 50/kg", costing.Mass, "kg", 4000, 1000, 8000, 50_000},
		{"a mesma farinha em gramas", costing.Mass, "g", 650, 1_000_000, 10000, 6_500},
		{"leite 1 L a R$ 5,00", costing.Volume, "L", 500, 1000, 10000, 5_000},
		{"leite em ml", costing.Volume, "ml", 500, 1_000_000, 10000, 5_000},
		{"30 ovos a R$ 18,00", costing.Unit, "un", 1800, 30_000, 10000, 600_000},
		{"embalagem por unidade", costing.Unit, "un", 250, 1000, 10000, 2_500_000},
		{"meia dúzia de 1,5 kg: três casas decimais", costing.Mass, "kg", 1099, 1500, 10000, 7_327}, // 10,99/1500 g = 0,0073266… arredonda para cima
		{"insumo grátis", costing.Mass, "kg", 0, 1000, 10000, 0},
		{"arredonda meio para cima", costing.Unit, "un", 1, 4_000, 10000, 2_500},
		{"rendimento mínimo (0,01%)", costing.Mass, "g", 100, 1000, 1, 10_000_000_000},
	} {
		got, err := costing.UnitCostMicro(c.kind, c.unit, c.price, c.qty, c.yield)
		if err != nil || got != c.want {
			t.Errorf("%s: got %d (%v), want %d", c.name, got, err, c.want)
		}
	}
}

func TestUnitCostRefusesWhatDoesNotAdd(t *testing.T) {
	for _, c := range []struct {
		name  string
		kind  costing.Kind
		unit  string
		price int64
		qty   int64
		yield int
		want  error
	}{
		{"kg para um líquido: massa e volume nunca se convertem sozinhos", costing.Volume, "kg", 100, 1000, 10000, costing.ErrIncompatibleUnit},
		{"litro para um sólido", costing.Mass, "L", 100, 1000, 10000, costing.ErrIncompatibleUnit},
		{"unidade para peso", costing.Mass, "un", 100, 1000, 10000, costing.ErrIncompatibleUnit},
		{"unidade desconhecida", costing.Mass, "oz", 100, 1000, 10000, costing.ErrIncompatibleUnit},
		{"tipo desconhecido", costing.Kind("x"), "kg", 100, 1000, 10000, costing.ErrIncompatibleUnit},
		{"quantidade zero", costing.Mass, "kg", 100, 0, 10000, costing.ErrNotPositive},
		{"quantidade negativa", costing.Mass, "kg", 100, -1, 10000, costing.ErrNotPositive},
		{"preço negativo", costing.Mass, "kg", -1, 1000, 10000, costing.ErrBadPrice},
		{"rendimento zero (divisão por zero)", costing.Mass, "kg", 100, 1000, 0, costing.ErrBadYield},
		{"rendimento acima de 100%", costing.Mass, "kg", 100, 1000, 10001, costing.ErrBadYield},
	} {
		if _, err := costing.UnitCostMicro(c.kind, c.unit, c.price, c.qty, c.yield); !errors.Is(err, c.want) {
			t.Errorf("%s: err = %v, want %v", c.name, err, c.want)
		}
	}
}

// The largest values the database accepts either give a cost or are refused, never a wrong number.
func TestUnitCostAtTheLimits(t *testing.T) {
	if _, err := costing.UnitCostMicro(costing.Mass, "kg", 100_000_000, 1_000_000_000, 10000); err != nil {
		t.Errorf("the largest pack: %v", err)
	}
	if got, err := costing.UnitCostMicro(costing.Mass, "g", 100_000_000, 1, 1); err == nil {
		t.Errorf("an absurd cost must be refused, got %d", got)
	}
}

func TestDecimals(t *testing.T) {
	for in, want := range map[string]int64{"1": 1000, "1,5": 1500, "1.5": 1500, "0,250": 250, "1.250,5": 1_250_500, " 2 ": 2000, "0": 0, "10,000": 10_000} {
		if got, err := costing.ParseDecimal(in, 3); err != nil || got != want {
			t.Errorf("ParseDecimal(%q) = %d %v, want %d", in, got, err, want)
		}
	}
	for _, in := range []string{"", "abc", "1,2345", "1,5,5", "-1", "1e3", ",", ".", "1 000 000 000 000 000"} {
		if got, err := costing.ParseDecimal(in, 3); err == nil {
			t.Errorf("ParseDecimal(%q) = %d, want an error", in, got)
		}
	}
	for n, want := range map[int64]string{1500: "1.5", 1000: "1", 250: "0.25", 5: "0.005", 0: "0", 1_250_500: "1250.5"} {
		if got := costing.FormatDecimal(n, 3); got != want {
			t.Errorf("FormatDecimal(%d) = %q, want %q", n, got, want)
		}
	}
	if got, _ := costing.ParseDecimal("85,5", 2); got != 8550 {
		t.Errorf("yield 85,5%% = %d", got)
	}
}
