package product

import (
	"fmt"
	"slices"
	"strings"
	"unicode/utf8"
)

// EngineVersion changes whenever the order of calculation or the rounding changes.
const EngineVersion = "1"

// Chosen is one option picked; Quantity matters only for per-unit options.
type Chosen struct {
	ID       string `json:"id"`
	Quantity int    `json:"quantity,omitempty"`
}

// Answer is the customer's reply to one attribute, for one tier when the
// attribute repeats per tier. It carries ids and text only: no price, weight or
// shop comes from the browser.
type Answer struct {
	Attr    string   `json:"attr"`
	Tier    int      `json:"tier,omitempty"` // 0-based; always 0 unless the attribute repeats
	Options []Chosen `json:"options,omitempty"`
	Text    string   `json:"text,omitempty"`
}

// Selection is a whole configuration of one product.
type Selection struct {
	Quantity int      `json:"quantity"`
	Tiers    int      `json:"tiers"` // 0 means one
	Answers  []Answer `json:"answers"`
}

// ChoiceError is a choice the configuration does not allow.
type ChoiceError struct{ Field, Message string }

func (e *ChoiceError) Error() string { return e.Field + ": " + e.Message }

func invalid(field, format string, args ...any) error {
	return &ChoiceError{field, fmt.Sprintf(format, args...)}
}

// state is a selection read against a type: what is shown, chosen and missing.
type state struct {
	t       Type
	units   int // the quantity ordered
	tiers   int
	byKey   map[key]Answer
	visible map[string]bool // attribute id -> shown (for tier 0 of repeating ones too)
	order   []Attribute
}

type key struct {
	attr string
	tier int
}

func (s *state) answer(attr string, tier int) (Answer, bool) {
	a, ok := s.byKey[key{attr, tier}]
	return a, ok
}

// chosenIDs are the option ids picked for an attribute in a tier.
func (s *state) chosenIDs(attr Attribute, tier int) []string {
	if attr.Repeat != RepeatTier {
		tier = 0
	}
	a, ok := s.answer(attr.ID, tier)
	if !ok {
		return nil
	}
	ids := make([]string, len(a.Options))
	for i, c := range a.Options {
		ids[i] = c.ID
	}
	return ids
}

// shown reports whether the customer is asked the attribute in a tier: it is on,
// has options, and every condition on earlier answers holds.
func (s *state) shown(a Attribute, tier int) bool {
	if !a.Offerable() {
		return false
	}
	for _, c := range a.VisibleWhen {
		i := slices.IndexFunc(s.t.Attributes, func(x Attribute) bool { return x.ID == c.Attr })
		if i < 0 {
			return false
		}
		src := s.t.Attributes[i]
		if !src.Offerable() {
			return false
		}
		t := tier
		if src.Repeat != RepeatTier || a.Repeat != RepeatTier {
			t = 0
		}
		if !slices.ContainsFunc(s.chosenIDs(src, t), func(id string) bool { return slices.Contains(c.In, id) }) {
			return false
		}
	}
	return true
}

// open reads a selection against a type and rejects what the type does not allow.
func open(t Type, sel Selection) (*state, error) {
	if !t.Active {
		return nil, invalid("product", "produto indisponível")
	}
	q := t.QuantityRange()
	if sel.Quantity < q.Min || sel.Quantity > q.Max || (sel.Quantity-q.Min)%q.Step != 0 {
		return nil, invalid("quantity", "quantidade indisponível")
	}
	lo, hi := t.tierBounds()
	tiers := sel.Tiers
	if t.Tiers == nil && tiers == 0 {
		tiers = 1
	}
	if tiers < lo || tiers > hi {
		return nil, invalid("tiers", "escolha uma quantidade de andares disponível")
	}
	if f, ok := t.fee(tiers); ok && f.Off {
		return nil, invalid("tiers", "escolha uma quantidade de andares disponível")
	}
	s := &state{t: t, units: sel.Quantity, tiers: tiers, byKey: map[key]Answer{}, order: t.Ordered()}
	for _, a := range sel.Answers {
		k := key{a.Attr, a.Tier}
		if _, dup := s.byKey[k]; dup {
			return nil, invalid(a.Attr, "resposta repetida")
		}
		s.byKey[k] = a
	}
	// Walk the steps in order, so a condition only sees answers before it.
	seen := 0
	for _, attr := range s.order {
		repeats := attr.Repeat == RepeatTier
		n := 1
		if repeats {
			n = tiers
		}
		for tier := 0; tier < n; tier++ {
			a, answered := s.answer(attr.ID, tier)
			if !answered {
				continue
			}
			seen++
			if !s.shown(attr, tier) {
				return nil, invalid(attr.ID, "esta etapa não está disponível")
			}
			if err := checkAnswer(attr, a); err != nil {
				return nil, err
			}
			if attr.Interaction == Split {
				if err := checkSplit(attr, a, sel.Quantity, t.Lot); err != nil {
					return nil, err
				}
			}
		}
	}
	if seen != len(s.byKey) {
		for k := range s.byKey {
			i := slices.IndexFunc(t.Attributes, func(a Attribute) bool { return a.ID == k.attr })
			switch {
			case i < 0:
				return nil, invalid(k.attr, "etapa desconhecida")
			case k.tier < 0 || (t.Attributes[i].Repeat != RepeatTier && k.tier != 0) || k.tier >= tiers:
				return nil, invalid(k.attr, "andar inexistente")
			}
		}
	}
	if err := s.checkRules(); err != nil {
		return nil, err
	}
	return s, nil
}

func checkAnswer(attr Attribute, a Answer) error {
	if attr.Interaction == Text {
		if len(a.Options) > 0 {
			return invalid(attr.ID, "esta etapa é só texto")
		}
		if utf8.RuneCountInString(a.Text) > maxText {
			return invalid(attr.ID, "texto com até %d caracteres", maxText)
		}
		return nil
	}
	if a.Text != "" {
		return invalid(attr.ID, "esta etapa não recebe texto")
	}
	n := len(a.Options)
	max := attr.Max
	switch attr.Interaction {
	case Single, Size:
		if n > 1 {
			return invalid(attr.ID, "escolha só uma opção")
		}
	case Split:
		// divided by checkSplit, which knows the quantity
	case Multi, Layers:
		if max > 0 && n > max {
			return invalid(attr.ID, "escolha no máximo %d", max)
		}
		if n > maxOptions {
			return invalid(attr.ID, "opções demais")
		}
	}
	ids := make([]string, 0, n)
	for _, c := range a.Options {
		o, ok := attr.option(c.ID)
		if !ok || !o.Active {
			return invalid(attr.ID, "opção indisponível")
		}
		ids = append(ids, c.ID)
		if attr.Interaction == Split {
			if c.Quantity < 1 {
				return invalid(attr.ID, "informe a quantidade de %s", o.Name)
			}
		} else if o.Charge == PerUnit {
			low, step := 1, 1
			if o.MinQuantity > 1 {
				low = o.MinQuantity
			}
			if o.Step > 1 {
				step = o.Step
			}
			if c.Quantity < low || c.Quantity > o.MaxQuantity || c.Quantity%step != 0 {
				return invalid(attr.ID, "%s: quantidade de %d a %d, de %d em %d", o.Name, low, o.MaxQuantity, step, step)
			}
		} else if c.Quantity != 0 {
			return invalid(attr.ID, "esta opção não tem quantidade")
		}
	}
	if attr.Interaction != Layers && len(slices.Compact(slices.Sorted(slices.Values(ids)))) != len(ids) {
		return invalid(attr.ID, "opções repetidas")
	}
	return nil
}

// KindsAllowed is how many different options a quantity may be divided among:
// the shop's limit in proportion to the quantity, and never more than the
// quantity holds at the least of each.
func (r SplitRule) KindsAllowed(units, lot int) int {
	least := max(r.MinEach, r.Step, 1)
	return max(1, min(r.MaxKinds*units/max(lot, 1), units/least))
}

func (r SplitRule) least() int { return max(r.MinEach, r.Step, 1) }

func checkSplit(attr Attribute, a Answer, units int, lot *Lot) error {
	r := attr.Split
	if r == nil || lot == nil {
		return invalid(attr.ID, "etapa sem regra de divisão")
	}
	step := max(1, r.Step)
	sum := 0
	for _, c := range a.Options {
		o, _ := attr.option(c.ID)
		if c.Quantity%step != 0 || c.Quantity < r.least() {
			return invalid(attr.ID, "%s: peça de %d em %d, no mínimo %d", o.Name, step, step, r.least())
		}
		sum += c.Quantity
	}
	if n := r.KindsAllowed(units, lot.Size); len(a.Options) > n {
		return invalid(attr.ID, "no máximo %d tipos diferentes para %d unidades", n, units)
	}
	if sum > units {
		return invalid(attr.ID, "passou de %d", units)
	}
	return nil
}

// checkRules applies Requires and Excludes to what each tier holds: the answers
// of attributes that do not repeat, plus that tier's own.
func (s *state) checkRules() error {
	for tier := 0; tier < s.tiers; tier++ {
		has := func(r Ref) bool {
			i := slices.IndexFunc(s.t.Attributes, func(a Attribute) bool { return a.ID == r.Attr })
			return i >= 0 && slices.Contains(s.chosenIDs(s.t.Attributes[i], tier), r.Option)
		}
		for _, r := range s.t.Rules {
			if !has(r.If) {
				continue
			}
			switch r.Kind {
			case Requires:
				for _, need := range r.Then {
					if !has(need) {
						return invalid(need.Attr, "%s", ruleNote(s.t, r, "esta combinação precisa de outra escolha"))
					}
				}
			case Excludes:
				for _, no := range r.Then {
					if has(no) {
						return invalid(no.Attr, "%s", ruleNote(s.t, r, "esta combinação não é possível"))
					}
				}
			}
		}
	}
	return nil
}

func ruleNote(t Type, r Rule, fallback string) string {
	if n := strings.TrimSpace(r.Note); n != "" {
		return n
	}
	return fallback
}

// missing lists what the customer still has to answer.
func (s *state) missing() []string {
	out := []string{}
	for _, attr := range s.order {
		n := 1
		if attr.Repeat == RepeatTier {
			n = s.tiers
		}
		for tier := 0; tier < n; tier++ {
			if !s.shown(attr, tier) {
				continue
			}
			a, _ := s.answer(attr.ID, tier)
			need := 0
			switch {
			case attr.Interaction == Text:
				if attr.Required && strings.TrimSpace(a.Text) == "" {
					need = 1
				}
				if need > 0 {
					out = append(out, tierName(attr, tier, s.tiers))
				}
				continue
			case attr.Interaction == Split:
				sum := 0
				for _, c := range a.Options {
					sum += c.Quantity
				}
				if sum < s.units {
					out = append(out, fmt.Sprintf("dividir os %d (%d escolhidos)", s.units, sum))
				}
				continue
			case attr.Required:
				need = max(1, attr.Min)
			default:
				if len(a.Options) > 0 {
					need = attr.Min
				}
			}
			if len(a.Options) < need {
				out = append(out, tierName(attr, tier, s.tiers))
			}
		}
	}
	return out
}

func tierName(a Attribute, tier, tiers int) string {
	if a.Repeat != RepeatTier || tiers <= 1 {
		return a.Name
	}
	return fmt.Sprintf("%s (andar %d)", a.Name, tier+1)
}
