package costing

import (
	"context"
	"encoding/json"
	"errors"

	"github.com/jackc/pgx/v5"
)

func scanConsumption(row pgx.Row) (Consumption, error) {
	var c Consumption
	var amount *int64
	var raw []byte
	if err := row.Scan(&c.ProductID, &c.AttrID, &c.Basis, &c.Strategy, &amount, &c.Unit, &raw, &c.Revision); err != nil {
		return c, err
	}
	c.Options = []OptionPart{}
	if err := json.Unmarshal(raw, &c.Options); err != nil {
		return c, err
	}
	c.Parts = map[string]PartRule{}
	if amount != nil {
		c.AmountMilli, c.Amount = *amount, FormatDecimal(*amount, 3)
	}
	for _, p := range c.Options {
		r := PartRule{Unit: p.Unit}
		if p.Share != "" {
			s, _ := ParseDecimal(p.Share, 2)
			r.ShareBps = int(s)
		}
		if p.Qty != "" {
			r.QtyMilli, _ = ParseDecimal(p.Qty, 3)
		}
		c.Parts[p.OptionID] = r
	}
	return c, nil
}

const consumptionColumns = `product_id, attr_id, basis, strategy, amount_milli, unit, options, revision`

// Consumptions are the rules of the shop, by product and then attribute.
func Consumptions(ctx context.Context, tx pgx.Tx) (map[string]map[string]Consumption, error) {
	rows, err := tx.Query(ctx, `SELECT `+consumptionColumns+` FROM cost_consumption`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]map[string]Consumption{}
	for rows.Next() {
		c, err := scanConsumption(rows)
		if err != nil {
			return nil, err
		}
		if out[c.ProductID] == nil {
			out[c.ProductID] = map[string]Consumption{}
		}
		out[c.ProductID][c.AttrID] = c
	}
	return out, rows.Err()
}

// SaveConsumption creates or changes the rule of an attribute. in.Revision is the one read (0 when new).
func SaveConsumption(ctx context.Context, tx pgx.Tx, actor string, in ConsumptionInput) (Consumption, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Consumption{}, err
	}
	c, err := checkConsumption(in)
	if err != nil {
		return c, err
	}
	opts, _ := json.Marshal(c.Options)
	var amount *int64
	if c.AmountMilli > 0 {
		amount = &c.AmountMilli
	}
	var rev int
	err = tx.QueryRow(ctx, `SELECT revision FROM cost_consumption WHERE product_id = $1 AND attr_id = $2 FOR UPDATE`, c.ProductID, c.AttrID).Scan(&rev)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		if in.Revision != 0 {
			return c, ErrChanged
		}
		_, err = tx.Exec(ctx, `
			INSERT INTO cost_consumption (tenant_id, product_id, attr_id, basis, strategy, amount_milli, unit, options, updated_by)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, nullif($8, '')::uuid)`,
			c.ProductID, c.AttrID, c.Basis, c.Strategy, amount, c.Unit, opts, actor)
		rev = 1
	case err != nil:
		return c, err
	default:
		if in.Revision != rev {
			return c, ErrChanged
		}
		rev++
		_, err = tx.Exec(ctx, `
			UPDATE cost_consumption SET basis = $3, strategy = $4, amount_milli = $5, unit = $6, options = $7, revision = $8,
				updated_at = now(), updated_by = nullif($9, '')::uuid
			WHERE product_id = $1 AND attr_id = $2`, c.ProductID, c.AttrID, c.Basis, c.Strategy, amount, c.Unit, opts, rev, actor)
	}
	if err != nil {
		return c, err
	}
	c.Revision = rev
	snap, _ := json.Marshal(c)
	_, err = tx.Exec(ctx, `
		INSERT INTO cost_consumption_history (tenant_id, product_id, attr_id, revision, snapshot, changed_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, nullif($5, '')::uuid)`,
		c.ProductID, c.AttrID, rev, snap, actor)
	return c, err
}

// Reference is the preset whose cost a product's tab shows.
func References(ctx context.Context, tx pgx.Tx) (map[string]string, error) {
	rows, err := tx.Query(ctx, `SELECT product_id, preset_id FROM cost_reference`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]string{}
	for rows.Next() {
		var p, r string
		if err := rows.Scan(&p, &r); err != nil {
			return nil, err
		}
		out[p] = r
	}
	return out, rows.Err()
}

// SetReference chooses (or changes) the preset that stands for a product.
func SetReference(ctx context.Context, tx pgx.Tx, actor, productID, presetID string) error {
	if productID == "" || presetID == "" || len(productID) > 80 || len(presetID) > 80 {
		return bad("presetId", "Escolha o modelo de referência")
	}
	_, err := tx.Exec(ctx, `
		INSERT INTO cost_reference (tenant_id, product_id, preset_id, updated_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, nullif($3, '')::uuid)
		ON CONFLICT (tenant_id, product_id) DO UPDATE SET preset_id = EXCLUDED.preset_id, updated_at = now(), updated_by = EXCLUDED.updated_by`,
		productID, presetID, actor)
	return err
}

// Book is every active sheet of the shop's catalogue components with its cost, found by where it belongs.
type Book struct {
	byRef    map[TargetRef]Sheet
	declared map[string]Declaration
}

// LoadBook reads the shop's sheets once, for as many evaluations as needed.
func LoadBook(ctx context.Context, tx pgx.Tx) (*Book, error) { return LoadBookWith(ctx, tx, nil) }

// LoadBookWith is the book as it would be with these unit costs of supplies. It writes nothing.
func LoadBookWith(ctx context.Context, tx pgx.Tx, costs map[string]int64) (*Book, error) {
	l, err := loadWith(ctx, tx, costs)
	if err != nil {
		return nil, err
	}
	b := &Book{byRef: map[TargetRef]Sheet{}}
	for _, s := range l.sheets {
		if s.Kind == Target && s.Active {
			b.byRef[*s.Target] = s
		}
	}
	declared, err := Declarations(ctx, tx)
	if err != nil {
		return nil, err
	}
	for _, d := range declared {
		b.Declare(d)
	}
	return b, nil
}

// Sheet is the active sheet of a component.
func (b *Book) Sheet(ref TargetRef) (Sheet, bool) { s, ok := b.byRef[ref]; return s, ok }

// Use is a sheet that depends on a supply or recipe.
type Use struct {
	ID     string     `json:"id"`
	Kind   string     `json:"kind"`
	Name   string     `json:"name"`
	Target *TargetRef `json:"target,omitempty"`
}

// SheetsUsing lists the active sheets with a line pointing at a supply (ref "ingredient") or a recipe
// (ref "sheet"). It is what deactivating them would leave without a cost.
func SheetsUsing(ctx context.Context, tx pgx.Tx, ref, id string) ([]Use, error) {
	l, err := load(ctx, tx)
	if err != nil {
		return nil, err
	}
	out := []Use{}
	for _, s := range l.sheets {
		if !s.Active {
			continue
		}
		for _, ln := range s.Lines {
			if ln.Ref == ref && ln.RefID == id {
				out = append(out, Use{ID: s.ID, Kind: s.Kind, Name: s.Name, Target: s.Target})
				break
			}
		}
	}
	return out, nil
}

// NewBook builds a book from sheets already read (for tests and for callers that hold them).
func NewBook(sheets []Sheet) *Book {
	b := &Book{byRef: map[TargetRef]Sheet{}}
	for _, s := range sheets {
		if s.Kind == Target && s.Active && s.Target != nil {
			b.byRef[*s.Target] = s
		}
	}
	return b
}

// Declare adds what the shop declared about its products.
func (b *Book) Declare(d ...Declaration) *Book {
	if b.declared == nil {
		b.declared = map[string]Declaration{}
	}
	for _, x := range d {
		b.declared[x.ProductID] = x
	}
	return b
}

// HasPackaging says some active sheet of the product has a packaging supply in it.
func (b *Book) HasPackaging(productID string) bool {
	for ref, s := range b.byRef {
		if ref.ProductID == productID && s.Result.HasPackaging {
			return true
		}
	}
	return false
}

// Declaration is what was declared about a product; empty when nothing was.
func (b *Book) Declaration(productID string) Declaration { return b.declared[productID] }

// TestResult is a convenience for building a Result by hand.
func TestResult(state string, total, unit *int64) Result {
	return Result{State: state, TotalMicro: total, UnitCostMicro: unit, Lines: []LineResult{}, Missing: []string{}}
}
