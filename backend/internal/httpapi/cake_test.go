package httpapi_test

import (
	"encoding/json"
	"strconv"
	"strings"

	"criedoseujeito/api/internal/pricing"
	"criedoseujeito/api/internal/product"
)

// The tests describe a cake the short way, as the fixed cake was once chosen,
// and send it as what it is now: a line of the converted product.
func cakeParts(choice string) (selection, extras string) {
	var s pricing.Selection
	if err := json.Unmarshal([]byte(strings.TrimSuffix(strings.TrimSpace(choice), "}")+"}"), &s); err != nil {
		panic(err)
	}
	one := func(attr, id string) *product.Answer {
		if id == "" {
			return nil
		}
		return &product.Answer{Attr: attr, Options: []product.Chosen{{ID: id}}}
	}
	size := ""
	if s.WeightG > 0 {
		size = "g" + strconv.Itoa(s.WeightG)
	}
	answers := []product.Answer{}
	for _, a := range []*product.Answer{one("tamanho", size), one("formato", s.Shape), one("cobertura", s.FrostingID), one("cor", s.ColorID), one("acabamento", s.FinishID)} {
		if a != nil {
			answers = append(answers, *a)
		}
	}
	for tier, t := range s.Tiers {
		if a := one("massa", t.SpongeID); a != nil {
			a.Tier = tier
			answers = append(answers, *a)
		}
		for _, id := range t.FillingIDs {
			a := one("recheio", id)
			a.Tier = tier
			answers = append(answers, *a)
		}
	}
	if len(s.Decorations) > 0 {
		a := product.Answer{Attr: "decoracao"}
		for _, d := range s.Decorations {
			a.Options = append(a.Options, product.Chosen{ID: d.ID, Quantity: d.Quantity})
		}
		answers = append(answers, a)
	}
	line := pricing.ExtraSelection{Kind: "configured", ProductID: "bolo-confeitado",
		Config: &product.Selection{Quantity: 1, Tiers: s.TierCount, Answers: answers}}
	return mustJSON(map[string]any{"delivery": s.Delivery, "zoneId": s.ZoneID}), mustJSON([]pricing.ExtraSelection{line})
}

// cakeQuery is the body of a price or availability question about the cake.
func cakeQuery(choice string) string {
	selection, extras := cakeParts(choice)
	return strings.TrimSuffix(selection, "}") + `,"extras":` + extras + "}"
}
