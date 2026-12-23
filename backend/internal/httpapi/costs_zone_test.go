package httpapi_test

import (
	"encoding/json"
	"fmt"
	"testing"
	"time"
)

// "Today" in the costs of a shop is the day of the shop's zone (decision 0039). The two zones are
// far enough apart that, at any hour, one of them is on another day than São Paulo.
func TestCostsUseTheShopsDay(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	for i, name := range []string{"Pacific/Kiritimati", "Pacific/Pago_Pago"} {
		if w := e.do("PUT", "/api/v1/shop/timezone", `{"timezone":"`+name+`"}`, a); w.Code >= 300 {
			t.Fatalf("zone %s: %d %s", name, w.Code, w.Body)
		}
		zone, err := time.LoadLocation(name)
		if err != nil {
			t.Fatal(err)
		}
		now := time.Now().In(zone)
		today, tomorrow := now.Format("2006-01-02"), now.AddDate(0, 0, 1).Format("2006-01-02")
		item := func(n int, extra string) string {
			return fmt.Sprintf(`{"name":"Item %d-%d","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":100%s}`, i, n, extra)
		}
		if _, code := e.ingredient(a, item(1, `,"validFrom":"`+today+`"`)); code != 201 {
			t.Errorf("%s: a price from today was refused: %d", name, code)
		}
		if _, code := e.ingredient(a, item(2, `,"validFrom":"`+tomorrow+`"`)); code != 400 {
			t.Errorf("%s: a price from tomorrow was taken: %d", name, code)
		}
		if w := e.do("POST", "/api/v1/shop/costs/ingredients", item(3, ""), a); w.Code != 201 || !containsDay(w.Body.Bytes(), today) {
			t.Errorf("%s: a price with no date does not start today (%s): %s", name, today, w.Body)
		}
		var overview struct{ To string }
		w := e.do("GET", "/api/v1/shop/costs/overview", "", a)
		if json.Unmarshal(w.Body.Bytes(), &overview) != nil || overview.To != today {
			t.Errorf("%s: the overview ends on %q, want %s: %s", name, overview.To, today, w.Body)
		}
		period := func(to string) string {
			return `{"from":"` + today + `","to":"` + to + `","openingCents":0,"purchasesCents":0,"closingCents":0}`
		}
		e.closing("POST", "/preview", period(today), a, 200)
		e.closing("POST", "/preview", `{"from":"`+today+`","to":"`+tomorrow+`","openingCents":0,"purchasesCents":0,"closingCents":0}`, a, 400)
	}
}

// containsDay says whether the answer names the day as the start of a price.
func containsDay(body []byte, day string) bool {
	var out struct{ ValidFrom string }
	return json.Unmarshal(body, &out) == nil && out.ValidFrom == day
}
