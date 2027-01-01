package supply

import (
	"strings"

	"criedoseujeito/api/internal/costing"
)

// Amount writes thousandths of g, ml or un as people read them: "1,5 kg", "250 ml", "12 un".
func Amount(milli int64, kind costing.Kind) string {
	unit := kind.Canonical()
	switch {
	case kind == costing.Mass && milli >= 1_000_000:
		milli, unit = (milli+500)/1000, "kg"
	case kind == costing.Volume && milli >= 1_000_000:
		milli, unit = (milli+500)/1000, "L"
	}
	return strings.Replace(costing.FormatDecimal(milli, 3), ".", ",", 1) + " " + unit
}

// ParseAmount reads a quantity in one of the units of purchase.
func ParseAmount(text, unit string) (milli int64, kind costing.Kind, ok bool) {
	kind, ok = costing.KindOfUnit(unit)
	n, err := costing.ParseDecimal(text, 3)
	if !ok || err != nil || n < 1 || n > 1_000_000_000 {
		return 0, "", false
	}
	return n * factor(unit), kind, true
}
