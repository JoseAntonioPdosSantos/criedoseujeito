package catalog_test

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/product"
)

func copied(t *testing.T) catalog.Document {
	t.Helper()
	d := catalog.NewDocument(catalog.Policy{Mode: catalog.ByWeight, ToleranceBps: 1000})
	for _, m := range modelsOfTheLibrary(t) {
		d.AddModel(m)
	}
	return d
}

// What blocks a product comes as codes and ids, so the panel never reads a sentence.
func TestReadinessReportsStructuredIssuesAndProgress(t *testing.T) {
	d := copied(t)
	d.ProductTypes[0].Active = true
	reports := d.Readiness(nil)
	if len(reports) != 7 {
		t.Fatalf("a report for each product, on or off: %d", len(reports))
	}
	r := reports[0]
	if r.State != "configuring" || r.Total == 0 || r.Passed >= r.Total || r.Passed < 0 {
		t.Fatalf("a fresh copy is being prepared, with a real denominator: %+v", r)
	}
	for _, i := range r.Issues {
		if i.ID == "" || i.Code == "" || i.Severity == "" || i.Category == "" || i.Resolution == "" || i.ProductID != r.ProductID || i.Message == "" {
			t.Fatalf("an issue says what, where and how to solve it: %+v", i)
		}
		if i.Code == "allergen.unreviewed" && (i.AttrID == "" || i.OptionID == "" || i.Category != product.CatAllergens || i.Resolution != product.ResAllergen || !i.Bulk) {
			t.Errorf("allergen issue: %+v", i)
		}
		if strings.Contains(i.Message, r.Name) {
			t.Errorf("the message does not repeat the product: %q", i.Message)
		}
	}
	// The plain list of problems keeps saying the same, for whoever still reads it.
	err := d.Publishable()
	var ve *catalog.ValidationError
	if !asValidation(err, &ve) || len(ve.Problems) != len(ve.Issues) || !strings.Contains(strings.Join(ve.Problems, ";"), "revise os alergênicos") {
		t.Fatalf("legacy problems and structured issues agree: %v", err)
	}
	// An off product is still judged, so it can be prepared before it is turned on.
	if reports[1].Active || reports[1].Total == 0 {
		t.Errorf("an off product has its own readiness: %+v", reports[1])
	}
}

func asValidation(err error, target **catalog.ValidationError) bool {
	v, ok := err.(*catalog.ValidationError)
	*target = v
	return ok
}

// Solving the last issue makes it ready; zeros are a warning, not a block.
func TestReadyAttentionAndPublishedStates(t *testing.T) {
	d := copied(t)
	d.ProductTypes[0].Active = true
	for ti := range d.ProductTypes {
		for ai := range d.ProductTypes[ti].Attributes {
			for oi := range d.ProductTypes[ti].Attributes[ai].Options {
				d.ProductTypes[ti].Attributes[ai].Options[oi].Reviewed = true
			}
		}
	}
	r := d.Readiness(nil)[0]
	if r.State != "attention" || r.Passed != r.Total {
		t.Fatalf("every check holds, but all values are zero: %+v", r)
	}
	var warn []string
	for _, i := range r.Issues {
		if i.Severity == product.Blocking {
			t.Errorf("nothing blocks now: %+v", i)
		}
		warn = append(warn, i.Code)
	}
	if !strings.Contains(strings.Join(warn, ","), "price.all_zero") {
		t.Errorf("the all-zero warning: %v", warn)
	}
	if err := d.Publishable(); err != nil {
		t.Fatalf("a warning never stops publishing: %v", err)
	}
	// With a value somewhere, it is ready; equal to the live catalogue, it is published.
	d.ProductTypes[0].BaseCents = ptr(5000)
	if s := d.Readiness(nil)[0].State; s != "ready" {
		t.Fatalf("ready: %s", s)
	}
	raw, _ := json.Marshal(d)
	var live catalog.Document
	_ = json.Unmarshal(raw, &live)
	if s := d.Readiness(&live)[0].State; s != "published" {
		t.Fatalf("published: %s", s)
	}
	d.ProductTypes[0].BaseCents = ptr(6000)
	if s := d.Readiness(&live)[0].State; s != "ready" {
		t.Fatalf("changed since it was published: %s", s)
	}
}

func ptr(v int64) *int64 { return &v }

// The review of allergens carries who and when, written by the server.
func TestStampReviewsRecordsWhoAndWhenAndIgnoresTheBrowser(t *testing.T) {
	prev := copied(t)
	next := copied(t)
	o := &next.ProductTypes[0].Attributes[2].Options[0]
	o.Reviewed, o.ReviewedBy, o.ReviewedAt = true, "outra@pessoa", "2001-01-01T00:00:00Z" // a claim from the browser
	at := time.Date(2026, 12, 18, 10, 0, 0, 0, time.UTC)
	catalog.StampReviews(&next, "dona@loja", at, &prev)
	if o.ReviewedBy != "dona@loja" || o.ReviewedAt != "2026-12-18T10:00:00Z" {
		t.Fatalf("stamped by the server: %+v", o)
	}
	// Saved again later: the first review is kept.
	prev = next
	next2 := copied(t)
	next2.ProductTypes[0].Attributes[2].Options[0].Reviewed = true
	catalog.StampReviews(&next2, "outro@loja", at.Add(time.Hour), &prev)
	if got := next2.ProductTypes[0].Attributes[2].Options[0]; got.ReviewedBy != "dona@loja" || got.ReviewedAt != "2026-12-18T10:00:00Z" {
		t.Fatalf("an earlier review is kept: %+v", got)
	}
	// Taken back: nothing remains.
	next3 := copied(t)
	catalog.StampReviews(&next3, "dona@loja", at, &next2)
	if got := next3.ProductTypes[0].Attributes[2].Options[0]; got.Reviewed || got.ReviewedBy != "" || got.ReviewedAt != "" {
		t.Fatalf("a review taken back leaves no trace: %+v", got)
	}
}

// A product with nothing to say still sends a list, never null: the pages loop over it.
func TestReadyReportSerialisesIssuesAsAList(t *testing.T) {
	d := copied(t)
	pt := &d.ProductTypes[0]
	pt.Active = true
	base := int64(10000)
	pt.BaseCents = &base
	for ai := range pt.Attributes {
		for oi := range pt.Attributes[ai].Options {
			pt.Attributes[ai].Options[oi].Reviewed = true
		}
	}
	rep := d.Readiness(nil)[0]
	if len(rep.Issues) != 0 {
		t.Skipf("the copied model still has something to say: %v", rep.Issues)
	}
	raw, _ := json.Marshal(rep)
	if strings.Contains(string(raw), `"issues":null`) {
		t.Fatalf("issues must be a list: %s", raw)
	}
}
