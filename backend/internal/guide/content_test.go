package guide

import (
	"encoding/json"
	"errors"
	"os"
	"strings"
	"testing"
)

// All content here is synthetic, made for the tests: none of it is a rule or an approved guidance.

func sample() Content {
	return Content{Theme: "ALERGENICOS", Title: "[TESTE] Título", Question: "Pergunta?", Summary: "Resposta.", Context: "Contexto.",
		Todo: "Fazer.", Reason: "Porque sim.", Caveat: "Só para teste.", ReviewBy: "2030-01-01",
		Claims:        []Claim{{Text: "Afirmação de teste.", Category: Practice, Sources: []Reference{{ID: "s"}}}},
		Applicability: Applicability{Activities: []string{"ALIMENTO_PREPARADO"}}}
}

func TestDraftsRefuseMarkupAddressesAndHiddenCharacters(t *testing.T) {
	if _, err := sample().Clean(); err != nil {
		t.Fatal(err)
	}
	for name, text := range map[string]string{"html": "<script>alert(1)</script>", "tag": "a <b>b</b>", "url": "veja https://exemplo.test",
		"www": "veja www.exemplo.test", "script url": "javascript:alert(1)", "data url": "data:text/html,x", "hidden": "abc‮def", "control": "a\x00b"} {
		for field, set := range map[string]func(*Content){
			"summary": func(c *Content) { c.Summary = text }, "claim": func(c *Content) { c.Claims[0].Text = text },
			"checklist": func(c *Content) { c.Checklist = []string{text} }, "provision": func(c *Content) { c.Claims[0].Sources[0].Provision = text },
		} {
			c := sample()
			set(&c)
			var e *FieldError
			if _, err := c.Clean(); !errors.As(err, &e) {
				t.Errorf("%s in %s accepted: %v", name, field, err)
			}
		}
	}
	for field, set := range map[string]func(*Content){
		"action":   func(c *Content) { c.Action = "https://exemplo.test" },
		"theme":    func(c *Content) { c.Theme = "OUTRO" },
		"place":    func(c *Content) { c.Places = []string{"VITRINE"} },
		"category": func(c *Content) { c.Claims[0].Category = "LEI" },
		"city":     func(c *Content) { c.Applicability.Cities = []string{"Campo Grande"} },
		"date":     func(c *Content) { c.ReviewBy = "amanhã" },
	} {
		c := sample()
		set(&c)
		if _, err := c.Clean(); err == nil {
			t.Errorf("%s accepted", field)
		}
	}
	c := sample()
	c.Sources = []Source{{ID: "forged"}}
	if got, err := c.Clean(); err != nil || got.Sources != nil {
		t.Errorf("a browser filled the sources: %v %v", got.Sources, err)
	}
}

func TestOnlyOfficialAddresses(t *testing.T) {
	for _, u := range []string{"https://www.in.gov.br/web/dou/-/x", "https://www.gov.br/anvisa/a.pdf", "https://www.rio.rj.gov.br/x", "https://www.camara.leg.br/x", "https://gov.br/x"} {
		if !OfficialURL(u) {
			t.Errorf("refused %s", u)
		}
	}
	for _, u := range []string{"http://www.gov.br/x", "https://gov.br.exemplo.com/x", "https://exemplo.com/gov.br", "https://user@www.gov.br/x",
		"https://www.gov.br:8443/x", "https://127.0.0.1/x", "https://localhost/x", "javascript:alert(1)", "https://evilgov.br/x", "//www.gov.br/x",
		"https://www.gov.br/ x", `https://www.gov.br/"x`, "file:///etc/passwd", ""} {
		if OfficialURL(u) {
			t.Errorf("accepted %s", u)
		}
	}
}

// REG-T01, GOV-T02: the answer has three values, and a local rule never travels.
func TestApplicabilityHasThreeAnswers(t *testing.T) {
	food := Applicability{Activities: []string{"ALIMENTO_PREPARADO"}}
	packed := Applicability{Activities: []string{"ALIMENTO_PREPARADO", "ALIMENTO_REVENDA"}, Packaging: []string{"EMBALADO_ANTES"}}
	city := Applicability{Activities: []string{"ALIMENTO_PREPARADO"}, Cities: []string{"MS/Campo Grande"}}
	state := Applicability{Activities: []string{"ALIMENTO_PREPARADO", "ALIMENTO_REVENDA"}, UFs: []string{"PE"}}
	other := Applicability{Activities: []string{"NAO_ALIMENTO"}}
	baker := Profile{Activity: "ALIMENTO_PREPARADO", Packaging: "EMBALADO_NA_HORA", UF: "MS", City: "Campo  grande"}
	reseller := Profile{Activity: "ALIMENTO_REVENDA", Packaging: "EMBALADO_ANTES", UF: "PE", City: "Recife"}
	shoes := Profile{Activity: "NAO_ALIMENTO", Packaging: "NAO_SEI", UF: "PE"}
	unknown := Profile{Activity: "NAO_SEI", Packaging: "NAO_SEI"}
	varied := Profile{Activity: "ALIMENTO_PREPARADO", Packaging: "VARIA", UF: "SP"}
	for _, c := range []struct {
		name string
		a    Applicability
		p    Profile
		want string
	}{
		{"bakery, food", food, baker, Applies}, {"reseller, food preparation", food, reseller, NotApplies}, {"shoes, food", food, shoes, NotApplies},
		{"nothing said", food, unknown, Undetermined}, {"made on request, pre-packed only", packed, baker, NotApplies},
		{"reseller pre-packed", packed, reseller, Applies}, {"packaging varies", packed, varied, Undetermined},
		{"its own city", city, baker, Applies}, {"another city", city, reseller, NotApplies}, {"city not said", city, unknown, NotApplies},
		{"its own state", state, reseller, Applies}, {"another state", state, baker, NotApplies}, {"state not said", state, unknown, NotApplies},
		{"other trade", other, shoes, Applies}, {"other trade, baker", other, baker, NotApplies},
	} {
		if got := c.a.Match(c.p); got != c.want {
			t.Errorf("%s: %s, want %s", c.name, got, c.want)
		}
	}
}

// GOV-T01: an obligation needs a norm, a provision, conditions and the right reviewers.
func TestWhatIsNeededToBeReviewed(t *testing.T) {
	norm := Source{ID: "n", Nature: "NORMA", Sphere: "FEDERAL", Verification: "VERIFIED", Status: "ACTIVE"}
	guidance := Source{ID: "s", Nature: "ORIENTACAO_OFICIAL", Sphere: "FEDERAL", Verification: "VERIFIED", Status: "ACTIVE"}
	proposal := Source{ID: "p", Nature: "EM_ELABORACAO", Sphere: "FEDERAL"}
	local := Source{ID: "m", Nature: "NORMA", Sphere: "MUNICIPAL", UF: "MS", City: "Campo Grande"}
	all := []Source{norm, guidance, proposal, local}
	const today = "2027-01-01"
	claim := func(category, id, provision string) func(*Content) {
		return func(c *Content) {
			c.Claims = []Claim{{Text: "x", Category: category, Sources: []Reference{{ID: id, Provision: provision}}}}
		}
	}
	for name, c := range map[string]struct {
		change func(*Content)
		ok     bool
	}{
		"as it is":                  {func(*Content) {}, true},
		"obligation":                {claim(Normative, "n", "art. 1 (teste)"), true},
		"obligation without device": {claim(Normative, "n", ""), false},
		"obligation over guidance":  {claim(Normative, "s", "p. 1"), false},
		"obligation without source": {func(c *Content) { c.Claims = []Claim{{Text: "x", Category: Normative}} }, false},
		"proposal as ground":        {claim(Practice, "p", ""), false},
		"missing source":            {claim(Practice, "zzz", ""), false},
		"official guidance":         {claim(Official, "s", ""), true},
		"platform rule, no source":  {func(c *Content) { c.Claims = []Claim{{Text: "x", Category: Platform}} }, true},
		"no activity":               {func(c *Content) { c.Applicability.Activities = nil }, false},
		"review date past":          {func(c *Content) { c.ReviewBy = today }, false},
		"no caveat":                 {func(c *Content) { c.Caveat = "" }, false},
		"municipal, everywhere":     {claim(Normative, "m", "art. 1"), false},
		"municipal, its city only": {func(c *Content) {
			claim(Normative, "m", "art. 1")(c)
			c.Applicability.Cities = []string{"MS/Campo Grande"}
		}, true},
		"municipal, another city": {func(c *Content) { claim(Normative, "m", "art. 1")(c); c.Applicability.Cities = []string{"MS/Dourados"} }, false},
	} {
		content := sample()
		c.change(&content)
		if err := content.Complete(all, false, today); (err == nil) != c.ok {
			t.Errorf("%s: %v", name, err)
		}
	}
	again := sample()
	if err := again.Complete(all, true, today); err == nil {
		t.Error("a new version without saying what changed")
	}
	if Checked([]Source{norm, proposal}) || !Checked([]Source{norm}) {
		t.Error("checked sources")
	}
}

func TestRequiredReviews(t *testing.T) {
	food := sample()
	if got := food.Required(); len(got) != 1 || got[0][0] != "TECHNICAL" {
		t.Errorf("food: %v", got)
	}
	food.Claims[0].Category = Normative
	if got := food.Required(); len(got) != 2 {
		t.Errorf("legal food: %v", got)
	}
	other := sample()
	other.Applicability.Activities = []string{"NAO_ALIMENTO"}
	if got := other.Required(); len(got) != 1 || len(got[0]) != 2 {
		t.Errorf("other trade: %v", got)
	}
}

func TestFeedbackLosesWhatLooksPersonal(t *testing.T) {
	got := Redact("fale com maria@exemplo.test, @maria.doces, +55 (81) 99999-1234 ou 123.456.789-09")
	for _, secret := range []string{"maria", "99999", "456"} {
		if strings.Contains(got, secret) {
			t.Errorf("%q kept %q", got, secret)
		}
	}
}

// The drafts kept in the documentation are valid drafts, and are not approved: none says until when it holds, so none
// can be sent to review without a person deciding it.
func TestDocumentedDraftsAreOnlyDrafts(t *testing.T) {
	raw, err := os.ReadFile("../../../docs/ecossistema/D4-rascunhos-do-guia.json")
	if err != nil {
		t.Fatal(err)
	}
	var file struct {
		Sources []Source
		Topics  []struct {
			Slug    string
			Content Content
		}
	}
	if err := json.Unmarshal(raw, &file); err != nil {
		t.Fatal(err)
	}
	for _, s := range file.Sources {
		if _, err := CleanSource(s); err != nil || !strings.Contains(s.Title, "a verificar") {
			t.Errorf("%s: %v", s.ID, err)
		}
	}
	if len(file.Topics) == 0 {
		t.Fatal("no drafts")
	}
	for _, topic := range file.Topics {
		c, err := topic.Content.Clean()
		if err != nil {
			t.Errorf("%s: %v", topic.Slug, err)
		}
		if c.ReviewBy != "" || c.Complete(file.Sources, false, "2027-01-01") == nil {
			t.Errorf("%s could be sent to review as it is", topic.Slug)
		}
		for _, claim := range c.Claims {
			if claim.Category == Normative {
				t.Errorf("%s states an obligation nobody reviewed", topic.Slug)
			}
		}
	}
}
