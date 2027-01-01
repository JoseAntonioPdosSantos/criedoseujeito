package cdsj

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"testing"
	"time"
)

// The same vector is checked by the server (backend/internal/connect) and the TypeScript kit.
func TestTheSharedVector(t *testing.T) {
	body, err := os.ReadFile("../testdata/body.json")
	if err != nil {
		t.Fatal(err)
	}
	header, err := os.ReadFile("../testdata/signature.txt")
	if err != nil {
		t.Fatal(err)
	}
	now := time.Unix(1_800_000_000, 0)
	e, err := Event(string(header), body, "whsec_exemplo", now)
	if err != nil || e.Type != "order.confirmed" || e.Data.Protocol != "ABC123" {
		t.Fatalf("%+v %v", e, err)
	}
	if _, err := Event(string(header), body, "outro", now); err != ErrSignature {
		t.Error("wrong secret accepted")
	}
	if _, err := Event(string(header), body, "whsec_exemplo", now.Add(time.Hour)); err != ErrSignature {
		t.Error("old notice accepted")
	}
}

func TestSearch(t *testing.T) {
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/api/v1/public/discover" || r.URL.Query().Get("cidade") != "Aracaju" {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		_, _ = w.Write([]byte(`{"criterios":"c","resultados":[],"total":0}`))
	}))
	defer srv.Close()
	if p, err := Search(context.Background(), srv.Client(), srv.URL, url.Values{"cidade": {"Aracaju"}}); err != nil || p.Criteria != "c" {
		t.Errorf("%+v %v", p, err)
	}
	if _, err := Search(context.Background(), srv.Client(), srv.URL, nil); err == nil {
		t.Error("an error answer passed")
	}
}
