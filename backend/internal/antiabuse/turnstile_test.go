package antiabuse

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestTurnstile(t *testing.T) {
	used := map[string]bool{}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token := r.FormValue("response")
		ok := r.FormValue("secret") == "s" && token != "bad" && !used[token]
		used[token] = true
		if ok {
			_, _ = w.Write([]byte(`{"success":true,"action":"signup","hostname":"example.test"}`))
		} else {
			_, _ = w.Write([]byte(`{"success":false}`))
		}
	}))
	v := New("site", "s", srv.URL)
	v.host = "example.test"
	ctx := context.Background()
	if err := v.Verify(ctx, "a", "signup", ""); err != nil {
		t.Fatal(err)
	}
	for _, c := range [][2]string{{"a", "signup"}, {"bad", "signup"}, {"", "signup"}, {"b", "login"}} {
		if err := v.Verify(ctx, c[0], c[1], ""); !errors.Is(err, ErrRefused) {
			t.Errorf("%v: %v", c, err)
		}
	}
	srv.Close()
	if err := v.Verify(ctx, "c", "signup", ""); !errors.Is(err, ErrUnavailable) {
		t.Error(err)
	}
	var off *Turnstile
	if off.Verify(ctx, "", "signup", "") != nil {
		t.Error("not configured")
	}
}
