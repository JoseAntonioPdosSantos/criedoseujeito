package httpapi_test

import (
	"encoding/json"
	"fmt"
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

	// Sending from the preview answers like a real order, and keeps nothing. The
	// order is checked against the draft, which is what the preview shows.
	days := e.days(preview, cakeQuery(oneTier)).Days
	if len(days) == 0 {
		t.Fatal("no days in the preview")
	}
	var quote struct {
		Version int
		Cart    struct{ TotalCents, CeilingCents int64 }
	}
	w = e.do("POST", "/api/v1/public/price-preview", cakeQuery(oneTier), preview)
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &quote) != nil {
		t.Fatalf("price: %d %s", w.Code, w.Body)
	}
	var shown struct{ Version int }
	json.Unmarshal(e.do("GET", "/api/v1/public/catalog", "", preview).Body.Bytes(), &shown)
	body := strings.NewReplacer(
		`"catalogVersion":1`, fmt.Sprintf(`"catalogVersion":%d`, shown.Version),
		fmt.Sprintf(`"ceilingCents":%d`, quote.Cart.TotalCents*11/10), fmt.Sprintf(`"ceilingCents":%d`, quote.Cart.CeilingCents),
	).Replace(orderBody(days[0], quote.Cart.TotalCents, ""))
	w = e.do("POST", "/api/v1/public/orders", body, preview, "Idempotency-Key", key1)
	var sent struct {
		Protocol, Status, Message string
		Simulated                 bool
	}
	if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &sent) != nil || !sent.Simulated || sent.Status != "ENVIADO" || !strings.Contains(sent.Message, "PRÉVIA") {
		t.Fatalf("simulated order: %d %s", w.Code, w.Body)
	}
	// A mistake is still pointed out, as to a customer.
	wrong := strings.Replace(body, `"accepted":true`, `"accepted":false`, 1)
	if code, reply := e.submit(preview, key2, wrong); code != 422 {
		t.Errorf("not accepted: %d %+v", code, reply)
	}

	// The same for what is ready today: the stock is not touched.
	item := e.ready("POST", "/api/v1/shop/ready/items",
		`{"name":"Bolo do dia","priceCents":6000,"contains":["gluten"],"mayContain":[],"reviewed":true}`, a, 200).Items[0].ID
	e.ready("POST", "/api/v1/shop/ready/stock", fmt.Sprintf(`{"itemId":"%s","delta":1}`, item), a, 200)
	e.ready("PUT", "/api/v1/shop/ready/day", `{"open":true,"closes":"23:59","holdMinutes":60}`, a, 200)
	for range 2 { // the only one is still there the second time
		if code, reply := e.reserve(preview, key2, item, 1, 6000); code != 200 || reply.Protocol != "PRÉVIA" {
			t.Errorf("simulated reservation: %d %+v", code, reply)
		}
	}
	if got := e.ready("GET", "/api/v1/public/ready", "", customer, 200); len(got.Items) != 1 || got.Items[0].Left != 1 {
		t.Errorf("the preview took from the stock: %+v", got)
	}

	if w := e.do("GET", "/api/v1/shop/orders", "", a); strings.Contains(w.Body.String(), "protocol") {
		t.Errorf("the preview left an order: %s", w.Body)
	}
	if w := e.do("GET", "/api/v1/shop/links", "", a); strings.Contains(w.Body.String(), "+999") {
		t.Errorf("the preview is listed as a customer: %s", w.Body)
	}
}
