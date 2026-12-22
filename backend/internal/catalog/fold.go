package catalog

import (
	"fmt"
	"slices"
	"strings"

	"criedoseujeito/api/internal/product"
)

// FoldItem is what happens to one product when independent products are folded
// into the presets of one product (decision 0031).
type FoldItem struct {
	ID, Name string
	Folded   bool
	Why      string // when not folded, the reason
}

// FoldIntoPresets turns the products of a category that were registered as
// independent products into presets of the product target: a preset keeps the
// name, the description, the order and the highlight, and the old product is
// turned off, not deleted, so orders and references to it stay valid. Only a
// product with nothing of its own is folded: no priced option, no base price,
// and nothing to ask but sizes that are on request and free text. Anything else
// has its own rules and stays as it is. The presets start with no answers: the
// shop sets each initial configuration later, and the engine never guesses it
// from a name. The document is changed in place; call it on a copy to simulate.
func (d *Document) FoldIntoPresets(target, category string, except ...string) ([]FoldItem, error) {
	ti := slices.IndexFunc(d.ProductTypes, func(t product.Type) bool { return t.ID == target })
	if ti < 0 {
		return nil, fmt.Errorf("produto de destino %q não existe", target)
	}
	if _, ok := product.Offer(d.ProductTypes[ti]); !ok {
		return nil, fmt.Errorf("produto de destino %q não está pronto para venda", target)
	}
	var out []FoldItem
	next := 0
	for _, p := range d.ProductTypes[ti].Presets {
		next = max(next, p.Position+1)
	}
	for i := range d.ProductTypes {
		t := &d.ProductTypes[i]
		if i == ti || strings.TrimSpace(t.Category) != category {
			continue
		}
		item := FoldItem{ID: t.ID, Name: t.Name}
		switch why := foldBlocker(*t); {
		case slices.Contains(except, t.ID):
			item.Why = "deixado de fora a pedido"
		case !t.Active:
			item.Why = "já está desligado"
		case why != "":
			item.Why = why
		default:
			item.Folded = true
		}
		out = append(out, item)
		if !item.Folded {
			continue
		}
		dest := &d.ProductTypes[ti]
		if _, dup := dest.Preset(t.ID); dup {
			out[len(out)-1].Folded, out[len(out)-1].Why = false, "já existe um modelo com este identificador"
			continue
		}
		summary := strings.TrimSpace(t.Summary)
		if summary == strings.TrimSpace(t.Name)+"." { // the importer's filler, not a description
			summary = ""
		}
		dest.Presets = append(dest.Presets, product.Preset{ID: t.ID, Name: t.Name, Summary: summary, Active: true,
			Position: next, Featured: t.Featured, Selection: product.Selection{Answers: []product.Answer{}}})
		next++
		t.Active, t.Featured = false, false
	}
	return out, nil
}

// foldBlocker says why a product cannot be folded; empty when it can.
func foldBlocker(t product.Type) string {
	if (t.BaseCents != nil && *t.BaseCents != 0) || (t.BasePerKgCents != nil && *t.BasePerKgCents != 0) {
		return "tem preço base próprio"
	}
	if len(t.Presets) > 0 {
		return "tem modelos próprios"
	}
	if t.Tiers != nil || t.Lot != nil || len(t.TierFees) > 0 || len(t.Rules) > 0 {
		return "tem andares, lote ou regras próprias"
	}
	for _, a := range t.Attributes {
		if a.Interaction == product.Text {
			continue
		}
		for _, o := range a.Options {
			if o.Charge != product.OnRequest || o.PriceCents != nil {
				return "tem opções com preço próprio"
			}
		}
	}
	return ""
}
