package httpapi_test

import (
	"bytes"
	"encoding/json"
	"fmt"
	"image"
	"image/color"
	"image/png"
	"net/http"
	"strings"
	"testing"
)

func picture(t *testing.T, w, h int) string {
	t.Helper()
	img := image.NewNRGBA(image.Rect(0, 0, w, h))
	for y := 0; y < h; y += 7 {
		for x := 0; x < w; x++ {
			img.Set(x, y, color.NRGBA{200, 60, 90, 255})
		}
	}
	var b bytes.Buffer
	if err := png.Encode(&b, img); err != nil {
		t.Fatal(err)
	}
	return b.String()
}

func TestReferencePhotos(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 6)
	customer, stranger := e.customerOf("a", ana), e.customerOf("a", "+5581911112222")
	total, ceiling := e.price(customer)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	order := func(extra string) string {
		return strings.Replace(orderBody(day, total, extra), fmt.Sprintf(`"ceilingCents":%d`, total*11/10),
			fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
	}
	upload := func(c *http.Cookie, data string) (int, string, string) {
		w := e.do("POST", "/api/v1/public/photos", data, c)
		var out struct{ ID, Code string }
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		return w.Code, out.ID, out.Code
	}

	// Only a customer with a link sends pictures, and only real pictures.
	if code, _, _ := upload(nil, picture(t, 50, 50)); code != 404 { // same answer as any dead link
		t.Errorf("without a link: %d", code)
	}
	for name, data := range map[string]string{"text": "olá", "html": "<script>alert(1)</script>", "empty": ""} {
		if code, _, c := upload(customer, data); code != 422 || c != "INVALID_IMAGE" {
			t.Errorf("%s: %d %s", name, code, c)
		}
	}
	if code, _, c := upload(customer, strings.Repeat("x", 9<<20)); code != 413 || c != "TOO_LARGE" {
		t.Errorf("too large: %d %s", code, c)
	}

	var ids []string
	for i := 0; i < 3; i++ {
		code, id, _ := upload(customer, picture(t, 2400, 1200))
		if code != 201 || id == "" {
			t.Fatalf("upload %d: %d", i, code)
		}
		ids = append(ids, id)
	}
	if code, _, c := upload(customer, picture(t, 50, 50)); code != 409 || c != "TOO_MANY_PHOTOS" {
		t.Errorf("fourth picture: %d %s", code, c)
	}

	// A picture is the sender's alone: others cannot attach or remove it.
	if _, out := e.submit(stranger, key1, order(`,"photoIds":["`+ids[0]+`"]`)); out.Code != "VALIDATION_ERROR" {
		t.Errorf("another link's picture: %+v", out)
	}
	if w := e.do("DELETE", "/api/v1/public/photos/"+ids[2], "", stranger); w.Code != 404 {
		t.Errorf("removing another's picture: %d", w.Code)
	}
	if _, out := e.submit(customer, key1, order(`,"photoIds":["`+ids[0]+`","`+ids[0]+`","`+ids[1]+`","`+ids[2]+`","x"]`)); out.Code != "VALIDATION_ERROR" {
		t.Errorf("unknown picture: %+v", out)
	}
	if w := e.do("DELETE", "/api/v1/public/photos/"+ids[2], "", customer); w.Code != 204 {
		t.Fatalf("remove: %d", w.Code)
	}

	code, sent := e.submit(customer, key2, order(`,"photoIds":["`+ids[0]+`","`+ids[1]+`"]`))
	if code != http.StatusCreated {
		t.Fatalf("order with pictures: %d %+v", code, sent)
	}
	// The same request again is the same order, pictures included.
	if code, _ := e.submit(customer, key2, order(`,"photoIds":["`+ids[0]+`","`+ids[1]+`"]`)); code != 200 {
		t.Errorf("repeat: %d", code)
	}
	// A picture belongs to one order only, and cannot be deleted afterwards.
	if _, out := e.submit(customer, key1, order(`,"photoIds":["`+ids[0]+`"]`)); out.Code != "VALIDATION_ERROR" {
		t.Errorf("picture used twice: %+v", out)
	}
	if w := e.do("DELETE", "/api/v1/public/photos/"+ids[0], "", customer); w.Code != 404 {
		t.Errorf("removing a sent picture: %d", w.Code)
	}
	if _, err := e.admin.Exec(t.Context(), `DELETE FROM order_photo WHERE order_id IS NOT NULL`); err == nil {
		t.Error("a sent picture could be deleted")
	}
	if _, err := e.admin.Exec(t.Context(), `UPDATE order_photo SET order_id = NULL`); err == nil {
		t.Error("a sent picture could be detached")
	}

	// The shop sees them; nobody else does.
	var list struct {
		Orders []struct {
			ID     string
			Photos []struct {
				ID            string
				Width, Height int
			}
		}
	}
	w := e.do("GET", "/api/v1/shop/orders", "", a)
	if json.Unmarshal(w.Body.Bytes(), &list) != nil || len(list.Orders) != 1 || len(list.Orders[0].Photos) != 2 {
		t.Fatalf("orders: %s", w.Body)
	}
	one, orderID := list.Orders[0].Photos[0], list.Orders[0].ID
	if one.Width != 1600 || one.Height != 800 {
		t.Errorf("stored size %dx%d", one.Width, one.Height)
	}
	path := "/api/v1/shop/orders/" + orderID + "/photos/" + one.ID
	img := e.do("GET", path, "", a)
	if cfg, format, err := image.DecodeConfig(img.Body); err != nil || format != "jpeg" || cfg.Width != 1600 {
		t.Errorf("image: %d %v %s", img.Code, err, format)
	}
	if h := img.Header(); h.Get("Content-Type") != "image/jpeg" || h.Get("X-Content-Type-Options") != "nosniff" ||
		!strings.Contains(h.Get("Cache-Control"), "private") {
		t.Errorf("headers: %v", h)
	}
	if w := e.do("GET", path, "", b); w.Code != 404 {
		t.Errorf("shop B opens shop A's picture: %d", w.Code)
	}
	if w := e.do("GET", path, "", nil); w.Code != 401 {
		t.Errorf("no session: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/orders/"+orderID+"/photos/"+ids[2], "", a); w.Code != 404 {
		t.Errorf("removed picture: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/orders/"+orderID+"/photos/..%2F..%2Fx", "", a); w.Code != 404 {
		t.Errorf("odd name: %d", w.Code)
	}
}
