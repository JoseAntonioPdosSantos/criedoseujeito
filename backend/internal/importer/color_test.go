package importer_test

import (
	"slices"
	"strings"
	"testing"

	"criedoseujeito/api/internal/importer"
	"criedoseujeito/api/internal/themes"
)

var seeds = map[string]themes.Colors{
	"terrosa-e-clara": {Primary: "#624026", Secondary: "#855A38", Accent: "#D6A455", Background: "#FFF9EE"},
	"verde":           {Primary: "#285B45", Secondary: "#396852", Accent: "#D6A455", Background: "#F6FAF7"},
	"violeta":         {Primary: "#4B2A7B", Secondary: "#6B3FA0", Accent: "#C9A8F0", Background: "#F7F2FC"},
	"ametista":        {Primary: "#624478", Secondary: "#7451B5", Accent: "#B68B49", Background: "#F6F5F8"},
}

func TestTheSeedThemesAreFarApartButEachIsNearItself(t *testing.T) {
	for a, ca := range seeds {
		for b, cb := range seeds {
			d := importer.PaletteDistance(ca, cb)
			switch {
			case a == b && d != 0:
				t.Errorf("%s to itself: %v", a, d)
			case a != b && d <= importer.NearThreshold:
				t.Errorf("%s and %s are %.3f apart, within the threshold %.3f", a, b, d, importer.NearThreshold)
			}
		}
	}
	// A brand that is the same palette with every role a little off is the same theme.
	near := themes.Colors{Primary: "#664429", Secondary: "#8A5E3D", Accent: "#D9A85C", Background: "#FFFAF0"}
	lib := []themes.Neighbour{{Slug: "verde", Status: "PUBLISHED", Colors: seeds["verde"]}, {Slug: "terrosa-e-clara", Status: "PUBLISHED", Colors: seeds["terrosa-e-clara"]}}
	got := importer.Nearest(near, lib)
	if len(got) != 1 || got[0].Slug != "terrosa-e-clara" {
		t.Errorf("nearest = %+v", got)
	}
}

func TestAPaletteBecomesFourRolesByFixedRules(t *testing.T) {
	// A pink-and-cocoa brand with a cream background, as read from a profile photo and posts.
	a, err := importer.Analyze([]importer.Swatch{{"#FBF3E9", 30}, {"#7A2F4A", 25}, {"#4A2B20", 20}, {"#D9A05B", 8}, {"#E7B6C4", 5}})
	if err != nil {
		t.Fatal(err)
	}
	r := a.Roles
	if r.Background != "#FBF3E9" || r.Primary != "#7A2F4A" {
		t.Errorf("roles = %+v", r)
	}
	if r.Secondary == r.Primary || r.Accent == r.Primary || r.Accent == r.Secondary {
		t.Errorf("a role repeated: %+v", r)
	}
	if len(a.Findings) != 0 || a.Adjusted != nil {
		t.Errorf("a good palette should have no findings: %+v %+v", a.Findings, a.Adjusted)
	}
	// Same input, same answer.
	b, _ := importer.Analyze([]importer.Swatch{{"#FBF3E9", 30}, {"#7A2F4A", 25}, {"#4A2B20", 20}, {"#D9A05B", 8}, {"#E7B6C4", 5}})
	if a.Roles != b.Roles {
		t.Error("analysis is not deterministic")
	}
}

func TestAPaletteThatFailsTheContractGetsAnAdjustedVersion(t *testing.T) {
	// A pale, bright brand: its second colour is too light to read against its own background.
	a, err := importer.Analyze([]importer.Swatch{{"#FFF7F0", 40}, {"#F4A6B8", 35}, {"#FFD27F", 10}})
	if err != nil {
		t.Fatal(err)
	}
	if len(a.Findings) == 0 {
		t.Fatalf("expected findings for %+v", a.Roles)
	}
	if a.Adjusted == nil || len(a.Changes) == 0 {
		t.Fatalf("no adjusted version: %+v", a)
	}
	for _, f := range themes.Check(*a.Adjusted) {
		if f.Level == "error" {
			t.Errorf("the adjusted palette still fails: %+v", f)
		}
	}
	if a.Adjusted.Background != a.Roles.Background || a.Adjusted.Accent != a.Roles.Accent {
		t.Errorf("only primary and secondary may change: %+v -> %+v", a.Roles, a.Adjusted)
	}
	if !strings.Contains(strings.Join(a.Changes, " "), "secundária") {
		t.Errorf("changes = %v", a.Changes)
	}
}

func TestMissingRolesAreDerivedAndSaid(t *testing.T) {
	a, err := importer.Analyze([]importer.Swatch{{"#4A2B20", 1}})
	if err != nil {
		t.Fatal(err)
	}
	if a.Roles.Primary != "#4A2B20" || a.Roles.Background == "" || len(a.Notes) != 3 {
		t.Errorf("one colour: %+v %v", a.Roles, a.Notes)
	}
	for _, f := range themes.Check(a.Roles) {
		if f.Level == "error" {
			t.Errorf("derived palette fails: %+v", f)
		}
	}
	// A colour the palette has only in a light tone is darkened for the primary, and said.
	a, _ = importer.Analyze([]importer.Swatch{{"#F4A6B8", 1}})
	if !slices.ContainsFunc(a.Notes, func(n string) bool { return strings.HasPrefix(n, "principal:") }) {
		t.Errorf("notes = %v", a.Notes)
	}
}

func TestSwatchesAreCheckedAndMerged(t *testing.T) {
	bad := [][]importer.Swatch{nil, {{"vermelho", 1}}, {{"#12345", 1}}, {{"#GG0000", 1}}, {{"#112233", -1}}, make([]importer.Swatch, 13)}
	for _, in := range bad {
		if _, err := importer.CleanSwatches(in); err == nil {
			t.Errorf("accepted %+v", in)
		}
	}
	got, err := importer.CleanSwatches([]importer.Swatch{{"#aabbcc", 0}, {"#AABBCC", 2}, {"#112233", 1}})
	if err != nil || len(got) != 2 || got[0].Hex != "#AABBCC" || got[0].Weight != 3 {
		t.Errorf("merge = %+v %v", got, err)
	}
}
