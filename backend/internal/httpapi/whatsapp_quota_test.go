package httpapi_test

import (
	"net/http"
	"sync"
	"testing"
)

// Many tries at once for the last connection of the plan: one gets it.
func TestTheLastWhatsAppPlaceOfThePlanIsTakenOnce(t *testing.T) {
	e := setup(t)
	e.exec(`UPDATE subscription SET limits = '{"maxProducts": 10, "maxProductPhotos": 10, "maxWhatsApp": 1}' WHERE tenant_id = $1::uuid`, e.ids["a"])
	e.wa.keep = true
	owner := e.login("a@exemplo.test")
	var wg sync.WaitGroup
	codes := make(chan int, 6)
	for range 6 {
		wg.Go(func() { codes <- e.do("POST", "/api/v1/shop/whatsapp/connections", `{"label":"Balcão"}`, owner).Code })
	}
	wg.Wait()
	close(codes)
	got := map[int]int{}
	for c := range codes {
		got[c]++
	}
	if got[http.StatusCreated] != 1 || got[http.StatusConflict] != 5 {
		t.Fatalf("answers: %v", got)
	}
}
