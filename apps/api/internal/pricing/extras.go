package pricing

import (
	"slices"
	"strconv"
	"strings"

	"meucake/api/internal/catalog"
)

// ExtraSelection is one product line besides the festive cake. Like the cake
// selection it carries ids and quantities only.
type ExtraSelection struct {
	Kind string `json:"kind"`
	// simple_cake
	FlavorID  string `json:"flavorId"`
	SizeID    string `json:"sizeId"`
	ToppingID string `json:"toppingId"` // empty: no topping
	Quantity  int    `json:"quantity"`  // cakes
	// savory_pack
	Packs int    `json:"packs"` // whole packs (older carts)
	Units int    `json:"units"` // savouries in all; wins over Packs
	Kinds []Item `json:"kinds"` // Quantity is units of that savoury
	// item
	Items []Item `json:"items"`
}

// Detail is a choice written in words.
type Detail struct {
	Label string `json:"label"`
	Value string `json:"value"`
}

// ExtraQuote is the price and the words of one extra line.
type ExtraQuote struct {
	Kind      string    `json:"kind"`
	Title     string    `json:"title"`
	Details   []Detail  `json:"details"`
	Lines     []Line    `json:"lines"`
	Total     int64     `json:"totalCents"`
	Partial   bool      `json:"partial"`
	Complete  bool      `json:"complete"`
	Missing   []string  `json:"missing"`
	LeadDays  int       `json:"leadDays"`
	Points    int       `json:"points"`
	Allergens Allergens `json:"allergens"`
}

func newExtra(kind, title string) ExtraQuote {
	return ExtraQuote{Kind: kind, Title: title, Details: []Detail{}, Lines: []Line{}, Missing: []string{},
		Allergens: Allergens{Contains: []string{}, MayContain: []string{}}}
}

// ComputeExtra prices one extra line. Missing choices leave it incomplete;
// choices that do not exist or are not offered are errors.
func ComputeExtra(d *catalog.Document, s ExtraSelection) (ExtraQuote, error) {
	if !d.Products.Sells(s.Kind) || s.Kind == catalog.FestiveCake {
		return ExtraQuote{}, invalid("kind", "produto indisponível")
	}
	switch s.Kind {
	case catalog.SimpleCake:
		return simpleCake(d, s)
	case catalog.SavoryPack:
		return savoryPack(d, s)
	case catalog.Item:
		return shelfItems(d, s)
	}
	return ExtraQuote{}, invalid("kind", "produto indisponível")
}

func active(list []catalog.Entry, id string) (catalog.Entry, bool) {
	i := slices.IndexFunc(list, func(e catalog.Entry) bool { return e.ID == id && e.Active })
	if i < 0 {
		return catalog.Entry{}, false
	}
	return list[i], true
}

func entryAllergens(list ...catalog.Entry) Allergens {
	parts := make([]Allergens, 0, len(list))
	for _, e := range list {
		parts = append(parts, Allergens{Contains: e.Contains, MayContain: e.MayContain, Unknown: e.Edible && !e.Reviewed})
	}
	return merge(parts...)
}

func (q *ExtraQuote) add(code, label, kind string, unit int64, qty int, price *int64) {
	l := Line{Code: code, Label: label, Type: kind, UnitCents: unit, Quantity: qty, AmountCents: price}
	if price == nil {
		q.Partial = true
	} else {
		q.Total += *price
	}
	q.Lines = append(q.Lines, l)
}

func simpleCake(d *catalog.Document, s ExtraSelection) (ExtraQuote, error) {
	c := d.Simple
	q := newExtra(catalog.SimpleCake, "Bolo simples")
	q.LeadDays, q.Points = c.LeadDays, c.Points
	if s.Quantity < 1 || s.Quantity > c.MaxQuantity {
		return q, invalid("quantity", "escolha de 1 a "+strconv.Itoa(c.MaxQuantity)+" bolos")
	}
	q.Points *= s.Quantity
	var parts []catalog.Entry
	flavor, ok := active(c.Flavors, s.FlavorID)
	switch {
	case s.FlavorID == "":
		q.Missing = append(q.Missing, "sabor")
	case !ok:
		return q, invalid("flavorId", "sabor indisponível")
	default:
		parts = append(parts, flavor)
		q.Details = append(q.Details, Detail{"Sabor", flavor.Name})
	}
	size, ok := active(c.Sizes, s.SizeID)
	switch {
	case s.SizeID == "":
		q.Missing = append(q.Missing, "tamanho")
	case !ok:
		return q, invalid("sizeId", "tamanho indisponível")
	default:
		value := size.Name
		if size.Slices > 0 {
			value += " (" + strconv.Itoa(size.Slices) + " fatias)"
		}
		q.Details = append(q.Details, Detail{"Tamanho", value})
		q.add("SIMPLE_SIZE", strings.TrimSpace("Bolo "+flavor.Name)+", "+size.Name, "unit", cents(size.PriceCents), s.Quantity, mul(size.PriceCents, s.Quantity))
	}
	if s.ToppingID == "" {
		q.Details = append(q.Details, Detail{"Cobertura", "sem cobertura"})
	} else {
		top, ok := active(c.Toppings, s.ToppingID)
		if !ok {
			return q, invalid("toppingId", "cobertura indisponível")
		}
		parts = append(parts, top)
		q.Details = append(q.Details, Detail{"Cobertura", top.Name})
		q.add("SIMPLE_TOPPING", "Cobertura "+top.Name, "unit", cents(top.PriceCents), s.Quantity, mul(top.PriceCents, s.Quantity))
	}
	q.Details = append(q.Details, Detail{"Quantidade", strconv.Itoa(s.Quantity)})
	q.Allergens = entryAllergens(parts...)
	q.Complete = len(q.Missing) == 0
	return q, nil
}

func cents(p *int64) int64 {
	if p == nil {
		return 0
	}
	return *p
}

func mul(p *int64, n int) *int64 {
	if p == nil {
		return nil
	}
	v := *p * int64(n)
	return &v
}

// ratio is the price of n of size units, to the cent (half up).
func ratio(p *int64, n, size int) *int64 {
	if p == nil {
		return nil
	}
	v := (*p*int64(n) + int64(size)/2) / int64(size)
	return &v
}

func prorate(p *int64, n, size int) int64 {
	if v := ratio(p, n, size); v != nil {
		return *v
	}
	return 0
}

func savoryPack(d *catalog.Document, s ExtraSelection) (ExtraQuote, error) {
	c := d.Savory
	q := newExtra(catalog.SavoryPack, "Cento de salgados")
	if c.PackSize != 100 {
		q.Title = "Pacote de " + strconv.Itoa(c.PackSize) + " salgados"
	}
	q.LeadDays = c.LeadDays
	units := s.Units
	if units == 0 {
		units = s.Packs * c.PackSize
	}
	flexible := c.MinTotal > 0
	packs := (units + c.PackSize - 1) / c.PackSize // packs it takes, for points and for kinds
	switch {
	case flexible && (units < c.MinTotal || units > c.MaxPacks*c.PackSize || units%max(c.StepPerKind, 1) != 0):
		return q, invalid("units", "escolha de "+strconv.Itoa(c.MinTotal)+" a "+strconv.Itoa(c.MaxPacks*c.PackSize)+" salgados, de "+strconv.Itoa(c.StepPerKind)+" em "+strconv.Itoa(c.StepPerKind))
	case !flexible && (units < c.PackSize || units%c.PackSize != 0 || packs > c.MaxPacks):
		return q, invalid("packs", "escolha de 1 a "+strconv.Itoa(c.MaxPacks)+" pacotes")
	}
	q.Points = c.Points * packs
	if flexible {
		q.add("SAVORY_PACK", strconv.Itoa(units)+" salgados", "unit", prorate(c.PriceCents, units, c.PackSize), 1, ratio(c.PriceCents, units, c.PackSize))
	} else {
		q.add("SAVORY_PACK", strconv.Itoa(packs)+" × "+q.Title, "unit", cents(c.PriceCents), packs, mul(c.PriceCents, packs))
	}
	total := units
	minimum := max(c.MinPerKind, c.StepPerKind)
	var chosen []catalog.Entry
	var words []string
	sum := 0
	seen := map[string]bool{}
	for _, k := range s.Kinds {
		if k.Quantity == 0 {
			continue
		}
		e, ok := active(c.Kinds, k.ID)
		if !ok || seen[k.ID] {
			return q, invalid("kinds", "salgado indisponível")
		}
		seen[k.ID] = true
		if k.Quantity < 0 || k.Quantity%c.StepPerKind != 0 || k.Quantity < minimum {
			return q, invalid("kinds", e.Name+": peça de "+strconv.Itoa(c.StepPerKind)+" em "+strconv.Itoa(c.StepPerKind)+", no mínimo "+strconv.Itoa(minimum))
		}
		sum += k.Quantity
		chosen = append(chosen, e)
		words = append(words, strconv.Itoa(k.Quantity)+" "+e.Name)
	}
	if len(chosen) > c.KindsAllowed(units) {
		return q, invalid("kinds", "no máximo "+strconv.Itoa(c.KindsAllowed(units))+" tipos diferentes para "+strconv.Itoa(units)+" salgados")
	}
	switch {
	case sum > total:
		return q, invalid("kinds", "passou de "+strconv.Itoa(total)+" salgados")
	case sum < total:
		q.Missing = append(q.Missing, "dividir os "+strconv.Itoa(total)+" salgados ("+strconv.Itoa(sum)+" escolhidos)")
	}
	if flexible {
		q.Details = append(q.Details, Detail{"Quantidade", strconv.Itoa(units) + " salgados"})
	} else {
		q.Details = append(q.Details, Detail{"Pacotes", strconv.Itoa(packs) + " × " + strconv.Itoa(c.PackSize)})
	}
	if len(words) > 0 {
		q.Details = append(q.Details, Detail{"Salgados", strings.Join(words, ", ")})
	}
	q.Allergens = entryAllergens(chosen...)
	q.Complete = len(q.Missing) == 0
	return q, nil
}

func shelfItems(d *catalog.Document, s ExtraSelection) (ExtraQuote, error) {
	c := d.Shelf
	q := newExtra(catalog.Item, "Outros produtos")
	q.Points = c.Points
	if len(s.Items) == 0 {
		q.Missing = append(q.Missing, "itens")
	}
	var chosen []catalog.Entry
	var words []string
	seen := map[string]bool{}
	for _, it := range s.Items {
		e, ok := active(c.Items, it.ID)
		if !ok || seen[it.ID] {
			return q, invalid("items", "produto indisponível")
		}
		seen[it.ID] = true
		step, low, high := max(e.Step, 1), max(e.Min, 1), e.Max
		if high == 0 {
			high = 100
		}
		if it.Quantity < low || it.Quantity > high || it.Quantity%step != 0 {
			return q, invalid("items", e.Name+": quantidade fora do permitido")
		}
		q.add("ITEM_"+e.ID, e.Name, "unit", cents(e.PriceCents), it.Quantity, mul(e.PriceCents, it.Quantity))
		q.LeadDays = max(q.LeadDays, e.LeadDays)
		chosen = append(chosen, e)
		words = append(words, strconv.Itoa(it.Quantity)+" "+e.Name)
	}
	if len(words) > 0 {
		q.Details = append(q.Details, Detail{"Itens", strings.Join(words, ", ")})
	}
	q.Allergens = entryAllergens(chosen...)
	q.Complete = len(q.Missing) == 0
	return q, nil
}
