package main

import (
	"os/exec"
	"strings"
	"testing"
)

// The API asks the worker about WhatsApp and never opens a session itself (decision 0038).
func TestTheAPIHoldsNoWhatsAppSession(t *testing.T) {
	out, err := exec.Command("go", "list", "-deps", ".").CombinedOutput()
	if err != nil {
		t.Fatalf("go list: %v\n%s", err, out)
	}
	for _, path := range strings.Fields(string(out)) {
		if strings.Contains(path, "go.mau.fi/whatsmeow") || strings.HasSuffix(path, "/whatsapp/sessions") {
			t.Errorf("the API links %s", path)
		}
	}
}
