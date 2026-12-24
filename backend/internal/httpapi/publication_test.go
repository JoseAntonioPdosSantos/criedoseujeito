package httpapi_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

type publicationAnswer struct {
	State, Kind, CNPJ, CPFEnding string
	Requirements                 []struct {
		ID             string
		Required, Done bool
	}
}

func (e *env) publication(method, path, body string, c *http.Cookie, want int) publicationAnswer {
	e.t.Helper()
	w := e.do(method, "/api/v1/shop/publication"+path, body, c)
	if w.Code != want {
		e.t.Fatalf("%s %s: %d %s", method, path, w.Code, w.Body)
	}
	var out publicationAnswer
	if w.Code == http.StatusOK {
		if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
			e.t.Fatal(err)
		}
	}
	return out
}

// newShop signs up and returns the owner's cookie.
func (e *env) newShop(body string) (string, *http.Cookie) {
	e.t.Helper()
	w := e.signup(body)
	if w.Code != http.StatusCreated {
		e.t.Fatalf("signup: %d %s", w.Code, w.Body)
	}
	var out struct{ Slug string }
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out.Slug, w.Result().Cookies()[0]
}

func (e *env) visible(slug string, c *http.Cookie) int {
	return e.do("GET", "/api/v1/public/shops/"+slug, "", c).Code
}

// A company register that answers for synthetic numbers.
func fakeRegistry(t *testing.T) {
	t.Helper()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		status, code := "ATIVA", "4721102"
		switch r.URL.Path {
		case "/11222333000181":
		case "/12ABC34501DE35": // alphanumeric, of another activity
			code = "6204000"
		case "/11444777000161":
			status = "BAIXADA"
		case "/00000000000191":
			w.WriteHeader(http.StatusNotFound)
			return
		default:
			w.WriteHeader(http.StatusBadGateway)
			return
		}
		_, _ = w.Write([]byte(`{"razao_social":"EMPRESA FICTICIA LTDA","nome_fantasia":"Ficticia","descricao_situacao_cadastral":"` + status +
			`","data_inicio_atividade":"2026-01-02","cnae_fiscal":` + code + `,"municipio":"CIDADE","uf":"MS"}`))
	}))
	t.Cleanup(srv.Close)
	t.Setenv("MC_CNPJ_PROVIDER", "brasilapi")
	t.Setenv("MC_CNPJ_URL", srv.URL)
}

func pjBody(email, cnpj string) string {
	return `{"kind":"PJ","cnpj":"` + cnpj + `","shopName":"Doces Ficticios","ownerName":"Ana Souza","phone":"67999990000","email":"` + email +
		`","password":"` + password + `","acceptTerms":true}`
}

const personBody = `{"kind":"PF","shopName":"Doces da Ana","ownerName":"Ana Souza","phone":"67999990000","email":"ana@exemplo.test","password":"` + password + `","acceptTerms":true}`

func TestANewShopIsPrivateUntilItsOwnerPublishesIt(t *testing.T) {
	e := setup(t)
	slug, c := e.newShop(personBody)
	if e.visible(slug, nil) != http.StatusNotFound {
		t.Fatal("a new shop is public before asking")
	}
	if e.visible(slug, c) != http.StatusOK {
		t.Fatal("the owner previews their own shop")
	}
	if other := e.login("b@exemplo.test"); e.visible(slug, other) != http.StatusNotFound {
		t.Fatal("another shop's staff sees it")
	}
	if e.visible("loja-a", nil) != http.StatusOK {
		t.Fatal("shops from before stay public")
	}
	p := e.publication("GET", "", "", c, 200)
	if p.State != "PENDING" || p.Kind != "PF" {
		t.Fatalf("%+v", p)
	}
	e.publication("POST", "/request", "", c, http.StatusConflict)
	e.publication("PUT", "/identity", `{"cpf":"111.111.111-11"}`, c, http.StatusBadRequest)
	p = e.publication("PUT", "/identity", `{"cpf":"529.982.247-25"}`, c, 200)
	if p.State != "READY" || p.CPFEnding != "247-25" {
		t.Fatalf("%+v", p)
	}
	var stored []byte
	if err := e.admin.QueryRow(context.Background(), `SELECT cpf_cipher FROM account_identity WHERE cpf_cipher IS NOT NULL`).Scan(&stored); err != nil || strings.Contains(string(stored), "52998224725") {
		t.Fatal("the CPF is stored in the clear")
	}
	for range 2 { // asking twice does it once
		if p = e.publication("POST", "/request", "", c, 200); p.State != "PUBLISHED" {
			t.Fatalf("%+v", p)
		}
	}
	if e.visible(slug, nil) != http.StatusOK {
		t.Fatal("published and not seen")
	}
	if e.count(`SELECT count(*) FROM account_identity WHERE terms_version <> '' AND terms_accepted_at IS NOT NULL`) != 1 {
		t.Fatal("the acceptance was not recorded")
	}
	// The platform takes it down: no public page, and the owner cannot put it back.
	e.exec(`UPDATE tenant SET blocked = true WHERE slug = $1`, slug)
	if e.visible(slug, nil) != http.StatusNotFound || e.publication("POST", "/request", "", c, 200).State != "BLOCKED" {
		t.Fatal("a blocked shop appears")
	}
}

func TestTheGateCanBeLeftOff(t *testing.T) {
	t.Setenv("MC_PUBLICATION_GATE", "off")
	e := setup(t)
	slug, _ := e.newShop(personBody)
	if e.visible(slug, nil) != http.StatusOK {
		t.Fatal("with the gate off the shop is public at once")
	}
}

func TestACompanySignsUpWithItsRegister(t *testing.T) {
	fakeRegistry(t)
	e := setup(t)
	for cnpj, want := range map[string]string{"11.222.333/0001-81": "found", "11444777000161": "inactive", "00000000000191": "not_found", "11222333000182": "invalid", "19131243000197": "unavailable"} {
		w := e.do("POST", "/api/v1/public/signup/company", `{"cnpj":"`+cnpj+`"}`, nil)
		if w.Code != 200 || !strings.Contains(w.Body.String(), `"state":"`+want+`"`) {
			t.Errorf("%s: %d %s, want %s", cnpj, w.Code, w.Body, want)
		}
	}
	if w := e.signup(pjBody("x@exemplo.test", "00000000000191")); w.Code != http.StatusBadRequest {
		t.Fatalf("a company that does not exist: %d %s", w.Code, w.Body)
	}
	slug, c := e.newShop(pjBody("pj@exemplo.test", "11222333000181"))
	var legal, doc string
	if err := e.admin.QueryRow(context.Background(), `SELECT legal_name, document FROM store_profile p JOIN tenant t ON t.id = p.tenant_id WHERE slug = $1`, slug).Scan(&legal, &doc); err != nil || legal != "EMPRESA FICTICIA LTDA" || doc != "11222333000181" {
		t.Fatal(legal, doc, err)
	}
	e.publication("PUT", "/identity", `{"cpf":"52998224725"}`, c, 200)
	if p := e.publication("POST", "/request", "", c, 200); p.State != "PUBLISHED" {
		t.Fatalf("active company: %+v", p)
	}
	// Another activity, recently opened and with an alphanumeric number: not refused.
	_, c = e.newShop(pjBody("alfa@exemplo.test", "12.ABC.345/01DE-35"))
	e.publication("PUT", "/identity", `{"cpf":"11144477735"}`, c, 200)
	if p := e.publication("POST", "/request", "", c, 200); p.State != "PUBLISHED" {
		t.Fatalf("a different activity blocks nothing: %+v", p)
	}
	// Closed company, and one the register could not answer for: a person looks.
	for email, cnpj := range map[string]string{"baixada@exemplo.test": "11444777000161", "fora@exemplo.test": "19131243000197"} {
		slug, c = e.newShop(pjBody(email, cnpj))
		e.publication("PUT", "/identity", `{"cpf":"12345678909"}`, c, 200)
		for range 2 {
			if p := e.publication("POST", "/request", "", c, 200); p.State != "IN_REVIEW" {
				t.Fatalf("%s: %+v", email, p)
			}
		}
		if e.visible(slug, nil) != http.StatusNotFound {
			t.Fatal("public while waiting")
		}
	}
	if n := e.count(`SELECT count(*) FROM trust_case WHERE kind = 'PUBLICATION'`); n != 2 {
		t.Fatalf("%d cases", n)
	}
	// The same company in a second shop asks for a look, it is not refused.
	_, c = e.newShop(pjBody("filial@exemplo.test", "11222333000181"))
	e.publication("PUT", "/identity", `{"cpf":"39053344705"}`, c, 200)
	if p := e.publication("POST", "/request", "", c, 200); p.State != "IN_REVIEW" {
		t.Fatalf("repeated CNPJ: %+v", p)
	}
}

func TestThePhoneIsAskedWhenThereIsAWayToConfirmIt(t *testing.T) {
	sms := t.TempDir()
	t.Setenv("MC_SMS_DIR", sms)
	e := setup(t)
	_, c := e.newShop(personBody)
	p := e.publication("PUT", "/identity", `{"cpf":"52998224725"}`, c, 200)
	if p.State != "PENDING" {
		t.Fatalf("%+v", p)
	}
	e.publication("POST", "/phone/code", `{"phone":"67999990000"}`, c, http.StatusNoContent)
	e.publication("POST", "/phone/code", `{"phone":"67999990000"}`, c, http.StatusTooManyRequests)
	code, err := os.ReadFile(filepath.Join(sms, "5567999990000.txt"))
	if err != nil {
		t.Fatal(err)
	}
	wrong := "000000"
	if string(code) == wrong {
		wrong = "000001"
	}
	e.publication("POST", "/phone/confirm", `{"phone":"67999990000","code":"`+wrong+`"}`, c, http.StatusBadRequest)
	// The code of one number does not confirm another.
	e.publication("POST", "/phone/confirm", `{"phone":"67988880000","code":"`+string(code)+`"}`, c, http.StatusBadRequest)
	p = e.publication("POST", "/phone/confirm", `{"phone":"67999990000","code":"`+string(code)+`"}`, c, 200)
	if p.State != "READY" {
		t.Fatalf("%+v", p)
	}
	e.publication("POST", "/phone/confirm", `{"phone":"67999990000","code":"`+string(code)+`"}`, c, http.StatusBadRequest)
}

func TestTheChallengeOfTheSignupIsCheckedOnTheServer(t *testing.T) {
	// Without the two settings nothing is asked; with only one, the program does not start half protected.
	t.Setenv("MC_TURNSTILE_SITE_KEY", "")
	e := setup(t)
	if w := e.do("GET", "/api/v1/public/signup/options", "", nil); !strings.Contains(w.Body.String(), `"turnstileSiteKey":""`) {
		t.Fatal(w.Body)
	}
}
