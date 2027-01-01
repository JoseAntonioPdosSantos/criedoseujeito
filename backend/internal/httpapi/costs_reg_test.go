package httpapi_test

import (
	"encoding/json"
	"fmt"
	"net/http"
	"testing"
	"time"

	"criedoseujeito/api/internal/product"
)

// REG-03, REG-05 and REG-06 through the panel's own calls, with synthetic data.

func (e *env) readJSON(c *http.Cookie, path string) map[string]any {
	e.t.Helper()
	var out map[string]any
	if err := json.Unmarshal([]byte(e.want(200, "GET", path, "", c)), &out); err != nil {
		e.t.Fatal(err)
	}
	return out
}

func at(v any, path ...any) any {
	for _, p := range path {
		switch k := p.(type) {
		case string:
			m, _ := v.(map[string]any)
			v = m[k]
		case int:
			l, _ := v.([]any)
			if k >= len(l) {
				return nil
			}
			v = l[k]
		}
	}
	return v
}

// combined is a shop selling one product with part of the price to be agreed, and one order of it with delivery.
func combined(t *testing.T, e *env) (owner *http.Cookie, orderID string, quoted int64) {
	t.Helper()
	owner = e.login("a@exemplo.test")
	d := bakery(t)
	p := tarte()
	p.ID, p.Name, p.BaseCents, p.PriceOnRequest = "sobmedida", "Sob medida", nil, true
	p.Attributes = p.Attributes[1:] // only the optional candles: everything else is to be agreed
	d.ProductTypes = []product.Type{p}
	e.catalog("PUT", "", map[string]any{"revision": 0, "document": d}, owner, 200)
	e.catalog("POST", "/publish", map[string]any{"revision": 1}, owner, 200)
	e.want(200, "PUT", "/api/v1/shop/schedule", `{"capacity":[9,9,9,9,9,9,9],"windows":["09:00-12:00"],"horizonDays":30,"holdHours":48}`, owner)
	customer := e.customerOf("a", ana)
	days := e.days(customer, `{"extras":[{"kind":"configured","productId":"sobmedida","config":{"quantity":1,"answers":[]}}]}`).Days
	body := fmt.Sprintf(`{"selection":{"delivery":false},"extras":[{"kind":"configured","productId":"sobmedida","config":{"quantity":1,"answers":[]}}],
		"catalogVersion":1,"day":"%s","window":"09:00-12:00","name":"Ana","totalCents":0,"ceilingCents":0,"accepted":true}`, days[0])
	if code, out := e.submit(customer, "chave-combinado-0001", body); code != 201 {
		t.Fatalf("submit: %d %+v", code, out)
	}
	list := e.readJSON(owner, "/api/v1/shop/orders")
	return owner, at(list, "orders", 0, "id").(string), 0
}

func period() string {
	return fmt.Sprintf("?from=%s&to=%s", time.Now().AddDate(0, 0, -1).Format("2006-01-02"), time.Now().AddDate(0, 0, 60).Format("2006-01-02"))
}

// REG-03: R$ 180,00 agreed and R$ 70,00 of cost leave R$ 110,00, and the value is kept.
func TestREG03TheSettledValueIsTheRevenue(t *testing.T) {
	e := setup(t)
	owner, id, _ := combined(t, e)
	e.sheet("POST", "", `{"kind":"target","target":{"productId":"sobmedida"},"outputQty":"1","outputUnit":"un","manualCostCents":7000,"incidence":"unit"}`, owner, http.StatusCreated)
	e.want(200, "PUT", "/api/v1/shop/costs/products", `{"productId":"sobmedida","packaging":"included"}`, owner)
	e.want(409, "POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true}`, owner)
	e.want(200, "POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true,"agreedCents":18000}`, owner)
	v := e.readJSON(owner, "/api/v1/shop/costs/overview"+period())
	if at(v, "revenueCents") != 18000.0 || at(v, "totals", "costCents") != 7000.0 || at(v, "totals", "contributionCents") != 11000.0 || at(v, "totals", "contributionBps") != 6111.0 {
		t.Errorf("overview: %v", v)
	}
	// The order itself keeps what was quoted.
	var total int64
	if err := e.admin.QueryRow(t.Context(), `SELECT total_cents FROM customer_order WHERE id::text = $1`, id).Scan(&total); err != nil || total != 0 {
		t.Errorf("the order was rewritten: %d %v", total, err)
	}
}

// REG-05: what has no cost has no margin of zero, ranks after what is known, and the coverage says its universe.
func TestREG05UnknownIsNullAndNeverRanked(t *testing.T) {
	e := setup(t)
	owner, id, _ := combined(t, e)
	e.want(200, "POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true,"agreedCents":18000}`, owner)
	v := e.readJSON(owner, "/api/v1/shop/costs/overview"+period())
	row := at(v, "products", 0)
	for _, k := range []string{"costCents", "cmvBps", "contributionCents", "contributionBps"} {
		if got := at(row, k); got != nil {
			t.Errorf("%s of a product without cost: %v", k, got)
		}
	}
	if at(v, "totals") != nil || at(v, "coverage", "eligibleOrders") != 1.0 || at(v, "coverage", "completeOrders") != 0.0 ||
		at(v, "coverage", "eligibleRevenueCents") != 18000.0 || at(v, "coverage", "revenueBasisPoints") != 0.0 || at(v, "receivedCents") != nil {
		t.Errorf("coverage: %v", v)
	}
}

// REG-06: the overview and the closing count the same revenue, delivery apart, and what is still to be delivered
// is said.
func TestREG06OverviewAndClosingAgree(t *testing.T) {
	e := setup(t)
	owner, id, _ := combined(t, e)
	e.want(200, "POST", "/api/v1/shop/orders/"+id+"/decision", `{"action":"confirm","agreed":true,"agreedCents":18000,"agreedDeliveryCents":2000}`, owner)
	// Move the order to yesterday, so that the period can be closed.
	if _, err := e.admin.Exec(t.Context(), `UPDATE customer_order SET day = current_date - 1 WHERE id::text = $1`, id); err != nil {
		t.Fatal(err)
	}
	from := time.Now().AddDate(0, 0, -2).Format("2006-01-02")
	to := time.Now().AddDate(0, 0, -1).Format("2006-01-02")
	v := e.readJSON(owner, "/api/v1/shop/costs/overview?from="+from+"&to="+to)
	var closing map[string]any
	_ = json.Unmarshal([]byte(e.want(200, "POST", "/api/v1/shop/costs/closings/preview",
		`{"from":"`+from+`","to":"`+to+`","openingCents":0,"purchasesCents":0,"closingCents":0}`, owner)), &closing)
	if at(v, "revenueCents") != 18000.0 || at(v, "deliveryRevenueCents") != 2000.0 || at(closing, "result", "revenueCents") != 18000.0 {
		t.Errorf("overview %v delivery %v, closing %v", at(v, "revenueCents"), at(v, "deliveryRevenueCents"), at(closing, "result", "revenueCents"))
	}
	if at(v, "basis") != "CONFIRMED_BY_DELIVERY_DATE" || at(v, "upcomingRevenueCents") != 0.0 {
		t.Errorf("basis: %v %v", at(v, "basis"), at(v, "upcomingRevenueCents"))
	}
}
