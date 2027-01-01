package painel

import (
	"net/http"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/product"
)

// Pricing simulator and the shop's profitability policy (decision 0034, delivery 4). Owner only. A simulation
// reads the costs and what the price engine says, and writes nothing: the price on the menu is not touched.

func (s *server) getPolicy(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var out costing.Policy
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) (err error) {
		out, err = costing.GetPolicy(r.Context(), tx)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) savePolicy(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.PolicyInput
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Policy
	err := s.shopTx(r, p, "COST_POLICY_SAVED", func(tx pgx.Tx) (err error) {
		out, err = costing.SavePolicy(r.Context(), tx, p.UserID, in)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

// simulate costs a configuration, prices it with the engine, and works out the margin at the price asked
// (or the menu's) and the prices that reach the targets.
func (s *server) simulate(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ProductID  string               `json:"productId"`
		PresetID   string               `json:"presetId"`
		Selection  *product.Selection   `json:"selection"`
		PriceCents *int64               `json:"priceCents"`
		Policy     *costing.PolicyInput `json:"policy"` // what to try instead of the saved policy; never saved here
		// Planning hypotheses, never saved: the fixed expenses of a period and a change of every cost, in basis points.
		FixedExpensesCents *int64 `json:"fixedExpensesCents"`
		CostChangeBps      int    `json:"costChangeBps"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	if in.PriceCents != nil && (*in.PriceCents < 1 || *in.PriceCents > 100_000_000_000) {
		s.costFail(w, r, &costing.FieldError{Field: "priceCents", Message: "Informe um preço maior que zero"})
		return
	}
	if in.FixedExpensesCents != nil && (*in.FixedExpensesCents < 0 || *in.FixedExpensesCents > 100_000_000_000) {
		s.costFail(w, r, &costing.FieldError{Field: "fixedExpensesCents", Message: "Informe as despesas fixas do período"})
		return
	}
	if in.CostChangeBps < -10_000 || in.CostChangeBps > 100_000 {
		s.costFail(w, r, &costing.FieldError{Field: "costChangeBps", Message: "A variação vai de -100% a 1000%"})
		return
	}
	var out costconfig.Simulation
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		pt, err := findProduct(r.Context(), tx, in.ProductID)
		if err != nil {
			return err
		}
		var sel product.Selection
		switch {
		case in.PresetID != "":
			pr, ok := pt.Preset(in.PresetID)
			if !ok {
				return &costing.FieldError{Field: "presetId", Message: "Este modelo não existe no produto"}
			}
			sel = pr.Selection
		case in.Selection != nil:
			sel = *in.Selection
		default:
			return &costing.FieldError{Field: "presetId", Message: "Escolha um modelo ou informe a configuração"}
		}
		policy, err := costing.GetPolicy(r.Context(), tx)
		if err != nil {
			return err
		}
		if in.Policy != nil {
			if policy, err = costing.ParsePolicy(*in.Policy); err != nil {
				return err
			}
		}
		book, err := costing.LoadBook(r.Context(), tx)
		if err != nil {
			return err
		}
		rules, err := costing.Consumptions(r.Context(), tx)
		if err != nil {
			return err
		}
		offered, ok := product.Offer(pt)
		if !ok {
			out = costconfig.Simulate(costconfig.Evaluation{State: costing.Unavailable, Lines: []costconfig.Line{}, Missing: []string{}, Error: "o produto não está à venda"}, nil, in.PriceCents, policy)
			return nil
		}
		sel = offered.Start(sel)
		ev := costconfig.Evaluate(offered, sel, book, rules[pt.ID])
		var engine *costconfig.EnginePrice
		if res, err := product.Compute(offered, sel, catalog.Allergens); err == nil {
			engine = &costconfig.EnginePrice{TotalCents: res.TotalCents, Closed: res.Complete && !res.Partial && res.TotalCents > 0, Estimated: res.Terms.Mode == "by_weight"}
		}
		out = costconfig.Simulate(ev, engine, in.PriceCents, policy)
		costconfig.Plan(&out, ev, in.FixedExpensesCents, in.CostChangeBps)
		return nil
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}
