package httpapi_test

import (
	"encoding/json"
	"net/http"
	"net/url"
	"slices"
	"strings"
	"testing"
)

type found struct {
	Total   int    `json:"total"`
	Next    string `json:"proximo_cursor"`
	Results []struct {
		Shop struct {
			ID      string `json:"loja"`
			Slug    string `json:"endereco_da_vitrine"`
			Address string `json:"endereco"`
			New     bool   `json:"loja_nova"`
		} `json:"loja"`
		Products []struct {
			ID   string `json:"produto"`
			From *int64 `json:"preco_base_centavos"`
		} `json:"produtos"`
		Delivery *struct {
			Fee *int64 `json:"taxa_centavos"`
		} `json:"entrega_no_bairro"`
	} `json:"resultados"`
	raw string
}

func (f found) slugs() []string {
	out := []string{}
	for _, r := range f.Results {
		out = append(out, r.Shop.Slug)
	}
	return out
}

func (e *env) find(query string) found {
	e.t.Helper()
	w := e.do("GET", "/api/v1/public/discover?"+query, "", nil)
	f := found{raw: w.Body.String()}
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &f) != nil {
		e.t.Fatalf("search %s: %d %s", query, w.Code, w.Body)
	}
	return f
}

// listable leaves a shop ready for the search, except for the opt-in, and returns its owner's session.
func (e *env) listable(shop, district string) *http.Cookie {
	e.t.Helper()
	owner := e.login(shop + "@exemplo.test")
	e.publish(owner, 6)
	var products struct{ Items []struct{ ID string } }
	if err := json.Unmarshal(e.do("GET", "/api/v1/public/shops/loja-"+shop+"/products", "", nil).Body.Bytes(), &products); err != nil || len(products.Items) == 0 {
		e.t.Fatalf("products: %v", err)
	}
	if w := e.putPhoto(owner, "/api/v1/shop/products/"+products.Items[0].ID+"/photo", pngBytes()); w.Code != http.StatusNoContent {
		e.t.Fatalf("photo: %d %s", w.Code, w.Body)
	}
	e.exec(`UPDATE product_image SET state = 'published' WHERE tenant_id::text = $1`, e.ids[shop])
	e.exec(`UPDATE store_profile SET city = 'São Lourenço', address_state = 'PE', address_district = $2, address_public = false WHERE tenant_id::text = $1`,
		e.ids[shop], district)
	return owner
}

const joins = `{"optedIn":true,"pickup":true,"delivery":false,"radiusKm":0,"latitude":null,"longitude":null,"ibgeCode":""}`

func (e *env) discovery(owner *http.Cookie, method, body string) (state string, missing []string) {
	e.t.Helper()
	w := e.do(method, "/api/v1/shop/discovery", body, owner)
	var out struct {
		Status struct {
			State   string
			Missing []struct{ Code string }
		}
	}
	if w.Code != http.StatusOK || json.Unmarshal(w.Body.Bytes(), &out) != nil {
		e.t.Fatalf("discovery: %d %s", w.Code, w.Body)
	}
	for _, m := range out.Status.Missing {
		missing = append(missing, m.Code)
	}
	return out.Status.State, missing
}

func TestDiscoverIsOffByDefault(t *testing.T) {
	t.Setenv("MC_FEATURE_DISCOVER", "")
	e := setup(t)
	a := e.login("a@exemplo.test")
	for _, path := range []string{"/encontre", "/encontre/estilo.css", "/api/v1/public/discover?cidade=x", "/api/v1/shop/discovery", "/painel/descoberta"} {
		if w := e.do("GET", path, "", a); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d", path, w.Code)
		}
	}
}

func TestDiscoverOptInSearchAndOptOut(t *testing.T) {
	t.Setenv("MC_FEATURE_DISCOVER", "on")
	e := setup(t)
	a, b := e.listable("a", "Centro"), e.listable("b", "Várzea")
	const city = "cidade=sao+lourenco&uf=pe"

	// A published shop is not in the search until its owner asks.
	if state, _ := e.discovery(a, "GET", ""); state != "OFF" {
		t.Fatalf("before opting in: %s", state)
	}
	if f := e.find(city); f.Total != 0 {
		t.Fatalf("listed without opting in: %s", f.raw)
	}
	if w := e.do("PUT", "/api/v1/shop/discovery", strings.Replace(joins, `"pickup":true`, `"pickup":false`, 1), a); w.Code != http.StatusBadRequest {
		t.Errorf("no modality: %d %s", w.Code, w.Body)
	}
	attendant := e.login("atendente@exemplo.test")
	if w := e.do("PUT", "/api/v1/shop/discovery", joins, attendant); w.Code != http.StatusForbidden {
		t.Errorf("attendant: %d", w.Code)
	}
	if state, missing := e.discovery(a, "PUT", joins); state != "ELIGIBLE" {
		t.Fatalf("a: %s %v", state, missing)
	}
	if state, missing := e.discovery(b, "PUT", joins); state != "ELIGIBLE" {
		t.Fatalf("b: %s %v", state, missing)
	}

	all := e.find(city)
	if all.Total != 2 || !all.Results[0].Shop.New || all.Results[0].Shop.Address != "" {
		t.Fatalf("search: %s", all.raw)
	}
	for _, secret := range []string{e.ids["a"], e.ids["b"], "@exemplo.test", "allergensReviewed"} {
		if strings.Contains(all.raw, secret) {
			t.Errorf("the search tells %q", secret)
		}
	}
	// The district asked comes first, and the page and the API are one ranking.
	near := e.find(city + "&bairro=varzea")
	if !slices.Equal(near.slugs(), []string{"loja-b", "loja-a"}) {
		t.Errorf("by district: %v", near.slugs())
	}
	page := e.do("GET", "/encontre?cidade=S%C3%A3o+Louren%C3%A7o&bairro=Várzea", "", nil)
	body := page.Body.String()
	if i, j := strings.Index(body, `href="/loja-b"`), strings.Index(body, `href="/loja-a"`); page.Code != 200 || i < 0 || j < i {
		t.Errorf("page: %d", page.Code)
	}
	one := e.find(city + "&bairro=varzea&limite=1")
	if two := e.find(city + "&bairro=varzea&limite=1&cursor=" + one.Next); !slices.Equal(append(one.slugs(), two.slugs()...), near.slugs()) || two.Next != "" {
		t.Errorf("pages: %v %v", one.slugs(), two.slugs())
	}
	for query, total := range map[string]int{
		"&orcamento=1": 0, "&orcamento=100000": 2, "&texto=nada+disso": 0, "&modalidade=entrega": 0, "&data=2001-01-01": 0,
		"&data=" + url.QueryEscape(e.days(e.customerOf("a", ana), cakeQuery(oneTier)).Days[0]): 2,
	} {
		if f := e.find(city + query); f.Total != total {
			t.Errorf("%s: %d, want %d: %s", query, f.Total, total, f.raw)
		}
	}
	for _, query := range []string{"", "cidade=x&orcamento=-1", "cidade=x&data=hoje", "cidade=x&evitar=nada", "cidade=x&cursor=abc"} {
		if w := e.do("GET", "/api/v1/public/discover?"+query, "", nil); w.Code != http.StatusBadRequest {
			t.Errorf("%q: %d", query, w.Code)
		}
	}

	// Leaving, being held by the platform or taking the shop down is seen at once.
	e.exec(`INSERT INTO discovery_hold (tenant_id) VALUES ($1)`, e.ids["b"])
	if f := e.find(city); !slices.Equal(f.slugs(), []string{"loja-a"}) {
		t.Errorf("held shop: %v", f.slugs())
	}
	e.exec(`DELETE FROM discovery_hold`)
	e.exec(`UPDATE tenant SET published = false WHERE id = $1`, e.ids["b"])
	if f := e.find(city); !slices.Equal(f.slugs(), []string{"loja-a"}) {
		t.Errorf("unpublished shop: %v", f.slugs())
	}
	form := url.Values{"action": {"leave"}}.Encode()
	if w := e.do("POST", "/painel/descoberta", form, a, "Content-Type", "application/x-www-form-urlencoded"); w.Code != http.StatusSeeOther {
		t.Fatalf("leave: %d %s", w.Code, w.Body)
	}
	if f := e.find(city); f.Total != 0 {
		t.Errorf("after leaving: %s", f.raw)
	}
	var events int
	if err := e.admin.QueryRow(t.Context(), `SELECT count(*) FROM discovery_event WHERE tenant_id::text = $1`, e.ids["a"]).Scan(&events); err != nil || events != 2 {
		t.Errorf("trail: %d %v", events, err)
	}
	if w := e.do("GET", "/painel/descoberta", "", a); w.Code != 200 || !strings.Contains(w.Body.String(), "Fora da busca") {
		t.Errorf("panel page: %d", w.Code)
	}
}
