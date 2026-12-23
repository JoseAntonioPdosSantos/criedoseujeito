package web

import (
	"compress/gzip"
	"io"
	"net/http"
	"net/http/httptest"
	"regexp"
	"strings"
	"testing"
)

func TestCustomerPage(t *testing.T) {
	mux := http.NewServeMux()
	Register(mux, Areas...)
	get := func(path, encoding string) *httptest.ResponseRecorder {
		r := httptest.NewRequest("GET", path, nil)
		r.Header.Set("Accept-Encoding", encoding)
		w := httptest.NewRecorder()
		mux.ServeHTTP(w, r)
		return w
	}
	page := get("/loja/a", "")
	if page.Code != http.StatusOK || page.Header().Get("Cache-Control") != "" || page.Header().Get("Content-Security-Policy") == "" {
		t.Fatalf("page: %d %v", page.Code, page.Header())
	}
	files := regexp.MustCompile(`/assets/usuario/app/[^"]+`).FindAllString(page.Body.String(), -1)
	if len(files) != 2 {
		t.Fatalf("the page should load one script and one style sheet, got %v", files)
	}
	for _, path := range files {
		w := get(path, "gzip, br")
		if w.Code != http.StatusOK || w.Header().Get("Content-Encoding") != "gzip" ||
			!strings.Contains(w.Header().Get("Cache-Control"), "immutable") {
			t.Fatalf("%s: %d %v", path, w.Code, w.Header())
		}
		zr, err := gzip.NewReader(w.Body)
		if err != nil {
			t.Fatal(err)
		}
		packed, err := io.ReadAll(zr)
		if err != nil || string(packed) != get(path, "").Body.String() {
			t.Fatalf("%s: compressed body differs", path)
		}
	}
}
