package httpapi_test

import (
	"context"
	"criedoseujeito/api/internal/reputation"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"regexp"
	"rsc.io/qr"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/mailer"
	"criedoseujeito/api/internal/safety"
)

func (e *env) code(to string) string {
	e.t.Helper()
	body, err := os.ReadFile(mailer.Path(e.mail, to))
	if err != nil {
		e.t.Fatal(err)
	}
	return regexp.MustCompile(`é (\d{6})`).FindStringSubmatch(string(body))[1]
}

func (e *env) want(status int, method, path, body string, c *http.Cookie) string {
	e.t.Helper()
	w := e.do(method, path, body, c)
	if w.Code != status {
		e.t.Fatalf("%s %s %s: %d %s", method, path, body, w.Code, w.Body)
	}
	return w.Body.String()
}

// confirmedOrder makes an order of a customer of shop A and has the shop accept it.
func (e *env) confirmedOrder(owner *http.Cookie, phone, key string) (customer *http.Cookie, id, protocol string) {
	e.t.Helper()
	customer = e.customerOf("a", phone)
	total, ceiling := e.price(customer)
	day := e.days(customer, cakeQuery(oneTier)).Days[0]
	body := strings.Replace(orderBody(day, total, ""), fmt.Sprintf(`"ceilingCents":%d`, total*11/10), fmt.Sprintf(`"ceilingCents":%d`, ceiling), 1)
	code, out := e.submit(customer, key, body)
	if code != http.StatusCreated {
		e.t.Fatalf("submit: %d %+v", code, out)
	}
	if err := e.admin.QueryRow(context.Background(), `SELECT id::text FROM customer_order WHERE protocol = $1`, out.Protocol).Scan(&id); err != nil {
		e.t.Fatal(err)
	}
	e.want(200, "POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true}`, owner)
	return customer, id, out.Protocol
}

func TestDeliveryIsWhatTheCustomerSays(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	e.publish(a, 6)
	customer, id, protocol := e.confirmedOrder(a, ana, key1)
	base := "/api/v1/public/orders/" + protocol

	// Nothing to answer before the shop says it delivered (the day has not come).
	e.want(409, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, customer)
	// Another shop cannot declare it; another customer cannot see it.
	e.want(404, "POST", "/api/v1/shop/orders/"+id+"/delivered", "", b)
	e.want(204, "POST", "/api/v1/shop/orders/"+id+"/delivered", "", a)
	e.want(204, "POST", "/api/v1/shop/orders/"+id+"/delivered", "", a)
	other := e.customerOf("a", "+5581911112222")
	e.want(404, "GET", base+"/feedback", "", other)
	e.want(404, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, other)
	e.want(404, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, nil)
	// The shop's session answers for no one.
	e.want(404, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, a)
	// A review needs an answer first.
	e.want(409, "POST", base+"/reviews", `{"rating":5,"name":"Ana"}`, customer)

	// The shop's own contact cannot confirm.
	e.want(400, "POST", base+"/delivery/code", `{"contact":"a@exemplo.test"}`, customer)
	e.want(204, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, customer)
	collect := func() (verified, eligible int) {
		a, err := safety.Assess(context.Background(), e.pool, e.ids["a"])
		if err != nil {
			t.Fatal(err)
		}
		for _, s := range a.Confidence {
			if s.ID == "entregas.confirmadas" {
				verified = s.Points
			}
		}
		return verified, len(a.Missing)
	}
	if v, _ := collect(); v != 0 {
		t.Fatal("a link alone, which the shop can have, counted as confirmed")
	}
	// The same answer with a code at the customer's own contact is stronger.
	e.want(204, "POST", base+"/delivery/code", `{"contact":"cliente@exemplo.test"}`, customer)
	code := e.code("cliente@exemplo.test")
	wrong := "000000"
	if code == wrong {
		wrong = "000001"
	}
	e.want(400, "POST", base+"/delivery", `{"answer":"RECEIVED","contact":"cliente@exemplo.test","code":"`+wrong+`"}`, customer)
	e.want(204, "POST", base+"/delivery", `{"answer":"RECEIVED","contact":"cliente@exemplo.test","code":"`+code+`"}`, customer)
	if v, _ := collect(); v != 1 {
		t.Fatalf("confirmed delivery: %d", v)
	}
	// Final: it does not turn into non-receipt, and asking again changes nothing.
	e.want(409, "POST", base+"/delivery", `{"answer":"NOT_RECEIVED"}`, customer)
	e.want(204, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, customer)
	if got := e.want(200, "GET", "/api/v1/shop/deliveries", "", a); !strings.Contains(got, `"answer":"RECEIVED"`) || !strings.Contains(got, `"declaredAt":"`) {
		t.Fatal(got)
	}

	// Reviews of the shop and of the product, once each, correctable once.
	e.want(201, "POST", base+"/reviews", `{"rating":5,"comment":"Lindo <script>alert(1)</script>","name":"Ana C."}`, customer)
	e.want(201, "POST", base+"/reviews", `{"item":0,"rating":4,"comment":"Gostoso","name":"Ana C.","aspects":{"quality":5}}`, customer)
	e.want(201, "POST", base+"/reviews", `{"rating":4,"comment":"Muito bom","name":"Ana C."}`, customer)
	e.want(409, "POST", base+"/reviews", `{"rating":1,"name":"Ana C."}`, customer)
	e.want(404, "POST", base+"/reviews", `{"item":9,"rating":4,"name":"Ana"}`, customer)
	e.want(400, "POST", base+"/reviews", `{"rating":9,"name":"Ana"}`, customer)

	var page struct {
		Summary struct {
			Count, Linked, External any
		}
		Reviews []struct {
			ID, Origin, Comment, Status, ProductID, Reply string
			Verified                                      bool
		}
	}
	read := func(query string) {
		page.Reviews = nil
		if err := json.Unmarshal([]byte(e.want(200, "GET", "/api/v1/public/shops/loja-a/reputation"+query, "", nil)), &page); err != nil {
			t.Fatal(err)
		}
	}
	read("")
	if len(page.Reviews) != 1 || !page.Reviews[0].Verified || page.Reviews[0].Status != "" || page.Reviews[0].Comment != "Muito bom" {
		t.Fatalf("%+v", page.Reviews)
	}
	shopReview := page.Reviews[0].ID
	read("?filter=external")
	if len(page.Reviews) != 0 {
		t.Fatal("linked review in the external filter")
	}

	// The shop answers, but never changes or removes; another shop can do nothing.
	e.want(204, "PUT", "/api/v1/shop/reputation/"+shopReview+"/reply", `{"text":"Obrigada!"}`, a)
	e.want(404, "PUT", "/api/v1/shop/reputation/"+shopReview+"/reply", `{"text":"x"}`, b)
	e.want(404, "POST", "/api/v1/shop/reputation/"+shopReview+"/report", `{"reason":"FALSO"}`, b)
	e.want(204, "POST", "/api/v1/shop/reputation/"+shopReview+"/report", `{"reason":"FALSO","detail":"x"}`, a)
	read("")
	if len(page.Reviews) != 1 || page.Reviews[0].Reply != "Obrigada!" {
		t.Fatalf("a report alone takes nothing down: %+v", page.Reviews)
	}
	if e.count(`SELECT count(*) FROM trust_case WHERE kind = 'REVIEW'`) != 1 {
		t.Fatal("no case for the report")
	}
	if got := e.want(200, "GET", "/api/v1/shop/reputation", "", a); !strings.Contains(got, `"movement"`) || !strings.Contains(got, `"reports":1`) {
		t.Fatal(got)
	}
	if got := e.want(200, "GET", "/api/v1/shop/reputation", "", b); strings.Contains(got, shopReview) {
		t.Fatal("another shop's review")
	}
	w := e.do("GET", "/api/v1/shop/reputation/qr", "", a)
	if w.Code != 200 || w.Header().Get("Content-Type") != "image/png" || !strings.HasPrefix(w.Body.String(), "\x89PNG") {
		t.Fatal("qr", w.Code)
	}
}

func TestNotReceivedMayStillArrive(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	customer, id, protocol := e.confirmedOrder(a, ana, key1)
	e.want(204, "POST", "/api/v1/shop/orders/"+id+"/delivered", "", a)
	base := "/api/v1/public/orders/" + protocol
	e.want(204, "POST", base+"/delivery", `{"answer":"NOT_RECEIVED","comment":"não chegou"}`, customer)
	e.want(409, "POST", base+"/reviews", `{"rating":1,"name":"Ana"}`, customer)
	e.want(204, "POST", base+"/delivery", `{"answer":"RECEIVED"}`, customer)
}

func TestAnExternalReviewIsLabelledAndNeedsAContact(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	base := "/api/v1/public/shops/loja-a"
	e.want(400, "POST", base+"/reviews/code", `{"contact":"a@exemplo.test"}`, nil) // the shop's own
	e.want(400, "POST", base+"/reviews/code", `{"contact":"nada"}`, nil)
	e.want(204, "POST", base+"/reviews/code", `{"contact":"Maria+loja@exemplo.test"}`, nil)
	code := e.code("maria@exemplo.test")
	body := func(code, comment string) string {
		return `{"contact":"maria@exemplo.test","code":"` + code + `","channel":"PRESENCIAL","rating":5,"comment":"` + comment + `","name":"Maria"}`
	}
	wrong := "000000"
	if code == wrong {
		wrong = "000001"
	}
	e.want(400, "POST", base+"/reviews", body(wrong, "ok"), nil)
	out := e.want(201, "POST", base+"/reviews", body(code, "Comprei no balcão"), nil)
	if !strings.Contains(out, `"origin":"EXTERNAL"`) {
		t.Fatal(out)
	}
	e.want(400, "POST", base+"/reviews", body(code, "de novo"), nil) // the code serves once
	got := e.want(200, "GET", base+"/reputation?filter=external", "", nil)
	if !strings.Contains(got, `"external":{"count":1,"average":5}`) || !strings.Contains(got, `"linked":{"count":0`) || strings.Contains(got, "maria@") {
		t.Fatal(got)
	}
	// A comment with a phone or a link waits for a person.
	e.want(204, "POST", base+"/reviews/code", `{"contact":"joao@exemplo.test"}`, nil)
	out = e.want(201, "POST", base+"/reviews", `{"contact":"joao@exemplo.test","code":"`+e.code("joao@exemplo.test")+`","channel":"REDES","rating":1,"comment":"chame 67 99999-0000","name":"João"}`, nil)
	if !strings.Contains(out, `"status":"PENDING"`) {
		t.Fatal(out)
	}
	_ = a
}

func TestAShopCanBeReportedAndFollowed(t *testing.T) {
	e := setup(t)
	base := "/api/v1/public/shops/loja-a/complaints"
	e.want(400, "POST", base, `{"reason":"OUTRO","detail":"curto"}`, nil)
	var out struct{ Code string }
	if err := json.Unmarshal([]byte(e.want(201, "POST", base, `{"reason":"NAO_ENTREGOU","detail":"Paguei e não recebi a encomenda.","contact":"eu@exemplo.test"}`, nil)), &out); err != nil || len(out.Code) != 12 {
		t.Fatal(out, err)
	}
	if got := e.want(200, "POST", base+"/status", `{"code":"`+out.Code+`"}`, nil); !strings.Contains(got, `"status":"OPEN"`) {
		t.Fatal(got)
	}
	e.want(404, "POST", "/api/v1/public/shops/loja-b/complaints/status", `{"code":"`+out.Code+`"}`, nil)
	for range 2 {
		e.want(201, "POST", base, `{"reason":"OUTRO","detail":"Mais um relato de teste aqui."}`, nil)
	}
	e.want(429, "POST", base, `{"reason":"OUTRO","detail":"Mais um relato de teste aqui."}`, nil)
	// Visits are counted by the day, with no address kept; a report alone suspends nothing.
	e.want(200, "GET", "/api/v1/public/shops/loja-a", "", nil)
	if e.count(`SELECT count(*) FROM shop_visitor`) != 1 || e.count(`SELECT count(*) FROM tenant WHERE blocked`) != 0 {
		t.Fatal("visit or suspension")
	}
	done, err := safety.Process(context.Background(), e.pool, 10)
	if err != nil || done != 1 || e.count(`SELECT count(*) FROM trust_snapshot`) != 1 || e.count(`SELECT count(*) FROM trust_event WHERE processed_at IS NULL`) != 0 {
		t.Fatal(done, err)
	}
	if done, _ = safety.Process(context.Background(), e.pool, 10); done != 0 {
		t.Fatal("processed twice")
	}
}

// A shop taken off the air does not take the customer's orders with it, nor their voice.
func TestCustomerKeepsOrdersWhenShopIsOff(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.publish(a, 6)
	customer, id, protocol := e.confirmedOrder(a, ana, key1)
	e.want(204, "POST", "/api/v1/shop/orders/"+id+"/delivered", "", a)
	e.exec(`UPDATE tenant SET blocked = true WHERE id = $1`, e.ids["a"])
	e.want(404, "GET", "/api/v1/public/catalog", "", customer) // nothing is sold
	// The shop still manages what it has, and can contest.
	e.want(200, "GET", "/api/v1/shop/orders", "", a)
	e.want(400, "POST", "/api/v1/shop/publication/contest", `{"message":"curta"}`, a)
	e.want(204, "POST", "/api/v1/shop/publication/contest", `{"message":"A entrega foi feita, tenho o comprovante."}`, a)
	base := "/api/v1/public/orders/" + protocol
	if got := e.want(200, "GET", "/api/v1/public/orders", "", customer); !strings.Contains(got, protocol) {
		t.Fatal(got)
	}
	e.want(204, "POST", base+"/delivery", `{"answer":"NOT_RECEIVED"}`, customer)
	e.want(400, "POST", base+"/complaint", `{"reason":"NAO_ENTREGOU","detail":"curto"}`, customer)
	e.want(404, "POST", base+"/complaint", `{"reason":"NAO_ENTREGOU","detail":"Paguei e nada chegou."}`, nil)
	e.want(204, "POST", base+"/complaint", `{"reason":"NAO_ENTREGOU","detail":"Paguei e nada chegou."}`, customer)
	if got := e.want(200, "GET", base+"/feedback", "", customer); !strings.Contains(got, `"status":"OPEN"`) {
		t.Fatal(got)
	}
}

// The code of the outside review is the real address of the shop, and the panel's filters narrow the list.
func TestReviewCodeAndPanelFilters(t *testing.T) {
	t.Setenv("MC_PUBLIC_URL", "https://bolos.example.test")
	e := setup(t)
	a := e.login("a@exemplo.test")
	for i, rating := range []int{5, 2} {
		e.exec(`INSERT INTO review (tenant_id, scope, origin, rating, display_name, status, comment, contact_mac, channel) VALUES ($1, 'SHOP', 'EXTERNAL', $2, 'Ana', 'PUBLISHED', $3, $4, 'OUTRO')`,
			e.ids["a"], rating, fmt.Sprint("nota", i), []byte{byte(i)})
	}
	if got := e.want(200, "GET", "/api/v1/shop/reputation?rating=2", "", a); strings.Contains(got, "nota0") || !strings.Contains(got, "nota1") || !strings.Contains(got, `"waiting":2`) {
		t.Fatal(got)
	}
	want, err := qr.Encode("https://bolos.example.test/loja-a#avaliar", qr.M)
	if err != nil {
		t.Fatal(err)
	}
	want.Scale = 8
	got := e.want(200, "GET", "/api/v1/shop/reputation/qr", "", a)
	if got != string(want.PNG()) {
		t.Fatal("the code is not of the shop's review address")
	}
}

// With a reasonable volume the public list stays one page, and answers quickly.
func TestReputationWithVolume(t *testing.T) {
	e := setup(t)
	e.exec(`INSERT INTO review (tenant_id, scope, origin, rating, display_name, status, comment, contact_mac, channel)
		SELECT $1, 'SHOP', 'EXTERNAL', 1 + n % 5, 'Ana', 'PUBLISHED', 'comentário', sha256(n::text::bytea), 'OUTRO' FROM generate_series(1, 3000) n`, e.ids["a"])
	start := time.Now()
	got := e.want(200, "GET", "/api/v1/public/shops/loja-a/reputation", "", nil)
	took := time.Since(start)
	t.Logf("3000 reviews: %s, %d bytes", took, len(got))
	if !strings.Contains(got, `"count":3000`) || !strings.Contains(got, `"more":true`) || strings.Count(got, `"comment"`) != reputation.PageSize || took > 2*time.Second {
		t.Fatal(took, len(got))
	}
}
