// Package catalog holds what a shop sells: tier sizes, options, delivery zones
// and the price rules that go with them. It does not calculate prices.
package catalog

import (
	"context"
	"encoding/json"
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/defaults"
	"criedoseujeito/api/internal/product"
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
	Sponge:   {"generic", "vanilla", "chocolate", "red-velvet", "carrot", "cornmeal", "orange", "lemon", "coconut"},
	Filling:  {"generic", "brigadeiro", "milk-powder", "strawberry", "dulce-de-leche", "red-fruits", "vanilla-cream", "mousse"},
	Frosting: {"generic", "whipped", "ganache", "buttercream", "chocolate", "fondant", "powdered-sugar", "cinnamon", "goiabada", "milk", "lemon"},
	Color:    {"ivory", "rose", "cocoa", "blue", "green"},
	Finish:   {"smooth", "drip", "naked"},
	Decoration: {"generic", "none", "strawberries", "flowers", "sprinkles", "candle", "granulado", "chips", "shavings", "coconut",
		"raisins", "nuts", "fruits", "cream", "card", "gold", "couple", "columns", "bear", "animals", "stars"},
	Shape:     {"generic", "round", "square", "rectangle", "ring", "hexagon"},
	Structure: {"generic"},
	Layers:    {"generic"},
	Size:      {"generic"},
	Accessory: {"generic"},
	Syrup:     {"generic"},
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

// ActiveProducts is how many of the shop's own products are on, which is what a plan limits (decision 0050).
func (d Document) ActiveProducts() (n int) {
	for _, t := range d.ProductTypes {
		if t.Active {
			n++
		}
	}
	return n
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
type ValidationError struct {
	Problems []string        // the sentences, as they always were
	Issues   []product.Issue // the same, structured
}

func (e *ValidationError) Error() string { return "catalog: " + strings.Join(e.Problems, "; ") }

type problems struct {
	texts  []string
	issues []product.Issue
}

// add is a problem of the shop's catalogue as a whole (policy, zones, limits).
func (p *problems) add(format string, args ...any) {
	text := fmt.Sprintf(format, args...)
	i := product.Issue{Code: "catalog.invalid", Severity: product.Blocking, Category: product.CatShop, Resolution: product.ResNavigate, Message: text, Legacy: text}
	i.ID = "catalog.invalid|||" + text
	p.texts, p.issues = append(p.texts, text), append(p.issues, i)
}

// addIssues carries over what the product checks found, structured.
func (p *problems) addIssues(list []product.Issue) {
	for _, i := range list {
		p.texts, p.issues = append(p.texts, i.Legacy), append(p.issues, i)
	}
}

func (p problems) err() error {
	if len(p.texts) == 0 {
		return nil
	}
	return &ValidationError{Problems: p.texts, Issues: p.issues}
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

// Normalize fills empty collections, so the JSON never carries null lists, and
// moves what the old fixed kinds held into products.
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
	heading := map[string]string{} // the first spelling of a heading is the one every product uses
	for i := range d.ProductTypes {
		d.ProductTypes[i].Normalize()
		if c := strings.Join(strings.Fields(d.ProductTypes[i].Category), " "); c != "" {
			k := product.NameKey(c)
			if _, ok := heading[k]; !ok {
				heading[k] = c
			}
			d.ProductTypes[i].Category = heading[k]
		}
	}
	d.Simple.normalize()
	d.Savory.normalize()
	d.Shelf.normalize()
	d.adoptLegacy()
	d.Products.normalize()
	d.adoptCake()
	if d.Zones == nil {
		d.Zones = []Zone{}
	}
}

// Valid checks what even a draft must respect.
func (d *Document) Valid() error {
	var p problems
	if d.Policy.Mode != ByWeight && d.Policy.Mode != FixedPrice {
		p.add("escolha o modelo de preço")
	}
	p.between("variação de peso (centésimos de %%)", d.Policy.ToleranceBps, 0, maxToleranceBps)
	if utf8.RuneCountInString(d.AllergenNote) > 500 {
		p.add("aviso de alergênicos com mais de 500 letras")
	}

	d.Normalize()
	if raw, err := json.Marshal(d); err == nil && strings.Contains(string(raw), `\u0000`) {
		p.add("o texto não pode ter o caractere nulo (NUL)")
	}
	d.Products.check(p.add)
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
	seen := map[string]bool{}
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
	if !slices.ContainsFunc(d.ProductTypes, func(t product.Type) bool { return t.Active }) {
		p.add("escolha ao menos um produto para vender")
	}
	d.checkProductTypes(&p, true)
	return p.err()
}

// Offered is the catalogue as customers see it: active items only, no prices.
// Prices reach the browser only as results of the price engine.
func (d *Document) Offered() Document {
	out := Document{Policy: d.Policy, AllergenNote: d.AllergenNote, Portion: d.Portion, ProductTypes: []product.Type{}}
	for _, t := range d.ProductTypes {
		if offered, ok := product.Offer(t); ok {
			// The presets are judged and estimated against the product with its prices,
			// before the prices are taken off; the customer gets the estimates, never the prices.
			offered.Presets = t.OfferPresets()
			out.ProductTypes = append(out.ProductTypes, withoutPrices(offered))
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

// NewDocument is an empty catalogue with the given price model: no product.
// Products are copies of the library's models or made by the shop. The model a
// new shop starts with is the platform's default (see package defaults).
func NewDocument(p Policy) Document {
	d := Document{Policy: p, Products: Products{Enabled: []string{}}}
	d.Normalize()
	return d
}

// StartingDocument is the empty catalogue of a new shop, as the platform's
// defaults say.
func StartingDocument(ctx context.Context, tx pgx.Tx) (Document, error) {
	var start struct {
		Policy Policy `json:"policy"`
	}
	if err := defaults.Get(ctx, tx, defaults.Catalog, &start); err != nil {
		return Document{}, err
	}
	return NewDocument(start.Policy), nil
}

// withoutPrices is what customers may see of a product: choices, limits and
// rules, never the shop's prices. Prices reach the browser only as results of
// the price engine.
func withoutPrices(t product.Type) product.Type {
	t.BaseCents, t.BasePerKgCents = nil, nil
	fees := slices.Clone(t.TierFees)
	for i := range fees {
		fees[i].Cents, fees[i].ExtraLeadDays, fees[i].ExtraPoints = nil, 0, 0
	}
	t.TierFees, t.WeightBands = fees, nil // production figures stay with the shop
	attrs := make([]product.Attribute, len(t.Attributes))
	for i, a := range t.Attributes {
		opts := make([]product.Option, len(a.Options))
		for j, o := range a.Options {
			o.PriceCents, o.ExtraPoints = nil, 0
			// Who of the shop reviewed the allergens, and when, is the shop's record.
			o.ReviewedBy, o.ReviewedAt = "", ""
			// Of a price table the customer learns only what is not made.
			notMade := map[string]product.Price{}
			for column, cell := range o.Prices {
				if cell.Off {
					notMade[column] = product.Price{Off: true}
				}
			}
			o.Prices = notMade
			opts[j] = o
		}
		a.Options = opts
		attrs[i] = a
	}
	t.Attributes = attrs
	return t
}
