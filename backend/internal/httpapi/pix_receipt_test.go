package httpapi_test

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

const pdf = "%PDF-1.4\ncomprovante"

func (c *commerce) receipt(shop, invoice, body string) *httptest.ResponseRecorder {
	return c.shopDo(shop, "POST", "/invoices/"+invoice+"/receipt", body)
}

func (c *commerce) queued() (id, status string) {
	c.t.Helper()
	var out struct {
		Receipts []struct{ ID, Status string } `json:"receipts"`
	}
	w := c.admin2("GET", "/receipts", "")
	if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil || len(out.Receipts) == 0 {
		c.t.Fatalf("queue: %d %s", w.Code, w.Body)
	}
	return out.Receipts[0].ID, out.Receipts[0].Status
}

// Decision 0055: the proof of a Pix gives the access at once; the platform confirms, warns or blocks afterwards.
func TestThePixReceiptGivesTheAccessAtOnce(t *testing.T) {
	c := shopping(t)
	c.settings(`{"paidContracting":true,"freePlan":"essential"}`)
	if w := c.ask("a", "pro", "MONTHLY"); w.Code != http.StatusOK {
		t.Fatalf("ask: %d %s", w.Code, w.Body)
	}
	invoice, _ := c.invoice("a")
	if w := c.receipt("a", invoice, pdf); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "PIX_OFF") {
		t.Fatalf("without a key: %d %s", w.Code, w.Body)
	}
	c.settings(`{"pixKey":"pix@exemplo.test","pixHolder":"Plataforma"}`)
	if w := c.receipt("a", invoice, "<html>"); w.Code != http.StatusUnprocessableEntity {
		t.Fatalf("not a receipt: %d %s", w.Code, w.Body)
	}
	// Another shop sends nothing to this charge.
	if w := c.receipt("b", invoice, pdf); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "NOT_FOUND") {
		t.Fatalf("another shop's charge: %d %s", w.Code, w.Body)
	}
	if w := c.receipt("a", invoice, pdf); w.Code != http.StatusNoContent {
		t.Fatalf("send: %d %s", w.Code, w.Body)
	}
	c.is("a", "Pro MONTHLY 1490 UPGRADED")
	if got := c.str(`SELECT status FROM invoice WHERE id = $1`, invoice); got != "OPEN" {
		t.Fatalf("the charge is %s before the check", got)
	}
	if w := c.receipt("a", invoice, pdf); w.Code != http.StatusConflict {
		t.Fatalf("a second while waiting: %d", w.Code)
	}

	id, _ := c.queued()
	file := c.admin2("GET", "/receipts/"+id+"/file", "")
	if file.Code != http.StatusOK || file.Body.String() != pdf || !strings.HasPrefix(file.Header().Get("Content-Disposition"), "attachment") {
		t.Fatalf("file: %d %v", file.Code, file.Header())
	}
	if w := c.do("GET", "/api/v1/admin/receipts", "", c.owner["a"]); w.Code != http.StatusUnauthorized && w.Code != http.StatusForbidden {
		t.Fatalf("an owner read the queue: %d", w.Code)
	}

	// A problem is told to the shop, which keeps what it has.
	if w := c.admin2("POST", "/receipts/"+id+"/decision", `{"decision":"WARN","reason":""}`); w.Code != http.StatusBadRequest {
		t.Fatalf("warn without saying why: %d", w.Code)
	}
	c.admin204("POST", "/receipts/"+id+"/decision", `{"decision":"WARN","reason":"Valor diferente."}`)
	if got := c.maxProducts("a"); got != "20" {
		t.Fatalf("after the warning: %s", got)
	}
	// Blocking holds the paid features while the charge is open.
	c.admin204("POST", "/receipts/"+id+"/decision", `{"decision":"BLOCK","reason":"Pix não recebido."}`)
	if got := c.maxProducts("a"); got != "3" {
		t.Fatalf("after blocking: %s", got)
	}
	c.sweep(c.today)
	if got := c.maxProducts("a"); got != "3" {
		t.Fatalf("after the daily run: %s", got)
	}
	if w := c.receipt("a", invoice, pdf); w.Code != http.StatusConflict || !strings.Contains(w.Body.String(), "RECEIPT_BLOCKED") {
		t.Fatalf("a new one while blocked: %d %s", w.Code, w.Body)
	}
	c.admin204("POST", "/receipts/"+id+"/decision", `{"decision":"CONFIRM"}`)
	if got := c.maxProducts("a"); got != "20" {
		t.Fatalf("after confirming: %s", got)
	}
	if got := c.str(`SELECT i.status || ' ' || r.status || ' ' || (SELECT count(*) FROM payment WHERE tenant_id = i.tenant_id)
		FROM invoice i JOIN payment_receipt r ON r.invoice_id = i.id WHERE i.id = $1`, invoice); got != "PAID CONFIRMED 1" {
		t.Fatalf("in the end: %s", got)
	}
}
