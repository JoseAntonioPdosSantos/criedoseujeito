package product

import (
	"fmt"
	"regexp"
	"slices"
	"strings"
	"unicode"
	"unicode/utf8"

	"golang.org/x/text/unicode/norm"
)

var idPattern = regexp.MustCompile(`^[a-z0-9-]{1,40}$`)

// NameKey is what makes two names the same name: it ignores case, accents,
// spaces and punctuation, so "Bolo de Óreo!" and "bolo  de oreo" are one.
func NameKey(s string) string {
	var b strings.Builder
	for _, r := range norm.NFD.String(strings.ToLower(s)) {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			b.WriteRune(r)
		}
	}
	return b.String()
}

// plainName is a name a person can read: it has letters or numbers and no
// control characters (a line break or a NUL would break lists and the database).
func plainName(s string) bool {
	return NameKey(s) != "" && !strings.ContainsFunc(s, func(r rune) bool { return r < ' ' || r == 0x7f })
}

// Vocab is what the platform fixes and the engine does not own: the drawings
// each visual role has and the controlled list of allergens. The catalogue
// package supplies it, so this package does not depend on it.
type Vocab struct {
	Looks     map[string][]string
	Allergens []string
}

// ValidationError lists everything wrong, so it can be fixed in one pass.
type ValidationError struct {
	Problems []string // the sentences, as they always were
	Issues   []Issue  // the same, structured: what and where
}

func (e *ValidationError) Error() string { return "product: " + strings.Join(e.Problems, "; ") }

// Check validates a type. A draft (publish false) may lack prices and options;
// a published one must be ready to sell: every offered option priced, sizes
// with a weight, and somewhere for the price to come from.
func Check(t Type, publish bool, v Vocab) error {
	p := problems{product: t.ID}
	label := t.Name
	if label == "" {
		label = t.ID
	}
	if !idPattern.MatchString(t.ID) {
		p.add("produto %q: identificador inválido", label)
	}
	if n := utf8.RuneCountInString(strings.TrimSpace(t.Name)); n < 1 || n > 80 {
		p.add("produto %q: nome de 1 a 80 caracteres", label)
	} else if !plainName(t.Name) {
		p.add("produto %q: o nome precisa ter letras ou números, sem quebras de linha", label)
	}
	checkPresets(t, &p)
	if t.Drawing != "" && !slices.Contains(Drawings, t.Drawing) {
		p.add("produto %q: desenho 3D desconhecido", label)
	}
	if c := strings.TrimSpace(t.Category); utf8.RuneCountInString(c) > 40 || strings.ContainsFunc(c, func(r rune) bool { return r < ' ' || r == 0x7f }) {
		p.add("produto %q: categoria com até 40 caracteres, sem quebras de linha", label)
	}
	if utf8.RuneCountInString(t.Summary) > 300 {
		p.add("produto %q: descrição com até 300 caracteres", label)
	}
	for i, b := range t.WeightBands {
		if b.UpToG < 1 || b.UpToG > 100_000 || b.LeadDays < 0 || b.LeadDays > 365 || b.Points < 0 || b.Points > 1000 || (i > 0 && b.UpToG <= t.WeightBands[i-1].UpToG) {
			p.add("faixas de peso: valores inválidos ou fora de ordem")
			break
		}
	}
	seenFee := map[int]bool{}
	for _, f := range t.TierFees {
		lo, hi := t.tierBounds()
		switch {
		case f.Tiers < max(1, lo) || f.Tiers > hi:
			p.add("taxa por andares: %d andares fora do que o produto oferece", f.Tiers)
		case seenFee[f.Tiers]:
			p.add("taxa por andares repetida para %d andares", f.Tiers)
		case f.MinG < 0 || f.MinG > 100_000:
			p.add("peso mínimo inválido para %d andares", f.Tiers)
		case len(f.SplitBps) > 0 && !validSplit(f.SplitBps, f.Tiers):
			p.add("%d andares: a divisão do peso deve ter uma parte por andar, somando 100%%", f.Tiers)
		case f.Cents != nil && (*f.Cents < 0 || *f.Cents > maxCents), f.ExtraLeadDays < 0 || f.ExtraLeadDays > 365, f.ExtraPoints < 0 || f.ExtraPoints > 1000:
			p.add("taxa por andares com valor inválido para %d andares", f.Tiers)
		}
		seenFee[f.Tiers] = true
	}
	if t.Weighing != nil && (t.Weighing.ToleranceBps < 0 || t.Weighing.ToleranceBps > 5000) {
		p.add("variação de peso entre 0 e 50%%")
	}
	for what, c := range map[string]*int64{"preço base": t.BaseCents, "preço base por kg": t.BasePerKgCents} {
		if c != nil && (*c < 0 || *c > maxCents) {
			p.add("%s: %s fora do permitido", label, what)
		}
	}
	if t.Quantity.Min < 0 || t.Quantity.Max > maxQuantity || (t.Quantity.Max != 0 && t.Quantity.Max < max(1, t.Quantity.Min)) {
		p.add("%s: quantidade mínima e máxima inválidas", label)
	}
	if t.Tiers != nil && (t.Tiers.Min < 1 || t.Tiers.Max < t.Tiers.Min || t.Tiers.Max > maxTiers) {
		p.add("%s: andares de 1 a %d, com mínimo até o máximo", label, maxTiers)
	}
	if t.Lot != nil && (t.Lot.Size < 1 || t.Lot.Size > 100_000) {
		p.add("%s: lote de 1 a 100000 unidades", label)
	}
	if t.Points < 0 || t.Points > 1000 {
		p.add("%s: pontos fora do permitido", label)
	}
	if t.LeadDays < 0 || t.LeadDays > 365 {
		p.add("%s: prazo fora do permitido", label)
	}

	groups := map[string]bool{}
	names := map[string]bool{} // the names a customer or the shop would tell apart
	for _, g := range t.Groups {
		if k := NameKey(g.Name); k != "" {
			if names["g:"+k] {
				p.add("%s: grupo %q repetido (mesmo nome)", label, g.Name)
			}
			names["g:"+k] = true
		}
		switch {
		case !idPattern.MatchString(g.ID):
			p.add("%s: grupo com identificador inválido", label)
		case groups[g.ID]:
			p.add("%s: grupo %q repetido", label, g.ID)
		case strings.TrimSpace(g.Name) == "" || !plainName(g.Name):
			p.add("%s: grupo %q sem nome legível (use letras ou números)", label, g.ID)
		}
		groups[g.ID] = true
	}
	if len(t.Attributes) > maxAttrs {
		p.add("%s: no máximo %d atributos", label, maxAttrs)
	}

	order := map[string]int{} // position in the order the customer meets them
	for i, a := range t.Ordered() {
		order[a.ID] = i
	}
	attrs := map[string]Attribute{}
	priced := false
	columns := t.SizeColumns()
	// The weight of a size only matters when something is worked out from it.
	needsWeight := publish && (t.Weighing != nil || (t.BasePerKgCents != nil && *t.BasePerKgCents > 0) ||
		slices.ContainsFunc(t.Attributes, func(a Attribute) bool {
			return a.Active && slices.ContainsFunc(a.ActiveOptions(), func(o Option) bool { return o.Charge == PerKg })
		}))
	for _, a := range t.Attributes {
		if _, dup := attrs[a.ID]; dup {
			p.add("%s: atributo %q repetido", label, a.ID)
			continue
		}
		attrs[a.ID] = a
	}
	for _, a := range t.Attributes {
		p.attr, p.opt = a.ID, ""
		where := fmt.Sprintf("%s › %s", label, a.Name)
		if k := NameKey(a.Name); k != "" {
			if names["a:"+a.GroupID+":"+k] {
				p.add("%s: etapa %q repetida (mesmo nome no mesmo grupo)", label, a.Name)
			}
			names["a:"+a.GroupID+":"+k] = true
		}
		switch {
		case !idPattern.MatchString(a.ID):
			p.add("%s: identificador inválido", where)
		case strings.TrimSpace(a.Name) == "" || utf8.RuneCountInString(a.Name) > 60 || !plainName(a.Name):
			p.add("%s: nome de 1 a 60 caracteres, com letras ou números e sem quebras de linha", a.ID)
		}
		if !groups[a.GroupID] {
			p.add("%s: grupo inexistente", where)
		}
		if !slices.Contains([]string{Single, Multi, Layers, Size, Text, Split}, a.Interaction) {
			p.add("%s: tipo de resposta desconhecido", where)
			continue
		}
		if a.Repeat != "" && a.Repeat != RepeatTier {
			p.add("%s: repetição desconhecida", where)
		}
		if a.Repeat == RepeatTier && t.Tiers == nil {
			p.add("%s: repete por andar, mas o produto não tem andares", where)
		}
		if a.Visual != "" {
			if _, ok := v.Looks[a.Visual]; v.Looks != nil && !ok {
				p.add("%s: papel visual %q desconhecido", where, a.Visual)
			}
			if a.Interaction != Single && a.Interaction != Multi {
				p.add("%s: só escolha única ou múltipla tem papel visual", where)
			}
		}
		if a.Min < 0 || a.Max < 0 || (a.Max != 0 && a.Max < a.Min) {
			p.add("%s: mínimo e máximo de escolhas inválidos", where)
		}
		if a.Interaction == Single || a.Interaction == Size || a.Interaction == Text {
			if a.Min > 1 || a.Max > 1 {
				p.add("%s: aceita no máximo uma escolha", where)
			}
		}
		if a.PriceRule != "" {
			if a.PriceRule != Highest {
				p.add("%s: regra de cobrança desconhecida", where)
			}
			if a.Interaction != Multi && a.Interaction != Layers {
				p.add("%s: cobrar só o mais caro vale para etapas com mais de uma escolha", where)
			}
		}
		if a.Interaction == Split {
			if a.Split == nil || a.Split.Step < 1 || a.Split.MaxKinds < 1 || a.Split.MinEach < 0 || a.Split.Step > 100_000 || a.Split.MinEach > 100_000 {
				p.add("%s: divisão precisa de passo e de quantidade de tipos", where)
			}
			if t.Lot == nil {
				p.add("%s: dividir a quantidade exige que o produto seja vendido por lote", where)
			}
		} else if a.Split != nil {
			p.add("%s: regra de divisão só vale para etapa de divisão", where)
		}
		if a.Interaction == Text {
			if len(a.Options) > 0 {
				p.add("%s: texto livre não tem opções", where)
			}
		} else if len(a.Options) > maxOptions {
			p.add("%s: no máximo %d opções", where, maxOptions)
		}
		if a.Interaction == Multi && a.Min > len(a.ActiveOptions()) && publish {
			p.add("%s: o mínimo é maior que as opções ativas", where)
		}
		if a.Active && a.Required && publish && a.Interaction != Text && len(a.ActiveOptions()) == 0 {
			p.issue("attribute.no_options", CatAttributes, ResNavigate, false, "É obrigatória e não tem opções ativas", "%s: é obrigatório e não tem opções ativas", where)
		}
		for _, c := range a.VisibleWhen {
			ref, ok := attrs[c.Attr]
			switch {
			case !ok:
				p.add("%s: depende de um atributo que não existe (%s)", where, c.Attr)
			case order[c.Attr] >= order[a.ID]:
				p.add("%s: só pode depender de etapas anteriores", where)
			case len(c.In) == 0:
				p.add("%s: condição sem opções", where)
			default:
				for _, id := range c.In {
					if _, ok := ref.option(id); !ok {
						p.add("%s: condição aponta para uma opção que não existe (%s)", where, id)
					}
				}
			}
		}
		seen := map[string]bool{}
		seenName := map[string]bool{}
		for _, o := range a.Options {
			p.opt = o.ID
			ow := fmt.Sprintf("%s › %s", where, o.Name)
			if k := NameKey(o.Name); k != "" {
				if seenName[k] {
					p.add("%s: opção %q repetida (mesmo nome)", where, o.Name)
				}
				seenName[k] = true
			}
			switch {
			case !idPattern.MatchString(o.ID):
				p.add("%s: identificador de opção inválido", where)
			case seen[o.ID]:
				p.add("%s: opção %q repetida", where, o.ID)
			case strings.TrimSpace(o.Name) == "" || utf8.RuneCountInString(o.Name) > 60 || !plainName(o.Name):
				p.add("%s: nome de 1 a 60 caracteres, com letras ou números e sem quebras de linha", where)
			}
			seen[o.ID] = true
			if o.Look != "" && v.Looks != nil && a.Visual != "" && !slices.Contains(v.Looks[a.Visual], o.Look) {
				p.add("%s: aparência desconhecida", ow)
			}
			if !slices.Contains([]string{Fixed, PerKg, PerUnit, OnRequest, BySize}, o.Charge) {
				p.add("%s: forma de cobrança desconhecida", ow)
			}
			if o.PriceCents != nil && (*o.PriceCents < 0 || *o.PriceCents > maxCents) {
				p.add("%s: valor fora do permitido", ow)
			}
			if o.Charge == PerUnit && (o.MaxQuantity < 1 || o.MaxQuantity > maxUnits || o.Included < 0 || o.Included > o.MaxQuantity) {
				p.add("%s: quantidade máxima de 1 a 99 e gratuitas até o máximo", ow)
			}
			if o.Charge == PerUnit && (o.MinQuantity < 0 || o.MinQuantity > o.MaxQuantity || o.Step < 0 || o.Step > o.MaxQuantity) {
				p.add("%s: mínimo e passo dentro da quantidade máxima", ow)
			}
			if o.Charge != PerUnit && (o.MaxQuantity != 0 || o.Included != 0 || o.MinQuantity != 0 || o.Step != 0) {
				p.add("%s: quantidade só vale para cobrança por unidade", ow)
			}
			if a.Interaction == Size && (o.WeightG < 0 || o.WeightG > 100_000 || (o.WeightG == 0 && (o.ByWeight || (needsWeight && o.Active && a.Active)))) {
				p.add("%s: tamanho precisa de peso em gramas", ow)
			}
			if o.ByWeight && a.Interaction != Size {
				p.add("%s: venda por quilo só vale para tamanho", ow)
			}
			if o.Charge == BySize && (a.Interaction == Size || a.Interaction == Split) {
				p.add("%s: este tipo de resposta não tem preço por tamanho", ow)
			}
			if o.Charge != BySize && len(o.Prices) > 0 {
				p.add("%s: tabela de preço só vale para cobrança por tamanho", ow)
			}
			if len(o.Prices) > maxOptions+1 {
				p.add("%s: tabela de preço grande demais", ow)
			}
			for _, cell := range o.Prices {
				if cell.Cents != nil && (*cell.Cents < 0 || *cell.Cents > maxCents) {
					p.add("%s: valor fora do permitido", ow)
					break
				}
			}
			if o.WeightG != 0 && a.Interaction != Size {
				p.add("%s: peso só vale para tamanho", ow)
			}
			if o.LeadDays < 0 || o.LeadDays > 365 || o.ExtraPoints < 0 || o.ExtraPoints > 1000 {
				p.add("%s: prazo ou pontos fora do permitido", ow)
			}
			for _, al := range append(slices.Clone(o.Contains), o.MayContain...) {
				if v.Allergens != nil && !slices.Contains(v.Allergens, al) {
					p.add("%s: alergênico desconhecido (%s)", ow, al)
				}
			}
			if o.Active && a.Active && publish {
				if o.Charge != OnRequest && o.Charge != BySize && o.PriceCents == nil && a.Interaction != Split {
					p.issue("price.missing", CatPricing, ResPrice, true, "Preço não definido", "%s: falta o preço", ow)
				}
				if o.Charge == BySize {
					if checkTable(t, a, o, columns, ow, &p) {
						priced = true
					}
				}
				// R$ 0,00 is a price: it is where every option starts, and the shop raises it.
				if o.PriceCents != nil {
					priced = true
				}
			}
		}
	}
	p.attr, p.opt = "", ""
	checkRules(t, attrs, label, &p)
	if t.PriceOnRequest && (t.BaseCents != nil || t.BasePerKgCents != nil) {
		p.add("%s: valor a combinar não vale junto com preço base", label)
	}
	if publish && t.Active {
		if t.BaseCents == nil && t.BasePerKgCents == nil && !priced && !t.PriceOnRequest {
			p.issue("price.source_missing", CatPricing, ResNavigate, false, "Defina de onde vem o preço (preço base ou preço nas opções)", "%s: defina de onde vem o preço (preço base ou preço nas opções)", label)
		}
		if t.BasePerKgCents != nil && !hasOfferableSize(t) {
			p.issue("price.per_kg_needs_size", CatPricing, ResNavigate, false, "Preço por kg precisa de uma etapa de tamanho com opções ativas", "%s: preço por kg precisa de um atributo de tamanho com opções ativas", label)
		}
		for _, a := range t.Attributes {
			if !a.Active {
				continue
			}
			for _, o := range a.ActiveOptions() {
				if o.Charge == PerKg && o.PriceCents != nil && *o.PriceCents > 0 && !hasOfferableSize(t) {
					p.add("%s › %s › %s: cobrança por kg precisa de um atributo de tamanho", label, a.Name, o.Name)
				}
			}
		}
	}
	if len(p.list) == 0 {
		return nil
	}
	return &ValidationError{Problems: p.texts(), Issues: p.list}
}

// checkTable is what a price table needs to be sold: a value, "on request" or
// "not made" in every column. It reports whether it holds any value above zero.
func checkTable(t Type, a Attribute, o Option, columns []string, where string, p *problems) (priced bool) {
	if len(columns) == 0 {
		p.add("%s: preço por tamanho precisa de uma etapa de tamanho com opções ativas", where)
		return false
	}
	missing, made := 0, false
	for _, c := range columns {
		cell, ok := o.Prices[c]
		switch {
		case ok && cell.Off:
		case ok && cell.OnRequest:
			made = true
		case !ok || cell.Cents == nil:
			missing++
		default:
			made = true
			priced = priced || *cell.Cents > 0
		}
	}
	if missing > 0 {
		p.issue("price.table_incomplete", CatPricing, ResNavigate, false, fmt.Sprintf("Sem preço em %d tamanho(s)", missing), "%s: falta o preço em %d tamanho(s)", where, missing)
	} else if !made {
		p.add("%s: marcada como não feita em todos os tamanhos; desative a opção", where)
	}
	// With tiers, a unit price needs a size for each tier it is charged on.
	if a.Repeat == RepeatTier && t.Tiers != nil && t.Tiers.Max > 1 && slices.ContainsFunc(t.Attributes, func(s Attribute) bool {
		return s.Active && s.Interaction == Size && s.Repeat != RepeatTier &&
			slices.ContainsFunc(s.ActiveOptions(), func(x Option) bool { return !x.ByWeight })
	}) {
		p.add("%s: com andares, o preço por tamanho pede um tamanho por andar ou venda por quilo", where)
	}
	return priced
}

func hasOfferableSize(t Type) bool {
	return slices.ContainsFunc(t.Attributes, func(a Attribute) bool { return a.Interaction == Size && a.Offerable() })
}

func checkRules(t Type, attrs map[string]Attribute, label string, p *problems) {
	ref := func(r Ref) bool {
		a, ok := attrs[r.Attr]
		if !ok {
			return false
		}
		_, ok = a.option(r.Option)
		return ok
	}
	for i, r := range t.Rules {
		i := i
		p.rule = &i
		switch {
		case r.Kind != Requires && r.Kind != Excludes:
			p.issue("rule.invalid", CatRules, ResRule, false, "Regra de tipo desconhecido", "%s: regra de tipo desconhecido (%s)", label, r.Kind)
		case !ref(r.If) || len(r.Then) == 0 || slices.ContainsFunc(r.Then, func(x Ref) bool { return !ref(x) }):
			p.issue("rule.broken", CatRules, ResRule, false, "Regra aponta para etapa ou opção que não existe", "%s: regra aponta para atributo ou opção que não existe", label)
		case slices.Contains(r.Then, r.If):
			p.issue("rule.self", CatRules, ResRule, false, "Regra aponta para si mesma", "%s: regra aponta para si mesma", label)
		}
	}
	p.rule = nil
}

func validSplit(parts []int, tiers int) bool {
	sum := 0
	for _, bps := range parts {
		if bps < 1 {
			return false
		}
		sum += bps
	}
	return len(parts) == tiers && sum == 10000
}
