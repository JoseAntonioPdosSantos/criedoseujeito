package costconfig

import (
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

// Category of the cost pendings. Their format is the one of product.Issue, so a central of
// pendings can list them later; for now they appear only in the sheets tab and never block anything.
const Category = "costs"

func issue(code, message string, t product.Type, attr, option string) product.Issue {
	return product.Issue{
		ID: code + ":" + t.ID + ":" + attr + ":" + option, Code: code, Severity: product.Warning, Category: Category,
		Resolution: product.ResNavigate, ProductID: t.ID, AttrID: attr, OptionID: option, Message: message,
	}
}

// Pendings are what keeps the cost of a product from being complete: components without a sheet, sheets
// that are incomplete, attributes sold by weight without a consumption, and rules that no longer fit.
func Pendings(t product.Type, book *costing.Book, rules map[string]costing.Consumption) []product.Issue {
	out := []product.Issue{}
	sizeName := map[string]string{product.ByKilo: "tamanhos por quilo"}
	for _, a := range t.Attributes {
		if a.Interaction == product.Size {
			for _, o := range a.Options {
				sizeName[o.Column()] = o.Name
			}
		}
	}
	columns := t.SizeColumns()
	declared := book.Declaration(t.ID)
	base, hasBase := book.Sheet(costing.TargetRef{ProductID: t.ID})
	lot, varies := soldByLot(t), sizesVary(t)
	switch {
	case !hasBase && declared.Base != "not_applicable":
		out = append(out, issue("cost.sheet.missing", "Falta a ficha da base do produto (ou diga que ele não tem custo de base).", t, "", ""))
	case hasBase && varies && !lot && base.Incidence == "" && (base.OutputKind != costing.Mass || t.BasePerKgCents == nil || *t.BasePerKgCents <= 0):
		out = append(out, issue("cost.base.size", "O produto tem tamanhos: diga se o custo da base muda com o tamanho.", t, "", ""))
	}
	if declared.Packaging != "not_applicable" && declared.Packaging != "included" && !book.HasPackaging(t.ID) {
		code, message := "cost.packaging.unknown", "Diga se este produto usa embalagem."
		if declared.Packaging == "required" {
			code, message = "cost.packaging.missing", "Falta a embalagem na composição deste produto."
		}
		out = append(out, issue(code, message, t, "", ""))
	}
	for _, a := range t.Ordered() {
		if !a.Active || a.Interaction == product.Text || a.Interaction == product.Size { // a size sets weight and price column; it has no cost of its own to ask for
			continue
		}
		opts := a.ActiveOptions()
		perKg := false
		for _, o := range opts {
			perKg = perKg || o.Charge == product.PerKg
			keys := []string{""}
			if o.Charge == product.BySize {
				keys = columns
			}
			for _, key := range keys {
				what := a.Name + ": " + o.Name
				if key != "" {
					what += " (" + sizeName[key] + ")"
				}
				sh, ok := book.Sheet(costing.TargetRef{ProductID: t.ID, AttrID: a.ID, OptionID: o.ID, Column: key})
				switch {
				case !ok:
					out = append(out, issue("cost.sheet.missing", "Falta a ficha de "+what+".", t, a.ID, o.ID))
				case sh.Result.State != costing.Complete:
					out = append(out, issue("cost.sheet.incomplete", "A ficha de "+what+" está incompleta.", t, a.ID, o.ID))
				}
			}
		}
		rule, has := rules[a.ID]
		counted := len(opts) > 0 && (opts[0].Charge == product.PerUnit || opts[0].Charge == product.BySize)
		if !has && !perKg && varies && !lot && !counted && a.Interaction != product.Split {
			said := true
			for _, o := range opts {
				sh, ok := book.Sheet(costing.TargetRef{ProductID: t.ID, AttrID: a.ID, OptionID: o.ID})
				said = said && (!ok || sh.Incidence != "")
			}
			if !said {
				out = append(out, issue("cost.consumption.size", "O produto tem tamanhos: diga se o consumo de «"+a.Name+"» muda com o tamanho.", t, a.ID, ""))
			}
		}
		if !has && perKg {
			out = append(out, issue("cost.consumption.missing", "Defina quanto de «"+a.Name+"» vai em cada produto.", t, a.ID, ""))
			continue
		}
		if !has || rule.Basis == costing.BasisSheet {
			continue
		}
		// a rule that mentions options the attribute no longer has
		for id := range rule.Parts {
			if i := indexOf(opts, id); i < 0 {
				out = append(out, issue("cost.consumption.stale", "O consumo de «"+a.Name+"» cita uma opção que não existe mais.", t, a.ID, id))
			}
		}
		for _, o := range opts {
			part := rule.Parts[o.ID]
			switch {
			case rule.Strategy == costing.StrategyProportional && part.ShareBps < 1:
				out = append(out, issue("cost.consumption.share.missing", "Falta a cota de "+o.Name+" em «"+a.Name+"».", t, a.ID, o.ID))
			case rule.Strategy == costing.StrategyFixed && part.QtyMilli < 1:
				out = append(out, issue("cost.consumption.fixed.missing", "Falta a quantidade fixa de "+o.Name+" em «"+a.Name+"».", t, a.ID, o.ID))
			}
			// the unit of the rule against the kind of its sheets
			unit, need := rule.Unit, rule.Strategy != costing.StrategyFixed
			if rule.Strategy == costing.StrategyFixed {
				unit = part.Unit
				need = part.QtyMilli > 0
			}
			if !need {
				continue
			}
			k, _ := costing.KindOfUnit(unit)
			for _, key := range []string{""} {
				if sh, ok := book.Sheet(costing.TargetRef{ProductID: t.ID, AttrID: a.ID, OptionID: o.ID, Column: key}); ok && sh.OutputKind != k {
					out = append(out, issue("cost.consumption.unit", "A unidade do consumo de "+o.Name+" não combina com a da ficha.", t, a.ID, o.ID))
				}
			}
		}
	}
	return out
}

func indexOf(opts []product.Option, id string) int {
	for i, o := range opts {
		if o.ID == id {
			return i
		}
	}
	return -1
}
