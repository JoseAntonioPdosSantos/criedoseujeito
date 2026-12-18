package product

import (
	"fmt"
	"strings"
)

// Severity says what an issue does to publishing.
type Severity string

const (
	Blocking   Severity = "BLOCKING"   // the product cannot be published until it is solved
	Warning    Severity = "WARNING"    // worth a look; publishing is allowed
	Suggestion Severity = "SUGGESTION" // an opportunity, never a requirement
)

// Issue categories: what kind of work solves it. They come from the domain, not
// from the segment the shop sells in.
const (
	CatPricing    = "pricing"
	CatAllergens  = "allergens"
	CatRules      = "rules"
	CatAttributes = "attributes"
	CatProduct    = "product"
	CatShop       = "shop"
)

// How an issue is solved, so the panel can offer the right editor.
const (
	ResPrice    = "price"    // a value for an option
	ResAllergen = "allergen" // the allergen review of an option
	ResRule     = "rule"     // a rule that points to something that is gone
	ResNavigate = "navigate" // go to the place: it takes more than one field
)

// Issue is one thing that stands between a product and the customers, said in a
// way a program can act on: the panel never reads the message to find out what it is.
type Issue struct {
	ID         string   `json:"id"`   // stable across saves: code and where it is
	Code       string   `json:"code"` // what is wrong, e.g. price.missing
	Severity   Severity `json:"severity"`
	Category   string   `json:"category"`
	Resolution string   `json:"resolution"`
	ProductID  string   `json:"productId"`
	AttrID     string   `json:"attrId,omitempty"`
	OptionID   string   `json:"optionId,omitempty"`
	RuleIndex  *int     `json:"ruleIndex,omitempty"` // which rule, for rule issues
	Message    string   `json:"message"`             // short, without the product or the path
	// Bulk says several issues like this one may be solved in a single operation.
	Bulk bool `json:"bulkEligible"`
	// Legacy is the full sentence the plain list of problems always carried.
	Legacy string `json:"-"`
}

func (i *Issue) stamp() {
	parts := []string{i.Code, i.ProductID, i.AttrID, i.OptionID}
	if i.RuleIndex != nil {
		parts = append(parts, fmt.Sprint(*i.RuleIndex))
	}
	i.ID = strings.Join(parts, "|")
}

// short drops the "Product › Step › Option:" that the old sentences start with.
func short(text string) string {
	if _, after, ok := strings.Cut(text, ": "); ok && strings.Contains(text[:len(text)-len(after)], "›") || ok && !strings.Contains(after, ": ") {
		text = after
	}
	if text == "" {
		return text
	}
	return strings.ToUpper(text[:1]) + text[1:]
}

type problems struct {
	list    []Issue
	product string
	attr    string
	opt     string
	rule    *int
}

// add is a problem that has no kind of its own yet: it is still reported, as a
// configuration issue the shop opens and fixes where it is.
func (p *problems) add(format string, args ...any) {
	text := fmt.Sprintf(format, args...)
	p.put(Issue{Code: "config.invalid", Category: CatProduct, Resolution: ResNavigate, Message: short(text), Legacy: text})
}

// issue is a problem with a kind: the code, who solves it and how.
func (p *problems) issue(code, category, resolution string, bulk bool, message, format string, args ...any) {
	p.put(Issue{Code: code, Category: category, Resolution: resolution, Bulk: bulk, Message: message, Legacy: fmt.Sprintf(format, args...)})
}

func (p *problems) put(i Issue) {
	i.Severity, i.ProductID, i.AttrID, i.OptionID, i.RuleIndex = Blocking, p.product, p.attr, p.opt, p.rule
	i.stamp()
	p.list = append(p.list, i)
}

func (p problems) texts() []string {
	out := make([]string, len(p.list))
	for k, i := range p.list {
		out[k] = i.Legacy
	}
	return out
}
