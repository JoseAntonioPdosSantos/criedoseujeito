package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"

	"criedoseujeito/api/internal/product"
)

// doce is a product sold by weight, with a reference preset. Fixtures only.
func doce() product.Type {
	price := func(v int64) *int64 { return &v }
	opt := func(id, name string) product.Option {
		return product.Option{ID: id, Name: name, Active: true, Charge: product.PerKg, PriceCents: price(100), Contains: []string{}, MayContain: []string{}, Reviewed: true}
	}
	return product.Type{ID: "doce", Name: "Doce", Active: true,
		Quantity: product.Quantity{Min: 1, Max: 5, Step: 1},
		Groups:   []product.Group{{ID: "g", Name: "G"}},
		Attributes: []product.Attribute{
			{ID: "tam", GroupID: "g", Name: "Tamanho", Active: true, Interaction: product.Size, Required: true,
				Options: []product.Option{{ID: "p", Name: "1 kg", Active: true, Charge: product.Fixed, PriceCents: price(0), WeightG: 1000, ByWeight: true, Contains: []string{}, MayContain: []string{}, Reviewed: true}}},
			{ID: "massa", GroupID: "g", Name: "Massa", Active: true, Position: 1, Interaction: product.Single, Required: true, Options: []product.Option{opt("m1", "Baunilha")}},
			{ID: "recheio", GroupID: "g", Name: "Recheio", Active: true, Position: 2, Interaction: product.Multi, Max: 2, Options: []product.Option{opt("r1", "Doce"), opt("r2", "Fruta")}},
		},
		Presets: []product.Preset{{ID: "classico", Name: "Clássico", Active: true, Selection: product.Selection{Quantity: 1, Answers: []product.Answer{
			{Attr: "tam", Options: []product.Chosen{{ID: "p"}}},
			{Attr: "massa", Options: []product.Chosen{{ID: "m1"}}},
			{Attr: "recheio", Options: []product.Chosen{{ID: "r1"}, {ID: "r2"}}},
		}}}},
		Rules: []product.Rule{},
	}
}

type targetsReply struct {
	Products []struct {
		ID         string
		Pendings   []struct{ Code, AttrID, ProductID string }
		Counts     map[string]int
		Presets    []struct{ ID string }
		Attributes []struct {
			ID           string
			SoldByWeight bool
			Consumption  *struct {
				Basis, Strategy string
				Revision        int
			}
		}
		Reference *struct {
			PresetID   string
			Auto       bool
			Evaluation *struct {
				State     string
				UnitMicro *int64
				Lines     []struct {
					OptionID  string
					CostMicro *int64
					Reason    string
				}
			}
		}
	}
}

func (e *env) targets(c *http.Cookie) targetsReply {
	e.t.Helper()
	w := e.do("GET", "/api/v1/shop/costs/targets", "", c)
	if w.Code != 200 {
		e.t.Fatalf("targets: %d %s", w.Code, w.Body)
	}
	var out targetsReply
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	return out
}

func codes(t targetsReply, product string) []string {
	var out []string
	for _, p := range t.Products {
		if p.ID == product {
			for _, i := range p.Pendings {
				out = append(out, i.Code+":"+i.AttrID)
			}
		}
	}
	return out
}

// shopWithDoce saves the product in the draft and returns the draft's revision.
func (e *env) shopWithDoce(a *http.Cookie) int {
	e.publish(a, 1)
	doc := e.catalog("GET", "", nil, a, 200).Draft
	doc.Document.ProductTypes = append(doc.Document.ProductTypes, doce())
	revision := e.catalog("PUT", "", map[string]any{"revision": doc.Revision, "document": doc.Document}, a, 200).Draft.Revision
	// The sweet has no base cost and goes without packaging.
	e.declare(a, "doce", "not_applicable", "not_applicable")
	return revision
}

// declare says what the shop does about the base and the packaging of a product.
func (e *env) declare(a *http.Cookie, product, base, packaging string) {
	e.t.Helper()
	body := fmt.Sprintf(`{"productId":"%s","base":"%s","packaging":"%s"}`, product, base, packaging)
	if w := e.do("PUT", "/api/v1/shop/costs/products", body, a); w.Code != http.StatusOK {
		e.t.Fatalf("declare: %d %s", w.Code, w.Body)
	}
}

func (e *env) manualSheet(a *http.Cookie, attr, option string, cents int) string {
	body := fmt.Sprintf(`{"kind":"target","target":{"productId":"doce","attrId":"%s","optionId":"%s"},"outputQty":"1","outputUnit":"kg","manualCostCents":%d}`, attr, option, cents)
	return e.sheet("POST", "", body, a, http.StatusCreated).ID
}

func TestConsumptionRoutesAreTheOwnersAndTheShops(t *testing.T) {
	e := setup(t)
	a, b, desk := e.login("a@exemplo.test"), e.login("b@exemplo.test"), e.login("atendente@exemplo.test")
	for _, call := range [][2]string{{"PUT", "/consumption"}, {"PUT", "/reference"}, {"POST", "/evaluate"}} {
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", desk); w.Code != http.StatusForbidden {
			t.Errorf("attendant %s %s: %d", call[0], call[1], w.Code)
		}
		if w := e.do(call[0], "/api/v1/shop/costs"+call[1], "{}", nil); w.Code != http.StatusUnauthorized {
			t.Errorf("no session %s %s: %d", call[0], call[1], w.Code)
		}
	}
	e.shopWithDoce(a)
	rule := `{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"400","unit":"g","revision":0}`
	// The other shop has no such product: nothing is written.
	for _, path := range []string{"/consumption", "/evaluate", "/reference"} {
		if w := e.do(map[bool]string{true: "POST", false: "PUT"}[path == "/evaluate"], "/api/v1/shop/costs"+path, rule, b); w.Code != 400 {
			t.Errorf("another shop %s: %d %s", path, w.Code, w.Body)
		}
	}
	var n int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_consumption WHERE tenant_id = $1`, e.ids["b"]).Scan(&n)
	if n != 0 {
		t.Errorf("rows landed in the other shop: %d", n)
	}
	if w := e.do("PUT", "/api/v1/shop/costs/consumption", rule, a); w.Code != 200 {
		t.Fatalf("save: %d %s", w.Code, w.Body)
	}
	if got := e.targets(b); len(got.Products) != 0 && func() bool {
		for _, p := range got.Products {
			if p.ID == "doce" {
				return true
			}
		}
		return false
	}() {
		t.Error("the other shop sees my product")
	}
}

func TestConsumptionCompletesTheCostOfTheReferenceConfiguration(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	revision := e.shopWithDoce(a)
	// The component sheets: 1 kg of each costs R$ 10, R$ 20 and R$ 40 (manual).
	e.manualSheet(a, "massa", "m1", 1000)
	e.manualSheet(a, "recheio", "r1", 2000)
	e.manualSheet(a, "recheio", "r2", 4000)

	// Sold by weight and no consumption yet: one pending for each attribute, and a partial reference cost.
	got := e.targets(a)
	if c := strings.Join(codes(got, "doce"), ","); c != "cost.consumption.missing:massa,cost.consumption.missing:recheio" {
		t.Errorf("pendings: %s", c)
	}
	var doceView = got.Products[len(got.Products)-1]
	if doceView.Reference == nil || !doceView.Reference.Auto || doceView.Reference.PresetID != "classico" || doceView.Reference.Evaluation.State != "unavailable" {
		t.Fatalf("reference: %+v", doceView.Reference)
	}
	if doceView.Counts["total"] != 3 { // the size is not asked for
		t.Errorf("counts: %v", doceView.Counts)
	}

	save := func(body string, want int) *http.Cookie {
		w := e.do("PUT", "/api/v1/shop/costs/consumption", body, a)
		if w.Code != want {
			t.Fatalf("save %s: %d %s", body, w.Code, w.Body)
		}
		return nil
	}
	save(`{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"400","unit":"g","revision":0}`, 200)
	save(`{"productId":"doce","attrId":"recheio","basis":"product","strategy":"proportional","amount":"600","unit":"g","options":[{"optionId":"r1","share":"60"},{"optionId":"r2","share":"40"}],"revision":0}`, 200)

	got = e.targets(a)
	doceView = got.Products[len(got.Products)-1]
	ev := doceView.Reference.Evaluation
	// 400 g of batter at R$ 10/kg + 360 g at R$ 20/kg + 240 g at R$ 40/kg = 4,00 + 7,20 + 9,60
	if len(doceView.Pendings) != 0 || ev.State != "complete" || ev.UnitMicro == nil || *ev.UnitMicro != 20_800_000 {
		t.Fatalf("%+v pendings %v", ev, doceView.Pendings)
	}
	for _, at := range doceView.Attributes {
		if (at.ID == "massa" || at.ID == "recheio") && (at.Consumption == nil || at.Consumption.Revision != 1) {
			t.Errorf("%s: %+v", at.ID, at.Consumption)
		}
	}

	// Editing needs the revision that was read.
	save(`{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"500","unit":"g","revision":0}`, http.StatusConflict)
	save(`{"productId":"doce","attrId":"massa","basis":"kg","strategy":"equal","amount":"500","unit":"g","revision":1}`, 200)
	// What the catalogue does not have, and what makes no sense, is refused.
	save(`{"productId":"nada","attrId":"massa","basis":"kg","strategy":"equal","amount":"1","unit":"g"}`, 400)
	save(`{"productId":"doce","attrId":"nada","basis":"kg","strategy":"equal","amount":"1","unit":"g"}`, 400)
	save(`{"productId":"doce","attrId":"recheio","basis":"kg","strategy":"proportional","amount":"1","unit":"g","options":[{"optionId":"fantasma","share":"10"}],"revision":1}`, 400)
	save(`{"productId":"doce","attrId":"recheio","basis":"kg","strategy":"proportional","amount":"1","unit":"g","options":[{"optionId":"r1","share":"101"}],"revision":1}`, 400)
	var hist, audit int
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM cost_consumption_history`).Scan(&hist)
	e.admin.QueryRow(t.Context(), `SELECT count(*) FROM audit_log WHERE action = 'COST_CONSUMPTION_SAVED'`).Scan(&audit)
	if hist != 3 || audit != 3 {
		t.Errorf("history %d, audit %d", hist, audit)
	}

	// Any other configuration can be costed without saving anything: only the first filling.
	w := e.do("POST", "/api/v1/shop/costs/evaluate", `{"productId":"doce","selection":{"quantity":2,"answers":[
		{"attr":"tam","options":[{"id":"p"}]},{"attr":"massa","options":[{"id":"m1"}]},{"attr":"recheio","options":[{"id":"r1"}]}]}}`, a)
	var out struct {
		State      string
		UnitMicro  int64
		TotalMicro int64
		Quantity   int
	}
	_ = json.Unmarshal(w.Body.Bytes(), &out)
	// 500 g of batter = 5,00 and the filling alone takes all 600 g = 12,00; two products
	if w.Code != 200 || out.State != "complete" || out.UnitMicro != 17_000_000 || out.TotalMicro != 34_000_000 || out.Quantity != 2 {
		t.Errorf("evaluate: %d %s", w.Code, w.Body)
	}
	if w := e.do("POST", "/api/v1/shop/costs/evaluate", `{"productId":"doce","selection":{"quantity":1,"answers":[{"attr":"massa","options":[{"id":"nada"}]}]}}`, a); w.Code != 200 || !strings.Contains(w.Body.String(), `"error"`) {
		t.Errorf("a refused selection says why: %d %s", w.Code, w.Body)
	}

	// The reference can be chosen among the presets of the product.
	if w := e.do("PUT", "/api/v1/shop/costs/reference", `{"productId":"doce","presetId":"fantasma"}`, a); w.Code != 400 {
		t.Errorf("unknown preset: %d", w.Code)
	}
	if w := e.do("PUT", "/api/v1/shop/costs/reference", `{"productId":"doce","presetId":"classico"}`, a); w.Code != 200 {
		t.Errorf("reference: %d %s", w.Code, w.Body)
	}
	got = e.targets(a)
	if r := got.Products[len(got.Products)-1].Reference; r == nil || r.Auto {
		t.Errorf("a chosen reference is not auto: %+v", r)
	}

	// Nothing of this reached the customer, and the price engine did not change.
	e.catalog("POST", "/publish", map[string]any{"revision": revision}, a, 200)
	pub := e.do("GET", "/api/v1/public/catalog", "", e.customerOf("a", ana))
	for _, leak := range []string{"costMicro", "unitMicro", "cost_consumption", "consumption"} {
		if strings.Contains(pub.Body.String(), leak) {
			t.Errorf("%q reached the customer", leak)
		}
	}
}

func TestInactivatingWhatIsInUseNeedsConfirmation(t *testing.T) {
	e := setup(t)
	a := e.login("a@exemplo.test")
	e.shopWithDoce(a)
	f, _ := e.ingredient(a, flour)
	recipe := e.sheet("POST", "", fmt.Sprintf(`{"kind":"recipe","name":"Massa base","outputQty":"1","outputUnit":"kg","lines":[{"ref":"ingredient","refId":"%s","qty":"500","unit":"g"}]}`, f.ID), a, http.StatusCreated)
	e.sheet("POST", "", fmt.Sprintf(`{"kind":"target","target":{"productId":"doce","attrId":"massa","optionId":"m1"},"outputQty":"1","outputUnit":"kg","lines":[{"ref":"sheet","refId":"%s","qty":"1","unit":"kg"}]}`, recipe.ID), a, http.StatusCreated)

	type usedBy struct {
		Code   string
		UsedBy []struct{ Kind, Label string }
	}
	try := func(path, body string, want int) usedBy {
		w := e.do("POST", path, body, a)
		if w.Code != want {
			t.Fatalf("%s %s: %d %s", path, body, w.Code, w.Body)
		}
		var out usedBy
		_ = json.Unmarshal(w.Body.Bytes(), &out)
		return out
	}
	// The supply is in the recipe; the recipe is in the component's sheet: each says who would be left without a cost.
	got := try("/api/v1/shop/costs/ingredients/"+f.ID+"/deactivate", "", http.StatusConflict)
	if got.Code != "IN_USE" || len(got.UsedBy) != 1 || got.UsedBy[0].Label != "Massa base" {
		t.Errorf("supply: %+v", got)
	}
	got = try("/api/v1/shop/costs/sheets/"+recipe.ID+"/deactivate", `{"confirm":false}`, http.StatusConflict)
	if len(got.UsedBy) != 1 || got.UsedBy[0].Label != "Doce: Massa, Baunilha" {
		t.Errorf("recipe: %+v", got)
	}
	// Nothing changed yet; confirming does it, and the sheets keep the cost they have, flagged.
	if ing, _ := e.ingredient(a, flour+""); ing.ID == "" {
		_ = ing
	}
	var active bool
	e.admin.QueryRow(t.Context(), `SELECT active FROM cost_ingredient WHERE id = $1`, f.ID).Scan(&active)
	if !active {
		t.Fatal("it was inactivated without confirmation")
	}
	try("/api/v1/shop/costs/ingredients/"+f.ID+"/deactivate", `{"confirm":true}`, 200)
	e.admin.QueryRow(t.Context(), `SELECT active FROM cost_ingredient WHERE id = $1`, f.ID).Scan(&active)
	if active {
		t.Error("confirmation did not inactivate it")
	}
	if s := e.sheet("GET", "/"+recipe.ID, "", a, 200); s.Result.State != "complete" || s.Result.TotalMicro == nil {
		t.Errorf("the sheet lost its cost: %+v", s.Result)
	}
	// Something no sheet uses needs no confirmation.
	free, _ := e.ingredient(a, `{"name":"Sal","kind":"mass","purchaseUnit":"kg","packQty":"1","priceCents":300,"yieldPercent":"100"}`)
	try("/api/v1/shop/costs/ingredients/"+free.ID+"/deactivate", "", 200)
}
