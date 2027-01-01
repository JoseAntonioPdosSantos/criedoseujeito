package branding

import "testing"

func TestTemplateFallsBackAndOnlyKnownOnesAreSaved(t *testing.T) {
	for _, x := range []struct{ chosen, fallback, want string }{
		{"", "classic", "classic"}, {"", "atelier", "atelier"}, {"studio", "classic", "studio"},
		{"<script>", "gallery", "gallery"}, {"", "", "classic"}, {"", "nope", "classic"},
	} {
		if got := Template(Config{Template: x.chosen}, x.fallback); got != x.want {
			t.Errorf("Template(%q, %q) = %q, want %q", x.chosen, x.fallback, got, x.want)
		}
	}
	for chosen, ok := range map[string]bool{"": true, "classic": true, "atelier": true, "gallery": true, "essential": true, "studio": true, "Atelier": false, "../x": false} {
		c := Config{Identity: Identity{DisplayName: "Loja"}, Template: chosen}.Normalize()
		if got := !Blocked(c.Validate()); got != ok {
			t.Errorf("template %q accepted: %v", chosen, got)
		}
	}
	// A value an older or newer version stored is ignored when read, not handed on to the page.
	if c := readConfig([]byte(`{"identity":{"displayName":"Loja"},"storefrontTemplate":"mosaico-9"}`)); c.Template != "" {
		t.Errorf("unknown template kept: %q", c.Template)
	}
}
