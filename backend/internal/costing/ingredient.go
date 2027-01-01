package costing

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

var (
	// ErrNotFound: no such supply in this shop (or it belongs to another: the shop never learns which).
	ErrNotFound = errors.New("costing: not found")
	// ErrChanged: someone saved the supply after it was read; the form must be reloaded.
	ErrChanged = errors.New("costing: changed meanwhile")
	// ErrInactive: an inactive supply is only reactivated, not edited.
	ErrInactive = errors.New("costing: inactive")
)

// FieldError is a value the owner typed that cannot be accepted.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Ingredient is a supply or packaging as the panel sees it.
type Ingredient struct {
	ID              string    `json:"id"`
	Name            string    `json:"name"`
	Kind            Kind      `json:"kind"`
	PurchaseUnit    string    `json:"purchaseUnit"`
	PackQty         string    `json:"packQty"`      // what one pack brings, in the purchase unit: "1.5"
	PriceCents      int64     `json:"priceCents"`   // what one pack costs
	YieldPercent    string    `json:"yieldPercent"` // the share of it that is used: "80"
	UnitCostMicro   int64     `json:"unitCostMicro"`
	ConsumptionUnit string    `json:"consumptionUnit"` // g, ml or un: what UnitCostMicro is per
	Source          string    `json:"source"`
	ValidFrom       string    `json:"validFrom"`
	Active          bool      `json:"active"`
	Revision        int       `json:"revision"`
	UpdatedAt       time.Time `json:"updatedAt"`
	Category        string    `json:"category"`
	Behaviour       string    `json:"behaviour"`
}

// Input is what the owner sends. Numbers that are not whole come as text, so no float is involved.
type Input struct {
	Name         string `json:"name"`
	Kind         Kind   `json:"kind"`
	PurchaseUnit string `json:"purchaseUnit"`
	PackQty      string `json:"packQty"`
	PriceCents   *int64 `json:"priceCents"`
	YieldPercent string `json:"yieldPercent"`
	Source       string `json:"source"`
	ValidFrom    string `json:"validFrom"` // YYYY-MM-DD; empty is today
	Revision     int    `json:"revision"`  // update only: the one that was read
	Category     string `json:"category"`  // empty: material
	Behaviour    string `json:"behaviour"` // empty: variable
}

type row struct {
	name, unit, source string
	kind               Kind
	qtyMilli, price    int64
	yieldBps           int
	unitCost           int64
	validFrom          time.Time
	category, behave   string
}

func bad(field, message string) error { return &FieldError{field, message} }

// check validates the input and works out the unit cost. today is the shop's current date.
func check(in Input, today time.Time) (row, error) {
	r := row{name: strings.Join(strings.Fields(in.Name), " "), kind: in.Kind, unit: in.PurchaseUnit, source: strings.TrimSpace(in.Source)}
	if n := utf8.RuneCountInString(r.name); n < 1 || n > 80 {
		return r, bad("name", "Dê um nome de até 80 letras ao insumo")
	}
	if utf8.RuneCountInString(r.source) > 80 {
		return r, bad("source", "A origem do custo tem até 80 letras")
	}
	var err error
	if r.category, r.behave, err = checkClass(in.Category, in.Behaviour); err != nil {
		return r, err
	}
	if len(Units(r.kind)) == 0 {
		return r, bad("kind", "Escolha o que o insumo mede: peso, volume, unidade, tempo ou comprimento")
	}
	if _, ok := units[r.unit]; !ok || units[r.unit].kind != r.kind {
		return r, bad("purchaseUnit", "Essa unidade não serve para este tipo de insumo: peso usa kg ou g, volume usa L ou ml, tempo usa h ou min, comprimento usa m ou cm")
	}
	q, err := ParseDecimal(in.PackQty, 3)
	if err != nil || q < 1 || q > 1_000_000_000 {
		return r, bad("packQty", "Informe quanto vem na embalagem (maior que zero, até 3 casas decimais)")
	}
	r.qtyMilli = q
	if in.PriceCents == nil || *in.PriceCents < 0 || *in.PriceCents > 100_000_000 {
		return r, bad("priceCents", "Informe o preço da embalagem (de R$ 0,00 a R$ 1.000.000,00)")
	}
	r.price = *in.PriceCents
	r.yieldBps = 10_000
	if strings.TrimSpace(in.YieldPercent) != "" {
		y, err := ParseDecimal(in.YieldPercent, 2)
		if err != nil || y < 1 || y > 10_000 {
			return r, bad("yieldPercent", "O rendimento vai de 0,01% a 100%")
		}
		r.yieldBps = int(y)
	}
	r.validFrom = today
	if s := strings.TrimSpace(in.ValidFrom); s != "" {
		d, err := time.Parse("2006-01-02", s)
		if err != nil {
			return r, bad("validFrom", "Informe a data em que este custo passou a valer")
		}
		if d.After(today) {
			return r, bad("validFrom", "A data do custo não pode ser futura")
		}
		r.validFrom = d
	}
	if r.unitCost, err = UnitCostMicro(r.kind, r.unit, r.price, r.qtyMilli, r.yieldBps); err != nil {
		return r, bad("priceCents", "Não foi possível calcular o custo com esses valores")
	}
	return r, nil
}

const columns = `id::text, name, kind, purchase_unit, pack_qty_milli, price_cents, yield_bps, unit_cost_micro, source,
	valid_from::text, active, revision, updated_at, category, behaviour`

func scan(row pgx.Row) (Ingredient, error) {
	var i Ingredient
	var qty int64
	var yield int
	err := row.Scan(&i.ID, &i.Name, &i.Kind, &i.PurchaseUnit, &qty, &i.PriceCents, &yield, &i.UnitCostMicro, &i.Source,
		&i.ValidFrom, &i.Active, &i.Revision, &i.UpdatedAt, &i.Category, &i.Behaviour)
	i.PackQty, i.YieldPercent, i.ConsumptionUnit = FormatDecimal(qty, 3), FormatDecimal(int64(yield), 2), i.Kind.Canonical()
	return i, err
}

// duplicate turns the unique name index into a message for the form.
func duplicate(err error) error {
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" && pg.ConstraintName == "cost_ingredient_name" {
		return bad("name", "Já existe um insumo ativo com esse nome")
	}
	return err
}

func history(ctx context.Context, tx pgx.Tx, id, event string, actor string, oldPrice, oldCost *int64, r row) error {
	_, err := tx.Exec(ctx, `
		INSERT INTO cost_ingredient_history (tenant_id, ingredient_id, event, old_price_cents, new_price_cents,
			old_unit_cost_micro, new_unit_cost_micro, source, valid_from, changed_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, nullif($9, '')::uuid)`,
		id, event, oldPrice, r.price, oldCost, r.unitCost, r.source, r.validFrom, actor)
	return err
}

// Create registers a supply. tx is a transaction of the shop (db.WithTenant): the row-level
// security keeps it inside the shop. actor is the user that is registering it.
func Create(ctx context.Context, tx pgx.Tx, actor string, in Input, today time.Time) (Ingredient, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Ingredient{}, err
	}
	r, err := check(in, today)
	if err != nil {
		return Ingredient{}, err
	}
	var id string
	err = tx.QueryRow(ctx, `
		INSERT INTO cost_ingredient (tenant_id, name, kind, purchase_unit, pack_qty_milli, price_cents, yield_bps,
			unit_cost_micro, source, valid_from, updated_by, category, behaviour)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, $9, nullif($10, '')::uuid, $11, $12)
		RETURNING id::text`, r.name, r.kind, r.unit, r.qtyMilli, r.price, r.yieldBps, r.unitCost, r.source, r.validFrom, actor, r.category, r.behave).Scan(&id)
	if err != nil {
		return Ingredient{}, duplicate(err)
	}
	if err := history(ctx, tx, id, "created", actor, nil, nil, r); err != nil {
		return Ingredient{}, err
	}
	return Get(ctx, tx, id)
}

// Get is one supply of the shop.
func Get(ctx context.Context, tx pgx.Tx, id string) (Ingredient, error) {
	i, err := scan(tx.QueryRow(ctx, `SELECT `+columns+` FROM cost_ingredient WHERE id::text = $1`, id))
	if errors.Is(err, pgx.ErrNoRows) {
		return i, ErrNotFound
	}
	return i, err
}

// Update changes a supply that is active. in.Revision must be the one the owner read. A different
// cost is recorded as a change of cost (with the old and new values); other changes as an edit.
func Update(ctx context.Context, tx pgx.Tx, actor, id string, in Input, today time.Time) (Ingredient, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Ingredient{}, err
	}
	r, err := check(in, today)
	if err != nil {
		return Ingredient{}, err
	}
	var rev int
	var active bool
	var oldPrice, oldCost, oldQty int64
	var oldName, oldSource, oldUnit, oldCategory, oldBehave string
	var oldYield int
	var oldFrom time.Time
	err = tx.QueryRow(ctx, `
		SELECT revision, active, price_cents, unit_cost_micro, pack_qty_milli, name, source, purchase_unit, yield_bps, valid_from, category, behaviour
		FROM cost_ingredient WHERE id::text = $1 FOR UPDATE`, id).Scan(&rev, &active, &oldPrice, &oldCost, &oldQty, &oldName, &oldSource, &oldUnit, &oldYield, &oldFrom, &oldCategory, &oldBehave)
	if errors.Is(err, pgx.ErrNoRows) {
		return Ingredient{}, ErrNotFound
	}
	if err != nil {
		return Ingredient{}, err
	}
	switch {
	case in.Revision != rev:
		return Ingredient{}, ErrChanged
	case !active:
		return Ingredient{}, ErrInactive
	}
	costChanged := oldPrice != r.price || oldQty != r.qtyMilli || oldUnit != r.unit || oldYield != r.yieldBps || oldCost != r.unitCost
	changed := costChanged || oldName != r.name || oldSource != r.source || !oldFrom.Equal(r.validFrom) || oldCategory != r.category || oldBehave != r.behave
	if !changed {
		return Get(ctx, tx, id)
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cost_ingredient SET name = $2, kind = $3, purchase_unit = $4, pack_qty_milli = $5, price_cents = $6, yield_bps = $7,
			unit_cost_micro = $8, source = $9, valid_from = $10, revision = revision + 1, updated_at = now(), updated_by = nullif($11, '')::uuid, category = $12, behaviour = $13
		WHERE id::text = $1`, id, r.name, r.kind, r.unit, r.qtyMilli, r.price, r.yieldBps, r.unitCost, r.source, r.validFrom, actor, r.category, r.behave); err != nil {
		return Ingredient{}, duplicate(err)
	}
	event := "edited"
	if costChanged {
		event = "cost"
	}
	if err := history(ctx, tx, id, event, actor, &oldPrice, &oldCost, r); err != nil {
		return Ingredient{}, err
	}
	return Get(ctx, tx, id)
}

// SetActive inactivates or reactivates a supply. Nothing is ever deleted.
func SetActive(ctx context.Context, tx pgx.Tx, actor, id string, active bool) (Ingredient, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Ingredient{}, err
	}
	var price, cost int64
	var source string
	var from time.Time
	var was bool
	err := tx.QueryRow(ctx, `SELECT active, price_cents, unit_cost_micro, source, valid_from FROM cost_ingredient WHERE id::text = $1 FOR UPDATE`, id).
		Scan(&was, &price, &cost, &source, &from)
	if errors.Is(err, pgx.ErrNoRows) {
		return Ingredient{}, ErrNotFound
	}
	if err != nil {
		return Ingredient{}, err
	}
	if was == active {
		return Get(ctx, tx, id)
	}
	if _, err := tx.Exec(ctx, `UPDATE cost_ingredient SET active = $2, revision = revision + 1, updated_at = now(), updated_by = nullif($3, '')::uuid WHERE id::text = $1`, id, active, actor); err != nil {
		return Ingredient{}, duplicate(err)
	}
	event := "deactivated"
	if active {
		event = "reactivated"
	}
	if err := history(ctx, tx, id, event, actor, &price, &cost, row{price: price, unitCost: cost, source: source, validFrom: from}); err != nil {
		return Ingredient{}, err
	}
	return Get(ctx, tx, id)
}

// Filter narrows a listing. Status is "active" (the default), "inactive" or "all".
type Filter struct {
	Query, Status string
	Kind          Kind
	Limit, Offset int
}

// MaxPage is the most items a page has.
const MaxPage = 100

// List is a page of the shop's supplies by name, and how many match in all.
func List(ctx context.Context, tx pgx.Tx, f Filter) ([]Ingredient, int, error) {
	if f.Limit < 1 || f.Limit > MaxPage {
		f.Limit = 50
	}
	if f.Offset < 0 {
		f.Offset = 0
	}
	esc := strings.NewReplacer(`\`, `\\`, `%`, `\%`, `_`, `\_`).Replace(strings.TrimSpace(f.Query))
	where := `WHERE ($1 = '' OR lower(name) LIKE '%' || lower($1) || '%' ESCAPE '\')
		  AND ($2 = 'all' OR ($2 = 'active' AND active) OR ($2 = 'inactive' AND NOT active))
		  AND ($3 = '' OR kind = $3)`
	status := f.Status
	if status != "inactive" && status != "all" {
		status = "active"
	}
	var total int
	if err := tx.QueryRow(ctx, `SELECT count(*) FROM cost_ingredient `+where, esc, status, string(f.Kind)).Scan(&total); err != nil {
		return nil, 0, err
	}
	rows, err := tx.Query(ctx, `SELECT `+columns+` FROM cost_ingredient `+where+` ORDER BY lower(name), id LIMIT $4 OFFSET $5`,
		esc, status, string(f.Kind), f.Limit, f.Offset)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	items := []Ingredient{}
	for rows.Next() {
		i, err := scan(rows)
		if err != nil {
			return nil, 0, err
		}
		items = append(items, i)
	}
	return items, total, rows.Err()
}

// Change is one line of the history of a supply.
type Change struct {
	Event            string    `json:"event"`
	OldPriceCents    *int64    `json:"oldPriceCents"`
	NewPriceCents    int64     `json:"newPriceCents"`
	OldUnitCostMicro *int64    `json:"oldUnitCostMicro"`
	NewUnitCostMicro int64     `json:"newUnitCostMicro"`
	Source           string    `json:"source"`
	ValidFrom        string    `json:"validFrom"`
	ChangedBy        string    `json:"changedBy"`
	ChangedAt        time.Time `json:"changedAt"`
}

// History is what changed in a supply and who did it, newest first (the last 100).
func History(ctx context.Context, tx pgx.Tx, id string) ([]Change, error) {
	if _, err := Get(ctx, tx, id); err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		SELECT h.event, h.old_price_cents, h.new_price_cents, h.old_unit_cost_micro, h.new_unit_cost_micro, h.source,
		       h.valid_from::text, coalesce(u.email, ''), h.changed_at
		FROM cost_ingredient_history h LEFT JOIN app_user u ON u.id = h.changed_by
		WHERE h.ingredient_id::text = $1 ORDER BY h.changed_at DESC, h.id LIMIT 100`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []Change{}
	for rows.Next() {
		var c Change
		if err := rows.Scan(&c.Event, &c.OldPriceCents, &c.NewPriceCents, &c.OldUnitCostMicro, &c.NewUnitCostMicro, &c.Source, &c.ValidFrom, &c.ChangedBy, &c.ChangedAt); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

// Categories of a supply, and how its cost behaves with what is sold.
func checkClass(category, behaviour string) (string, string, error) {
	if category == "" {
		category = "material"
	}
	if behaviour == "" {
		behaviour = "variable"
	}
	switch category {
	case "material", "packaging", "labor", "energy", "service", "other":
	default:
		return category, behaviour, bad("category", "Escolha o que este item é")
	}
	if behaviour != "variable" && behaviour != "fixed" {
		return category, behaviour, bad("behaviour", "Diga se este custo é variável ou fixo")
	}
	return category, behaviour, nil
}
