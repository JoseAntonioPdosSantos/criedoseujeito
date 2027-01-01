package costing

import "math/big"

// Planning questions on top of the same arithmetic (decision 0078). Everything is a hypothesis: nothing here is
// written, and a cost that is not known never gets an answer.

// BreakEven is how many units of one product pay the fixed expenses of a period: ceil(fixed / contribution).
// It does not exist when a unit contributes nothing.
func BreakEven(fixedCents, contributionCents int64) (int64, bool) {
	if fixedCents < 0 || contributionCents <= 0 {
		return 0, false
	}
	return (fixedCents + contributionCents - 1) / contributionCents, true
}

// Allotment is what a period's fixed expenses cost each unit of the expected volume. The remainder of the
// division goes to the first units, so that the parts add up to the total to the cent.
type Allotment struct {
	TotalCents   int64 `json:"totalCents"`
	Volume       int64 `json:"volume"`
	PerUnitCents int64 `json:"perUnitCents"` // rounded up: what has to be charged so that nothing is left out
	LowerCents   int64 `json:"lowerCents"`
	UnitsAtUpper int64 `json:"unitsAtUpper"` // this many units carry PerUnitCents and the rest LowerCents
}

// Allot divides. With no volume there is no allotment.
func Allot(totalCents, volume int64) (Allotment, bool) {
	if totalCents < 0 || volume <= 0 {
		return Allotment{}, false
	}
	a := Allotment{TotalCents: totalCents, Volume: volume, LowerCents: totalCents / volume, UnitsAtUpper: totalCents % volume}
	a.PerUnitCents = a.LowerCents
	if a.UnitsAtUpper > 0 {
		a.PerUnitCents++
	}
	return a, true
}

// MaxDiscount is the most that can be taken off priceCents while the contribution stays at floorBps of the price
// paid. False when even the full price is under it.
func MaxDiscount(costMicro, priceCents int64, p Policy, floorBps int) (int64, bool) {
	least, err := PriceForContribution(costMicro, p, floorBps)
	if err != nil || least > priceCents {
		return 0, false
	}
	return priceCents - least, true
}

// Shift is the cost changed by deltaBps (1000 is +10%), rounded half up.
func Shift(costMicro int64, deltaBps int) (int64, bool) {
	if costMicro < 0 || deltaBps < -10_000 || deltaBps > 100_000 {
		return 0, false
	}
	n := new(big.Int).Mul(big.NewInt(costMicro), big.NewInt(int64(10_000+deltaBps)))
	return clamp(roundDiv(n, big.NewInt(10_000)))
}
