package catalog

import (
	"slices"
	"testing"
)

func TestSizingRules(t *testing.T) {
	s := DefaultSizing()
	if r, _ := s.Rule(2); !slices.Equal(r.Split(3500), []int{2100, 1400}) {
		t.Errorf("split: %v", r.Split(3500))
	}
	// the parts always add up, however the rounding falls
	for _, w := range []int{1000, 2500, 4650, 9999} {
		for _, r := range s.Tiers {
			sum := 0
			for _, g := range r.Split(w) {
				sum += g
			}
			if sum != w {
				t.Errorf("%d g in %d tiers adds up to %d", w, r.Count, sum)
			}
		}
	}
	for _, c := range []struct {
		weight, tiers int
		ok            bool
	}{
		{1000, 1, true}, {1500, 1, true}, {1250, 1, false}, {500, 1, false},
		{2000, 2, false}, {2500, 2, true}, {4500, 3, true}, {4000, 3, false},
		{10_500, 1, false}, {1000, 4, false}, {1000, 0, false},
	} {
		if got := s.Allowed(c.weight, c.tiers); got != c.ok {
			t.Errorf("%d g, %d tiers: %v", c.weight, c.tiers, got)
		}
	}
	if b := s.Band(1000); b.LeadDays != 2 || b.Points != 1 {
		t.Errorf("light band %+v", b)
	}
	if b := s.Band(2500); b.Points != 2 {
		t.Errorf("middle band %+v", b)
	}
	if b := s.Band(99_000); b.Points != 3 {
		t.Errorf("heavier than every band takes the last: %+v", b)
	}
}

func TestSizingIsValidated(t *testing.T) {
	for name, change := range map[string]func(*Sizing){
		"split not 100%":       func(s *Sizing) { s.Tiers[1].SplitBps = []int{6000, 3000} },
		"wrong number":         func(s *Sizing) { s.Tiers[1].SplitBps = []int{10000} },
		"min above max":        func(s *Sizing) { s.MinG = 12_000 },
		"off the step":         func(s *Sizing) { s.MinG = 1250 },
		"bands out of order":   func(s *Sizing) { s.Bands[0].UpToG = 5000 },
		"bands stop short":     func(s *Sizing) { s.Bands = s.Bands[:2] },
		"repeated tiers":       func(s *Sizing) { s.Tiers[2].Count = 1 },
		"a tier with no share": func(s *Sizing) { s.Tiers[1].SplitBps = []int{10000, 0} },
	} {
		d := Template()
		change(&d.Sizing)
		if err := d.Valid(); err == nil {
			t.Errorf("%s: accepted", name)
		}
	}
}

func TestOldCatalogueGetsTheDefaultSizing(t *testing.T) {
	var d Document
	d.Normalize()
	if d.Sizing.StepG != 500 || len(d.Sizing.Tiers) != 3 {
		t.Errorf("%+v", d.Sizing)
	}
	// customers never see the production figures
	tpl := Template()
	o := tpl.Offered()
	if len(o.Sizing.Bands) != 0 || o.Sizing.Tiers[1].ExtraPoints != 0 || o.Sizing.Tiers[1].AssemblyCents != 0 {
		t.Errorf("production figures leaked: %+v", o.Sizing)
	}
}
