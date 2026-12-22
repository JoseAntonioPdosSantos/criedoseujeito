// Package importer turns what an external agent read from a shop's Instagram into the catalogue's own products
// (decision 0037). It is pure: no database, no clock, no network. The agent decides what is a product; this package only
// validates, normalises and builds, and it never invents what the agent did not say: no price, no review of allergens.
package importer

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"slices"
	"sort"
	"strings"
	"unicode/utf8"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

const (
	maxName    = 80
	maxSummary = 200
	maxOption  = 60
	maxSource  = 500
)

// OptionIn is one choice of an attribute: a name, and optionally the allergens the agent read or deduced. Allergens
// from an import are always unreviewed: only the confectioner confirms them.
type OptionIn struct {
	Name       string   `json:"nome"`
	Contains   []string `json:"contem"`
	MayContain []string `json:"podeConter"`
}

// UnmarshalJSON takes a plain name or an object, and refuses any other field (an agent that sends allergensReviewed
// finds out here, not by being ignored).
func (o *OptionIn) UnmarshalJSON(b []byte) error {
	var name string
	if json.Unmarshal(b, &name) == nil {
		*o = OptionIn{Name: name}
		return nil
	}
	type plain OptionIn
	var p plain
	dec := json.NewDecoder(strings.NewReader(string(b)))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&p); err != nil {
		return err
	}
	*o = OptionIn(p)
	return nil
}

// ProductIn is a product as the agent states it. Everything but the name is optional.
type ProductIn struct {
	Ref         string                `json:"ref"`
	Name        string                `json:"nome"`
	Description string                `json:"descricao"`
	Category    string                `json:"categoria"`
	Model       string                `json:"modelo"`
	Drawing     string                `json:"desenho"`
	PriceCents  *int64                `json:"precoCentavos"`
	Photos      []string              `json:"fotos"`
	Options     map[string][]OptionIn `json:"opcoes"`
	MultiSelect []string              `json:"selecaoMultipla"`
	Required    []string              `json:"obrigatorios"`
	Source      string                `json:"origem"`
}

// typicalOrder is how the attributes of a product are ordered when the agent did not say: the usual order of a cake.
var typicalOrder = []string{"formato", "tamanho", "massa", "sabor", "recheio", "calda", "cobertura", "cor", "acabamento", "decoracao"}

// notFood are the attributes a customer does not eat: an option there carries no allergens.
var notFood = []string{"tamanho", "formato", "cor", "acabamento", "decoracao", "embalagem", "recado", "vela"}

var folded = strings.NewReplacer("á", "a", "à", "a", "â", "a", "ã", "a", "ä", "a", "é", "e", "è", "e", "ê", "e", "ë", "e",
	"í", "i", "ì", "i", "î", "i", "ï", "i", "ó", "o", "ò", "o", "ô", "o", "õ", "o", "ö", "o", "ú", "u", "ù", "u", "û", "u",
	"ü", "u", "ç", "c", "ñ", "n")

// Slug is the stable id made of a name: lower case, no accents, letters and digits joined by hyphens, up to 40.
func Slug(s string) string {
	s = folded.Replace(strings.ToLower(strings.TrimSpace(s)))
	var b strings.Builder
	dash := false
	for _, r := range s {
		switch {
		case r >= 'a' && r <= 'z', r >= '0' && r <= '9':
			if dash && b.Len() > 0 {
				b.WriteByte('-')
			}
			dash = false
			b.WriteRune(r)
		default:
			dash = true
		}
	}
	out := b.String()
	if len(out) > 40 {
		out = strings.TrimRight(out[:40], "-")
	}
	return out
}

func clean(s string) string { return strings.Join(strings.Fields(s), " ") }

// Hash is the content hash of a product: what decides, on the next import, whether the shop changed it.
func Hash(t product.Type) string {
	raw, _ := json.Marshal(t)
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:])
}

// Build makes the product the agent described. It returns problems when the input cannot become a product, and notes
// about what it did not do (never a silent change).
func Build(in ProductIn, templates map[string]product.Template, position int) (t product.Type, notes, problems []string) {
	name := clean(in.Name)
	switch {
	case name == "":
		problems = append(problems, "nome: informe o nome do produto")
	case utf8.RuneCountInString(name) > maxName:
		problems = append(problems, fmt.Sprintf("nome: no máximo %d letras", maxName))
	}
	id := Slug(in.Ref)
	if id == "" {
		id = Slug(name)
	}
	if id == "" {
		problems = append(problems, "ref: informe um identificador com letras ou números")
	}
	summary := clean(in.Description)
	if utf8.RuneCountInString(summary) > maxSummary {
		problems = append(problems, fmt.Sprintf("descricao: no máximo %d letras; resuma", maxSummary))
	}
	if utf8.RuneCountInString(clean(in.Source)) > maxSource {
		problems = append(problems, fmt.Sprintf("origem: no máximo %d letras", maxSource))
	}
	if in.PriceCents != nil && (*in.PriceCents < 0 || *in.PriceCents > 10_000_000) {
		problems = append(problems, "precoCentavos: de 0 a 10000000")
	}
	if in.Drawing != "" && !slices.Contains(product.Drawings, in.Drawing) {
		problems = append(problems, "desenho: use um destes: "+strings.Join(product.Drawings, ", "))
	}
	if in.Model != "" {
		tpl, ok := templates[in.Model]
		if !ok {
			keys := make([]string, 0, len(templates))
			for k := range templates {
				keys = append(keys, k)
			}
			sort.Strings(keys)
			problems = append(problems, "modelo: desconhecido; use um destes: "+strings.Join(keys, ", "))
		} else {
			t = tpl.Clone()
		}
	} else {
		t = product.Type{Quantity: product.Quantity{Min: 1, Max: 20, Step: 1},
			Groups: []product.Group{{ID: "pedido", Name: "Seu pedido", Position: 0}}, Rules: []product.Rule{}}
	}
	if len(problems) > 0 {
		return t, notes, problems
	}
	t.ID, t.Name, t.Summary, t.Category, t.Active, t.Position = id, name, summary, clean(in.Category), true, position
	if in.Drawing != "" {
		t.Drawing = in.Drawing
	}
	if in.PriceCents != nil {
		t.BaseCents, t.PriceOnRequest = in.PriceCents, false
	} else {
		t.BaseCents, t.PriceOnRequest = nil, true // never read as free: the value is agreed with the customer
	}

	multi, required := keySet(in.MultiSelect), keySet(in.Required)
	keys := make([]string, 0, len(in.Options))
	for k := range in.Options {
		keys = append(keys, k)
	}
	sort.Slice(keys, func(i, j int) bool {
		return rank(keys[i]) < rank(keys[j]) || rank(keys[i]) == rank(keys[j]) && keys[i] < keys[j]
	})
	for _, key := range keys {
		problems = append(problems, apply(&t, key, in.Options[key], in.Model != "", multi[Slug(key)], required[Slug(key)])...)
	}
	return t, notes, problems
}

func keySet(keys []string) map[string]bool {
	out := map[string]bool{}
	for _, k := range keys {
		out[Slug(k)] = true
	}
	return out
}

func rank(key string) int {
	if i := slices.Index(typicalOrder, Slug(key)); i >= 0 {
		return i
	}
	return len(typicalOrder)
}

// apply puts the options of one attribute into the product: it activates the ones the product already had, adds the
// others as "on request" (never free), and creates the attribute when the product has no model to say which exist.
func apply(t *product.Type, key string, ops []OptionIn, hasModel, isMulti, isRequired bool) (problems []string) {
	want := Slug(key)
	if want == "" {
		return []string{"opcoes: o nome de um atributo está vazio"}
	}
	at := -1
	for i, a := range t.Attributes {
		if a.ID == want || Slug(a.Name) == want {
			at = i
			break
		}
	}
	if at < 0 {
		if hasModel {
			ids := make([]string, 0, len(t.Attributes))
			for _, a := range t.Attributes {
				if a.Interaction == product.Single || a.Interaction == product.Multi {
					ids = append(ids, a.ID)
				}
			}
			return []string{fmt.Sprintf("opcoes.%s: o modelo não tem este atributo; use um destes: %s", key, strings.Join(ids, ", "))}
		}
		interaction := product.Single
		if isMulti {
			interaction = product.Multi
		}
		t.Attributes = append(t.Attributes, product.Attribute{ID: want, GroupID: "pedido", Name: title(key), Active: true,
			Position: len(t.Attributes), Interaction: interaction, Required: isRequired, Options: []product.Option{}})
		at = len(t.Attributes) - 1
	}
	a := &t.Attributes[at]
	if a.Interaction != product.Single && a.Interaction != product.Multi {
		return []string{fmt.Sprintf("opcoes.%s: só atributos de escolha única ou múltipla aceitam opções pela importação; ajuste este no painel", key)}
	}
	food := !slices.Contains(notFood, a.ID)
	for _, o := range a.Options {
		if o.Edible {
			food = true
		}
	}
	seen := map[string]bool{}
	for _, in := range ops {
		name := clean(in.Name)
		oid := Slug(name)
		switch {
		case name == "" || oid == "":
			problems = append(problems, fmt.Sprintf("opcoes.%s: uma opção está sem nome", key))
			continue
		case utf8.RuneCountInString(name) > maxOption:
			problems = append(problems, fmt.Sprintf("opcoes.%s: %q passa de %d letras", key, name, maxOption))
			continue
		case seen[oid]:
			continue
		}
		seen[oid] = true
		contains, p1 := allergens(in.Contains, fmt.Sprintf("opcoes.%s.%s.contem", key, name))
		may, p2 := allergens(in.MayContain, fmt.Sprintf("opcoes.%s.%s.podeConter", key, name))
		problems = append(problems, append(p1, p2...)...)
		declared := len(contains)+len(may) > 0
		if i := slices.IndexFunc(a.Options, func(o product.Option) bool { return o.ID == oid }); i >= 0 {
			o := &a.Options[i]
			o.Active = true
			if declared {
				o.Edible, o.Contains, o.MayContain, o.Reviewed, o.ReviewedAt, o.ReviewedBy = true, contains, may, false, "", ""
			}
			continue
		}
		a.Options = append(a.Options, product.Option{ID: oid, Name: name, Active: true, Position: len(a.Options), Charge: product.OnRequest,
			Edible: food || declared, Contains: contains, MayContain: may})
	}
	return problems
}

// allergens keeps the ones of the platform's list and complains about any other: a made-up allergen would be a promise.
func allergens(in []string, field string) ([]string, []string) {
	out := []string{}
	var problems []string
	for _, a := range in {
		a = strings.ToLower(strings.TrimSpace(a))
		switch {
		case a == "" || slices.Contains(out, a):
		case !slices.Contains(catalog.Allergens, a):
			problems = append(problems, fmt.Sprintf("%s: %q não está na lista; use: %s", field, a, strings.Join(catalog.Allergens, ", ")))
		default:
			out = append(out, a)
		}
	}
	return out, problems
}

func title(s string) string {
	s = clean(s)
	if s == "" {
		return s
	}
	r := []rune(s)
	return strings.ToUpper(string(r[:1])) + string(r[1:])
}

// ErrNoTemplates is what a caller gets when the library could not be read.
var ErrNoTemplates = errors.New("importer: no templates")

// Templates indexes the library's models by key.
func Templates() (map[string]product.Template, error) {
	list, err := product.Templates()
	if err != nil {
		return nil, err
	}
	out := make(map[string]product.Template, len(list))
	for _, t := range list {
		out[t.Key] = t
	}
	if len(out) == 0 {
		return nil, ErrNoTemplates
	}
	return out, nil
}
