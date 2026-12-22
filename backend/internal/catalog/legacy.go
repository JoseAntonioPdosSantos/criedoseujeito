package catalog

import (
	"slices"

	"criedoseujeito/api/internal/product"
)

// Legacy ids of the products converted from the fixed kinds (decision 0013).
const (
	LegacySimple  = "bolo-simples"
	LegacySavory  = "cento-de-salgados"
	LegacyShelf   = "outros-produtos"
	legacyGroupID = "montagem"
)

func choiceOf(e Entry, position int, charge string, price *int64) product.Option {
	o := product.Option{ID: e.ID, Name: e.Name, Active: e.Active, Position: position, Charge: charge, PriceCents: price,
		LeadDays: e.LeadDays, Edible: e.Edible, Reviewed: e.Reviewed, Category: e.Category, Note: e.Note,
		Contains: e.Contains, MayContain: e.MayContain}
	if o.Contains == nil {
		o.Contains = []string{}
	}
	if o.MayContain == nil {
		o.MayContain = []string{}
	}
	return o
}

func fixedChoices(list []Entry, prices bool, slicesNote bool) []product.Option {
	out := make([]product.Option, len(list))
	zero := int64(0)
	for i, e := range list {
		price := &zero
		if prices {
			price = e.PriceCents
		}
		o := choiceOf(e, i, product.Fixed, price)
		if slicesNote && e.Slices > 0 && o.Note == "" {
			o.Note = itoa(e.Slices) + " fatias"
		}
		out[i] = o
	}
	return out
}

func itoa(n int) string {
	if n == 0 {
		return "0"
	}
	var b []byte
	for ; n > 0; n /= 10 {
		b = append([]byte{byte('0' + n%10)}, b...)
	}
	return string(b)
}

// LegacyProducts is what a shop sells through the fixed kinds, written as
// products of the configuration engine. The conversion is lossless for price,
// lead time, agenda points, allergens and the rules of each choice; the
// parity tests keep it so. A kind the shop does not sell comes out switched off.
func (d *Document) LegacyProducts() []product.Type {
	group := []product.Group{{ID: legacyGroupID, Name: "Seu pedido", Position: 0}}
	var out []product.Type

	c := d.Simple
	out = append(out, product.Type{
		ID: LegacySimple, Name: "Bolo simples", Summary: "Para o café da manhã ou da tarde: escolha o sabor, o tamanho e, se quiser, a cobertura.",
		Active: d.Products.Sells(SimpleCake), Position: 1, LeadDays: c.LeadDays, Points: c.Points,
		Quantity: product.Quantity{Min: 1, Max: max(c.MaxQuantity, 1), Step: 1}, Groups: group, Rules: []product.Rule{},
		Attributes: []product.Attribute{
			{ID: "sabor", GroupID: legacyGroupID, Name: "Sabor", Active: true, Position: 0, Interaction: product.Single, Required: true, Options: fixedChoices(c.Flavors, false, false)},
			{ID: "tamanho", GroupID: legacyGroupID, Name: "Tamanho", Active: true, Position: 1, Interaction: product.Single, Required: true, Options: fixedChoices(c.Sizes, true, true)},
			{ID: "cobertura", GroupID: legacyGroupID, Name: "Cobertura", Active: len(c.Toppings) > 0, Position: 2, Interaction: product.Single, Options: fixedChoices(c.Toppings, true, false)},
		}})

	s := d.Savory
	flexible := s.MinTotal > 0
	step := max(s.StepPerKind, 1)
	q := product.Quantity{Min: s.PackSize, Max: s.MaxPacks * s.PackSize, Step: max(s.PackSize, 1)}
	if flexible {
		q = product.Quantity{Min: s.MinTotal, Max: s.MaxPacks * s.PackSize, Step: step}
	}
	kinds := make([]product.Option, len(s.Kinds))
	zero := int64(0)
	for i, e := range s.Kinds {
		kinds[i] = choiceOf(e, i, product.Fixed, &zero)
	}
	out = append(out, product.Type{
		ID: LegacySavory, Name: "Cento de salgados", Summary: "Escolha a quantidade e como dividir entre os tipos de salgado.",
		Active: d.Products.Sells(SavoryPack), Position: 2, LeadDays: s.LeadDays, Points: s.Points, BaseCents: s.PriceCents,
		Lot: &product.Lot{Size: max(s.PackSize, 1)}, Quantity: q, Groups: group, Rules: []product.Rule{},
		Attributes: []product.Attribute{{ID: "salgados", GroupID: legacyGroupID, Name: "Salgados", Active: true, Interaction: product.Split, Required: true,
			Split: &product.SplitRule{Step: step, MinEach: s.MinPerKind, MaxKinds: max(s.MaxKinds, 1)}, Options: kinds}}})

	items := make([]product.Option, len(d.Shelf.Items))
	for i, e := range d.Shelf.Items {
		o := choiceOf(e, i, product.PerUnit, e.PriceCents)
		o.MaxQuantity, o.MinQuantity, o.Step = e.Max, e.Min, e.Step
		if o.MaxQuantity == 0 {
			o.MaxQuantity = 100
		}
		items[i] = o
	}
	out = append(out, product.Type{
		ID: LegacyShelf, Name: "Outros produtos", Summary: "Pães, doces e outros itens, por unidade.",
		Active: d.Products.Sells(Item), Position: 3, Points: d.Shelf.Points, Quantity: product.Quantity{Min: 1, Max: 1, Step: 1}, Groups: group, Rules: []product.Rule{},
		Attributes: []product.Attribute{{ID: "itens", GroupID: legacyGroupID, Name: "Itens", Active: true, Interaction: product.Multi, Required: true, Min: 1, Options: items}}})
	return out
}

// adoptLegacy moves what the fixed kinds held into products of the engine, once.
// A kind the shop sells, or has filled in, becomes a product (on when the shop
// sold it); the old block is emptied and the kind leaves the list, so there is a
// single source of truth. It runs on every load, so catalogues saved before this
// existed keep selling the same products at the same prices.
func (d *Document) adoptLegacy() {
	converted := d.LegacyProducts()
	filled := map[string]bool{
		SimpleCake: len(d.Simple.Flavors)+len(d.Simple.Sizes)+len(d.Simple.Toppings) > 0,
		SavoryPack: len(d.Savory.Kinds) > 0 || d.Savory.PriceCents != nil,
		Item:       len(d.Shelf.Items) > 0,
	}
	for i, kind := range []string{SimpleCake, SavoryPack, Item} {
		t := converted[i]
		if !slices.ContainsFunc(d.ProductTypes, func(x product.Type) bool { return x.ID == t.ID }) && (d.Products.Sells(kind) || filled[kind]) {
			t.Position = len(d.ProductTypes)
			d.ProductTypes = append(d.ProductTypes, t)
		}
		d.Products.Enabled = slices.DeleteFunc(d.Products.Enabled, func(k string) bool { return k == kind })
	}
	d.Simple, d.Savory, d.Shelf = SimpleCakes{}, SavoryPacks{}, Shelf{}
}
