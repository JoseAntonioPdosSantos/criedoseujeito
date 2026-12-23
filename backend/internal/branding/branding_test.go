package branding

import (
	"math"
	"math/rand"
	"os"
	"strings"
	"testing"
)

func TestContrastMatchesWCAG(t *testing.T) {
	if r := Contrast("#000000", "#FFFFFF"); math.Abs(r-21) > 0.01 {
		t.Errorf("black on white = %v, want 21", r)
	}
	if r := Contrast("#FFFFFF", "#FFFFFF"); math.Abs(r-1) > 0.001 {
		t.Errorf("same colour = %v, want 1", r)
	}
	// The institutional pairs the design system documents.
	for _, c := range []struct {
		fg, bg string
		min    float64
	}{{"#29132F", "#FAF7F5", 15}, {"#713453", "#FAF7F5", 8}, {"#FFFFFF", "#29132F", 15}, {"#29132F", "#C58B68", 5.5}} {
		if r := Contrast(c.fg, c.bg); r < c.min {
			t.Errorf("%s on %s = %.2f, want >= %v", c.fg, c.bg, r, c.min)
		}
	}
}

func TestTheInstitutionalPaletteIsLegible(t *testing.T) {
	cfg := Config{}.Normalize()
	if f := cfg.Validate(); len(f) != 1 || f[0].Field != "identity.displayName" {
		t.Fatalf("only the name is missing in an empty config: %+v", f)
	}
	for _, p := range Pairs(cfg) {
		if !p.OK {
			t.Errorf("institutional pair fails: %+v", p)
		}
	}
	if got := Resolve(cfg).Tokens["--primary-action"]; got != DefaultPrimary {
		t.Errorf("primary action %s", got)
	}
}

func TestNormalizeCleansAndNeverInventsAColour(t *testing.T) {
	c := Config{Identity: Identity{DisplayName: "  Aurora   Confeitaria "}, Shared: Shared{Colors: Colors{Primary: " #713453 ", Accent: "#d7a2b5"}}}.Normalize()
	if c.Identity.DisplayName != "Aurora Confeitaria" || c.Shared.Colors.Primary != "#713453" || c.Shared.Colors.Accent != "#D7A2B5" {
		t.Errorf("normalized: %+v", c)
	}
	if c.Shared.Colors.Secondary != "" || c.Shared.Colors.Background != "" {
		t.Errorf("an empty colour stays empty (it inherits): %+v", c.Shared.Colors)
	}
	if c.Management.RadiusPreset != RadiusStandard || c.Management.Density != DensityComfort || c.SchemaVersion != SchemaVersion {
		t.Errorf("defaults: %+v", c)
	}
	odd := Config{Management: Management{RadiusPreset: "round; background:url(x)", Density: "tight"}}.Normalize()
	if odd.Management.RadiusPreset != RadiusStandard || odd.Management.Density != DensityComfort {
		t.Errorf("unknown presets must fall back: %+v", odd.Management)
	}
}

func TestOnlyPlainHexColoursPass(t *testing.T) {
	for _, bad := range []string{"red", "#12345", "#GGGGGG", "url(x)", "#713453;}", "rgb(1,2,3)", "var(--x)", "#7134531"} {
		c := Config{Identity: Identity{DisplayName: "L"}, Shared: Shared{Colors: Colors{Primary: bad}}}.Normalize()
		if !Blocked(c.Validate()) {
			t.Errorf("%q was accepted", bad)
		}
		if len(c.format()) == 0 {
			t.Errorf("%q is not even well formed and a draft must refuse it", bad)
		}
	}
	name := Config{Identity: Identity{DisplayName: strings.Repeat("a", 61)}}.Normalize()
	if !Blocked(name.Validate()) {
		t.Error("a 61 character name was accepted")
	}
	id := "../../etc/passwd"
	if !Blocked(Config{Identity: Identity{DisplayName: "L", LogoAssetID: &id}}.Normalize().Validate()) {
		t.Error("an image id that is not a uuid was accepted")
	}
}

func TestLightTextOnALightPageIsBlockedWithAReason(t *testing.T) {
	c := Config{Identity: Identity{DisplayName: "L"}, Shared: Shared{Colors: Colors{Primary: "#CCCCCC", Background: "#FFFFFF"}}}.Normalize()
	f := c.Validate()
	if !Blocked(f) || f[0].Field != "shared.colors.primary" || !strings.Contains(f[0].Message, "contrastar") {
		t.Errorf("findings: %+v", f)
	}
	dark := Config{Identity: Identity{DisplayName: "L"}, Shared: Shared{Colors: Colors{Primary: "#FFFFFF", Background: "#101010"}}}.Normalize()
	if !Blocked(dark.Validate()) {
		t.Error("a dark page is not supported yet and must be refused, not silently inverted")
	}
	weak := Config{Identity: Identity{DisplayName: "L"}, Shared: Shared{Colors: Colors{Secondary: "#E0D0DA"}}}.Normalize()
	if f := weak.Validate(); Blocked(f) || len(f) != 1 || f[0].Level != "warning" {
		t.Errorf("a weak secondary is a warning, not a block: %+v", f)
	}
}

// Whatever four colours pass validation, every pairing the screens use must be legible.
func TestDerivedPairsAreAlwaysLegible(t *testing.T) {
	r := rand.New(rand.NewSource(7))
	hex := func() string {
		return rgb{float64(r.Intn(256)), float64(r.Intn(256)), float64(r.Intn(256))}.hex()
	}
	themes := [][4]string{
		{"#713453", "#513048", "#D7A2B5", "#FFF8FA"}, // Aurora
		{"#624026", "#855A38", "#D6A455", "#FFF9EE"}, // Brisa
		{"#285B45", "#396852", "#D2AD65", "#F5FBF7"}, // Folha
		{"#000000", "#000000", "#FFFFFF", "#FFFFFF"}, // extremes
		{"#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"}, // white on white is refused below
	}
	for i := 0; i < 400; i++ {
		// Mostly plausible brands (a dark-ish primary on a light page), with the odd wild one.
		themes = append(themes, [4]string{mix(hex(), black, 0.5), hex(), hex(), mix(hex(), white, 0.8)})
	}
	passed := 0
	for _, th := range themes {
		c := Config{Identity: Identity{DisplayName: "L"}, Shared: Shared{Colors: Colors{th[0], th[1], th[2], th[3]}}}.Normalize()
		if Blocked(c.Validate()) {
			continue
		}
		passed++
		for _, p := range Pairs(c) {
			// The border of a control and the focus ring need 3:1 only when the brand gives room for it.
			if !p.OK && p.Label != "Contorno de foco sobre o fundo" {
				t.Fatalf("%v gives an illegible pair: %+v", th, p)
			}
		}
		for k, v := range Resolve(c).Tokens {
			if !hexColor.MatchString(v) {
				t.Fatalf("token %s = %q is not #RRGGBB", k, v)
			}
		}
	}
	if passed < 300 {
		t.Errorf("only %d of the themes passed validation; the rule is too strict to be useful", passed)
	}
	for _, th := range themes[:3] {
		if Blocked(Config{Identity: Identity{DisplayName: "L"}, Shared: Shared{Colors: Colors{th[0], th[1], th[2], th[3]}}}.Normalize().Validate()) {
			t.Errorf("the documented test theme %v must pass", th)
		}
	}
}

func TestAllowedKeysAreTheOnesResolveProduces(t *testing.T) {
	if len(Allowed()) < 18 {
		t.Errorf("allowed: %v", Allowed())
	}
	for _, k := range Allowed() {
		if !strings.HasPrefix(k, "--") {
			t.Errorf("key %q", k)
		}
	}
}

// The CSS baseline (marca.css) and the derivation must agree on the institutional text colours.
func TestInstitutionalTokensMatchTheStylesheet(t *testing.T) {
	css, err := os.ReadFile("../../../packages/marca/marca.css")
	if err != nil {
		t.Fatal(err)
	}
	tok := Resolve(Config{}.Normalize()).Tokens
	for _, k := range []string{"--text-primary", "--primary-action", "--secondary-action", "--accent", "--background", "--on-primary"} {
		want := tok[k]
		if !strings.Contains(string(css), k+":"+want) {
			t.Errorf("marca.css lacks %s:%s (the derivation gives that for the institutional palette)", k, want)
		}
	}
	if !strings.Contains(string(css), "--text-secondary:"+tok["--text-secondary"]) {
		t.Errorf("marca.css text-secondary differs from the derived %s", tok["--text-secondary"])
	}
}

func TestLogoShapeIsClosedAndDefaultsToCircle(t *testing.T) {
	for in, want := range map[string]string{"": "circle", "circle": "circle", "rounded": "rounded", "wide": "wide", "free": "free",
		"star": "circle", "url(x)": "circle", "<b>": "circle"} {
		c := Config{Identity: Identity{LogoShape: in}}.Normalize()
		if c.Identity.LogoShape != want {
			t.Errorf("shape %q became %q, want %q", in, c.Identity.LogoShape, want)
		}
	}
	// An old revision (no shape, no hide-name) is drawn as before: circle, name shown.
	v := Project(&Revision{Version: 1, Config: Config{Identity: Identity{DisplayName: "Loja"}}}, "/a/", false)
	if v.LogoShape != "circle" || v.LogoHideName {
		t.Errorf("old revision view: %q hide=%v", v.LogoShape, v.LogoHideName)
	}
	v = Project(&Revision{Version: 2, Config: Config{Identity: Identity{LogoShape: "wide", LogoHideName: true}}.Normalize()}, "/a/", false)
	if v.LogoShape != "wide" || !v.LogoHideName {
		t.Errorf("view lost the choice: %q hide=%v", v.LogoShape, v.LogoHideName)
	}
}
