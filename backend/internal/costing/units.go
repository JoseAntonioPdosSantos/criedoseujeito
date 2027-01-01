// Package costing holds what a shop spends to make what it sells: the cost of its supplies
// (insumos) and, in the next steps, the technical sheets, the simulator and the CMV.
// All arithmetic is in integers: money in cents, supply quantities in thousandths, and unit
// costs in micro-reais (1e-6 R$) per gram, millilitre or unit. No floating point anywhere.
package costing

import (
	"errors"
	"math/big"
	"strings"
)

// Kind is what is measured: mass (g), volume (ml) or countable units.
type Kind string

const (
	Mass   Kind = "mass"
	Volume Kind = "volume"
	Unit   Kind = "unit"
	Time   Kind = "time"   // labour and machine hours
	Length Kind = "length" // material sold by the metre
)

// Canonical is the unit the cost is kept in: g, ml or un.
func (k Kind) Canonical() string {
	switch k {
	case Mass:
		return "g"
	case Volume:
		return "ml"
	case Time:
		return "min"
	case Length:
		return "cm"
	}
	return "un"
}

// units: the purchase units the shop can pick, what they measure and how many canonical units one is.
var units = map[string]struct {
	kind   Kind
	factor int64
}{
	"kg": {Mass, 1000}, "g": {Mass, 1},
	"L": {Volume, 1000}, "ml": {Volume, 1},
	"un": {Unit, 1},
	"h":  {Time, 60}, "min": {Time, 1},
	"m": {Length, 100}, "cm": {Length, 1},
}

// Units is the purchase units that are valid for a kind, in the order to show them.
func Units(k Kind) []string {
	switch k {
	case Mass:
		return []string{"kg", "g"}
	case Volume:
		return []string{"L", "ml"}
	case Unit:
		return []string{"un"}
	case Time:
		return []string{"h", "min"}
	case Length:
		return []string{"m", "cm"}
	}
	return nil
}

var (
	// ErrIncompatibleUnit: the purchase unit does not measure what the supply is (kg for a liquid).
	// Mass and volume are never converted into each other without an explicit factor.
	ErrIncompatibleUnit = errors.New("costing: the unit does not measure this kind")
	ErrNotPositive      = errors.New("costing: quantity must be positive")
	ErrBadYield         = errors.New("costing: yield must be between 0.01% and 100%")
	ErrBadPrice         = errors.New("costing: price must not be negative")
)

// MicroPerReal is how many micro-reais a real has; MicroPerCent how many a cent has.
const (
	MicroPerCent = 10_000
	MicroPerReal = 1_000_000
)

// UnitCostMicro is what one gram, millilitre or unit that can be USED costs, in micro-reais,
// rounded half up: the price of the pack, spread over what it brings, divided by the yield
// (the share of the bought quantity that is used, in basis points: 8000 is 80%).
//
//	1 kg of flour for R$ 6,50           -> 6500 per g (R$ 0,0065)
//	1 kg at R$ 40,00 with 80% of yield  -> 50000 per g (R$ 50,00 per usable kg)
func UnitCostMicro(kind Kind, unit string, priceCents, packQtyMilli int64, yieldBps int) (int64, error) {
	u, ok := units[unit]
	if !ok || u.kind != kind {
		return 0, ErrIncompatibleUnit
	}
	switch {
	case priceCents < 0:
		return 0, ErrBadPrice
	case packQtyMilli <= 0:
		return 0, ErrNotPositive
	case yieldBps < 1 || yieldBps > 10_000:
		return 0, ErrBadYield
	}
	// cost = price * 1e4 micro / (qty_milli * factor / 1000 canonical * yield_bps / 10000)
	//      = price * 1e4 * 1000 * 10000 / (qty_milli * factor * yield_bps)
	num := new(big.Int).Mul(big.NewInt(priceCents), big.NewInt(MicroPerCent*1000*10_000))
	den := new(big.Int).Mul(big.NewInt(packQtyMilli), big.NewInt(u.factor*int64(yieldBps)))
	// half up: (2*num + den) / (2*den)
	num.Lsh(num, 1).Add(num, den)
	den.Lsh(den, 1)
	out := num.Quo(num, den)
	if !out.IsInt64() {
		return 0, errors.New("costing: cost too large")
	}
	return out.Int64(), nil
}

// ParseDecimal reads a decimal typed with a comma or a dot ("1,5", "0.250", "1.250,5") into
// thousandths (1500, 250, 1250500) without floating point. At most three decimal places.
func ParseDecimal(text string, places int) (int64, error) {
	raw := strings.ReplaceAll(strings.TrimSpace(text), " ", "")
	if raw == "" {
		return 0, errors.New("empty")
	}
	if strings.Contains(raw, ",") {
		raw = strings.ReplaceAll(raw, ".", "")
		raw = strings.Replace(raw, ",", ".", 1)
	}
	whole, frac, _ := strings.Cut(raw, ".")
	if strings.Contains(frac, ".") || whole == "" && frac == "" || len(frac) > places || len(whole) > 12 {
		return 0, errors.New("bad number")
	}
	var n int64
	for _, r := range whole + frac + strings.Repeat("0", places-len(frac)) {
		if r < '0' || r > '9' {
			return 0, errors.New("bad number")
		}
		n = n*10 + int64(r-'0')
	}
	return n, nil
}

// FormatDecimal is ParseDecimal backwards, with a dot and no zeros at the end: 1500 -> "1.5".
func FormatDecimal(n int64, places int) string {
	s := big.NewInt(n).String()
	for len(s) <= places {
		s = "0" + s
	}
	whole, frac := s[:len(s)-places], strings.TrimRight(s[len(s)-places:], "0")
	if frac == "" {
		return whole
	}
	return whole + "." + frac
}
