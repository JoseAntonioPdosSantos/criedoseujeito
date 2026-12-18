package product

import (
	"encoding/json"
	"fmt"
	"slices"
	"strings"
)

// Kinds of change a newer version of a library model brings to a shop's copy.
const (
	AddAttribute    = "add_attribute"
	RemoveAttribute = "remove_attribute"
	ChangeAttribute = "change_attribute"
	AddOption       = "add_option"
	RemoveOption    = "remove_option"
	ChangeOption    = "change_option"
	AddRule         = "add_rule"
	RemoveRule      = "remove_rule"
	ChangeType      = "change_type"
)

// Change is one thing a newer library version does to a shop's copy. The shop
// picks which to apply; nothing is applied on its own. Conflict says the shop
// changed the same thing, so applying replaces the shop's own change.
type Change struct {
	ID       string `json:"id"`
	Kind     string `json:"kind"`
	Label    string `json:"label"`
	Conflict bool   `json:"conflict"`
}

func same(a, b any) bool {
	x, _ := json.Marshal(a)
	y, _ := json.Marshal(b)
	return string(x) == string(y)
}

// settings of an attribute that a library update may change: the question
// itself, never its options, whether it is on, or where it stands.
type attributeSettings struct {
	Name        string
	Hint        string
	GroupID     string
	Interaction string
	Required    bool
	Min, Max    int
	Repeat      string
	Visual      string
	VisibleWhen []Condition
}

func settingsOf(a Attribute) attributeSettings {
	return attributeSettings{a.Name, a.Hint, a.GroupID, a.Interaction, a.Required, a.Min, a.Max, a.Repeat, a.Visual, a.VisibleWhen}
}

// content of an option that a library update may change: never its price,
// whether it is on, or where it stands.
type optionContent struct {
	Name                  string
	Look, Charge          string
	WeightG               int
	ByWeight              bool
	Edible                bool
	Contains, MayContain  []string
	LeadDays, ExtraPoints int
	Included, MaxQuantity int
}

func contentOf(o Option) optionContent {
	return optionContent{o.Name, o.Look, o.Charge, o.WeightG, o.ByWeight, o.Edible, nonNil(o.Contains), nonNil(o.MayContain),
		o.LeadDays, o.ExtraPoints, o.Included, o.MaxQuantity}
}

func nonNil(s []string) []string {
	if s == nil {
		return []string{}
	}
	return s
}

type typeSettings struct {
	Summary  string
	Quantity Quantity
	Tiers    *TierRange
	LeadDays int
}

func typeOf(t Type) typeSettings { return typeSettings{t.Summary, t.Quantity, t.Tiers, t.LeadDays} }

func ruleKey(r Rule) string { b, _ := json.Marshal(r); return string(b) }

func findAttr(t Type, id string) (Attribute, bool) {
	i := slices.IndexFunc(t.Attributes, func(a Attribute) bool { return a.ID == id })
	if i < 0 {
		return Attribute{}, false
	}
	return t.Attributes[i], true
}

// Diff lists what changed from base (the library version the shop copied) to
// latest, as it applies to ours (the shop's copy). Prices, on/off state and
// order are the shop's and never appear here.
func Diff(base, latest, ours Type) []Change {
	var out []Change
	add := func(id, kind, label string, conflict bool) {
		out = append(out, Change{ID: id, Kind: kind, Label: label, Conflict: conflict})
	}
	if !same(typeOf(base), typeOf(latest)) {
		add("type", ChangeType, "Descrição, quantidades, andares ou prazo do produto", !same(typeOf(ours), typeOf(base)))
	}
	for _, la := range latest.Attributes {
		ba, inBase := findAttr(base, la.ID)
		oa, inOurs := findAttr(ours, la.ID)
		switch {
		case !inBase && !inOurs:
			add("attr+"+la.ID, AddAttribute, "Nova etapa: "+la.Name, false)
		case !inBase && inOurs:
			add("attr+"+la.ID, AddAttribute, "Nova etapa: "+la.Name+" (você já tem uma com este código)", true)
		case inOurs:
			if !same(settingsOf(ba), settingsOf(la)) {
				add("attr~"+la.ID, ChangeAttribute, "Etapa alterada: "+la.Name, !same(settingsOf(oa), settingsOf(ba)))
			}
			for _, lo := range la.Options {
				bo, inB := ba.option(lo.ID)
				oo, inO := oa.option(lo.ID)
				switch {
				case !inB && !inO:
					add("opt+"+la.ID+"/"+lo.ID, AddOption, fmt.Sprintf("Nova opção em %s: %s", la.Name, lo.Name), false)
				case !inB && inO:
					add("opt+"+la.ID+"/"+lo.ID, AddOption, fmt.Sprintf("Nova opção em %s: %s (você já tem uma com este código)", la.Name, lo.Name), true)
				case inO && !same(contentOf(bo), contentOf(lo)):
					// Another way of charging erases the shop's values: that is the shop's call too.
					erases := oo.Charge != lo.Charge && (oo.PriceCents != nil || len(oo.Prices) > 0)
					add("opt~"+la.ID+"/"+lo.ID, ChangeOption, fmt.Sprintf("Opção alterada em %s: %s", la.Name, lo.Name), erases || !same(contentOf(oo), contentOf(bo)))
				}
			}
			for _, bo := range ba.Options {
				if _, still := la.option(bo.ID); still {
					continue
				}
				if oo, inO := oa.option(bo.ID); inO && oo.Active {
					add("opt-"+la.ID+"/"+bo.ID, RemoveOption, fmt.Sprintf("Opção retirada de %s: %s (será desativada)", la.Name, bo.Name), !same(contentOf(oo), contentOf(bo)))
				}
			}
		}
	}
	for _, ba := range base.Attributes {
		if _, still := findAttr(latest, ba.ID); still {
			continue
		}
		if oa, inO := findAttr(ours, ba.ID); inO && oa.Active {
			add("attr-"+ba.ID, RemoveAttribute, "Etapa retirada: "+ba.Name+" (será desativada)", !same(settingsOf(oa), settingsOf(ba)))
		}
	}
	baseRules, latestRules, ourRules := map[string]bool{}, map[string]bool{}, map[string]bool{}
	for _, r := range base.Rules {
		baseRules[ruleKey(r)] = true
	}
	for _, r := range ours.Rules {
		ourRules[ruleKey(r)] = true
	}
	for _, r := range latest.Rules {
		k := ruleKey(r)
		latestRules[k] = true
		if !baseRules[k] && !ourRules[k] {
			add("rule+"+k, AddRule, "Nova regra: "+ruleLabel(latest, r), false)
		}
	}
	for _, r := range base.Rules {
		if k := ruleKey(r); !latestRules[k] && ourRules[k] {
			add("rule-"+k, RemoveRule, "Regra retirada: "+ruleLabel(base, r), false)
		}
	}
	return out
}

func ruleLabel(t Type, r Rule) string {
	if n := strings.TrimSpace(r.Note); n != "" {
		return n
	}
	return r.Kind + " " + r.If.Attr + "/" + r.If.Option
}

func clone[T any](v T) T {
	raw, _ := json.Marshal(v)
	var out T
	_ = json.Unmarshal(raw, &out)
	return out
}

// Apply carries the chosen changes of latest into ours and returns the ids it
// applied. An id that no longer fits (the thing is gone, or already there) is
// skipped, never forced. Prices, on/off state and order of the shop stay.
func Apply(ours *Type, latest Type, ids []string) []string {
	applied := []string{}
	for _, id := range ids {
		if applyOne(ours, latest, id) {
			applied = append(applied, id)
		}
	}
	return applied
}

func applyOne(ours *Type, latest Type, id string) bool {
	if id == "type" {
		t := typeOf(latest)
		ours.Summary, ours.Quantity, ours.Tiers, ours.LeadDays = t.Summary, t.Quantity, clone(t.Tiers), t.LeadDays
		return true
	}
	sign := strings.IndexAny(id, "+-~") // ids are "attr+code", "opt~attr/option", "rule-{json}"
	if sign < 1 {
		return false
	}
	kind, rest := id[:sign+1], id[sign+1:]
	attrID, optID, _ := strings.Cut(rest, "/")
	oi := slices.IndexFunc(ours.Attributes, func(a Attribute) bool { return a.ID == attrID })
	li := slices.IndexFunc(latest.Attributes, func(a Attribute) bool { return a.ID == attrID })
	switch kind {
	case "attr+":
		if oi >= 0 || li < 0 {
			return false
		}
		a := clone(latest.Attributes[li])
		for j := range a.Options {
			a.Options[j].PriceCents, a.Options[j].Prices = nil, nil // the shop prices what it receives
		}
		if !slices.ContainsFunc(ours.Groups, func(g Group) bool { return g.ID == a.GroupID }) {
			gi := slices.IndexFunc(latest.Groups, func(g Group) bool { return g.ID == a.GroupID })
			if gi < 0 {
				return false
			}
			ours.Groups = append(ours.Groups, latest.Groups[gi])
		}
		ours.Attributes = append(ours.Attributes, a)
		return true
	case "attr-":
		if oi < 0 {
			return false
		}
		ours.Attributes[oi].Active = false
		return true
	case "attr~":
		if oi < 0 || li < 0 {
			return false
		}
		s, a := settingsOf(latest.Attributes[li]), &ours.Attributes[oi]
		if !slices.ContainsFunc(ours.Groups, func(g Group) bool { return g.ID == s.GroupID }) {
			gi := slices.IndexFunc(latest.Groups, func(g Group) bool { return g.ID == s.GroupID })
			if gi < 0 {
				return false
			}
			ours.Groups = append(ours.Groups, latest.Groups[gi])
		}
		a.Name, a.Hint, a.GroupID, a.Interaction, a.Required, a.Min, a.Max = s.Name, s.Hint, s.GroupID, s.Interaction, s.Required, s.Min, s.Max
		a.Repeat, a.Visual, a.VisibleWhen = s.Repeat, s.Visual, clone(s.VisibleWhen)
		return true
	case "opt+", "opt-", "opt~":
		if oi < 0 {
			return false
		}
		a := &ours.Attributes[oi]
		oj := slices.IndexFunc(a.Options, func(o Option) bool { return o.ID == optID })
		var lo Option
		inLatest := false
		if li >= 0 {
			lo, inLatest = latest.Attributes[li].option(optID)
		}
		switch kind {
		case "opt+":
			if oj >= 0 || !inLatest {
				return false
			}
			n := clone(lo)
			n.PriceCents, n.Prices = nil, nil
			a.Options = append(a.Options, n)
		case "opt-":
			if oj < 0 {
				return false
			}
			a.Options[oj].Active = false
		default:
			if oj < 0 || !inLatest {
				return false
			}
			o := &a.Options[oj]
			priceStays := o.Charge == lo.Charge
			allergensMoved := !same(nonNil(o.Contains), nonNil(lo.Contains)) || !same(nonNil(o.MayContain), nonNil(lo.MayContain))
			o.Name, o.Look, o.Charge, o.WeightG, o.ByWeight, o.Edible = lo.Name, lo.Look, lo.Charge, lo.WeightG, lo.ByWeight, lo.Edible
			o.Contains, o.MayContain = clone(lo.Contains), clone(lo.MayContain)
			o.LeadDays, o.ExtraPoints, o.Included, o.MaxQuantity = lo.LeadDays, lo.ExtraPoints, lo.Included, lo.MaxQuantity
			if !priceStays {
				o.PriceCents, o.Prices = nil, nil // another way of charging: the old value means nothing
			}
			if allergensMoved {
				o.Reviewed = false // new allergens must be checked again by the shop
			}
		}
		return true
	case "rule+":
		var r Rule
		if json.Unmarshal([]byte(rest), &r) != nil || slices.ContainsFunc(ours.Rules, func(x Rule) bool { return ruleKey(x) == rest }) {
			return false
		}
		ours.Rules = append(ours.Rules, r)
		return true
	case "rule-":
		before := len(ours.Rules)
		ours.Rules = slices.DeleteFunc(ours.Rules, func(x Rule) bool { return ruleKey(x) == rest })
		return len(ours.Rules) < before
	}
	return false
}

// Normalize fills empty lists so the stored JSON never carries null lists.
func (t *Type) Normalize() {
	if t.Groups == nil {
		t.Groups = []Group{}
	}
	if t.Attributes == nil {
		t.Attributes = []Attribute{}
	}
	if t.Rules == nil {
		t.Rules = []Rule{}
	}
	for i := range t.Attributes {
		a := &t.Attributes[i]
		if a.Options == nil {
			a.Options = []Option{}
		}
		for j := range a.Options {
			o := &a.Options[j]
			o.Contains, o.MayContain = nonNil(o.Contains), nonNil(o.MayContain)
		}
	}
	for i := range t.Rules {
		if t.Rules[i].Then == nil {
			t.Rules[i].Then = []Ref{}
		}
	}
	for i := range t.Presets {
		if t.Presets[i].Selection.Answers == nil {
			t.Presets[i].Selection.Answers = []Answer{}
		}
	}
}
