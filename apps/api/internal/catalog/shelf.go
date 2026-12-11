package catalog

import (
	"slices"
	"strings"
	"unicode/utf8"
)

// Limits of the product blocks.
const (
	maxEntries   = 200
	maxPackSize  = 1000
	maxPackCount = 100
)

// Entry is one thing the customer picks inside a product: a flavour, a size, a
// topping, a savoury or a shelf item. Which fields matter depends on the list.
type Entry struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Active   bool   `json:"active"`
	Category string `json:"category,omitempty"`
	// Note is a short line shown beside the name, like "frito" or "serve 8".
	Note string `json:"note,omitempty"`
	// PriceCents absent means "not priced yet", never free.
	PriceCents *int64 `json:"priceCents"`
	Slices     int    `json:"slices,omitempty"` // sizes: how many slices it yields, if the shop says
	// Shelf items: the quantity the customer may ask for.
	Min      int `json:"min,omitempty"`
	Max      int `json:"max,omitempty"`
	Step     int `json:"step,omitempty"`
	LeadDays int `json:"leadDays,omitempty"`
	// Allergens, as for the cake options: without Reviewed, empty lists mean unknown.
	Edible     bool     `json:"edible"`
	Reviewed   bool     `json:"allergensReviewed"`
	Contains   []string `json:"contains,omitempty"`
	MayContain []string `json:"mayContain,omitempty"`
}

// SimpleCakes is the breakfast and afternoon-tea cake: flavour, size and an
// optional topping, priced as size + topping.
type SimpleCakes struct {
	Flavors     []Entry `json:"flavors"`
	Sizes       []Entry `json:"sizes"` // PriceCents is the price of the whole cake of that size
	Toppings    []Entry `json:"toppings"`
	MaxQuantity int     `json:"maxQuantity"`
	LeadDays    int     `json:"leadDays"`
	Points      int     `json:"points"` // production points of one cake
}

// SavoryPacks is the "cento de salgados": packs of PackSize units split among
// kinds. One price per pack, whatever the mix.
type SavoryPacks struct {
	Kinds      []Entry `json:"kinds"`
	PackSize   int     `json:"packSize"`
	PriceCents *int64  `json:"priceCents"` // of one pack
	MaxPacks   int     `json:"maxPacks"`
	// MaxKinds is how many different kinds one pack may have.
	MaxKinds int `json:"maxKinds"`
	// StepPerKind is the lot a kind comes in (units are multiples of it).
	StepPerKind int `json:"stepPerKind"`
	// MinPerKind is the least of a kind once chosen; 0 means one lot.
	MinPerKind int `json:"minPerKind"`
	// MinTotal is the least a customer may order in all. 0 sells whole packs
	// only; above 0 the customer picks any total from it up (in lots of
	// StepPerKind) and pays the pack price in proportion.
	MinTotal int `json:"minTotal"`
	LeadDays int `json:"leadDays"`
	Points   int `json:"points"` // production points of one pack
}

// SavoryCategories are the groups a savoury is filed under, in the order the
// customer sees them. A savoury without one is shown under "Outros".
var SavoryCategories = []string{"Fritos", "Assados", "Folhados", "Especiais"}

// Shelf is the rest of the bakery: bread, sweets, anything sold by the unit.
type Shelf struct {
	Items  []Entry `json:"items"`
	Points int     `json:"points"` // production points of an order line of the shelf
}

func (s *SimpleCakes) normalize() {
	for _, l := range []*[]Entry{&s.Flavors, &s.Sizes, &s.Toppings} {
		if *l == nil {
			*l = []Entry{}
		}
	}
	if s.MaxQuantity == 0 {
		s.MaxQuantity = 5
	}
	if s.LeadDays == 0 {
		s.LeadDays = 1
	}
	if s.Points == 0 {
		s.Points = 1
	}
}

// KindsAllowed is how many different savouries an order of units may have: the
// shop's limit per pack in proportion to the total (4 per 100 gives 2 for 50),
// and never more than the total allows at the least each kind may be (50 at a
// least of 25 is 2 kinds). At least one.
func (s SavoryPacks) KindsAllowed(units int) int {
	each := max(s.MinPerKind, s.StepPerKind, 1)
	return max(1, min(s.MaxKinds*units/max(s.PackSize, 1), units/each))
}

func (s *SavoryPacks) normalize() {
	if s.Kinds == nil {
		s.Kinds = []Entry{}
	}
	if s.PackSize == 0 {
		s.PackSize = 100
	}
	if s.MaxPacks == 0 {
		s.MaxPacks = 5
	}
	if s.MaxKinds == 0 {
		s.MaxKinds = 4
	}
	if s.StepPerKind == 0 {
		s.StepPerKind = 1
	}
	if s.LeadDays == 0 {
		s.LeadDays = 1
	}
	if s.Points == 0 {
		s.Points = 1
	}
}

func (s *Shelf) normalize() {
	if s.Items == nil {
		s.Items = []Entry{}
	}
	if s.Points == 0 {
		s.Points = 1
	}
	for i := range s.Items {
		if s.Items[i].LeadDays == 0 {
			s.Items[i].LeadDays = 1
		}
	}
}

// checkEntries validates a list. priced: every entry needs a price at
// publication; sized: Slices are accepted; qty: Min/Max/Step are checked.
func checkEntries(p *problems, label string, list []Entry, qty bool) {
	if len(list) > maxEntries {
		p.add("%s: limite de %d itens", label, maxEntries)
	}
	seen := map[string]bool{}
	for _, e := range list {
		what := label + " " + e.Name
		p.item(what, e.ID, e.Name, seen)
		p.money(what, e.PriceCents)
		if utf8.RuneCountInString(e.Category) > 40 || strings.ContainsRune(e.Category, 0) {
			p.add("%s: a categoria pode ter até 40 letras", what)
		}
		if utf8.RuneCountInString(e.Note) > 60 || strings.ContainsRune(e.Note, 0) {
			p.add("%s: a observação pode ter até 60 letras", what)
		}
		p.between(what+", fatias", e.Slices, 0, 500)
		if qty {
			p.between(what+", quantidade máxima", e.Max, 0, 1000)
			p.between(what+", quantidade mínima", e.Min, 0, max(e.Max, 1000))
			p.between(what+", de quanto em quanto", e.Step, 0, 1000)
			p.between(what+", dias de antecedência", e.LeadDays, 0, 365)
		}
		for _, a := range slices.Concat(e.Contains, e.MayContain) {
			if !slices.Contains(Allergens, a) {
				p.add("%s: alergênico fora da lista (%q)", what, a)
			}
		}
	}
}

func (s SimpleCakes) check(p *problems) {
	checkEntries(p, "Bolo simples, sabor", s.Flavors, false)
	checkEntries(p, "Bolo simples, tamanho", s.Sizes, false)
	checkEntries(p, "Bolo simples, cobertura", s.Toppings, false)
	p.between("bolo simples, quantidade máxima", s.MaxQuantity, 1, 50)
	p.between("bolo simples, dias de antecedência", s.LeadDays, 1, 365)
	p.between("bolo simples, pontos de produção", s.Points, 0, 100)
}

func (s SavoryPacks) check(p *problems) {
	checkEntries(p, "Salgado", s.Kinds, false)
	for _, k := range s.Kinds {
		if k.Category != "" && !slices.Contains(SavoryCategories, k.Category) {
			p.add("Salgado %s: categoria fora da lista (%q)", k.Name, k.Category)
		}
	}
	p.money("cento de salgados", s.PriceCents)
	p.between("tamanho do pacote de salgados", s.PackSize, 1, maxPackSize)
	p.between("máximo de pacotes", s.MaxPacks, 1, maxPackCount)
	p.between("tipos por pacote", s.MaxKinds, 1, 20)
	p.between("salgados por lote", s.StepPerKind, 1, max(s.PackSize, 1))
	p.between("mínimo por tipo", s.MinPerKind, 0, max(s.PackSize, 1))
	if s.StepPerKind > 0 && s.PackSize%s.StepPerKind != 0 {
		p.add("o pacote de %d não fecha com lotes de %d", s.PackSize, s.StepPerKind)
	}
	if s.StepPerKind > 0 && s.MinPerKind%s.StepPerKind != 0 {
		p.add("o mínimo por tipo deve ser múltiplo do lote")
	}
	if s.MinTotal != 0 {
		top := s.MaxPacks * s.PackSize
		p.between("quantidade mínima do pedido de salgados", s.MinTotal, max(s.StepPerKind, 1), max(top, 1))
		if s.StepPerKind > 0 && s.MinTotal%s.StepPerKind != 0 {
			p.add("a quantidade mínima do pedido deve ser múltipla do lote de %d", s.StepPerKind)
		}
		if s.MinTotal < max(s.MinPerKind, s.StepPerKind) {
			p.add("a quantidade mínima do pedido não pode ser menor que o mínimo de um tipo")
		}
	}
	p.between("salgados, dias de antecedência", s.LeadDays, 1, 365)
	p.between("salgados, pontos de produção", s.Points, 0, 100)
}

func (s Shelf) check(p *problems) {
	checkEntries(p, "Produto", s.Items, true)
	p.between("outros produtos, pontos de produção", s.Points, 0, 100)
}

// publishEntries: what must hold before customers can be sold the active ones.
func publishEntries(p *problems, label string, list []Entry, priced bool) (active int) {
	for _, e := range list {
		if !e.Active {
			continue
		}
		active++
		if priced && e.PriceCents == nil {
			p.add("%s %s: falta o preço (0 se for sem custo)", label, e.Name)
		}
		if e.Edible && !e.Reviewed {
			p.add("%s %s: revise os alergênicos", label, e.Name)
		}
	}
	return active
}

func (s SimpleCakes) publishable(p *problems) {
	if publishEntries(p, "Bolo simples, sabor", s.Flavors, false) == 0 {
		p.add("Bolo simples: ative pelo menos um sabor")
	}
	if publishEntries(p, "Bolo simples, tamanho", s.Sizes, true) == 0 {
		p.add("Bolo simples: ative pelo menos um tamanho")
	}
	publishEntries(p, "Bolo simples, cobertura", s.Toppings, true)
}

func (s SavoryPacks) publishable(p *problems) {
	if s.PriceCents == nil {
		p.add("Cento de salgados: falta o preço do pacote")
	}
	n := publishEntries(p, "Salgado", s.Kinds, false)
	if n == 0 {
		p.add("Cento de salgados: ative pelo menos um tipo")
	}
}

func (s Shelf) publishable(p *problems) {
	if publishEntries(p, "Produto", s.Items, true) == 0 {
		p.add("Outros produtos: ative pelo menos um item")
	}
}

// offered keeps what customers may see, without prices (those come from the
// server) and without the production figures.
func offeredEntries(list []Entry, keepSlices bool) []Entry {
	out := []Entry{}
	for _, e := range list {
		if !e.Active {
			continue
		}
		e.PriceCents = nil
		if !keepSlices {
			e.Slices = 0
		}
		out = append(out, e)
	}
	return out
}
