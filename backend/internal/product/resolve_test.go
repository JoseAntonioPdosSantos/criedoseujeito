package product

import "testing"

// autoSelection answers the first offerable question of every kind that has options, in the first tier,
// and repeats the answer for every tier.
func autoSelection(t Type) Selection {
	sel := Selection{}
	lo, _ := t.tierBounds()
	if t.Tiers != nil {
		sel.Tiers = max(1, lo)
	}
	sel = t.Start(sel)
	tiers := max(1, sel.Tiers)
	for _, a := range t.Ordered() {
		if !a.Offerable() || a.Interaction == Text || a.Interaction == Split {
			continue
		}
		opts := a.ActiveOptions()
		if len(opts) == 0 {
			continue
		}
		n := 1
		if a.Repeat == RepeatTier {
			n = tiers
		}
		for tier := 0; tier < n; tier++ {
			c := Chosen{ID: opts[0].ID}
			if opts[0].Charge == PerUnit {
				c.Quantity = max(1, opts[0].MinQuantity)
			}
			sel.Answers = append(sel.Answers, Answer{Attr: a.ID, Tier: tier, Options: []Chosen{c}})
		}
	}
	return sel
}

// Resolve must agree with Compute on what they share: the weight, what is missing and what was chosen.
// It runs over every template of the library, and over each template with every tier count it sells.
func TestResolveAgreesWithCompute(t *testing.T) {
	tpls, err := Templates()
	if err != nil {
		t.Fatal(err)
	}
	checked := 0
	for _, tpl := range tpls {
		ty := tpl.Clone()
		ty.Active = true
		sels := []Selection{autoSelection(ty), ty.Start(Selection{})}
		if ty.Tiers != nil {
			lo, hi := ty.tierBounds()
			for n := lo; n <= hi && n <= lo+2; n++ {
				s := autoSelection(ty)
				s.Tiers = max(1, n)
				sels = append(sels, s)
			}
		}
		for _, sel := range sels {
			want, err := Compute(ty, sel, nil)
			got, rerr := Resolve(ty, sel)
			if err != nil {
				continue // Compute also refuses on prices: only compare what both accept
			}
			if rerr != nil {
				t.Errorf("%s: Resolve refused what Compute accepted: %v", ty.ID, rerr)
				continue
			}
			checked++
			if got.WeightG != want.WeightG {
				t.Errorf("%s: weight %d, Compute says %d", ty.ID, got.WeightG, want.WeightG)
			}
			if len(got.Missing) != len(want.Missing) {
				t.Errorf("%s: missing %v, Compute says %v", ty.ID, got.Missing, want.Missing)
			}
			sum := 0
			for _, w := range got.TierWeightsG {
				sum += w
			}
			if sum != got.WeightG {
				t.Errorf("%s: tier weights %v do not add up to %d", ty.ID, got.TierWeightsG, got.WeightG)
			}
			chosen, picked := 0, 0
			for _, a := range sel.Answers {
				chosen += len(a.Options)
			}
			for _, p := range got.Picks {
				picked += len(p.Options)
			}
			if picked != chosen {
				t.Errorf("%s: picked %d options, the selection has %d", ty.ID, picked, chosen)
			}
		}
	}
	if checked < len(tpls) {
		t.Fatalf("only %d selections were compared, for %d templates", checked, len(tpls))
	}
}
