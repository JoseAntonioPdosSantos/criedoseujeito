// Package pricing turns a catalogue and the customer's choices into the lines and
// totals of an order. It is pure: no database, no clock, no floating point. Money is in
// cents and weight in grams.
package pricing

import (
	"fmt"
	"slices"
	"strconv"

	"criedoseujeito/api/internal/catalog"
)

// EngineVersion changes whenever order of calculation or rounding changes.
const EngineVersion = "1"

// CrossContact is shown with the allergens and cannot be removed by the shop.
const CrossContact = "Alergênicos declarados pela confeitaria. Pode haver contato cruzado no preparo: em caso de alergia, fale com a confeiteira antes de pedir."

// Selection is how the order is received. Orders made while the festive cake had
// its own engine also carry the cake's choices: they are only read back.
type Selection struct {
	WeightG     int    `json:"weightG,omitempty"`
	TierCount   int    `json:"tierCount,omitempty"`
	Shape       string `json:"shape,omitempty"`
	Tiers       []Tier `json:"tiers,omitempty"`
	FrostingID  string `json:"frostingId,omitempty"`
	ColorID     string `json:"colorId,omitempty"`
	FinishID    string `json:"finishId,omitempty"`
	Decorations []Item `json:"decorations,omitempty"`
	Delivery    bool   `json:"delivery"`
	ZoneID      string `json:"zoneId"` // empty with Delivery: area not listed
}

// Tier is the flavour of one tier of an old order.
type Tier struct {
	SpongeID   string   `json:"spongeId"`
	FillingIDs []string `json:"fillingIds"`
}

// Item is a decoration of an old order.
type Item struct {
	ID       string `json:"id"`
	Quantity int    `json:"quantity"`
}

// Line is one entry of the price. AmountCents is absent when the confectioner
// still has to set it.
type Line struct {
	Code        string `json:"code"`
	Label       string `json:"label"`
	Type        string `json:"type"`
	UnitCents   int64  `json:"unitCents"`
	WeightG     int    `json:"weightG,omitempty"`
	Quantity    int    `json:"quantity,omitempty"`
	AmountCents *int64 `json:"amountCents"`
}

// Allergens of a tier or of the whole cake. Unknown means something edible was
// not reviewed, so the lists are incomplete.
type Allergens struct {
	Contains   []string `json:"contains"`
	MayContain []string `json:"mayContain"`
	Unknown    bool     `json:"unknown"`
}

// Terms is the price model the customer has to accept.
type Terms struct {
	Mode         string `json:"mode"`
	ToleranceBps int    `json:"toleranceBps"`
	MinWeightG   int    `json:"minWeightG"`
	MaxWeightG   int    `json:"maxWeightG"`
	FloorCents   int64  `json:"floorCents"`
	CeilingCents int64  `json:"ceilingCents"`
	Text         string `json:"text"`
}

// Result is an estimate.
type Result struct {
	EngineVersion  string      `json:"engineVersion"`
	Currency       string      `json:"currency"`
	Lines          []Line      `json:"lines"`
	SubtotalCents  int64       `json:"subtotalCents"`
	DeliveryCents  int64       `json:"deliveryCents"`
	TotalCents     int64       `json:"totalCents"`
	Partial        bool        `json:"partial"` // some line has no value yet
	Complete       bool        `json:"complete"`
	Missing        []string    `json:"missing"`
	WeightG        int         `json:"weightG"`
	Servings       int         `json:"servings"`
	LeadDays       int         `json:"leadDays"`
	Points         int         `json:"points"`
	Terms          Terms       `json:"terms"`
	Allergens      Allergens   `json:"allergens"`
	TierAllergens  []Allergens `json:"tierAllergens"`
	AllergenNotice string      `json:"allergenNotice"`
}

// ChoiceError is a choice the catalogue does not allow.
type ChoiceError struct{ Field, Message string }

func (e *ChoiceError) Error() string { return e.Field + ": " + e.Message }

func invalid(field, message string) error { return &ChoiceError{field, message} }

// BRL formats cents as "R$ 1.234,56".
func BRL(cents int64) string {
	whole := strconv.FormatInt(cents/100, 10)
	for i := len(whole) - 3; i > 0; i -= 3 {
		whole = whole[:i] + "." + whole[i:]
	}
	return fmt.Sprintf("R$ %s,%02d", whole, cents%100)
}

// merge unites declarations; what is surely contained is not repeated under
// "may contain".
func merge(parts ...Allergens) Allergens {
	out := Allergens{Contains: []string{}, MayContain: []string{}}
	for _, a := range catalog.Allergens {
		has := slices.ContainsFunc(parts, func(p Allergens) bool { return slices.Contains(p.Contains, a) })
		may := slices.ContainsFunc(parts, func(p Allergens) bool { return slices.Contains(p.MayContain, a) })
		if has {
			out.Contains = append(out.Contains, a)
		} else if may {
			out.MayContain = append(out.MayContain, a)
		}
	}
	out.Unknown = slices.ContainsFunc(parts, func(p Allergens) bool { return p.Unknown })
	return out
}
