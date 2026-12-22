package httpapi_test

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/scheduling"
)

// The shop writes its agenda in its own zone; the order keeps the instant (decision 0039).
func TestAShopsZoneDecidesTheInstantOfAPickup(t *testing.T) {
	start, end := scheduling.Span("2026-03-10", "09:00-12:00", must(time.LoadLocation("America/Manaus")))
	if start == nil || start.Format(time.RFC3339) != "2026-03-10T13:00:00Z" || end.Format(time.RFC3339) != "2026-03-10T16:00:00Z" {
		t.Fatalf("span = %v %v", start, end)
	}
	if start, end = scheduling.Span("2026-03-10", "até 18:00", time.UTC); start != nil || end == nil || end.Hour() != 18 {
		t.Fatalf("ready span = %v %v", start, end)
	}

	// The customer reads it where they are.
	o := ordering.Order{Protocol: "X", Status: ordering.Confirmed, Day: "2026-03-10", Window: "09:00-12:00", Zone: "Asia/Tokyo"}
	o.StartsAt, o.EndsAt = scheduling.Span(o.Day, o.Window, must(time.LoadLocation("America/Sao_Paulo")))
	if got := ordering.Message("Loja", o); !strings.Contains(got, "(10/03, 21:00 às 00:00)") {
		t.Errorf("message = %q", got)
	}
}

func TestTheOwnerChoosesTheShopsZone(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	const path = "/api/v1/shop/timezone"
	if w := e.do("PUT", path, `{"timezone":"Lua/Cratera"}`, a); w.Code != 400 {
		t.Errorf("unknown zone: %d", w.Code)
	}
	if w := e.do("PUT", path, `{"timezone":"America/Manaus"}`, a); w.Code != 200 {
		t.Fatalf("save: %d %s", w.Code, w.Body)
	}
	var s struct{ Timezone string }
	if w := e.do("GET", "/api/v1/shop/settings", "", a); w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &s) != nil || s.Timezone != "America/Manaus" {
		t.Errorf("settings = %+v", s)
	}
	if e.count(`SELECT count(*) FROM tenant WHERE timezone = 'America/Manaus'`) != 1 {
		t.Error("another shop changed, or none did")
	}
}

func must[T any](v T, err error) T {
	if err != nil {
		panic(err)
	}
	return v
}
