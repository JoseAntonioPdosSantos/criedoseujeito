package costing

import (
	"math/big"
	"strings"
	"unicode/utf8"
)

// How much of an option's sheet goes into a product (decision 0034, delivery 3B). The sheet says what an
// option costs per kg, per litre or per unit; the consumption of its attribute says how much of it one
// product takes. Without a consumption, the whole sheet is what the option costs.

// Basis: what the allotted amount is measured against.
const (
	BasisSheet     = "sheet"      // the whole sheet, once: no amount
	BasisProduct   = "product"    // the amount is for one product (one tier, when the attribute repeats per tier)
	BasisKg        = "kg"         // the amount is per kg of the product (or of the tier)
	BasisOptionQty = "option_qty" // the amount is per piece the customer picks of the option
)

// Strategy: how the allotted amount is shared among the options chosen in the same answer.
const (
	StrategyEqual        = "equal"        // the amount divided evenly
	StrategyProportional = "proportional" // divided by shares set for each option
	StrategyFixed        = "fixed"        // each option has its own amount; the attribute's is not used
	StrategyIntegral     = "integral"     // each option takes the whole amount
)

// OptionPart is what one option adds to the consumption of its attribute.
type OptionPart struct {
	OptionID string `json:"optionId"`
	Share    string `json:"share,omitempty"` // proportional: percent, e.g. "60"
	Qty      string `json:"qty,omitempty"`   // fixed: the option's own amount
	Unit     string `json:"unit,omitempty"`
}

// ConsumptionInput is what the owner sends.
type ConsumptionInput struct {
	ProductID string       `json:"productId"`
	AttrID    string       `json:"attrId"`
	Basis     string       `json:"basis"`
	Strategy  string       `json:"strategy"`
	Amount    string       `json:"amount"`
	Unit      string       `json:"unit"`
	Options   []OptionPart `json:"options"`
	Revision  int          `json:"revision"` // 0 while there is none
}

// Consumption is a stored rule.
type Consumption struct {
	ProductID string       `json:"productId"`
	AttrID    string       `json:"attrId"`
	Basis     string       `json:"basis"`
	Strategy  string       `json:"strategy"`
	Amount    string       `json:"amount"`
	Unit      string       `json:"unit"`
	Options   []OptionPart `json:"options"`
	Revision  int          `json:"revision"`

	// parsed, for the arithmetic
	AmountMilli int64               `json:"-"`
	Parts       map[string]PartRule `json:"-"`
}

// PartRule is an OptionPart in integers.
type PartRule struct {
	ShareBps int
	QtyMilli int64
	Unit     string
}

// Kind is the kind of measure the rule's amount is in ("" without amount).
func (c Consumption) Kind() Kind {
	if u, ok := units[c.Unit]; ok {
		return u.kind
	}
	return ""
}

func checkConsumption(in ConsumptionInput) (Consumption, error) {
	c := Consumption{ProductID: in.ProductID, AttrID: in.AttrID, Basis: in.Basis, Strategy: in.Strategy, Options: []OptionPart{}, Parts: map[string]PartRule{}}
	if in.ProductID == "" || in.AttrID == "" || utf8.RuneCountInString(in.ProductID) > 80 || utf8.RuneCountInString(in.AttrID) > 80 {
		return c, bad("attrId", "Escolha o atributo")
	}
	switch in.Basis {
	case BasisSheet:
		c.Strategy = StrategyEqual
		return c, nil // the whole sheet: nothing else counts
	case BasisProduct, BasisKg, BasisOptionQty:
	default:
		return c, bad("basis", "Escolha como o consumo é medido")
	}
	switch in.Strategy {
	case StrategyEqual, StrategyProportional, StrategyFixed, StrategyIntegral:
	default:
		return c, bad("strategy", "Escolha como dividir entre as opções escolhidas")
	}
	if in.Strategy != StrategyFixed {
		u, ok := units[in.Unit]
		if !ok {
			return c, bad("unit", "Escolha a unidade")
		}
		q, err := ParseDecimal(in.Amount, 3)
		if err != nil || q < 1 || q > 1_000_000_000 {
			return c, bad("amount", "Informe a quantidade (maior que zero, até 3 casas decimais)")
		}
		_ = u
		c.Amount, c.Unit, c.AmountMilli = FormatDecimal(q, 3), in.Unit, q
	}
	if len(in.Options) > 200 {
		return c, bad("options", "Opções demais")
	}
	seen := map[string]bool{}
	for _, p := range in.Options {
		id := strings.TrimSpace(p.OptionID)
		if id == "" || utf8.RuneCountInString(id) > 80 || seen[id] {
			return c, bad("options", "Opção inválida ou repetida")
		}
		seen[id] = true
		rule, out := PartRule{}, OptionPart{OptionID: id}
		switch in.Strategy {
		case StrategyProportional:
			if strings.TrimSpace(p.Share) == "" {
				continue // an option left without share is reported as a pending, not refused
			}
			s, err := ParseDecimal(p.Share, 2)
			if err != nil || s < 1 || s > 10_000 {
				return c, bad("options", "A cota vai de 0,01% a 100%")
			}
			rule.ShareBps, out.Share = int(s), FormatDecimal(s, 2)
		case StrategyFixed:
			if strings.TrimSpace(p.Qty) == "" {
				continue
			}
			u, ok := units[p.Unit]
			if !ok {
				return c, bad("options", "Escolha a unidade da quantidade fixa")
			}
			_ = u
			q, err := ParseDecimal(p.Qty, 3)
			if err != nil || q < 1 || q > 1_000_000_000 {
				return c, bad("options", "A quantidade fixa deve ser maior que zero, com até 3 casas decimais")
			}
			rule.QtyMilli, rule.Unit, out.Qty, out.Unit = q, p.Unit, FormatDecimal(q, 3), p.Unit
		default:
			continue // equal and integral need nothing per option
		}
		c.Parts[id] = rule
		c.Options = append(c.Options, out)
	}
	return c, nil
}

// PortionCostMicro is what a share of a sheet's output costs: unitCostMicro is the sheet's cost per g, ml or
// un; the amount is qtyMilli of unit, times num/den. Rounded half up, in micro-reais.
func PortionCostMicro(unitCostMicro, qtyMilli int64, unit string, num, den int64) (int64, bool) {
	u, ok := units[unit]
	if !ok || den <= 0 || num < 0 {
		return 0, false
	}
	c := new(big.Int).Mul(big64(unitCostMicro), big64(qtyMilli))
	c.Mul(c, big64(u.factor))
	c.Mul(c, big64(num))
	c = roundDiv(c, new(big.Int).Mul(big64(1000), big64(den)))
	return clamp(c)
}

// KindOfUnit is the measure of a unit symbol.
func KindOfUnit(unit string) (Kind, bool) {
	u, ok := units[unit]
	return u.kind, ok
}

// ParseConsumption validates an input and returns the rule in integers.
func ParseConsumption(in ConsumptionInput) (Consumption, error) { return checkConsumption(in) }
