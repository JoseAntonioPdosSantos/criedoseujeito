package catalog

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"

	"criedoseujeito/api/internal/product"
)

// Change says what in the draft customers do not see yet.
type Change struct {
	Group string   `json:"group"` // "products", "zones" or "rules"
	Title string   `json:"title"`
	Lines []string `json:"lines"`
	IDs   []string `json:"ids"` // new or changed items still hidden from customers
}

// Pending compares the draft with what is published and lists the differences
// in words the shop can read. Nothing published yet means everything is new.
func Pending(published, draft *Document) []Change {
	var empty Document
	if published == nil {
		published = &empty
	}
	var out []Change
	if lines, ids := zoneLines(published.Zones, draft.Zones); len(lines) > 0 {
		out = append(out, Change{Group: "zones", Title: "Entrega", Lines: lines, IDs: ids})
	}
	if lines := productLines(published.ProductTypes, draft.ProductTypes); len(lines) > 0 {
		out = append(out, Change{Group: "products", Title: "Produtos", Lines: lines, IDs: []string{}})
	}
	if same(rules(published), rules(draft)) {
		return out
	}
	return append(out, Change{Group: "rules", Title: "Regras gerais",
		Lines: []string{"Regras gerais (preço por pesagem, porções ou aviso de alergênicos) foram alteradas."}, IDs: []string{}})
}

// rules is the document without the lists that have their own comparison.
func rules(d *Document) Document {
	c := *d
	c.Zones = nil
	c.ProductTypes = nil
	return c
}

// productLines names the products that are new, changed or off the shelf.
func productLines(published, draft []product.Type) []string {
	var added, changed, removed []string
	for _, t := range draft {
		i := slices.IndexFunc(published, func(x product.Type) bool { return x.ID == t.ID })
		switch {
		case i < 0 && t.Active:
			added = append(added, t.Name)
		case i >= 0 && !same(published[i], t):
			changed = append(changed, t.Name)
		}
	}
	for _, t := range published {
		if t.Active && !slices.ContainsFunc(draft, func(x product.Type) bool { return x.ID == t.ID && x.Active }) {
			removed = append(removed, t.Name)
		}
	}
	return summary(map[string][]string{"novos": added, "alterados": changed, "retirados": removed}, []string{"novos", "alterados", "retirados"})
}

// Differs says whether publishing draft would change anything customers see.
func Differs(published, draft Document) bool { return !same(published, draft) }

func same(a, b any) bool {
	x, _ := json.Marshal(a)
	y, _ := json.Marshal(b)
	return string(x) == string(y)
}

func orEmpty(ids []string) []string {
	if ids == nil {
		return []string{}
	}
	return ids
}

func zoneLines(published, draft []Zone) ([]string, []string) {
	before := map[string]Zone{}
	for _, z := range published {
		before[z.ID] = z
	}
	var added, removed, changed, ids []string
	seen := map[string]bool{}
	for _, z := range draft {
		seen[z.ID] = true
		old, had := before[z.ID]
		switch {
		case z.Active && (!had || !old.Active):
			added = append(added, z.Name)
			ids = append(ids, z.ID)
		case !z.Active && had && old.Active:
			removed = append(removed, z.Name)
			ids = append(ids, z.ID)
		case z.Active && had && !same(old, z):
			changed = append(changed, z.Name)
			ids = append(ids, z.ID)
		}
	}
	for _, z := range published {
		if z.Active && !seen[z.ID] {
			removed = append(removed, z.Name)
		}
	}
	return summary(map[string][]string{"novas": added, "retiradas": removed, "alteradas": changed},
		[]string{"novas", "retiradas", "alteradas"}), orEmpty(ids)
}

// summary writes "3 novas: A, B, C" for each kind that has names.
func summary(names map[string][]string, order []string) []string {
	var lines []string
	for _, kind := range order {
		list := names[kind]
		if len(list) == 0 {
			continue
		}
		shown := list
		if len(shown) > 5 {
			shown = append(append([]string{}, list[:5]...), fmt.Sprintf("e mais %d", len(list)-5))
		}
		lines = append(lines, fmt.Sprintf("%d %s: %s", len(list), kind, strings.Join(shown, ", ")))
	}
	return lines
}
