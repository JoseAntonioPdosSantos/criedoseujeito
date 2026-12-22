package httpapi_test

import (
	"encoding/json"
	"net/http"
	"strings"
	"testing"
)

const companyBody = `{"legalName":"Ana Doces Ltda","responsibleName":"Ana","document":"11.222.333/0001-81","contactEmail":"contato@anadoces.test",
 "contactPhone":"(67) 3321-1234","city":"Campo Grande","addressZip":"79002-000","addressStreet":"Rua 14 de Julho","addressNumber":"100",
 "addressDistrict":"Centro","addressState":"MS","addressPublic":%s}`

func TestTheOwnerRegistersTheCompany(t *testing.T) {
	e := setup(t)
	a, b := e.login("a@exemplo.test"), e.login("b@exemplo.test")
	desk := e.login("atendente@exemplo.test")
	put := func(c *http.Cookie, body string) (int, string) {
		w := e.do("PUT", "/api/v1/shop/company", body, c)
		return w.Code, w.Body.String()
	}

	// Only the owner reads or changes it; there must be a session.
	if w := e.do("GET", "/api/v1/shop/company", "", nil); w.Code != http.StatusUnauthorized {
		t.Errorf("no session: %d", w.Code)
	}
	if w := e.do("GET", "/api/v1/shop/company", "", desk); w.Code != http.StatusForbidden {
		t.Errorf("an attendant read the company: %d", w.Code)
	}
	if code, _ := put(desk, strings.Replace(companyBody, "%s", "false", 1)); code != http.StatusForbidden {
		t.Errorf("an attendant changed the company: %d", code)
	}

	if code, body := put(a, strings.Replace(companyBody, "%s", "false", 1)); code != http.StatusOK || !strings.Contains(body, `"document":"11222333000181"`) ||
		!strings.Contains(body, `"contactPhone":"+556733211234"`) {
		t.Fatalf("save: %d %s", code, body)
	}
	var got struct{ LegalName, Document, AddressZip string }
	if w := e.do("GET", "/api/v1/shop/company", "", a); json.Unmarshal(w.Body.Bytes(), &got) != nil || got.LegalName != "Ana Doces Ltda" || got.AddressZip != "79002000" {
		t.Errorf("read back: %s", w.Body)
	}
	// Another shop does not see it.
	if w := e.do("GET", "/api/v1/shop/company", "", b); strings.Contains(w.Body.String(), "Ana Doces") {
		t.Errorf("shop B reads shop A's company: %s", w.Body)
	}

	// Refused, with the field that is wrong.
	for field, body := range map[string]string{
		"document":      `{"document":"111.111.111-11"}`,
		"contactEmail":  `{"contactEmail":"x"}`,
		"addressZip":    `{"addressZip":"12"}`,
		"addressState":  `{"addressState":"ZZ"}`,
		"addressPublic": `{"addressPublic":true}`,
		"legalName":     `{"legalName":"` + strings.Repeat("a", 121) + `"}`,
		"addressStreet": `{"addressStreet":"Rua\u0000"}`,
	} {
		code, out := put(a, body)
		if code != http.StatusBadRequest || !strings.Contains(out, `"field":"`+field+`"`) {
			t.Errorf("%s: %d %s", field, code, out)
		}
	}

	// The page shows the address only when the owner chose to.
	e.publish(a, 1)
	page := func() string { return e.do("GET", "/api/v1/public/shops/loja-a", "", nil).Body.String() }
	if p := page(); strings.Contains(p, "14 de Julho") || strings.Contains(p, "11222333") || strings.Contains(p, "contato@") {
		t.Errorf("private company data reached the public page: %s", p)
	}
	if code, body := put(a, strings.Replace(companyBody, "%s", "true", 1)); code != http.StatusOK {
		t.Fatalf("publish address: %d %s", code, body)
	}
	p := page()
	if !strings.Contains(p, `"address":"Rua 14 de Julho, 100 - Centro, Campo Grande/MS"`) || strings.Contains(p, "11222333") || strings.Contains(p, "contato@") {
		t.Errorf("public page: %s", p)
	}
	// It was audited.
	var n int
	if err := e.admin.QueryRow(t.Context(), `SELECT count(*) FROM audit_log WHERE action = 'COMPANY_UPDATED'`).Scan(&n); err != nil || n < 2 {
		t.Errorf("audit rows: %d, %v", n, err)
	}
}
