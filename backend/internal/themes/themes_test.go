package themes

import (
	"errors"
	"strings"
	"testing"

	"criedoseujeito/api/internal/branding"
)

// The four themes that ship with the library (migration 036): none may stop publishing.
var seeds = map[string]Colors{
	"terrosa-e-clara": {"#624026", "#855A38", "#D6A455", "#FFF9EE"},
	"verde":           {"#285B45", "#396852", "#D6A455", "#F6FAF7"},
	"violeta":         {"#4B2A7B", "#6B3FA0", "#C9A8F0", "#F7F2FC"},
	"ametista":        {"#624478", "#7451B5", "#B68B49", "#F6F5F8"},
}

func TestShippedThemesCanBePublished(t *testing.T) {
	for slug, c := range seeds {
		if f := Check(c); branding.Blocked(f) {
			t.Errorf("%s is blocked: %+v", slug, f)
		}
	}
}

func TestCheckIsTheBrandingContract(t *testing.T) {
	// A dark background and a pale primary are what the shop's own editor refuses too.
	if f := Check(Colors{"#CCCCCC", "#713453", "#C58B68", "#FAF7F5"}); !branding.Blocked(f) {
		t.Errorf("pale primary on a light background: %+v", f)
	}
	f := Check(Colors{"#29132F", "#713453", "#C58B68", "#222222"})
	if !branding.Blocked(f) || f[0].Field != "colors.background" {
		t.Errorf("dark background: %+v", f)
	}
	tokens, pairs := Preview(seeds["verde"])
	if tokens["--primary-action"] != "#285B45" || len(pairs) == 0 {
		t.Errorf("preview: %v %v", tokens["--primary-action"], pairs)
	}
}

func TestCleanRefusesWhatIsNotAWellFormedTheme(t *testing.T) {
	ok := Input{Name: "  Café  ", Description: " quente ", Colors: Colors{"#aabbcc", "#112233", "#445566", "#fafafa"}}
	got, err := ok.Clean()
	if err != nil || got.Name != "Café" || got.Description != "quente" || got.Colors.Primary != "#AABBCC" || got.Colors.Background != "#FAFAFA" {
		t.Fatalf("clean: %+v %v", got, err)
	}
	for name, mut := range map[string]func(*Input){
		"sem nome":           func(i *Input) { i.Name = "  " },
		"nome longo":         func(i *Input) { i.Name = strings.Repeat("a", 61) },
		"nome com controle":  func(i *Input) { i.Name = "a\x00b" },
		"descrição longa":    func(i *Input) { i.Description = strings.Repeat("a", 301) },
		"cor sem #":          func(i *Input) { i.Colors.Primary = "aabbcc" },
		"cor curta":          func(i *Input) { i.Colors.Accent = "#abc" },
		"cor com função css": func(i *Input) { i.Colors.Secondary = "red; background:url(x)" },
		"cor com script":     func(i *Input) { i.Colors.Background = "#FAFAFA<script>" },
		"cor vazia":          func(i *Input) { i.Colors.Background = "" },
	} {
		in := ok
		mut(&in)
		var fe *FieldError
		if _, err := in.Clean(); !errors.As(err, &fe) {
			t.Errorf("%s: %v", name, err)
		}
	}
}

func TestSlugify(t *testing.T) {
	for in, want := range map[string]string{"Terrosa e clara": "terrosa-e-clara", "Maçã & Canela!": "maca-canela", "  --Verde--  ": "verde",
		"Ação Rápida": "acao-rapida", strings.Repeat("ab ", 30): strings.TrimRight(strings.Repeat("ab-", 14)[:40], "-")} {
		if got := Slugify(in); got != want || (got != "" && !ValidSlug(got)) {
			t.Errorf("Slugify(%q) = %q, want %q", in, got, want)
		}
	}
	if Slugify("!!!") != "" || ValidSlug("") || ValidSlug("-a") || ValidSlug("a--b") || ValidSlug("A") {
		t.Error("invalid identifiers accepted")
	}
}
