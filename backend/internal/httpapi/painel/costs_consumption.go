package painel

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"sort"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/httpapi/comum"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/product"
)

// Consumption, the reference configuration, the cost of a configuration and the lock on supplies in use
// (decision 0034, delivery 3B). Owner only, like all costs; none of it reaches the customer.

// useView is a sheet that would be left without a cost, named the way the owner knows it.
type useView struct {
	ID    string `json:"id"`
	Kind  string `json:"kind"`
	Label string `json:"label"`
}

// inUseError is a refusal to inactivate something that active sheets still use. The owner may confirm.
type inUseError struct {
	What string
	Uses []useView
}

func (e *inUseError) Error() string { return "in use" }

func (e *inUseError) title() string {
	return "Este " + e.What + " é usado em fichas ativas. Inativar não apaga nada, mas essas fichas passam a mostrar custo incompleto."
}

// confirmBody reads {"confirm": true} from a request that may have no body.
func confirmBody(r *http.Request) bool {
	if r.Body == nil || r.ContentLength == 0 {
		return false
	}
	var in struct {
		Confirm bool `json:"confirm"`
	}
	raw, _ := io.ReadAll(io.LimitReader(r.Body, 1<<10))
	_ = json.Unmarshal(raw, &in)
	return in.Confirm
}

// labels names the sheets by where they belong in the catalogue the shop is editing.
func labels(ctx context.Context, tx pgx.Tx, uses []costing.Use) ([]useView, error) {
	v, err := catalog.Draft(ctx, tx)
	if err != nil {
		return nil, err
	}
	out := make([]useView, 0, len(uses))
	for _, u := range uses {
		l := useView{ID: u.ID, Kind: u.Kind, Label: u.Name}
		if u.Target != nil {
			l.Label = targetLabel(v.Document, *u.Target)
		}
		out = append(out, l)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Label < out[j].Label })
	return out, nil
}

func targetLabel(doc catalog.Document, t costing.TargetRef) string {
	for _, pt := range doc.ProductTypes {
		if pt.ID != t.ProductID {
			continue
		}
		if t.AttrID == "" {
			return pt.Name + ": base"
		}
		for _, a := range pt.Attributes {
			if a.ID != t.AttrID {
				continue
			}
			for _, o := range a.Options {
				if o.ID == t.OptionID {
					label := pt.Name + ": " + a.Name + ", " + o.Name
					if t.Column != "" {
						for _, sa := range pt.Attributes {
							for _, so := range sa.Options {
								if sa.Interaction == product.Size && so.Column() == t.Column {
									label += " (" + so.Name + ")"
								}
							}
						}
					}
					return label
				}
			}
		}
		return pt.Name + ": " + t.AttrID
	}
	return t.ProductID
}

func (s *server) checkNotInUse(ctx context.Context, tx pgx.Tx, ref, id, what string) error {
	uses, err := costing.SheetsUsing(ctx, tx, ref, id)
	if err != nil || len(uses) == 0 {
		return err
	}
	named, err := labels(ctx, tx, uses)
	if err != nil {
		return err
	}
	return &inUseError{What: what, Uses: named}
}

// findProduct reads one product of the catalogue the shop is editing.
func findProduct(ctx context.Context, tx pgx.Tx, id string) (product.Type, error) {
	v, err := catalog.Draft(ctx, tx)
	if err != nil {
		return product.Type{}, err
	}
	for _, pt := range v.Document.ProductTypes {
		if pt.ID == id {
			return pt, nil
		}
	}
	return product.Type{}, &costing.FieldError{Field: "productId", Message: "Este produto não existe no catálogo"}
}

func (s *server) saveConsumption(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in costing.ConsumptionInput
	if !comum.Decode(w, r, &in) {
		return
	}
	var out costing.Consumption
	err := s.shopTx(r, p, "COST_CONSUMPTION_SAVED", func(tx pgx.Tx) (err error) {
		pt, err := findProduct(r.Context(), tx, in.ProductID)
		if err != nil {
			return err
		}
		var attr *product.Attribute
		for i := range pt.Attributes {
			if pt.Attributes[i].ID == in.AttrID {
				attr = &pt.Attributes[i]
			}
		}
		if attr == nil {
			return &costing.FieldError{Field: "attrId", Message: "Este atributo não existe no produto"}
		}
		for _, o := range in.Options {
			found := false
			for _, ao := range attr.Options {
				found = found || ao.ID == o.OptionID
			}
			if !found {
				return &costing.FieldError{Field: "options", Message: "Uma das opções não existe mais neste atributo"}
			}
		}
		out, err = costing.SaveConsumption(r.Context(), tx, p.UserID, in)
		return err
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, out)
}

func (s *server) saveReference(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ProductID string `json:"productId"`
		PresetID  string `json:"presetId"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	err := s.shopTx(r, p, "COST_REFERENCE_SAVED", func(tx pgx.Tx) error {
		pt, err := findProduct(r.Context(), tx, in.ProductID)
		if err != nil {
			return err
		}
		if _, ok := pt.Preset(in.PresetID); !ok {
			return &costing.FieldError{Field: "presetId", Message: "Este modelo não existe no produto"}
		}
		return costing.SetReference(r.Context(), tx, p.UserID, in.ProductID, in.PresetID)
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, map[string]string{"productId": in.ProductID, "presetId": in.PresetID})
}

// evaluate is the cost of any configuration of a product, as the engine reads it. It changes nothing.
func (s *server) evaluate(w http.ResponseWriter, r *http.Request, p identity.Principal) {
	var in struct {
		ProductID string            `json:"productId"`
		Selection product.Selection `json:"selection"`
	}
	if !comum.Decode(w, r, &in) {
		return
	}
	var ev costconfig.Evaluation
	err := db.WithTenant(r.Context(), s.Pool, p.TenantID, func(tx pgx.Tx) error {
		pt, err := findProduct(r.Context(), tx, in.ProductID)
		if err != nil {
			return err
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
			ev = costconfig.Evaluation{State: costing.Unavailable, Lines: []costconfig.Line{}, Missing: []string{}, Error: "o produto não está à venda"}
			return nil
		}
		ev = costconfig.Evaluate(offered, offered.Start(in.Selection), book, rules[pt.ID])
		return nil
	})
	if err != nil {
		s.costFail(w, r, err)
		return
	}
	comum.WriteJSON(w, http.StatusOK, ev)
}

// referenceView is the cost of the preset that stands for a product.
type referenceView struct {
	PresetID   string                 `json:"presetId"`
	Name       string                 `json:"name"`
	Auto       bool                   `json:"auto"`  // nobody chose: the first preset on offer is used
	Stale      bool                   `json:"stale"` // the chosen preset is gone
	Evaluation *costconfig.Evaluation `json:"evaluation"`
}

type presetView struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Active bool   `json:"active"`
}

// reference picks the preset of a product (the chosen one, else the featured or first active) and costs it.
func reference(pt product.Type, chosen string, book *costing.Book, rules map[string]costing.Consumption) *referenceView {
	var pick *product.Preset
	view := &referenceView{}
	if chosen != "" {
		if pr, ok := pt.Preset(chosen); ok {
			pick = &pr
		} else {
			view.Stale = true
		}
	}
	if pick == nil {
		view.Auto = true
		best := -1
		for i, pr := range pt.Presets {
			if !pr.Active {
				continue
			}
			if best < 0 || (pr.Featured && !pt.Presets[best].Featured) || (pr.Featured == pt.Presets[best].Featured && pr.Position < pt.Presets[best].Position) {
				best = i
			}
		}
		if best < 0 {
			return nil
		}
		pick = &pt.Presets[best]
	}
	view.PresetID, view.Name = pick.ID, pick.Name
	if offered, ok := product.Offer(pt); ok {
		ev := costconfig.Evaluate(offered, offered.Start(pick.Selection), book, rules)
		view.Evaluation = &ev
	}
	return view
}
