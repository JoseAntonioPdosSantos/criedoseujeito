// Package cnae knows the official activity codes (IBGE/CONCLA) and how they relate to what a shop offers. The
// relation is a hint for onboarding and monitoring: it never says what a business may sell, and it never blocks.
package cnae

import (
	_ "embed"
	"slices"
	"strings"
	"unicode"
)

//go:embed subclasses.tsv
var file string

// CatalogVersion identifies the official list in use.
const CatalogVersion = "IBGE CNAE 2.3 (obtido em 2026-12-24)"

var subclasses = func() map[string]string {
	m := map[string]string{}
	for _, line := range strings.Split(file, "\n") {
		if code, text, ok := strings.Cut(line, "\t"); ok && !strings.HasPrefix(line, "#") {
			m[code] = text
		}
	}
	return m
}()

// Normalize keeps the seven digits of a code written as 4721-1/02 or 4721102; anything else is empty.
func Normalize(code string) string {
	var b strings.Builder
	for _, r := range code {
		switch {
		case r >= '0' && r <= '9':
			b.WriteRune(r)
		case r == '-' || r == '/' || r == '.' || r == ' ':
		default:
			return ""
		}
	}
	if b.Len() == 6 { // a number that lost its leading zero
		return "0" + b.String()
	}
	if b.Len() != 7 {
		return ""
	}
	return b.String()
}

// Description of a code in the official list; false when the list does not have it.
func Description(code string) (string, bool) {
	d, ok := subclasses[Normalize(code)]
	return d, ok
}

// Category is a commercial segment of the platform, independent of the names shops give their own categories.
type Category struct {
	ID, Name string
	// Words found in product and category names that put them here.
	words []string
	// Direct codes are what this segment usually is; Related ones are near it.
	Direct, Related []string
}

// TaxonomyVersion changes whenever the categories or their codes do.
const TaxonomyVersion = 1

// Categories is the platform's taxonomy.
var Categories = []Category{
	{ID: "confeitaria", Name: "Bolos, doces e confeitaria",
		words:  []string{"bolo", "doce", "brigadeiro", "cupcake", "torta", "confeit", "bombom", "chocolate", "biscoito", "cookie", "sobremesa", "trufa"},
		Direct: []string{"1091102", "4721102", "4721104", "1093701", "1093702"}, Related: []string{"1091101", "1096100", "5620102", "5620104", "4729699", "5611203"}},
	{ID: "alimentacao", Name: "Lanches, salgados e refeições",
		words:  []string{"lanche", "salgad", "coxinha", "pizza", "marmita", "refei", "sanduiche", "hamburguer", "buffet", "bufe", "pao", "paes", "quiche"},
		Direct: []string{"5611201", "5611203", "5620102", "5620104", "1096100"}, Related: []string{"1091101", "1091102", "4721102", "4729699", "4724500"}},
	{ID: "vestuario", Name: "Vestuário personalizado",
		words:  []string{"camiseta", "camisa", "roupa", "moletom", "uniforme", "bone", "vestido", "estampa", "bordad"},
		Direct: []string{"1412601", "1412602", "4781400", "1340501"}, Related: []string{"1340599", "1813099", "3299099"}},
	{ID: "flores", Name: "Flores e plantas",
		words:  []string{"flor", "buque", "arranjo", "planta", "orquidea", "rosa"},
		Direct: []string{"4789002"}, Related: []string{"4789001", "4724500", "9609299"}},
	{ID: "presentes", Name: "Presentes e artesanato",
		words:  []string{"presente", "kit", "cesta", "caneca", "lembranc", "artesan", "souvenir", "personalizad"},
		Direct: []string{"4789001", "3299099"}, Related: []string{"4761003", "4763601", "1813001", "1813099"}},
	{ID: "festas", Name: "Festas e serviços",
		words:  []string{"festa", "decorac", "evento", "locac", "servico", "convite", "papelaria"},
		Direct: []string{"8230001", "9329899", "1813001"}, Related: []string{"5620102", "4761003", "9609299", "1813099"}},
}

var plain = strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "é", "e", "ê", "e", "í", "i", "ó", "o", "ô", "o", "õ", "o", "ú", "u", "ü", "u", "ç", "c")

// Classify puts the names of what a shop offers into categories, by whole words or their beginnings. An empty
// answer means it could not tell.
func Classify(names []string) []string {
	var found []string
	for _, name := range names {
		words := strings.FieldsFunc(plain.Replace(strings.ToLower(name)), func(r rune) bool { return !unicode.IsLetter(r) })
		for _, c := range Categories {
			if !slices.Contains(found, c.ID) && slices.ContainsFunc(words, func(w string) bool {
				return slices.ContainsFunc(c.words, func(k string) bool {
					return w == k || w == k+"s" || len(k) > 4 && strings.HasPrefix(w, k)
				})
			}) {
				found = append(found, c.ID)
			}
		}
	}
	slices.Sort(found)
	return found
}

// Compatibility between what a company registered and what its shop offers.
type Compatibility string

const (
	Direct        Compatibility = "DIRETA"
	Secondary     Compatibility = "SECUNDARIA_COMPATIVEL"
	Related       Compatibility = "RELACIONADA"
	Indeterminate Compatibility = "INDETERMINADA"
	Divergent     Compatibility = "DIVERGENTE"
)

// Result explains a comparison: the category and the code that decided it.
type Result struct {
	Compatibility Compatibility `json:"compatibility"`
	Category      string        `json:"category,omitempty"`
	Code          string        `json:"code,omitempty"`
	Description   string        `json:"description,omitempty"`
}

// Override is an adjustment made by the platform's staff: a code that does, or does not, go with a category.
type Override struct {
	Code, Category string
	Allow          bool
}

func relation(c Category, code string, overrides []Override) (direct, related bool) {
	for _, o := range overrides {
		if o.Code == code && o.Category == c.ID {
			return o.Allow, o.Allow
		}
	}
	return slices.Contains(c.Direct, code), slices.Contains(c.Related, code)
}

// Compare looks at the whole shop: one compatible category is enough. Unknown codes and unclassified catalogues
// are indeterminate, never divergent.
func Compare(primary string, secondary, categories []string, overrides []Override) Result {
	primary = Normalize(primary)
	codes := []string{primary}
	for _, s := range secondary {
		if s = Normalize(s); s != "" {
			codes = append(codes, s)
		}
	}
	answer := func(k Compatibility, category, code string) Result {
		d, _ := Description(code)
		return Result{Compatibility: k, Category: category, Code: code, Description: d}
	}
	for _, want := range []Compatibility{Direct, Secondary, Related} {
		for _, id := range categories {
			i := slices.IndexFunc(Categories, func(c Category) bool { return c.ID == id })
			if i < 0 {
				continue
			}
			for n, code := range codes {
				direct, related := relation(Categories[i], code, overrides)
				switch {
				case want == Direct && n == 0 && direct, want == Secondary && n > 0 && direct, want == Related && related:
					return answer(want, id, code)
				}
			}
		}
	}
	if len(categories) == 0 || primary == "" {
		return Result{Compatibility: Indeterminate}
	}
	if _, known := Description(primary); !known {
		return Result{Compatibility: Indeterminate, Code: primary}
	}
	return answer(Divergent, categories[0], primary)
}

// Segments suggests the categories a company's activities point to, for onboarding.
func Segments(primary string, secondary []string) []string {
	var out []string
	for _, code := range append([]string{primary}, secondary...) {
		for _, c := range Categories {
			if slices.Contains(c.Direct, Normalize(code)) && !slices.Contains(out, c.ID) {
				out = append(out, c.ID)
			}
		}
	}
	return out
}
