package httpapi_test

import (
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/retention"
)

func (e *env) files() int {
	n := 0
	_ = filepath.WalkDir(e.dir, func(_ string, d fs.DirEntry, _ error) error {
		if d != nil && !d.IsDir() && strings.HasSuffix(d.Name(), ".jpg") {
			n++
		}
		return nil
	})
	return n
}

type orderView struct {
	ID, Protocol, Status string
	Erased               bool
	Contact              struct{ Name, Phone, CakeMessage, Notes, Address string }
	Photos               []struct{ ID string }
	Snapshot             struct {
		Items []struct{ Label, Value string }
	}
}

func (e *env) orders(c *http.Cookie) map[string]orderView {
	e.t.Helper()
	var list struct{ Orders []orderView }
	w := e.do("GET", "/api/v1/shop/orders", "", c)
	if json.Unmarshal(w.Body.Bytes(), &list) != nil || w.Code != 200 {
		e.t.Fatalf("orders: %d %s", w.Code, w.Body)
	}
	out := map[string]orderView{}
	for _, o := range list.Orders {
		out[o.Protocol] = o
	}
	return out
}

// place sends an order with one picture for the customer and returns it.
func (e *env) place(c *http.Cookie, key string, day string) orderReply {
	e.t.Helper()
	total, ceiling := e.price(c)
	w := e.do("POST", "/api/v1/public/photos", picture(e.t, 80, 60), c)
	var photo struct{ ID string }
	if w.Code != 201 || json.Unmarshal(w.Body.Bytes(), &photo) != nil {
		e.t.Fatalf("photo: %d %s", w.Code, w.Body)
	}
	body := strings.Replace(orderBody(day, total, `,"photoIds":["`+photo.ID+`"]`),
		fmt.Sprintf(`"ceilingCents":%d`, total*11/10), fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
	code, out := e.submit(c, key, body)
	if code != http.StatusCreated {
		e.t.Fatalf("order: %d %+v", code, out)
	}
	return out
}

func (e *env) decide(c *http.Cookie, id, action string) {
	e.t.Helper()
	if w := e.do("POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"`+action+`"}`, c); w.Code != 200 {
		e.t.Fatalf("%s: %d %s", action, w.Code, w.Body)
	}
}

func TestErasingACustomer(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	attendant := e.login("atendente@exemplo.test")
	e.publish(a, 6)
	customer := e.customerOf("a", ana)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	sent := e.place(customer, key1, day)
	if e.files() != 1 {
		t.Fatalf("%d files", e.files())
	}

	var listed struct {
		Items []struct {
			ID, Phone string
			ErasedAt  *time.Time
		}
	}
	_ = json.Unmarshal(e.do("GET", "/api/v1/shop/links", "", a).Body.Bytes(), &listed)
	links := listed.Items
	if len(links) != 1 || links[0].Phone != ana {
		t.Fatalf("links: %+v", links)
	}
	erase := func(c *http.Cookie, id string) *struct {
		Code   int
		Report retention.Report
		Body   string
	} {
		w := e.do("POST", "/api/v1/shop/links/"+id+"/erase", "", c)
		out := &struct {
			Code   int
			Report retention.Report
			Body   string
		}{Code: w.Code, Body: w.Body.String()}
		_ = json.Unmarshal(w.Body.Bytes(), &out.Report)
		return out
	}

	// Only the owner, only of their own shop, and not while an order is served.
	if got := erase(attendant, links[0].ID); got.Code != 403 {
		t.Errorf("attendant: %d", got.Code)
	}
	if got := erase(b, links[0].ID); got.Code != 404 {
		t.Errorf("another shop's owner: %d", got.Code)
	}
	if got := erase(a, links[0].ID); got.Code != 409 || !strings.Contains(got.Body, "CUSTOMER_HAS_ORDERS") {
		t.Errorf("order waiting: %d %s", got.Code, got.Body)
	}
	e.decide(a, orderOf(e, a, sent.Protocol).ID, "confirm")
	if got := erase(a, links[0].ID); got.Code != 409 {
		t.Errorf("confirmed order for a future day: %d", got.Code)
	}
	e.decide(a, orderOf(e, a, sent.Protocol).ID, "cancel")
	if e.files() != 1 || !e.hasContact(ana) {
		t.Fatal("erased too early")
	}

	got := erase(a, links[0].ID)
	if got.Code != 200 || got.Report != (retention.Report{Orders: 1, Photos: 1, Links: 1}) {
		t.Fatalf("erase: %d %s", got.Code, got.Body)
	}
	order := orderOf(e, a, sent.Protocol)
	if !order.Erased || order.Contact.Name != "" || order.Contact.Phone != "" || order.Contact.CakeMessage != "" ||
		len(order.Photos) != 0 || order.Status != "CANCELADO" || len(order.Snapshot.Items) < 4 {
		t.Errorf("order after erasing: %+v", order)
	}
	if e.files() != 0 {
		t.Errorf("%d pictures left on disk", e.files())
	}
	if e.hasContact(ana) {
		t.Error("the conversation state of the number is still there")
	}
	var token []byte
	var phone string
	if err := e.admin.QueryRow(t.Context(), `SELECT token_enc, phone FROM customer_link`).Scan(&token, &phone); err != nil || len(token) != 0 || strings.Contains(phone, "+55") {
		t.Errorf("link after erasing: %q %q %v", token, phone, err)
	}
	// The old link is dead, and doing it again changes nothing.
	if w := e.do("GET", "/api/v1/public/orders", "", customer); w.Code == 200 {
		t.Errorf("an erased link still works: %s", w.Body)
	}
	if again := erase(a, links[0].ID); again.Code != 200 || again.Report != (retention.Report{}) {
		t.Errorf("second time: %d %s", again.Code, again.Body)
	}
	// What was erased cannot be filled again, and the person can come back.
	if _, err := e.admin.Exec(t.Context(), `UPDATE order_pii SET contact_name = 'volta'`); err == nil {
		t.Error("personal data was written back")
	}
	if fresh := e.customerOf("a", ana); fresh == nil || fresh.Value == customer.Value {
		t.Error("the person could not get a new link")
	}
}

func orderOf(e *env, c *http.Cookie, protocol string) orderView {
	e.t.Helper()
	o, ok := e.orders(c)[protocol]
	if !ok {
		e.t.Fatalf("no order %s", protocol)
	}
	return o
}

func (e *env) hasContact(phone string) bool {
	var n int
	if err := e.admin.QueryRow(e.t.Context(), `SELECT count(*) FROM chat_contact WHERE phone = $1`, phone).Scan(&n); err != nil {
		e.t.Fatal(err)
	}
	return n > 0
}

func TestRetentionLimits(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	numbers := []string{"+5581911110001", "+5581911110002", "+5581911110003", "+5581911110004"}
	var protocols []string
	for i, n := range numbers {
		c := e.customerOf("a", n)
		day := e.days(c, cakeQuery(oneTier)).Days[0]
		protocols = append(protocols, e.place(c, fmt.Sprintf("chave-de-envio-%04d", i), day).Protocol)
	}
	idOf := func(i int) string { return orderOf(e, a, protocols[i]).ID }
	e.decide(a, idOf(0), "confirm") // the day passed long ago
	e.decide(a, idOf(1), "confirm") // the day passed recently
	e.decide(a, idOf(2), "refuse")  // answered long ago
	// order 3 stays waiting and fresh

	shift := func(sql string, args ...any) {
		e.exec(`ALTER TABLE customer_order DISABLE TRIGGER order_immutable`)
		e.exec(sql, args...)
		e.exec(`ALTER TABLE customer_order ENABLE TRIGGER order_immutable`)
	}
	today := time.Now()
	shift(`UPDATE customer_order SET day = $2::date WHERE id::text = $1`, idOf(0), today.AddDate(0, 0, -100).Format("2006-01-02"))
	shift(`UPDATE customer_order SET day = $2::date WHERE id::text = $1`, idOf(1), today.AddDate(0, 0, -10).Format("2006-01-02"))
	shift(`UPDATE customer_order SET decided_at = $2, hold_expires_at = $2 WHERE id::text = $1`, idOf(2), today.AddDate(0, 0, -40))
	// A conversation state and a session from long ago, and two stray files.
	e.exec(`INSERT INTO chat_contact (tenant_id, phone, updated_at) VALUES ($1, '+5581900009999', now() - interval '60 days')`, e.ids["a"])
	stale, fresh := "11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"
	for _, id := range []string{stale, fresh} {
		if err := e.store.Put(e.ids["a"], id, []byte("x")); err != nil {
			t.Fatal(err)
		}
	}
	old := time.Now().Add(-48 * time.Hour)
	if err := os.Chtimes(filepath.Join(e.dir, e.ids["a"], stale+".jpg"), old, old); err != nil {
		t.Fatal(err)
	}

	log := slog.New(slog.NewTextHandler(io.Discard, nil))
	if err := retention.Sweep(t.Context(), e.pool, e.store, log, time.Now()); err != nil {
		t.Fatal(err)
	}
	// The panel lists only recent days, so the old ones are read from the database.
	for i, want := range []bool{true, false, true, false} {
		var erased bool
		if err := e.admin.QueryRow(t.Context(), `
			SELECT p.erased_at IS NOT NULL FROM order_pii p JOIN customer_order o ON o.id = p.order_id WHERE o.protocol = $1`,
			protocols[i]).Scan(&erased); err != nil || erased != want {
			t.Errorf("order %d erased = %v, want %v (%v)", i, erased, want, err)
		}
	}
	got := e.orders(a)
	if o := got[protocols[2]]; o.Contact.Name != "" || len(o.Photos) != 0 || o.Status != "RECUSADO" || !o.Erased {
		t.Errorf("erased order: %+v", o)
	}
	if o := got[protocols[3]]; o.Contact.Name != "Ana" || len(o.Photos) != 1 {
		t.Errorf("order that stays: %+v", o)
	}
	if e.hasContact("+5581900009999") {
		t.Error("an old conversation state was kept")
	}
	// 2 pictures of orders that stay, the fresh stray file; not the old one.
	if _, err := os.Stat(filepath.Join(e.dir, e.ids["a"], stale+".jpg")); err == nil {
		t.Error("an old stray file was kept")
	}
	if _, err := os.Stat(filepath.Join(e.dir, e.ids["a"], fresh+".jpg")); err != nil {
		t.Error("a fresh file was deleted")
	}
	if e.files() != 3 {
		t.Errorf("%d files", e.files())
	}

	// Links nobody used for months go too, but not while their orders still hold data.
	e.exec(`UPDATE customer_link SET expires_at = now() - interval '200 days'`)
	if err := retention.Sweep(t.Context(), e.pool, e.store, log, time.Now()); err != nil {
		t.Fatal(err)
	}
	var erased int
	if err := e.admin.QueryRow(t.Context(), `SELECT count(*) FROM customer_link WHERE erased_at IS NOT NULL`).Scan(&erased); err != nil || erased != 2 {
		t.Errorf("%d links erased (want the 2 whose orders were erased): %v", erased, err)
	}
	var audits int
	_ = e.admin.QueryRow(t.Context(), `SELECT count(*) FROM audit_log WHERE action = 'RETENTION_SWEEP'`).Scan(&audits)
	if audits == 0 {
		t.Error("the sweep left no trace")
	}
}
