// Package catalog holds what a shop sells: tier sizes, options, delivery zones
// and the price rules that go with them. It does not calculate prices.
package catalog

import (
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"meucake/api/internal/product"
)

// Option groups. The platform fixes them; the shop fills them.
const (
	Sponge     = "sponge"     // per tier
	Filling    = "filling"    // per tier
	Frosting   = "frosting"   // whole cake
	Color      = "color"      // whole cake, optional
	Finish     = "finish"     // whole cake
	Decoration = "decoration" // whole cake, optional

	// Types the shop can register and price, that customers cannot pick yet:
	// the order flow, the price engine and the drawing do not read them.
	Shape     = "shape"     // formats beyond the round and square ones drawn today
	Structure = "structure" // how the cake is built
	Layers    = "layers"
	Size      = "size" // sizes in centimetres
	Accessory = "accessory"
	Syrup     = "syrup" // moistening syrup
)

// How an option is charged.
const (
	PerKg     = "per_kg"
	Fixed     = "fixed"
	PerUnit   = "per_unit"
	OnRequest = "on_request" // the confectioner sets the value later
)

// Price models a shop can choose.
const (
	ByWeight   = "by_weight" // the final weight moves the price
	FixedPrice = "fixed"     // the price never changes with the weighing
)

// Group describes one of the platform's option groups.
type Group struct {
	Key, Label string
	Charges    []string
	Required   bool
}

// Groups is in the order the customer chooses.
var Groups = []Group{
	{Sponge, "Massa", []string{PerKg}, true},
	{Filling, "Recheio", []string{PerKg}, true},
	{Frosting, "Cobertura", []string{PerKg, Fixed}, true},
	{Color, "Cor", []string{Fixed}, false},
	{Finish, "Acabamento", []string{Fixed, OnRequest}, true},
	{Decoration, "Decoração", []string{Fixed, PerUnit, OnRequest}, false},
	{Shape, "Formato", []string{Fixed, OnRequest}, false},
	{Structure, "Estrutura", []string{Fixed, OnRequest}, false},
	{Layers, "Camadas", []string{Fixed, OnRequest}, false},
	{Size, "Tamanho em cm", []string{Fixed, OnRequest}, false},
	{Accessory, "Acessório", []string{Fixed, PerUnit, OnRequest}, false},
	{Syrup, "Calda", []string{Fixed, OnRequest}, false},
}

// Shapes the platform knows how to draw.
var Shapes = []string{"round", "square"}

// Looks are the drawings the platform has for each group. A shop picks one; it
// never sends colours or SVG of its own.
var Looks = map[string][]string{
	Sponge:     {"generic", "vanilla", "chocolate", "red-velvet", "carrot"},
	Filling:    {"generic", "brigadeiro", "milk-powder", "strawberry", "dulce-de-leche"},
	Frosting:   {"generic", "whipped", "ganache", "buttercream"},
	Color:      {"ivory", "rose", "cocoa", "blue", "green"},
	Finish:     {"smooth", "drip", "naked"},
	Decoration: {"generic", "none", "strawberries", "flowers", "sprinkles", "candle"},
	Shape:      {"generic"},
	Structure:  {"generic"},
	Layers:     {"generic"},
	Size:       {"generic"},
	Accessory:  {"generic"},
	Syrup:      {"generic"},
}

// Allergens is the platform's controlled list.
var Allergens = []string{"gluten", "leite", "lactose", "ovos", "soja", "amendoim", "castanhas", "peixes", "crustaceos", "latex"}

// Portion is how the shop thinks of a serving. It only feeds the customer's
// size guide, a suggestion: no price comes from it.
type Portion struct {
	SliceG  int `json:"sliceG"`  // grams of finished cake in one "fatia" of a size
	OnlyG   int `json:"onlyG"`   // per guest when the cake is the only dessert
	SweetsG int `json:"sweetsG"` // per guest with sweets on the table
	FeastG  int `json:"feastG"`  // per guest when there are many desserts
}

// DefaultPortion is the usual rule of thumb of 100 g a guest.
var DefaultPortion = Portion{SliceG: 100, OnlyG: 150, SweetsG: 100, FeastG: 60}

// Document is a whole catalogue. A draft may be incomplete; a published one
// passed Publishable.
type Document struct {
	Policy         Policy              `json:"policy"`
	BasePerKgCents *int64              `json:"basePerKgCents"`
	Shapes         []string            `json:"shapes"`
	SingleFlavor   bool                `json:"singleFlavor"`
	MaxFillings    int                 `json:"maxFillings"`
	MaxDecorations int                 `json:"maxDecorations"`
	Sizing         Sizing              `json:"sizing"`
	Options        map[string][]Option `json:"options"`
	Zones          []Zone              `json:"zones"`
	AllergenNote   string              `json:"allergenNote"`
	Portion        Portion             `json:"portion"`
	// Products are the kinds of product the shop sells (see products.go).
	Products Products    `json:"products"`
	Simple   SimpleCakes `json:"simpleCakes"`
	Savory   SavoryPacks `json:"savory"`
	Shelf    Shelf       `json:"shelf"`
	// ProductTypes are the shop's own copies of library models and the ones it
	// made itself, run by the configuration engine (decision 0013). A copy
	// starts off: the shop prices it and turns it on.
	ProductTypes []product.Type `json:"productTypes"`
}

// Policy is the shop's price model.
type Policy struct {
	Mode         string `json:"mode"`
	ToleranceBps int    `json:"toleranceBps"` // 1000 is 10%
}

// Option is one choice of a group.
type Option struct {
	ID     string `json:"id"`
	Name   string `json:"name"`
	Active bool   `json:"active"`
	Look   string `json:"look"`
	// Type is the library type this option came from, if any: the panel uses
	// it to show which types the shop works with.
	Type string `json:"type,omitempty"`
	// Category is the shelf the option sits on in long lists (e.g. "Especiais").
	Category string `json:"category,omitempty"`
	Charge   string `json:"charge"`
	// PriceCents absent means "not priced yet", which is never read as free.
	PriceCents  *int64 `json:"priceCents"`
	Included    int    `json:"included,omitempty"`    // per_unit: free units
	MaxQuantity int    `json:"maxQuantity,omitempty"` // per_unit
	LeadDays    int    `json:"leadDays,omitempty"`
	ExtraPoints int    `json:"extraPoints,omitempty"`
	Edible      bool   `json:"edible"`
	// Reviewed says the confectioner checked the allergens below. Without it,
	// empty lists mean "unknown", not "free of".
	Reviewed   bool     `json:"allergensReviewed"`
	Contains   []string `json:"contains"`
	MayContain []string `json:"mayContain"`
}

// Zone is a delivery area; no fee means "to be agreed".
type Zone struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Active   bool   `json:"active"`
	FeeCents *int64 `json:"feeCents"`
}

const (
	maxCents   = 10_000_000 // R$ 100.000,00
	maxTiers   = 3
	maxOptions = 200 // per group: the library alone has over a hundred decorations
	// [PREMISSA] a sanity limit; the shop chooses the percentage.
	maxToleranceBps = 5000
)

var idPattern = regexp.MustCompile(`^[a-z0-9-]{1,40}$`)

// ValidationError lists everything wrong, so it can be fixed in one pass.
type ValidationError struct{ Problems []string }

func (e *ValidationError) Error() string { return "catalog: " + strings.Join(e.Problems, "; ") }

type problems []string

func (p *problems) add(format string, args ...any) { *p = append(*p, fmt.Sprintf(format, args...)) }

func (p problems) err() error {
	if len(p) == 0 {
		return nil
	}
	return &ValidationError{p}
}

func (p *problems) money(what string, v *int64) {
	if v != nil && (*v < 0 || *v > maxCents) {
		p.add("%s: valor fora do permitido", what)
	}
}

func (p *problems) between(what string, v, lo, hi int) {
	if v < lo || v > hi {
		p.add("%s: use um número de %d a %d", what, lo, hi)
	}
}

func (p *problems) item(what, id, name string, seen map[string]bool) {
	if !idPattern.MatchString(id) || seen[id] {
		p.add("%s: identificador inválido ou repetido (%q)", what, id)
	}
	seen[id] = true
	if n := utf8.RuneCountInString(strings.TrimSpace(name)); n == 0 || n > 60 || strings.ContainsRune(name, 0) {
		p.add("%s: dê um nome de até 60 letras", what)
	}
}

// Normalize fills empty collections, so the JSON never carries null lists.
func (d *Document) Normalize() {
	for _, f := range []struct {
		got *int
		def int
	}{
		{&d.Portion.SliceG, DefaultPortion.SliceG}, {&d.Portion.OnlyG, DefaultPortion.OnlyG},
		{&d.Portion.SweetsG, DefaultPortion.SweetsG}, {&d.Portion.FeastG, DefaultPortion.FeastG},
	} {
		if *f.got == 0 {
			*f.got = f.def
		}
	}
	if d.ProductTypes == nil {
		d.ProductTypes = []product.Type{}
	}
	for i := range d.ProductTypes {
		d.ProductTypes[i].Normalize()
	}
	d.Simple.normalize()
	d.Savory.normalize()
	d.Shelf.normalize()
	d.adoptLegacy()
	d.Products.normalize()
	if d.Shapes == nil {
		d.Shapes = []string{}
	}
	if d.Sizing.StepG == 0 && len(d.Sizing.Tiers) == 0 {
		d.Sizing = DefaultSizing() // catalogues saved before weights were free
	}
	if d.Sizing.Tiers == nil {
		d.Sizing.Tiers = []TierRule{}
	}
	if d.Sizing.Bands == nil {
		d.Sizing.Bands = []Band{}
	}
	for i := range d.Sizing.Tiers {
		if d.Sizing.Tiers[i].SplitBps == nil {
			d.Sizing.Tiers[i].SplitBps = []int{}
		}
	}
	if d.Zones == nil {
		d.Zones = []Zone{}
	}
	if d.Options == nil {
		d.Options = map[string][]Option{}
	}
	for _, g := range Groups {
		if d.Options[g.Key] == nil {
			d.Options[g.Key] = []Option{}
		}
		for i := range d.Options[g.Key] {
			o := &d.Options[g.Key][i]
			if o.Contains == nil {
				o.Contains = []string{}
			}
			if o.MayContain == nil {
				o.MayContain = []string{}
			}
		}
	}
}

// Valid checks what even a draft must respect.
func (d *Document) Valid() error {
	var p problems
	if d.Policy.Mode != ByWeight && d.Policy.Mode != FixedPrice {
		p.add("escolha o modelo de preço")
	}
	p.between("variação de peso (centésimos de %%)", d.Policy.ToleranceBps, 0, maxToleranceBps)
	p.money("preço por quilo", d.BasePerKgCents)
	for _, s := range d.Shapes {
		if !slices.Contains(Shapes, s) {
			p.add("formato desconhecido: %q", s)
		}
	}
	p.between("recheios por andar", d.MaxFillings, 1, 2)
	p.between("decorações por bolo", d.MaxDecorations, 0, 3)
	if utf8.RuneCountInString(d.AllergenNote) > 500 {
		p.add("aviso de alergênicos com mais de 500 letras")
	}

	d.Normalize()
	active := 0
	for _, t := range d.ProductTypes {
		if t.Active {
			active++
		}
	}
	d.Products.check(p.add, active)
	d.checkProductTypes(&p, false)
	pt := d.Portion
	p.between("gramas de uma fatia", pt.SliceG, 30, 400)
	p.between("gramas por convidado, só o bolo", pt.OnlyG, 20, 500)
	p.between("gramas por convidado, bolo e docinhos", pt.SweetsG, 20, 500)
	p.between("gramas por convidado, mesa farta", pt.FeastG, 20, 500)
	if pt.FeastG > pt.SweetsG || pt.SweetsG > pt.OnlyG {
		p.add("porção por convidado: mesa farta ≤ bolo e docinhos ≤ só o bolo")
	}

	if len(d.Zones) > 40 {
		p.add("limite de 40 regiões")
	}
	d.Sizing.valid(&p)
	seen := map[string]bool{}

	for key := range d.Options {
		if !slices.ContainsFunc(Groups, func(g Group) bool { return g.Key == key }) {
			p.add("grupo desconhecido: %q", key)
		}
	}
	for _, g := range Groups {
		if len(d.Options[g.Key]) > maxOptions {
			p.add("%s: limite de %d opções", g.Label, maxOptions)
		}
		seen := map[string]bool{}
		for _, o := range d.Options[g.Key] {
			what := g.Label + " " + o.Name
			p.item(what, o.ID, o.Name, seen)
			if utf8.RuneCountInString(o.Category) > 40 || strings.ContainsRune(o.Category, 0) {
				p.add("%s: a categoria pode ter até 40 letras", what)
			}
			if !slices.Contains(g.Charges, o.Charge) {
				p.add("%s: forma de cobrança não permitida", what)
			}
			if !slices.Contains(Looks[g.Key], o.Look) {
				p.add("%s: desenho desconhecido", what)
			}
			p.money(what, o.PriceCents)
			p.between(what+", dias de antecedência", o.LeadDays, 0, 365)
			p.between(what+", pontos extras", o.ExtraPoints, 0, 100)
			if o.Charge == PerUnit {
				p.between(what+", quantidade máxima", o.MaxQuantity, 1, 500)
				p.between(what+", unidades incluídas", o.Included, 0, o.MaxQuantity)
			}
			for _, a := range slices.Concat(o.Contains, o.MayContain) {
				if !slices.Contains(Allergens, a) {
					p.add("%s: alergênico fora da lista (%q)", what, a)
				}
			}
		}
	}
	seen = map[string]bool{}
	for _, z := range d.Zones {
		p.item("região "+z.Name, z.ID, z.Name, seen)
		p.money("região "+z.Name, z.FeeCents)
	}
	return p.err()
}

// Publishable checks that customers can be sold everything that is active: no
// missing price and no edible item with unknown allergens.
func (d *Document) Publishable() error {
	if err := d.Valid(); err != nil {
		return err
	}
	var p problems
	d.checkProductTypes(&p, true)
	if !d.Products.Sells(FestiveCake) {
		return p.err()
	}
	if len(d.Shapes) == 0 {
		p.add("escolha pelo menos um formato")
	}
	if d.BasePerKgCents == nil {
		p.add("falta o preço por quilo")
	}
	active := 0
	for _, r := range d.Sizing.Tiers {
		if r.Active && d.Sizing.MaxG >= max(d.Sizing.MinG, r.MinG) {
			active++
		}
	}
	if active == 0 {
		p.add("ative pelo menos uma opção de andares")
	}
	for _, g := range Groups {
		count := 0
		for _, o := range d.Options[g.Key] {
			if !o.Active {
				continue
			}
			count++
			if o.Charge != OnRequest && o.PriceCents == nil {
				p.add("%s %s: falta o preço (0 se for sem custo)", g.Label, o.Name)
			}
			if o.Edible && !o.Reviewed {
				p.add("%s %s: revise os alergênicos", g.Label, o.Name)
			}
		}
		if g.Required && count == 0 {
			p.add("%s: ative pelo menos uma opção", g.Label)
		}
	}
	return p.err()
}

// Offered is the catalogue as customers see it: active items only, no prices.
// Prices reach the browser only as results of the price engine.
func (d *Document) Offered() Document {
	out := Document{
		Policy: d.Policy, Shapes: d.Shapes, SingleFlavor: d.SingleFlavor,
		MaxFillings: d.MaxFillings, MaxDecorations: d.MaxDecorations,
		Options: map[string][]Option{}, AllergenNote: d.AllergenNote, Portion: d.Portion, Products: d.Products,
	}
	out.ProductTypes = []product.Type{}
	for _, t := range d.ProductTypes {
		if offered, ok := product.Offer(t); ok {
			out.ProductTypes = append(out.ProductTypes, withoutPrices(offered))
		}
	}
	out.Sizing = d.Sizing
	out.Sizing.Tiers = nil
	for _, r := range d.Sizing.Tiers {
		if r.Active {
			r.AssemblyCents, r.ExtraLeadDays, r.ExtraPoints = 0, 0, 0
			out.Sizing.Tiers = append(out.Sizing.Tiers, r)
		}
	}
	out.Sizing.Bands = nil // production figures stay with the shop
	for _, g := range Groups {
		for _, o := range d.Options[g.Key] {
			if o.Active {
				o.PriceCents, o.ExtraPoints = nil, 0
				out.Options[g.Key] = append(out.Options[g.Key], o)
			}
		}
	}
	for _, z := range d.Zones {
		if z.Active {
			z.FeeCents = nil
			out.Zones = append(out.Zones, z)
		}
	}
	out.Normalize()
	return out
}

// Template is the starting point of a new shop: names to adjust, and no price
// or allergen declaration, which only the confectioner can give.
func Template() Document {
	opt := func(id, name, look, charge string, edible bool) Option {
		return Option{ID: id, Name: name, Look: look, Charge: charge, Edible: edible, Active: true}
	}
	d := Document{
		Policy: Policy{Mode: ByWeight, ToleranceBps: 1000},
		Shapes: []string{"round", "square"}, MaxFillings: 1, MaxDecorations: 2,
		Sizing: DefaultSizing(),
		Options: map[string][]Option{
			Sponge:   {opt("baunilha", "Baunilha", "vanilla", PerKg, true), opt("chocolate", "Chocolate", "chocolate", PerKg, true)},
			Filling:  {opt("brigadeiro", "Brigadeiro", "brigadeiro", PerKg, true), opt("doce-de-leite", "Doce de leite", "dulce-de-leche", PerKg, true)},
			Frosting: {opt("chantilly", "Chantilly", "whipped", PerKg, true)},
			Color:    {opt("marfim", "Marfim", "ivory", Fixed, false)},
			Finish:   {opt("liso", "Liso", "smooth", Fixed, false)},
		},
	}
	d.Normalize()
	return d
}

// withoutPrices is what customers may see of a product: choices, limits and
// rules, never the shop's prices. Prices reach the browser only as results of
// the price engine.
func withoutPrices(t product.Type) product.Type {
	t.BaseCents, t.BasePerKgCents = nil, nil
	attrs := make([]product.Attribute, len(t.Attributes))
	for i, a := range t.Attributes {
		opts := make([]product.Option, len(a.Options))
		for j, o := range a.Options {
			o.PriceCents, o.ExtraPoints = nil, 0
			opts[j] = o
		}
		a.Options = opts
		attrs[i] = a
	}
	t.Attributes = attrs
	return t
}
