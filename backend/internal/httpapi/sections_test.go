package httpapi_test

import (
	"net/http"
	"testing"
)

// The side menu links only to the pages that open for who is signed in.
func TestTheMenuOnlyNamesPagesThatOpen(t *testing.T) {
	for _, name := range []string{"PROTECT", "GROWTH", "RFQ"} {
		t.Setenv("MC_FEATURE_"+name, "")
	}
	e := setup(t)
	owner, desk := e.login("a@exemplo.test"), e.login("atendente@exemplo.test")
	sections := func(c *http.Cookie) string {
		t.Helper()
		w := e.do("GET", "/api/v1/shop/sections", "", c)
		if w.Code != http.StatusOK {
			t.Fatalf("%d %s", w.Code, w.Body)
		}
		return w.Body.String()
	}
	if got := sections(owner); got != `{"sections":[]}`+"\n" {
		t.Errorf("all off: %s", got)
	}
	for _, name := range []string{"PROTECT", "GROWTH", "RFQ"} {
		t.Setenv("MC_FEATURE_"+name, "on")
	}
	if got := sections(owner); got != `{"sections":["kitchen","campaigns","quotes"]}`+"\n" {
		t.Errorf("owner: %s", got)
	}
	if got := sections(desk); got != `{"sections":[]}`+"\n" {
		t.Errorf("desk: %s", got)
	}
	e.exec(`INSERT INTO platform_switch (feature, off) VALUES ('growth', true)`)
	if got := sections(owner); got != `{"sections":["kitchen","quotes"]}`+"\n" {
		t.Errorf("switched off: %s", got)
	}
}
