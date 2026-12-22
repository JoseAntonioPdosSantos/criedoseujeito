package httpapi_test

import (
	"encoding/json"
	"image/color"
	"strings"
	"testing"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

// Products from an external agent (decision 0037, delivery B).

type importReply struct {
	Committed bool
	BatchID   string
	Summary   map[string]int
	Products  []struct {
		Ref, ProductID, Action, Photo string
		Reasons, Notes                []string
	}
	Draft map[string]int
}

func (e *env) importProducts(key, method, path, body string, want int) importReply {
	e.t.Helper()
	code, out := e.agent(key, method, path, body, "Content-Type", "application/json")
	if code != want {
		e.t.Fatalf("%s %s: %d %s", method, path, code, out)
	}
	var r importReply
	_ = json.Unmarshal([]byte(out), &r)
	return r
}

func (e *env) stage(key string) string {
	e.t.Helper()
	code, body := e.agent(key, "POST", "/photos", pngOf(120, 90, color.RGBA{190, 90, 70, 255}), "Content-Type", "image/png")
	var ok struct{ PhotoID string }
	if code != 201 || json.Unmarshal([]byte(body), &ok) != nil {
		e.t.Fatalf("stage: %d %s", code, body)
	}
	return ok.PhotoID
}

const redVelvet = `{"produtos":[{"ref":"red-velvet","nome":"Bolo Red Velvet","descricao":"Massa vermelha com cream cheese.","categoria":"Bolos",
	"opcoes":{"massa":[{"nome":"Red velvet","contem":["gluten","ovos","leite"]}],"recheio":["Cream cheese","Doce de leite"]},"selecaoMultipla":["recheio"]}]}`

func TestAgentProductsGoToTheDraftAsAPreviewFirst(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)

	// The preview writes nothing.
	pre := e.importProducts(key, "POST", "/products/preview", redVelvet, 200)
	if pre.Committed || pre.Summary["create"] != 1 || pre.Products[0].Action != "create" {
		t.Fatalf("preview = %+v", pre)
	}
	if e.count(`SELECT count(*) FROM import_batch`) != 0 || e.count(`SELECT count(*) FROM import_item`) != 0 || e.count(`SELECT count(*) FROM catalog WHERE tenant_id = $1`, e.ids["a"]) != 0 {
		t.Fatal("the preview wrote something")
	}

	got := e.importProducts(key, "PUT", "/products", redVelvet, 200)
	if !got.Committed || got.BatchID == "" || got.Summary["create"] != 1 {
		t.Fatalf("commit = %+v", got)
	}
	owner := e.login("a@exemplo.test")
	v := e.catalog("GET", "", nil, owner, 200)
	var found *product.Type
	for i, p := range v.Draft.Document.ProductTypes {
		if p.ID == "red-velvet" {
			found = &v.Draft.Document.ProductTypes[i]
		}
	}
	if found == nil || !found.PriceOnRequest || found.BaseCents != nil {
		t.Fatalf("product in the draft = %+v", found)
	}
	for _, a := range found.Attributes {
		for _, o := range a.Options {
			if o.Reviewed || o.ReviewedAt != "" || o.ReviewedBy != "" {
				t.Errorf("%s/%s arrived reviewed", a.ID, o.ID)
			}
		}
	}
	if v.PublishedVersion != 0 {
		t.Error("the import published")
	}
	if e.count(`SELECT count(*) FROM audit_log WHERE action = 'IMPORT_PRODUCTS' AND actor_id IS NULL AND via_import_key IS NOT NULL`) != 1 {
		t.Error("the import was not audited as the key's")
	}

	// A claim of review is refused outright, and so is an unknown field or allergen.
	for _, bad := range []string{
		`{"produtos":[{"nome":"X","opcoes":{"massa":[{"nome":"A","allergensReviewed":true}]}}]}`,
		`{"produtos":[{"nome":"X","preco":10}]}`,
		`{"produtos":[]}`,
	} {
		if code, _ := e.agent(key, "PUT", "/products", bad, "Content-Type", "application/json"); code != 400 && code != 422 {
			t.Errorf("%s: %d", bad, code)
		}
	}
	r := e.importProducts(key, "PUT", "/products", `{"produtos":[{"nome":"Y","opcoes":{"massa":[{"nome":"A","contem":["glitter"]}]}}]}`, 200)
	if r.Products[0].Action != "refuse" || r.Summary["refuse"] != 1 {
		t.Errorf("invented allergen = %+v", r)
	}
	if code, _ := e.agent(key, "PUT", "/products", redVelvet, "Content-Type", "text/plain"); code != 415 {
		t.Errorf("without a content type: %d", code)
	}
}

func TestAReimportKeepsWhatTheShopDid(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	owner := e.login("a@exemplo.test")
	two := `{"produtos":[{"ref":"a","nome":"Bolo A"},{"ref":"b","nome":"Bolo B"}]}`
	e.importProducts(key, "PUT", "/products", two, 200)

	// Again, the same: nothing to do, nothing new in the catalogue.
	again := e.importProducts(key, "PUT", "/products", two, 200)
	if again.Summary["unchanged"] != 2 || again.Summary["create"] != 0 {
		t.Fatalf("again = %+v", again)
	}
	before := e.catalog("GET", "", nil, owner, 200)

	// The shop renames A and removes B.
	d := before.Draft.Document
	var kept []product.Type
	for _, p := range d.ProductTypes {
		switch p.ID {
		case "a":
			p.Name = "Bolo A da casa"
			kept = append(kept, p)
		case "b":
		default:
			kept = append(kept, p)
		}
	}
	d.ProductTypes = kept
	e.catalog("PUT", "", map[string]any{"revision": before.Draft.Revision, "document": d}, owner, 200)

	r := e.importProducts(key, "PUT", "/products", `{"produtos":[{"ref":"a","nome":"Bolo A","descricao":"nova"},{"ref":"b","nome":"Bolo B"},{"ref":"c","nome":"Bolo C"}]}`, 200)
	got := map[string]string{}
	for _, p := range r.Products {
		got[p.Ref] = p.Action + "/" + strings.Join(p.Reasons, ",")
	}
	if got["a"] != "skip/edited_by_shop" || got["b"] != "skip/removed_by_shop" || got["c"] != "create/" {
		t.Fatalf("reimport = %v", got)
	}
	after := e.catalog("GET", "", nil, owner, 200)
	names := map[string]string{}
	for _, p := range after.Draft.Document.ProductTypes {
		names[p.ID] = p.Name
	}
	if names["a"] != "Bolo A da casa" || names["b"] != "" || names["c"] != "Bolo C" {
		t.Errorf("catalogue after = %v", names)
	}

	// The status says what became of each.
	code, body := e.agent(key, "GET", "/status", "")
	if code != 200 || !strings.Contains(body, `"state":"edited_by_shop"`) || !strings.Contains(body, `"state":"removed_by_shop"`) || !strings.Contains(body, `"state":"unchanged_since_import"`) {
		t.Errorf("status: %d %s", code, body)
	}
	// A product the shop made itself is not taken by an agent that uses its id.
	if r := e.importProducts(key, "PUT", "/products", `{"produtos":[{"ref":"bolo-a","nome":"outro"}]}`, 200); r.Summary["create"] != 1 {
		t.Errorf("a new ref: %+v", r)
	}
}

func TestAgentPhotosBecomeTheDraftPhotoOfTheProduct(t *testing.T) {
	e := setup(t)
	key := e.issueKey(e.templateAdmin(t), "a", "", 201)
	photo := e.stage(key)
	body := `{"produtos":[{"ref":"a","nome":"Bolo A","fotos":["` + photo + `"]},{"ref":"b","nome":"Bolo B","fotos":["00000000-0000-0000-0000-000000000000"]}]}`
	r := e.importProducts(key, "PUT", "/products", body, 200)
	if r.Products[0].Action != "create" || r.Products[0].Photo != "attach" || r.Products[1].Action != "refuse" {
		t.Fatalf("photos = %+v", r.Products)
	}
	if e.count(`SELECT count(*) FROM product_image WHERE tenant_id = $1 AND product_id = 'a' AND state = 'draft'`, e.ids["a"]) != 1 {
		t.Error("the photo did not reach the product")
	}
	if e.count(`SELECT count(*) FROM import_photo WHERE id::text = $1`, photo) != 0 {
		t.Error("the staged photo was not consumed")
	}
	// A photo the shop chose for itself is kept over a new one from the agent.
	e.exec(`UPDATE product_image SET content = '\xffd8ffd9'::bytea WHERE tenant_id = $1 AND product_id = 'a'`, e.ids["a"])
	again := e.stage(key)
	r = e.importProducts(key, "PUT", "/products", `{"produtos":[{"ref":"a","nome":"Bolo A","fotos":["`+again+`"]}]}`, 200)
	if r.Products[0].Photo != "keep" {
		t.Errorf("photo = %+v", r.Products[0])
	}
	if e.count(`SELECT count(*) FROM product_image WHERE tenant_id = $1 AND product_id = 'a' AND content = '\xffd8ffd9'::bytea`, e.ids["a"]) != 1 {
		t.Error("the shop's photo was overwritten")
	}
}

func TestAgentProductsRespectThePlanAndTheShop(t *testing.T) {
	e := setup(t)
	admin := e.templateAdmin(t)
	key := e.issueKey(admin, "a", "", 201)
	keyB := e.issueKey(admin, "b", "", 201)
	e.exec(`UPDATE plan_version SET limits = jsonb_build_object('maxProducts', 2, 'maxProductPhotos', 1)`)
	r := e.importProducts(key, "PUT", "/products", `{"produtos":[{"nome":"Um"},{"nome":"Dois"},{"nome":"Três"}]}`, 200)
	if r.Summary["create"] != 2 || r.Summary["refuse"] != 1 || !strings.Contains(r.Products[2].Reasons[0], "plano") {
		t.Errorf("limits = %+v", r)
	}
	// Another shop's key sees and changes only its own: its batch, items and catalogue are its own.
	if e.count(`SELECT count(*) FROM import_item WHERE tenant_id = $1`, e.ids["b"]) != 0 {
		t.Error("shop B has items of shop A")
	}
	code, body := e.agent(keyB, "GET", "/status", "")
	if code != 200 || strings.Contains(body, `"ref":"um"`) {
		t.Errorf("shop B's status: %d %s", code, body)
	}
	r = e.importProducts(keyB, "PUT", "/products", `{"produtos":[{"nome":"Um"}]}`, 200)
	if r.Summary["create"] != 1 {
		t.Errorf("same name in another shop: %+v", r)
	}
	if e.count(`SELECT count(*) FROM import_item`) != 3 {
		t.Error("expected 2 items for A and 1 for B")
	}
	_ = catalog.Allergens
}
