package product

import (
	"slices"
	"strings"
	"unicode/utf8"
)

// A Preset is a ready-made starting point of a product (decision 0031): a name,
// a few words, photos and an initial Selection. It is not a product: the
// attributes, options, rules, prices and allergens are the product's, and a
// preset only points at them by id. The customer who picks one lands in the same
// builder as one who starts from scratch, with the answers already filled in,
// and may change anything the product allows. Nothing here names a kind of
// product, so pizzas, baskets and bouquets use it the same way.
type Preset struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Summary  string `json:"summary,omitempty"`
	Active   bool   `json:"active"`
	Position int    `json:"position"`
	// Featured puts the preset in the highlights of the product's page.
	Featured bool `json:"featured,omitempty"`
	// Selection is the initial configuration; it may be partial, and the customer finishes it.
	Selection Selection `json:"selection"`

	// The next fields are filled in for the customer's view and never stored.
	EstimateCents *int64 `json:"estimateCents,omitempty"`
	Complete      bool   `json:"complete,omitempty"`
}

const (
	maxPresets    = 60
	maxPresetName = 80
	maxPresetText = 300
	// MaxPresetPhotos is the main photo and the extras one preset may have. The
	// photos themselves are kept apart from the catalogue; see decision 0031.
	MaxPresetPhotos = 5
)

// Preset finds a preset of the product by id.
func (t Type) Preset(id string) (Preset, bool) {
	i := slices.IndexFunc(t.Presets, func(p Preset) bool { return p.ID == id })
	if i < 0 {
		return Preset{}, false
	}
	return t.Presets[i], true
}

// Normalize drops what is computed and fills the defaults, so what is stored is
// only what the shop chose.
func (p Preset) Normalize() Preset {
	p.EstimateCents, p.Complete = nil, false
	p.Name = strings.Join(strings.Fields(p.Name), " ")
	p.Summary = strings.TrimSpace(p.Summary)
	if p.Selection.Answers == nil {
		p.Selection.Answers = []Answer{}
	}
	return p
}

// Problem tells why a preset cannot be offered today: the product changed under
// it (an option turned off or removed, a rule, a limit) or the product is not on
// sale. Empty means the preset can be offered. A preset that answers only some
// of the questions is fine: the customer answers the rest.
func (t Type) Problem(p Preset) string {
	offered, ok := Offer(t)
	if !ok {
		return "o produto não está à venda"
	}
	if _, err := open(offered, offered.Start(p.Selection)); err != nil {
		return err.Error()
	}
	return ""
}

// Review lists the presets that need the shop's attention, with the reason, by
// preset id. The panel shows it and the customer does not see those presets.
func (t Type) Review() map[string]string {
	out := map[string]string{}
	for _, p := range t.Presets {
		if why := t.Problem(p); why != "" {
			out[p.ID] = why
		}
	}
	return out
}

// OfferPresets are the presets the customer may pick: on, valid today, in the
// shop's order (highlights first), each with an estimate when the engine can
// give one (a complete configuration). The estimate uses the product's prices,
// the same as building from scratch, so the two never disagree.
func (t Type) OfferPresets() []Preset {
	out := []Preset{}
	for _, p := range t.Presets {
		if !p.Active || t.Problem(p) != "" {
			continue
		}
		sel := t.Start(p.Selection.Clone())
		p.Selection = sel
		if r, err := Compute(t, sel, nil); err == nil {
			p.Complete = r.Complete
			if r.Complete && !r.Partial {
				c := r.UnitCents
				p.EstimateCents = &c
			}
		}
		out = append(out, p)
	}
	slices.SortStableFunc(out, func(a, b Preset) int {
		if a.Featured != b.Featured {
			if a.Featured {
				return -1
			}
			return 1
		}
		return a.Position - b.Position
	})
	return out
}

// checkPresets is the part of Check that concerns presets. Only what is not
// well formed is an error: a preset that points at something gone is "needs
// review" (Review), never a reason to refuse saving or publishing the product.
func checkPresets(t Type, p *problems) {
	if len(t.Presets) > maxPresets {
		p.add("produto %q: no máximo %d modelos predefinidos", t.Name, maxPresets)
		return
	}
	seen, names := map[string]bool{}, map[string]bool{}
	for _, m := range t.Presets {
		switch {
		case !idPattern.MatchString(m.ID):
			p.add("modelo %q: identificador inválido", m.Name)
		case seen[m.ID]:
			p.add("modelo %q: identificador repetido", m.Name)
		}
		seen[m.ID] = true
		if n := utf8.RuneCountInString(strings.TrimSpace(m.Name)); n < 1 || n > maxPresetName || !plainName(m.Name) {
			p.add("modelo %q: nome de 1 a %d caracteres, com letras ou números, sem quebras de linha", m.ID, maxPresetName)
		} else if k := NameKey(m.Name); names[k] {
			p.add("modelo %q: já existe outro modelo com este nome", m.Name)
		} else {
			names[k] = true
		}
		if utf8.RuneCountInString(m.Summary) > maxPresetText || strings.ContainsFunc(m.Summary, func(r rune) bool { return (r < ' ' && r != '\n') || r == 0x7f }) {
			p.add("modelo %q: descrição com até %d caracteres, sem caracteres de controle", m.Name, maxPresetText)
		}
		if m.Position < 0 || m.Position > 10_000 {
			p.add("modelo %q: posição inválida", m.Name)
		}
	}
}

// Clone copies a selection so what one customer changes never reaches the
// preset it started from, nor another customer.
func (s Selection) Clone() Selection {
	out := s
	out.Answers = make([]Answer, len(s.Answers))
	for i, a := range s.Answers {
		a.Options = slices.Clone(a.Options)
		out.Answers[i] = a
	}
	return out
}

// Start fills what a preset may leave out with the product's own starting point:
// the least quantity and the fewest tiers it sells. A preset states only what it
// means to choose; the rest is the product's default, never a made-up value.
func (t Type) Start(s Selection) Selection {
	if s.Quantity == 0 {
		s.Quantity = t.QuantityRange().Min
	}
	if s.Tiers == 0 && t.Tiers != nil {
		lo, _ := t.tierBounds()
		s.Tiers = max(1, lo)
	}
	return s
}
