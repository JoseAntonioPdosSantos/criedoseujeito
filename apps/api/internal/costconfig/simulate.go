package costconfig

import (
	"errors"
	"fmt"
	"math/big"

	"criedoseujeito/api/internal/costing"
)

// Simulation is what happens to the margin of a configuration at a price, and which prices would reach the
// shop's targets. It reads costs and the price engine's answer and changes nothing: the price on the menu is
// never touched by a simulation.
type Simulation struct {
	Cost     CostView         `json:"cost"`
	Price    PriceView        `json:"price"`
	Policy   costing.Policy   `json:"policy"`
	Metrics  *costing.Metrics `json:"metrics"`
	ByCMV    *Suggestion      `json:"byCmv"`
	ByMargin *Suggestion      `json:"byMargin"`
	Alerts   []string         `json:"alerts"`
	Notes    []string         `json:"notes"`
}

// CostView is the cost side: with state partial or unavailable no margin is shown.
type CostView struct {
	State      string   `json:"state"`
	TotalCents *int64   `json:"totalCents"` // what is known, in cents; only a cost when complete
	Quantity   int      `json:"quantity"`
	Reasons    []string `json:"reasons"`
}

// PriceView is the price side. EngineCents is what the menu charges for the configuration, when it is a
// closed price; UsedCents is what the simulation used (the one typed, else the menu's).
type PriceView struct {
	EngineCents *int64 `json:"engineCents"`
	UsedCents   *int64 `json:"usedCents"`
	Source      string `json:"source"` // "informed", "menu" or ""
}

// Suggestion is a price that reaches a target, and what the sale looks like at it.
type Suggestion struct {
	PriceCents  *int64           `json:"priceCents"`
	Metrics     *costing.Metrics `json:"metrics"`
	Unavailable string           `json:"unavailable,omitempty"`
}

// EnginePrice is what the price engine said about the configuration.
type EnginePrice struct {
	TotalCents int64
	Closed     bool // a complete price, not one still to be agreed
	Estimated  bool // sold by weight: the price moves with the weighing
}

// message is an error as the owner reads it: a field error says its message only.
func message(err error) string {
	var f *costing.FieldError
	if errors.As(err, &f) {
		return f.Message
	}
	return err.Error()
}

func cents(micro int64) int64 {
	n := new(big.Int).Add(big.NewInt(micro), big.NewInt(costing.MicroPerCent/2))
	return n.Quo(n, big.NewInt(costing.MicroPerCent)).Int64()
}

func pct(bps int64) string {
	sign := ""
	if bps < 0 {
		sign, bps = "-", -bps
	}
	return fmt.Sprintf("%s%d,%02d%%", sign, bps/100, bps%100)
}

// Simulate joins a cost, the menu's price (nil when the engine has none), a price typed by the owner (nil
// to use the menu's) and a policy.
func Simulate(ev Evaluation, engine *EnginePrice, informed *int64, policy costing.Policy) Simulation {
	sim := Simulation{Policy: policy, Alerts: []string{}, Notes: []string{},
		Cost: CostView{State: ev.State, Quantity: ev.Quantity, Reasons: []string{}}}
	for _, l := range ev.Lines {
		if l.Reason != "" {
			sim.Cost.Reasons = append(sim.Cost.Reasons, l.Label+": "+l.Reason)
		}
	}
	for _, m := range ev.Missing {
		sim.Cost.Reasons = append(sim.Cost.Reasons, "falta responder: "+m)
	}
	if ev.Error != "" {
		sim.Cost.Reasons = append(sim.Cost.Reasons, ev.Error)
	}
	if ev.TotalMicro != nil {
		c := cents(*ev.TotalMicro)
		sim.Cost.TotalCents = &c
	}

	if engine != nil && engine.Closed {
		sim.Price.EngineCents = &engine.TotalCents
		if engine.Estimated {
			sim.Notes = append(sim.Notes, "Este produto é vendido por peso: o preço do cardápio é uma estimativa e muda com a pesagem.")
		}
	}
	switch {
	case informed != nil && *informed > 0:
		sim.Price.UsedCents, sim.Price.Source = informed, "informed"
	case sim.Price.EngineCents != nil:
		sim.Price.UsedCents, sim.Price.Source = sim.Price.EngineCents, "menu"
	default:
		sim.Notes = append(sim.Notes, "O cardápio não tem um preço fechado para esta configuração. Informe um preço para simular.")
	}

	if ev.State != costing.Complete || ev.TotalMicro == nil {
		sim.Notes = append(sim.Notes, "O custo está incompleto: a margem e os preços sugeridos não são calculados, para não mostrar um número falso. Complete as fichas e os consumos da aba Fichas técnicas.")
		return sim
	}

	if sim.Price.UsedCents != nil {
		if m, err := costing.Analyze(*ev.TotalMicro, *sim.Price.UsedCents, policy); err != nil {
			sim.Notes = append(sim.Notes, message(err))
		} else {
			sim.Metrics = &m
			if policy.TargetCMVBps != nil && m.CMVBps > int64(*policy.TargetCMVBps) {
				sim.Alerts = append(sim.Alerts, fmt.Sprintf("O CMV de %s está acima da meta de %s.", pct(m.CMVBps), pct(int64(*policy.TargetCMVBps))))
			}
			if policy.TargetMarBps != nil && m.ResultBps < int64(*policy.TargetMarBps) {
				sim.Alerts = append(sim.Alerts, fmt.Sprintf("A margem de resultado de %s está abaixo da meta de %s.", pct(m.ResultBps), pct(int64(*policy.TargetMarBps))))
			}
			if m.ResultCents < 0 {
				sim.Alerts = append(sim.Alerts, "Neste preço a venda dá prejuízo.")
			}
		}
	}

	suggest := func(set bool, missing string, price func() (int64, error)) *Suggestion {
		if !set {
			return &Suggestion{Unavailable: missing}
		}
		p, err := price()
		if err != nil {
			return &Suggestion{Unavailable: message(err)}
		}
		m, err := costing.Analyze(*ev.TotalMicro, p, policy)
		if err != nil {
			return &Suggestion{Unavailable: message(err)}
		}
		return &Suggestion{PriceCents: &p, Metrics: &m}
	}
	sim.ByCMV = suggest(policy.TargetCMVBps != nil, "Defina a meta de CMV.", func() (int64, error) {
		return costing.PriceForCMV(*ev.TotalMicro, *policy.TargetCMVBps)
	})
	sim.ByMargin = suggest(policy.TargetMarBps != nil, "Defina a meta de margem.", func() (int64, error) {
		return costing.PriceForMargin(*ev.TotalMicro, policy, *policy.TargetMarBps)
	})
	return sim
}
