package costing

import (
	"math/big"
	"strings"
)

// Profitability arithmetic (decision 0034, delivery 4). Money in cents, costs in micro-reais, rates in
// basis points; no floating point. Everything here is pure and says nothing about any segment.
//
//	CMV         = C / P
//	contribution = P - C - P*v          (margin of contribution)
//	result      = P - C - P*v - F
//	price by CMV     = C / target
//	price by margin  = (C + F) / (1 - v - m)
//
// C is the cost of the sale, P its price, v the share of the price lost to fees and losses, F the
// fixed costs allotted to the sale, m the result margin wanted.

// Policy is what the simulator uses besides the cost. Targets are nil while the shop has not set them.
type Policy struct {
	VariableBps  int   `json:"variableBps"`
	FixedCents   int64 `json:"fixedCents"`
	TargetCMVBps *int  `json:"targetCmvBps"`
	TargetMarBps *int  `json:"targetMarginBps"`
	Revision     int   `json:"revision"`
	Saved        bool  `json:"saved"` // false while the shop never saved one
	// TargetContribBps is the contribution wanted, before any fixed cost: a target of its own.
	TargetContribBps *int `json:"targetContributionBps"`
	// LossReviewed is false while the fees rate was saved when it also stood for physical losses.
	LossReviewed bool `json:"lossReviewed"`
}

// PolicyInput is what the owner types: percentages with up to two decimals, as text.
type PolicyInput struct {
	VariableRate       string `json:"variableRate"`
	FixedCents         int64  `json:"fixedCents"`
	TargetCMV          string `json:"targetCmv"`
	TargetMargin       string `json:"targetMargin"`
	Revision           int    `json:"revision"`
	TargetContribution string `json:"targetContribution"`
}

func parseBps(field, text string, min, max int64, label string) (*int, error) {
	if strings.TrimSpace(text) == "" {
		return nil, nil
	}
	v, err := ParseDecimal(text, 2)
	if err != nil || v < min || v > max {
		return nil, bad(field, label)
	}
	n := int(v)
	return &n, nil
}

// ParsePolicy checks what the owner typed. Empty targets are kept empty, not made zero.
func ParsePolicy(in PolicyInput) (Policy, error) {
	p := Policy{FixedCents: in.FixedCents, Revision: in.Revision}
	v, err := parseBps("variableRate", in.VariableRate, 0, 9000, "As taxas sobre a venda vão de 0% a 90%")
	if err != nil {
		return p, err
	}
	if v != nil {
		p.VariableBps = *v
	}
	if in.FixedCents < 0 || in.FixedCents > 100_000_000 {
		return p, bad("fixedCents", "O rateio vai de R$ 0,00 a R$ 1.000.000,00 por venda")
	}
	if p.TargetCMVBps, err = parseBps("targetCmv", in.TargetCMV, 1, 10_000, "A meta de CMV vai de 0,01% a 100%"); err != nil {
		return p, err
	}
	if p.TargetMarBps, err = parseBps("targetMargin", in.TargetMargin, 0, 9500, "A meta de margem vai de 0% a 95%"); err != nil {
		return p, err
	}
	if p.TargetContribBps, err = parseBps("targetContribution", in.TargetContribution, 0, 9500, "A meta de contribuição vai de 0% a 95%"); err != nil {
		return p, err
	}
	return p, nil
}

// Metrics is the profitability of one sale at one price. Percentages are basis points of the price.
type Metrics struct {
	PriceCents        int64 `json:"priceCents"`
	CostCents         int64 `json:"costCents"`
	CMVBps            int64 `json:"cmvBps"`
	VariableCents     int64 `json:"variableCents"`
	ContributionCents int64 `json:"contributionCents"`
	ContributionBps   int64 `json:"contributionBps"`
	FixedCents        int64 `json:"fixedCents"`
	ResultCents       int64 `json:"resultCents"`
	ResultBps         int64 `json:"resultBps"`
}

// divSigned divides rounding half away from zero.
func divSigned(num, den *big.Int) *big.Int {
	neg := num.Sign() < 0
	n := new(big.Int).Abs(num)
	q := roundDiv(n, den)
	if neg {
		q.Neg(q)
	}
	return q
}

func toCents(micro *big.Int) int64 { return divSigned(micro, big64(MicroPerCent)).Int64() }

const maxPriceCents = 100_000_000_000 // R$ 1 bilhão: acima disso a conta não faz sentido

// Analyze is the profitability of selling at priceCents something that costs costMicro.
func Analyze(costMicro, priceCents int64, p Policy) (Metrics, error) {
	if priceCents <= 0 {
		return Metrics{}, bad("price", "Informe um preço maior que zero")
	}
	if priceCents > maxPriceCents || costMicro < 0 || costMicro > maxPriceCents*MicroPerCent {
		return Metrics{}, bad("price", "Valor grande demais para a conta")
	}
	price := big64(priceCents)
	priceMicro := new(big.Int).Mul(price, big64(MicroPerCent))
	cost := big64(costMicro)
	variable := new(big.Int).Mul(price, big64(int64(p.VariableBps))) // P_micro * v / 10000 = P_cents * v_bps
	fixed := new(big.Int).Mul(big64(p.FixedCents), big64(MicroPerCent))
	contribution := new(big.Int).Sub(priceMicro, cost)
	contribution.Sub(contribution, variable)
	result := new(big.Int).Sub(contribution, fixed)
	// bps of the price: micro * 10000 / (P_cents * 10000) = micro / P_cents
	bps := func(micro *big.Int) int64 { return divSigned(micro, price).Int64() }
	return Metrics{
		PriceCents: priceCents, CostCents: toCents(cost), CMVBps: bps(cost),
		VariableCents: toCents(variable), ContributionCents: toCents(contribution), ContributionBps: bps(contribution),
		FixedCents: p.FixedCents, ResultCents: toCents(result), ResultBps: bps(result),
	}, nil
}

func ceilDiv(num, den *big.Int) *big.Int {
	q, r := new(big.Int).QuoRem(num, den, new(big.Int))
	if r.Sign() > 0 {
		q.Add(q, big64(1))
	}
	return q
}

// PriceForCMV is the least price, to the cent, whose CMV is not above the target: C / target.
func PriceForCMV(costMicro int64, targetBps int) (int64, error) {
	if targetBps < 1 || costMicro < 0 {
		return 0, bad("targetCmv", "Defina a meta de CMV")
	}
	// P_cents = C_micro / target_bps (P_micro = C_micro * 10000 / target_bps)
	c, ok := clamp(ceilDiv(big64(costMicro), big64(int64(targetBps))))
	if !ok || c > maxPriceCents {
		return 0, bad("targetCmv", "Valor grande demais para a conta")
	}
	return c, nil
}

// PriceForContribution is the least price, to the cent, that leaves the contribution wanted before any fixed cost:
// C / (1 - v - m).
func PriceForContribution(costMicro int64, p Policy, bps int) (int64, error) {
	q := p
	q.FixedCents = 0
	return PriceForMargin(costMicro, q, bps)
}

// PriceForMargin is the least price, to the cent, that leaves the result margin wanted after fees and
// fixed costs: (C + F) / (1 - v - m). It does not exist when fees and margin take the whole price.
func PriceForMargin(costMicro int64, p Policy, marginBps int) (int64, error) {
	room := 10_000 - p.VariableBps - marginBps
	if room <= 0 {
		return 0, bad("targetMargin", "As taxas e a margem desejada somam 100% ou mais do preço: não há preço que feche a conta")
	}
	total := new(big.Int).Add(big64(costMicro), new(big.Int).Mul(big64(p.FixedCents), big64(MicroPerCent)))
	c, ok := clamp(ceilDiv(total, big64(int64(room))))
	if !ok || c > maxPriceCents {
		return 0, bad("targetMargin", "Valor grande demais para a conta")
	}
	return c, nil
}
