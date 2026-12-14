package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

func TestShopPreview(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 3)
	// Something only in the draft.
	doc := reviewed(t)
	for _, options := range doc.Options {
		options[0].Name = "Nome ainda em rascunho"
		break
	}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": doc}, a, 200)

	w := e.do("POST", "/api/v1/shop/preview", "", a)
	var out struct{ URL string }
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil || !strings.Contains(out.URL, "#") {
		t.Fatalf("preview: %d %s", w.Code, w.Body)
	}
	_, token, _ := strings.Cut(out.URL, "#")
	opened, _, cookies := e.open(token)
	if opened != http.StatusOK {
		t.Fatalf("open: %d", opened)
	}
	preview := cookies[0]
	if body := e.do("GET", "/api/v1/public/me", "", preview).Body.String(); !strings.Contains(body, `"preview":true`) {
		t.Errorf("me: %s", body)
	}
	if body := e.do("GET", "/api/v1/public/catalog", "", preview).Body.String(); !strings.Contains(body, "Nome ainda em rascunho") {
		t.Error("the preview does not show the draft")
	}
	customer := e.customerOf("a", ana)
	if body := e.do("GET", "/api/v1/public/catalog", "", customer).Body.String(); strings.Contains(body, "Nome ainda em rascunho") {
		t.Error("a customer sees the draft")
	}

	// Nothing sent from the preview becomes an order.
	days := e.days(preview, cakeQuery(oneTier)).Days
	if len(days) == 0 {
		t.Fatal("no days in the preview")
	}
	code, reply := e.submit(preview, key1, orderBody(days[0], 0, ""))
	if code != 409 || reply.Code != "PREVIEW" {
		t.Errorf("submit: %d %+v", code, reply)
	}
	if code, reply := e.reserve(preview, key2, "x", 1, 0); code != 409 || reply.Code != "PREVIEW" {
		t.Errorf("reserve: %d %+v", code, reply)
	}
	if w := e.do("GET", "/api/v1/shop/links", "", a); strings.Contains(w.Body.String(), "+999") {
		t.Errorf("the preview is listed as a customer: %s", w.Body)
	}
}
