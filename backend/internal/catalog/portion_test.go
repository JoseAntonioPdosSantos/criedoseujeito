package catalog

import (
	"strings"
	"testing"
)

func TestPortionDefaultsAndLimits(t *testing.T) {
	d := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	if err := d.Valid(); err != nil {
		t.Fatalf("template: %v", err)
	}
	if d.Portion != DefaultPortion {
		t.Fatalf("an unset portion takes the usual one: %+v", d.Portion)
	}
	// an old document, saved before the portion existed
	old := Document{Policy: Policy{Mode: ByWeight}}
	if o := old.Offered(); o.Portion != DefaultPortion {
		t.Fatalf("old documents get the default: %+v", o.Portion)
	}

	for name, change := range map[string]func(*Portion){
		"fatia pequena demais":     func(p *Portion) { p.SliceG = 10 },
		"convidado absurdo":        func(p *Portion) { p.OnlyG = 5000 },
		"mesa farta acima do bolo": func(p *Portion) { p.FeastG = 140 },
		"docinhos acima do só":     func(p *Portion) { p.OnlyG = 90 },
	} {
		d := NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
		d.Portion = DefaultPortion
		change(&d.Portion)
		err := d.Valid()
		if err == nil || !strings.Contains(err.Error(), "") {
			t.Fatalf("%s: should be refused", name)
		}
	}
	d = NewDocument(Policy{Mode: ByWeight, ToleranceBps: 1000})
	d.Portion = Portion{SliceG: 120, OnlyG: 180, SweetsG: 120, FeastG: 70}
	if err := d.Valid(); err != nil {
		t.Fatalf("a shop's own portion: %v", err)
	}
}
