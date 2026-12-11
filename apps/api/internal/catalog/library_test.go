package catalog

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
)

// A shop picks many types from the library: a long list is fine up to the
// limit, and the type an option came from survives saving.
func TestManyOptionsFromTheLibrary(t *testing.T) {
	d := Template()
	d.Options[Decoration] = nil
	for i := 0; i < maxOptions; i++ {
		d.Options[Decoration] = append(d.Options[Decoration], Option{
			ID: fmt.Sprintf("d-%d", i), Name: fmt.Sprintf("Decoração %d", i), Active: true, Look: "generic",
			Charge: Fixed, Type: fmt.Sprintf("decoration:tipo-%d", i), Edible: true, Contains: []string{}, MayContain: []string{},
		})
	}
	if err := d.Valid(); err != nil {
		t.Fatalf("%d options should be allowed: %v", maxOptions, err)
	}
	raw, err := json.Marshal(d)
	if err != nil {
		t.Fatal(err)
	}
	var back Document
	if err := json.Unmarshal(raw, &back); err != nil {
		t.Fatal(err)
	}
	if got := back.Options[Decoration][7].Type; got != "decoration:tipo-7" {
		t.Fatalf("type lost on the way: %q", got)
	}

	d.Options[Decoration] = append(d.Options[Decoration], Option{ID: "extra", Name: "Uma a mais", Look: "generic", Charge: Fixed})
	err = d.Valid()
	if err == nil || !strings.Contains(err.Error(), "limite de 200") {
		t.Fatalf("one more than the limit must be refused: %v", err)
	}
}
