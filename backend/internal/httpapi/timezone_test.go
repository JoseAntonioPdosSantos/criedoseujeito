package httpapi_test

import "testing"

// Each person keeps their own time zone; a device only fills it when empty (decision 0039).
func TestEachPersonKeepsTheirOwnTimeZone(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	const path = "/api/v1/shop/me/timezone"
	save := func(body string, want int) string {
		t.Helper()
		w := e.do("PUT", path, body, a)
		if w.Code != want {
			t.Fatalf("%s: %d %s", body, w.Code, w.Body)
		}
		return w.Body.String()
	}
	save(`{"timezone":"America/Manaus","onlyIfUnset":true}`, 200)
	// Another device does not override it; the person does.
	if got := save(`{"timezone":"Europe/Lisbon","onlyIfUnset":true}`, 200); got != "{\"timezone\":\"America/Manaus\"}\n" {
		t.Errorf("a device overrode the choice: %s", got)
	}
	save(`{"timezone":"Europe/Lisbon"}`, 200)
	for _, bad := range []string{"", "Local", "Lua/Cratera"} {
		save(`{"timezone":"`+bad+`"}`, 400)
	}
	if e.count(`SELECT count(*) FROM app_user WHERE timezone = 'Europe/Lisbon' AND email = 'a@exemplo.test'`) != 1 {
		t.Error("the choice was not kept")
	}
	if e.count(`SELECT count(*) FROM app_user WHERE timezone <> ''`) != 1 {
		t.Error("someone else's zone changed")
	}
	if w := e.do("PUT", path, `{"timezone":"UTC"}`, nil); w.Code != 401 {
		t.Errorf("without a session: %d", w.Code)
	}
}
