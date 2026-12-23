package program_test

import (
	"os/exec"
	"slices"
	"strings"
	"testing"
)

// Each program carries the routes of its own area only, and none opens a
// WhatsApp session: that is the worker's (decision 0038).
func TestProgramsCarryTheirOwnArea(t *testing.T) {
	const api = "criedoseujeito/api/"
	areas := []string{"usuario", "loja", "painel", "admin"}
	for _, name := range append(slices.Clone(areas), "proxy", "ferramentas") {
		out, err := exec.Command("go", "list", "-deps", api+"cmd/"+name).CombinedOutput()
		if err != nil {
			t.Fatalf("go list %s: %v\n%s", name, err, out)
		}
		for _, path := range strings.Fields(string(out)) {
			if strings.Contains(path, "go.mau.fi/whatsmeow") || path == api+"internal/whatsapp/sessions" {
				t.Errorf("%s links %s", name, path)
			}
			if area, ok := strings.CutPrefix(path, api+"internal/httpapi/"); ok && area != "comum" && area != name {
				t.Errorf("%s links the routes of %s", name, area)
			}
		}
	}
}
