package costing

import (
	"errors"
	"strings"
	"time"
	"unicode/utf8"
)

// ErrClosingChanged: someone else changed the closing since it was read.
var ErrClosingChanged = errors.New("costing: closing changed")

// ClosingInput is what the shop types: a period and three values. The system keeps no stock, so the stock values
// are the shop's own count (decision 0034, delivery 6).
type ClosingInput struct {
	From           string `json:"from"`
	To             string `json:"to"`
	OpeningCents   int64  `json:"openingCents"`
	PurchasesCents int64  `json:"purchasesCents"`
	ClosingCents   int64  `json:"closingCents"`
	Note           string `json:"note"`
	Revision       int    `json:"revision"`
	Reason         string `json:"reason"` // why a saved closing is being changed
}

const (
	maxClosingCents = 10_000_000_000 // R$ 100 milhões: acima disso a conta não faz sentido
	dateLayout      = "2006-01-02"
)

// Validate checks the period and the values. today is the last day a period may end on: a month cannot be closed
// before it ends.
func (in ClosingInput) Validate(today time.Time) (ClosingInput, error) {
	from, err := time.Parse(dateLayout, in.From)
	if err != nil {
		return in, bad("from", "Informe a data de início")
	}
	to, err := time.Parse(dateLayout, in.To)
	if err != nil {
		return in, bad("to", "Informe a data de fim")
	}
	switch {
	case to.Before(from):
		return in, bad("to", "O fim não pode ser antes do início")
	case to.Sub(from) > 366*24*time.Hour:
		return in, bad("to", "Escolha um período de até 1 ano")
	case to.After(time.Date(today.Year(), today.Month(), today.Day(), 0, 0, 0, 0, time.UTC)):
		return in, bad("to", "O período ainda não terminou: feche depois do último dia")
	}
	for field, v := range map[string]int64{"openingCents": in.OpeningCents, "purchasesCents": in.PurchasesCents, "closingCents": in.ClosingCents} {
		if v < 0 || v > maxClosingCents {
			return in, bad(field, "Informe um valor entre R$ 0,00 e R$ 100.000.000,00")
		}
	}
	if _, err := RealCost(in.OpeningCents, in.PurchasesCents, in.ClosingCents); err != nil {
		return in, err
	}
	in.Note = strings.TrimSpace(in.Note)
	if utf8.RuneCountInString(in.Note) > 300 || strings.ContainsRune(in.Note, 0) {
		return in, bad("note", "Texto longo demais (máximo 300 letras)")
	}
	in.Reason = strings.TrimSpace(in.Reason)
	if utf8.RuneCountInString(in.Reason) > 200 || strings.ContainsRune(in.Reason, 0) {
		return in, bad("reason", "O motivo tem até 200 letras")
	}
	if in.Revision > 0 && utf8.RuneCountInString(in.Reason) < 3 {
		return in, bad("reason", "Diga por que este fechamento está sendo revisado")
	}
	return in, nil
}

// RealCost is the cost of what was sold in the period by the shop's own count: opening stock + purchases - closing
// stock. More stock left than there was is a typing mistake, and it is said so instead of showing a negative cost.
func RealCost(openingCents, purchasesCents, closingCents int64) (int64, error) {
	cost := openingCents + purchasesCents - closingCents
	if cost < 0 {
		return 0, bad("closingCents", "O estoque final não pode ser maior que o estoque inicial mais as compras")
	}
	return cost, nil
}

// Period is what the orders of the period say, from the cost each kept when it was confirmed.
type Period struct {
	Confirmed     int   `json:"confirmed"`
	Complete      int   `json:"complete"`
	WithoutRecord int   `json:"withoutRecord"`
	RevenueCents  int64 `json:"revenueCents"` // products of every confirmed order; the whole total for those with no record
	CompleteCents int64 `json:"completeRevenueCents"`
	CompleteMicro int64 `json:"-"` // cost of the complete orders, in micro-reais
}

// Comparison sets the real CMV against the theoretical one. The theoretical cost is only known for orders whose
// cost is complete; the two are compared only when every confirmed order is, because otherwise they would be
// measured on different sales. Unknown is never zero.
type Comparison struct {
	RealCostCents       int64  `json:"realCostCents"`
	RevenueCents        int64  `json:"revenueCents"`
	RealBps             *int64 `json:"realBps"`
	TheoreticalCents    *int64 `json:"theoreticalCostCents"`
	TheoreticalBps      *int64 `json:"theoreticalBps"`
	DiffCents           *int64 `json:"diffCents"` // real - theoretical: positive means more went out than the sales explain
	DiffBps             *int64 `json:"diffBps"`
	Comparable          bool   `json:"comparable"`
	NotComparableReason string `json:"notComparableReason,omitempty"`
}

// bpsOf is num/den in basis points of 1%, rounded half away from zero.
func bpsOf(num, den int64) int64 {
	n := num * 10000
	if n >= 0 {
		return (n*2 + den) / (2 * den)
	}
	return -((-n*2 + den) / (2 * den))
}

// Compare builds the comparison for a closing's real cost and the period's orders.
func Compare(realCost int64, p Period) Comparison {
	c := Comparison{RealCostCents: realCost, RevenueCents: p.RevenueCents}
	if p.RevenueCents > 0 {
		v := bpsOf(realCost, p.RevenueCents)
		c.RealBps = &v
	}
	if p.Complete > 0 && p.CompleteCents > 0 {
		cents := (p.CompleteMicro + MicroPerCent/2) / MicroPerCent
		bps := bpsOf(p.CompleteMicro, p.CompleteCents*MicroPerCent)
		c.TheoreticalCents, c.TheoreticalBps = &cents, &bps
	}
	switch {
	case p.Confirmed == 0:
		c.NotComparableReason = "Não há pedidos confirmados neste período."
	case p.RevenueCents <= 0:
		c.NotComparableReason = "Os pedidos do período não somam valor de venda."
	case p.Complete < p.Confirmed:
		c.NotComparableReason = "Nem todos os pedidos do período têm custo completo; o CMV teórico seria de outras vendas."
	default:
		c.Comparable = true
		diff := realCost - *c.TheoreticalCents
		exact := realCost*MicroPerCent - p.CompleteMicro
		bps := bpsOf(exact, p.RevenueCents*MicroPerCent)
		c.DiffCents, c.DiffBps = &diff, &bps
	}
	return c
}
