package costconfig

import (
	"context"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/product"
)

// What a change of a supply's price reaches (decision 0078): the sheets that use it, directly or through recipes,
// and for each product its reference configuration before and after. A preview writes nothing; what is unknown stays
// unknown. Kept order costs are never touched.

// Impact is one product a supply reaches.
type Impact struct {
	ProductID   string `json:"productId"`
	Name        string `json:"name"`
	Sheets      int    `json:"sheets"`
	BeforeCents *int64 `json:"beforeCents"` // cost of the reference configuration; null when not complete
	AfterCents  *int64 `json:"afterCents"`
	PriceCents  *int64 `json:"priceCents"` // menu price of the same configuration
	BeforeBps   *int64 `json:"beforeContributionBps"`
	AfterBps    *int64 `json:"afterContributionBps"`
}

// Uses says which products use the supply and in how many sheets.
func Uses(ctx context.Context, tx pgx.Tx, ingredientID string) (map[string]int, error) {
	all, err := costing.All(ctx, tx)
	if err != nil {
		return nil, err
	}
	byID := map[string]costing.Sheet{}
	for _, s := range all {
		byID[s.ID] = s
	}
	var uses func(s costing.Sheet, seen map[string]bool) bool
	uses = func(s costing.Sheet, seen map[string]bool) bool {
		if seen[s.ID] {
			return false
		}
		seen[s.ID] = true
		return slices.ContainsFunc(s.Lines, func(l costing.Line) bool {
			if l.Ref == costing.RefIngredient {
				return l.RefID == ingredientID
			}
			return uses(byID[l.RefID], seen)
		})
	}
	out := map[string]int{}
	for _, s := range all {
		if s.Kind == costing.Target && s.Active && s.ManualCostCents == nil && uses(s, map[string]bool{}) {
			out[s.Target.ProductID]++
		}
	}
	return out, nil
}

// Preview is the impact of the supply costing newUnitMicro.
func Preview(ctx context.Context, tx pgx.Tx, ingredientID string, newUnitMicro int64) ([]Impact, error) {
	uses, err := Uses(ctx, tx, ingredientID)
	if err != nil {
		return nil, err
	}
	before, err := costing.LoadBook(ctx, tx)
	if err != nil {
		return nil, err
	}
	after, err := costing.LoadBookWith(ctx, tx, map[string]int64{ingredientID: newUnitMicro})
	if err != nil {
		return nil, err
	}
	rules, err := costing.Consumptions(ctx, tx)
	if err != nil {
		return nil, err
	}
	policy, err := costing.GetPolicy(ctx, tx)
	if err != nil {
		return nil, err
	}
	chosen, err := costing.References(ctx, tx)
	if err != nil {
		return nil, err
	}
	draft, err := catalog.Draft(ctx, tx)
	if err != nil {
		return nil, err
	}
	out := []Impact{}
	for _, t := range draft.Document.ProductTypes {
		n := uses[t.ID]
		if n == 0 {
			continue
		}
		x := Impact{ProductID: t.ID, Name: t.Name, Sheets: n}
		if pr, ok := referencePreset(t, chosen[t.ID]); ok {
			if offered, ok := product.Offer(t); ok {
				sel := offered.Start(pr.Selection)
				var price int64
				if res, err := product.Compute(offered, sel, catalog.Allergens); err == nil && res.Complete && !res.Partial && res.TotalCents > 0 {
					price = res.TotalCents
					x.PriceCents = &price
				}
				for _, side := range []struct {
					book      *costing.Book
					cost, bps **int64
				}{{before, &x.BeforeCents, &x.BeforeBps}, {after, &x.AfterCents, &x.AfterBps}} {
					ev := Evaluate(offered, sel, side.book, rules[t.ID])
					if ev.State != costing.Complete || ev.TotalMicro == nil {
						continue
					}
					c := cents(*ev.TotalMicro)
					*side.cost = &c
					if price > 0 {
						if m, err := analyze(ev, price, policy); err == nil {
							*side.bps = &m.ContributionBps
						}
					}
				}
			}
		}
		out = append(out, x)
	}
	// The biggest known rise first; unknown after.
	slices.SortFunc(out, func(a, b Impact) int {
		rise := func(x Impact) int64 {
			if x.BeforeCents == nil || x.AfterCents == nil {
				return -1 << 62
			}
			return *x.AfterCents - *x.BeforeCents
		}
		if d := rise(b) - rise(a); d != 0 {
			if d > 0 {
				return 1
			}
			return -1
		}
		return strings.Compare(a.Name, b.Name)
	})
	return out, nil
}

// referencePreset is the configuration that stands for a product: the chosen one, else the featured or first active.
func referencePreset(t product.Type, chosen string) (product.Preset, bool) {
	if p, ok := t.Preset(chosen); ok {
		return p, true
	}
	best := -1
	for i, p := range t.Presets {
		if !p.Active {
			continue
		}
		if best < 0 || (p.Featured && !t.Presets[best].Featured) || (p.Featured == t.Presets[best].Featured && p.Position < t.Presets[best].Position) {
			best = i
		}
	}
	if best < 0 {
		return product.Preset{}, false
	}
	return t.Presets[best], true
}

// Review is a product to look at again because a price it uses changed.
type Review struct {
	ProductID    string    `json:"productId"`
	Name         string    `json:"name"`
	IngredientID string    `json:"ingredientId"`
	Ingredient   string    `json:"ingredient"`
	Revision     int       `json:"revision"`
	CreatedAt    time.Time `json:"createdAt"`
}

// QueueReviews opens one review per product that uses the supply, once for each revision of it.
func QueueReviews(ctx context.Context, tx pgx.Tx, ingredientID string, revision int) error {
	uses, err := Uses(ctx, tx, ingredientID)
	if err != nil {
		return err
	}
	for id := range uses {
		if _, err := tx.Exec(ctx, `INSERT INTO cost_review (tenant_id, product_id, ingredient_id, revision)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2::uuid, $3) ON CONFLICT DO NOTHING`, id, ingredientID, revision); err != nil {
			return err
		}
	}
	return nil
}

// OpenReviews are the pending ones, the oldest first, at most 200.
func OpenReviews(ctx context.Context, tx pgx.Tx) ([]Review, error) {
	draft, err := catalog.Draft(ctx, tx)
	if err != nil {
		return nil, err
	}
	names := map[string]string{}
	for _, t := range draft.Document.ProductTypes {
		names[t.ID] = t.Name
	}
	rows, err := tx.Query(ctx, `SELECT r.product_id, r.ingredient_id::text, i.name, r.revision, r.created_at
		FROM cost_review r JOIN cost_ingredient i ON i.tenant_id = r.tenant_id AND i.id = r.ingredient_id
		WHERE r.done_at IS NULL ORDER BY r.created_at, r.product_id LIMIT 200`)
	if err != nil {
		return nil, err
	}
	out := []Review{}
	var r Review
	_, err = pgx.ForEachRow(rows, []any{&r.ProductID, &r.IngredientID, &r.Ingredient, &r.Revision, &r.CreatedAt}, func() error {
		r.Name = names[r.ProductID]
		out = append(out, r)
		return nil
	})
	return out, err
}

// FinishReview marks one as looked at, with what was done. Looking at a page does not do it.
func FinishReview(ctx context.Context, tx pgx.Tx, actor, productID, ingredientID string, revision int, note string) error {
	note = strings.TrimSpace(note)
	if len([]rune(note)) < 3 || len([]rune(note)) > 200 {
		return &costing.FieldError{Field: "note", Message: "Diga o que foi conferido (de 3 a 200 letras)"}
	}
	tag, err := tx.Exec(ctx, `UPDATE cost_review SET done_at = now(), done_by = nullif($1, '')::uuid, done_note = $2
		WHERE product_id = $3 AND ingredient_id::text = $4 AND revision = $5 AND done_at IS NULL`, actor, note, productID, ingredientID, revision)
	if err == nil && tag.RowsAffected() == 0 {
		return costing.ErrNotFound
	}
	return err
}
