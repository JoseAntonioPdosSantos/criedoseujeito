package httpapi_test

import (
	"context"
	"encoding/json"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/mailer"
	"criedoseujeito/api/internal/personal"
)

const dora = "+5581933334444"

func TestPersonalIsOffByDefault(t *testing.T) {
	e := newGiftEnv(t, false, false)
	p := e.person(ana, "ana@cliente.test")
	for _, r := range [][2]string{{"GET", "/personal"}, {"PUT", "/personal/preferences"}, {"GET", "/orders/a/X/repeat"}} {
		e.want(r[0], r[1], "{}", p.account, 404)
	}
	if body := e.want("GET", "/features", "", p.account, 200); strings.TrimSpace(body) != "{}" {
		t.Errorf("features: %s", body)
	}
}

func TestPersonalSpace(t *testing.T) {
	t.Setenv("MC_FEATURE_PERSONAL", "on")
	e := newGiftEnv(t, false, false)
	p, other := e.person(ana, "ana@cliente.test"), e.person(dora, "dora@cliente.test")
	// Nothing without a full session, and nothing kept without consent.
	e.exec(`UPDATE tenant SET published = true`)
	e.want("GET", "/personal", "", p.link, 409)
	e.want("PUT", "/personal/preferences", `{"flavors":["ninho"]}`, p.account, 409)
	e.want("PUT", "/personal/consents", `{"purpose":"REMINDERS","granted":true,"notice":"rascunho-1"}`, p.account, 409)
	e.want("PUT", "/personal/consents", `{"purpose":"PERSONAL","granted":true,"notice":"outro"}`, p.account, 409)
	e.want("PUT", "/personal/consents", `{"purpose":"PERSONAL","granted":true,"notice":"rascunho-1"}`, p.account, 204)
	e.want("PUT", "/personal/preferences", `{"flavors":["ninho"," ninho ","<b>"],"budgetCents":30000}`, p.account, 204)
	e.want("PUT", "/personal/preferences", `{"budgetCents":-1}`, p.account, 422)
	e.want("POST", "/personal/favorites", `{"list":"FAVORITE","shop":"nao-existe"}`, p.account, 404)
	var fav personal.Favorite
	if err := json.Unmarshal([]byte(e.want("POST", "/personal/favorites", `{"list":"WISH","shop":"loja-a"}`, p.account, 201)), &fav); err != nil || fav.Name == "" {
		t.Fatalf("favorite: %v %+v", err, fav)
	}
	// Another person neither sees nor removes it.
	e.want("PUT", "/personal/consents", `{"purpose":"PERSONAL","granted":true,"notice":"rascunho-1"}`, other.account, 204)
	e.want("DELETE", "/personal/favorites/"+fav.ID, "", other.account, 404)
	if body := e.want("GET", "/personal", "", other.account, 200); strings.Contains(body, fav.ID) || strings.Contains(body, "ninho") {
		t.Errorf("another sees: %s", body)
	}

	soon := time.Now().AddDate(0, 0, 5)
	occasion := `{"label":"Aniversário da mãe","day":` + itoa(soon.Day()) + `,"month":` + itoa(int(soon.Month())) + `,"leadDays":14,"remind":true}`
	e.want("PUT", "/personal/occasions", occasion, p.account, 409) // reminders not allowed yet
	e.want("PUT", "/personal/consents", `{"purpose":"REMINDERS","granted":true,"notice":"rascunho-1"}`, p.account, 204)
	var o personal.Occasion
	if err := json.Unmarshal([]byte(e.want("PUT", "/personal/occasions", occasion, p.account, 200)), &o); err != nil || o.ID == "" {
		t.Fatalf("occasion: %v %+v", err, o)
	}
	e.want("PUT", "/personal/occasions", `{"id":"`+o.ID+`","version":9,"label":"x","day":1,"month":1}`, p.account, 409)
	e.want("PUT", "/personal/occasions", `{"label":"x","day":31,"month":2}`, p.account, 422)

	ctx := context.Background()
	mail, err := mailer.FromEnv()
	if err != nil || mail == nil {
		t.Fatal(err)
	}
	remind := func() int {
		n, err := personal.Remind(ctx, e.pool, mail, "https://x.test", time.Now())
		if err != nil {
			t.Fatal(err)
		}
		return n
	}
	if n, again := remind(), remind(); n != 1 || again != 0 {
		t.Fatalf("reminders: %d then %d", n, again)
	}
	// Withdrawn: nothing else is sent, even for a new date.
	e.want("PUT", "/personal/consents", `{"purpose":"REMINDERS","granted":false}`, p.account, 204)
	e.exec(`DELETE FROM occasion_reminder`)
	if n := remind(); n != 0 {
		t.Errorf("sent after revoking: %d", n)
	}
	// The kill switch.
	e.exec(`INSERT INTO platform_switch (feature, off) VALUES ('personal', true)`)
	e.want("GET", "/personal", "", p.account, 404)
	e.exec(`DELETE FROM platform_switch`)
	e.want("PUT", "/personal/consents", `{"purpose":"PERSONAL","granted":false}`, p.account, 204)
	var left int
	if err := e.admin.QueryRow(ctx, `SELECT (SELECT count(*) FROM account_preference WHERE account_id = $1)
		+ (SELECT count(*) FROM account_favorite WHERE account_id = $1) + (SELECT count(*) FROM account_occasion WHERE account_id = $1)`, p.id).Scan(&left); err != nil || left != 0 {
		t.Fatalf("left after revoking: %d %v", left, err)
	}
}

func TestNextDate(t *testing.T) {
	on := func(s string) time.Time { d, _ := time.Parse("2006-01-02", s); return d }
	year := 2027
	for _, c := range []struct {
		month, day int
		year       *int
		today      string
		want       string
		ok         bool
	}{
		{2, 29, nil, "2027-01-01", "2027-02-28", true},
		{2, 29, nil, "2028-01-01", "2028-02-29", true},
		{1, 1, nil, "2027-01-01", "2027-01-01", true},
		{1, 1, nil, "2027-01-02", "2028-01-01", true},
		{3, 5, &year, "2027-03-06", "2027-03-05", false},
	} {
		got, ok := personal.Next(c.month, c.day, c.year, on(c.today))
		if got.Format("2006-01-02") != c.want || ok != c.ok {
			t.Errorf("%+v: %s %v", c, got.Format("2006-01-02"), ok)
		}
	}
}
