package costing

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// SheetInput is what the owner sends to create or change a sheet. Kind and Target cannot be changed
// once the sheet exists.
type SheetInput struct {
	Kind            string     `json:"kind"`
	Name            string     `json:"name"` // recipes only
	Target          *TargetRef `json:"target"`
	OutputQty       string     `json:"outputQty"`  // how much the composition makes: "1"
	OutputUnit      string     `json:"outputUnit"` // kg, g, L, ml or un
	ManualCostCents *int64     `json:"manualCostCents"`
	Lines           []Line     `json:"lines"`
	Revision        int        `json:"revision"`
	// Incidence is how the cost enters a sale and PerUnits how many pieces one lot covers (cost_sheet).
	Incidence string `json:"incidence"`
	PerUnits  *int   `json:"perUnits"`
	// Note says why a cost typed as a whole is what it is; it is required for an explicit zero.
	Note string `json:"note"`
}

// Sheet is a technical sheet as the panel sees it, with what it costs.
type Sheet struct {
	ID              string     `json:"id"`
	Kind            string     `json:"kind"`
	Name            string     `json:"name"`
	Target          *TargetRef `json:"target,omitempty"`
	OutputKind      Kind       `json:"outputKind"`
	OutputQty       string     `json:"outputQty"`
	OutputUnit      string     `json:"outputUnit"`
	CanonicalUnit   string     `json:"canonicalUnit"` // what Result.UnitCostMicro is per
	ManualCostCents *int64     `json:"manualCostCents"`
	Lines           []Line     `json:"lines"`
	Incidence       string     `json:"incidence"`
	PerUnits        *int       `json:"perUnits"`
	Note            string     `json:"note"`
	Active          bool       `json:"active"`
	Revision        int        `json:"revision"`
	UpdatedAt       time.Time  `json:"updatedAt"`
	Result          Result     `json:"result"`
}

type loaded struct {
	graph  *Graph
	sheets []Sheet // oldest first
}

func (l *loaded) byID(id string) (Sheet, bool) {
	for _, s := range l.sheets {
		if s.ID == id {
			return s, true
		}
	}
	return Sheet{}, false
}

// load reads every supply and sheet of the shop, which is what any calculation needs. A shop has at
// most MaxSheets sheets, so this stays small.
func load(ctx context.Context, tx pgx.Tx) (*loaded, error) { return loadWith(ctx, tx, nil) }

// loadWith is load with some supplies at another unit cost, for a preview that writes nothing.
func loadWith(ctx context.Context, tx pgx.Tx, costs map[string]int64) (*loaded, error) {
	g := &Graph{ingredients: map[string]ingredientCost{}, sheets: map[string]sheet{}}
	rows, err := tx.Query(ctx, `SELECT id::text, name, kind, unit_cost_micro, active, yield_bps, category = 'packaging', behaviour = 'fixed' FROM cost_ingredient`)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		var id string
		var c ingredientCost
		if err := rows.Scan(&id, &c.name, &c.kind, &c.unitCostMicro, &c.active, &c.yieldBps, &c.packaging, &c.fixed); err != nil {
			rows.Close()
			return nil, err
		}
		if v, ok := costs[id]; ok {
			c.unitCostMicro = v
		}
		g.ingredients[id] = c
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}

	out := &loaded{graph: g}
	rows, err = tx.Query(ctx, `
		SELECT id::text, kind, name, product_id, attr_id, option_id, column_key, output_kind, output_unit, output_qty_milli,
		       manual_cost_cents, active, revision, updated_at, incidence, per_units, note
		FROM cost_sheet ORDER BY created_at, id`)
	if err != nil {
		return nil, err
	}
	for rows.Next() {
		var s Sheet
		var t TargetRef
		var qty int64
		if err := rows.Scan(&s.ID, &s.Kind, &s.Name, &t.ProductID, &t.AttrID, &t.OptionID, &t.Column, &s.OutputKind, &s.OutputUnit, &qty,
			&s.ManualCostCents, &s.Active, &s.Revision, &s.UpdatedAt, &s.Incidence, &s.PerUnits, &s.Note); err != nil {
			rows.Close()
			return nil, err
		}
		s.OutputQty, s.CanonicalUnit, s.Lines = FormatDecimal(qty, 3), s.OutputKind.Canonical(), []Line{}
		if s.Kind == Target {
			s.Target = &t
		}
		out.sheets = append(out.sheets, s)
		g.sheets[s.ID] = sheet{id: s.ID, name: s.Name, active: s.Active, outKind: s.OutputKind, outUnit: s.OutputUnit, outQtyMilli: qty, manualCents: s.ManualCostCents}
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}

	rows, err = tx.Query(ctx, `
		SELECT sheet_id::text, coalesce(ingredient_id, ref_sheet_id)::text, ingredient_id IS NOT NULL, qty_milli, unit, correction_bps, loss_stage
		FROM cost_sheet_line ORDER BY sheet_id, position`)
	if err != nil {
		return nil, err
	}
	byID := map[string]int{}
	for i, s := range out.sheets {
		byID[s.ID] = i
	}
	for rows.Next() {
		var sheetID, refID, unit, stage string
		var isIngredient bool
		var qty int64
		var corr int
		if err := rows.Scan(&sheetID, &refID, &isIngredient, &qty, &unit, &corr, &stage); err != nil {
			rows.Close()
			return nil, err
		}
		ref := RefSheet
		if isIngredient {
			ref = RefIngredient
		}
		sh := g.sheets[sheetID]
		sh.lines = append(sh.lines, line{ref: ref, refID: refID, qtyMilli: qty, unit: unit, corrBps: corr, stage: stage})
		g.sheets[sheetID] = sh
		i := byID[sheetID]
		out.sheets[i].Lines = append(out.sheets[i].Lines, Line{Ref: ref, RefID: refID, Qty: FormatDecimal(qty, 3), Unit: unit, Correction: FormatDecimal(int64(corr), 2), LossStage: stage})
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return nil, err
	}
	memo := map[string]Result{}
	for i := range out.sheets {
		out.sheets[i].Result = g.evaluate(out.sheets[i].ID, 0, memo, map[string]bool{})
	}
	return out, rows.Err()
}

func validTarget(t *TargetRef) error {
	if t == nil || strings.TrimSpace(t.ProductID) == "" {
		return bad("target", "Escolha o componente do produto a que esta ficha pertence")
	}
	for _, v := range []string{t.ProductID, t.AttrID, t.OptionID, t.Column} {
		if utf8.RuneCountInString(v) > 80 {
			return bad("target", "Identificador grande demais")
		}
	}
	if t.OptionID != "" && t.AttrID == "" || t.Column != "" && t.OptionID == "" {
		return bad("target", "Componente inválido")
	}
	return nil
}

type sheetRow struct {
	kind, name string
	target     TargetRef
	outKind    Kind
	outUnit    string
	outQty     int64
	manual     *int64
	lines      []line
	incidence  string
	perUnits   *int
	note       string
}

func checkSheet(g *Graph, owner string, in SheetInput) (sheetRow, error) {
	r := sheetRow{kind: in.Kind}
	switch in.Kind {
	case Recipe:
		name, ok := cleanName(in.Name)
		if name == "" || !ok {
			return r, bad("name", "Dê um nome de até 80 letras à receita")
		}
		r.name = name
	case Target:
		if err := validTarget(in.Target); err != nil {
			return r, err
		}
		r.target = *in.Target
	default:
		return r, bad("kind", "Tipo de ficha inválido")
	}
	u, ok := units[in.OutputUnit]
	if !ok {
		return r, bad("outputUnit", "Escolha a unidade do que esta ficha rende")
	}
	q, err := ParseDecimal(in.OutputQty, 3)
	if err != nil || q < 1 || q > 1_000_000_000 {
		return r, bad("outputQty", "Informe quanto a ficha rende (maior que zero, até 3 casas decimais)")
	}
	r.outKind, r.outUnit, r.outQty = u.kind, in.OutputUnit, q
	switch in.Incidence {
	case "", "unit", "order", "lot":
	case "kg":
		if u.kind != Mass {
			return r, bad("incidence", "Só uma ficha em peso acompanha o peso do produto")
		}
	default:
		return r, bad("incidence", "Diga como este custo entra na venda")
	}
	r.incidence = in.Incidence
	if in.PerUnits != nil {
		if in.Incidence != "lot" || *in.PerUnits < 1 || *in.PerUnits > 1_000_000 {
			return r, bad("perUnits", "Informe quantas unidades cabem em um lote (de 1 a 1.000.000)")
		}
		r.perUnits = in.PerUnits
	}
	r.note = strings.TrimSpace(in.Note)
	if utf8.RuneCountInString(r.note) > 200 || strings.ContainsRune(r.note, 0) {
		return r, bad("note", "O motivo tem até 200 letras")
	}
	if in.ManualCostCents != nil {
		if len(in.Lines) > 0 {
			return r, bad("manualCostCents", "Use o custo manual ou a composição, não os dois: eles não se somam")
		}
		if *in.ManualCostCents < 0 || *in.ManualCostCents > 100_000_000 {
			return r, bad("manualCostCents", "O custo manual vai de R$ 0,00 a R$ 1.000.000,00")
		}
		if *in.ManualCostCents == 0 && r.note == "" {
			return r, bad("note", "Custo zero precisa de um motivo: diga por que este item não custa nada")
		}
		r.manual = in.ManualCostCents
		return r, nil
	}
	if len(in.Lines) == 0 {
		return r, bad("lines", "Informe a composição (insumos e quantidades) ou o custo manual")
	}
	if r.lines, err = g.checkLines(owner, in.Lines); err != nil {
		return r, err
	}
	return r, nil
}

// duplicateSheet turns the unique indexes into messages for the form.
func duplicateSheet(err error) error {
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" {
		switch pg.ConstraintName {
		case "cost_sheet_recipe_name":
			return bad("name", "Já existe uma receita ativa com esse nome")
		case "cost_sheet_target":
			return bad("target", "Este componente já tem uma ficha ativa")
		}
	}
	return err
}

type snapshot struct {
	Name            string     `json:"name,omitempty"`
	Target          *TargetRef `json:"target,omitempty"`
	OutputQty       string     `json:"outputQty"`
	OutputUnit      string     `json:"outputUnit"`
	ManualCostCents *int64     `json:"manualCostCents,omitempty"`
	Lines           []Line     `json:"lines,omitempty"`
	Active          bool       `json:"active"`
	Incidence       string     `json:"incidence,omitempty"`
	PerUnits        *int       `json:"perUnits,omitempty"`
	Note            string     `json:"note,omitempty"`
}

func record(ctx context.Context, tx pgx.Tx, actor string, s Sheet, event string) error {
	snap, err := json.Marshal(snapshot{Name: s.Name, Target: s.Target, OutputQty: s.OutputQty, OutputUnit: s.OutputUnit,
		ManualCostCents: s.ManualCostCents, Lines: s.Lines, Active: s.Active, Incidence: s.Incidence, PerUnits: s.PerUnits, Note: s.Note})
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO cost_sheet_history (tenant_id, sheet_id, revision, event, snapshot, unit_cost_micro, state, changed_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, nullif($7, '')::uuid)`,
		s.ID, s.Revision, event, snap, s.Result.UnitCostMicro, s.Result.State, actor)
	return err
}

func writeLines(ctx context.Context, tx pgx.Tx, id string, lines []line) error {
	if _, err := tx.Exec(ctx, `DELETE FROM cost_sheet_line WHERE sheet_id::text = $1`, id); err != nil {
		return err
	}
	for i, l := range lines {
		var ing, sub *string
		if l.ref == RefIngredient {
			ing = &l.refID
		} else {
			sub = &l.refID
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO cost_sheet_line (tenant_id, sheet_id, position, ingredient_id, ref_sheet_id, qty_milli, unit, correction_bps, loss_stage)
			VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3::uuid, $4::uuid, $5, $6, $7, $8)`,
			id, i+1, ing, sub, l.qtyMilli, l.unit, l.corrBps, l.stage); err != nil {
			return err
		}
	}
	return nil
}

// CreateSheet registers a sheet. tx is a transaction of the shop (db.WithTenant).
func CreateSheet(ctx context.Context, tx pgx.Tx, actor string, in SheetInput) (Sheet, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Sheet{}, err
	}
	l, err := load(ctx, tx)
	if err != nil {
		return Sheet{}, err
	}
	if len(l.sheets) >= MaxSheets {
		return Sheet{}, bad("kind", "Limite de fichas da empresa atingido")
	}
	r, err := checkSheet(l.graph, "", in)
	if err != nil {
		return Sheet{}, err
	}
	var id string
	err = tx.QueryRow(ctx, `
		INSERT INTO cost_sheet (tenant_id, kind, name, product_id, attr_id, option_id, column_key, output_kind, output_unit, output_qty_milli,
			manual_cost_cents, updated_by, incidence, per_units, note)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, nullif($11, '')::uuid, $12, $13, $14)
		RETURNING id::text`, r.kind, r.name, r.target.ProductID, r.target.AttrID, r.target.OptionID, r.target.Column,
		r.outKind, r.outUnit, r.outQty, r.manual, actor, r.incidence, r.perUnits, r.note).Scan(&id)
	if err != nil {
		return Sheet{}, duplicateSheet(err)
	}
	if err := writeLines(ctx, tx, id, r.lines); err != nil {
		return Sheet{}, err
	}
	out, err := GetSheet(ctx, tx, id)
	if err != nil {
		return Sheet{}, err
	}
	return out, record(ctx, tx, actor, out, "created")
}

// GetSheet is one sheet of the shop, with its cost.
func GetSheet(ctx context.Context, tx pgx.Tx, id string) (Sheet, error) {
	l, err := load(ctx, tx)
	if err != nil {
		return Sheet{}, err
	}
	s, ok := l.byID(id)
	if !ok {
		return Sheet{}, ErrNotFound
	}
	return s, nil
}

// UpdateSheet changes an active sheet. in.Revision must be the one the owner read.
func UpdateSheet(ctx context.Context, tx pgx.Tx, actor, id string, in SheetInput) (Sheet, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Sheet{}, err
	}
	var rev int
	var active bool
	var kind string
	err := tx.QueryRow(ctx, `SELECT revision, active, kind FROM cost_sheet WHERE id::text = $1 FOR UPDATE`, id).Scan(&rev, &active, &kind)
	if errors.Is(err, pgx.ErrNoRows) {
		return Sheet{}, ErrNotFound
	}
	if err != nil {
		return Sheet{}, err
	}
	switch {
	case in.Revision != rev:
		return Sheet{}, ErrChanged
	case !active:
		return Sheet{}, ErrInactive
	}
	l, err := load(ctx, tx)
	if err != nil {
		return Sheet{}, err
	}
	cur, _ := l.byID(id)
	in.Kind = kind // what a sheet is does not change
	if kind == Target {
		in.Target = cur.Target // nor where it belongs
	}
	r, err := checkSheet(l.graph, id, in)
	if err != nil {
		return Sheet{}, err
	}
	if _, err := tx.Exec(ctx, `
		UPDATE cost_sheet SET name = $2, output_kind = $3, output_unit = $4, output_qty_milli = $5, manual_cost_cents = $6,
			revision = revision + 1, updated_at = now(), updated_by = nullif($7, '')::uuid, incidence = $8, per_units = $9, note = $10
		WHERE id::text = $1`, id, r.name, r.outKind, r.outUnit, r.outQty, r.manual, actor, r.incidence, r.perUnits, r.note); err != nil {
		return Sheet{}, duplicateSheet(err)
	}
	if err := writeLines(ctx, tx, id, r.lines); err != nil {
		return Sheet{}, err
	}
	out, err := GetSheet(ctx, tx, id)
	if err != nil {
		return Sheet{}, err
	}
	return out, record(ctx, tx, actor, out, "edited")
}

// SetSheetActive inactivates or reactivates a sheet. Nothing is ever deleted.
func SetSheetActive(ctx context.Context, tx pgx.Tx, actor, id string, active bool) (Sheet, error) {
	if err := Lock(ctx, tx, true); err != nil {
		return Sheet{}, err
	}
	var was bool
	err := tx.QueryRow(ctx, `SELECT active FROM cost_sheet WHERE id::text = $1 FOR UPDATE`, id).Scan(&was)
	if errors.Is(err, pgx.ErrNoRows) {
		return Sheet{}, ErrNotFound
	}
	if err != nil {
		return Sheet{}, err
	}
	if was == active {
		return GetSheet(ctx, tx, id)
	}
	if _, err := tx.Exec(ctx, `UPDATE cost_sheet SET active = $2, revision = revision + 1, updated_at = now(), updated_by = nullif($3, '')::uuid WHERE id::text = $1`, id, active, actor); err != nil {
		return Sheet{}, duplicateSheet(err)
	}
	out, err := GetSheet(ctx, tx, id)
	if err != nil {
		return Sheet{}, err
	}
	event := "deactivated"
	if active {
		event = "reactivated"
	}
	return out, record(ctx, tx, actor, out, event)
}

// SheetFilter narrows a listing. Kind is "recipe" or "target"; Status is "active" (the default), "inactive" or "all".
type SheetFilter struct {
	Kind, Query, Status string
	Limit, Offset       int
}

// ListSheets is a page of the shop's sheets (by name for recipes), and how many match in all.
func ListSheets(ctx context.Context, tx pgx.Tx, f SheetFilter) ([]Sheet, int, error) {
	l, err := load(ctx, tx)
	if err != nil {
		return nil, 0, err
	}
	if f.Limit < 1 || f.Limit > MaxPage {
		f.Limit = 50
	}
	if f.Offset < 0 {
		f.Offset = 0
	}
	q := strings.ToLower(strings.TrimSpace(f.Query))
	var all []Sheet
	for _, s := range l.sheets {
		switch {
		case f.Kind != "" && s.Kind != f.Kind:
			continue
		case f.Status == "inactive" && s.Active, f.Status != "inactive" && f.Status != "all" && !s.Active:
			continue
		case q != "" && !strings.Contains(strings.ToLower(s.Name), q):
			continue
		}
		all = append(all, s)
	}
	if f.Kind == Recipe {
		sortByName(all)
	}
	total := len(all)
	if f.Offset >= total {
		return []Sheet{}, total, nil
	}
	end := min(f.Offset+f.Limit, total)
	return all[f.Offset:end], total, nil
}

// Targets are the shop's active sheets of catalogue components, with their cost but without lines.
func Targets(ctx context.Context, tx pgx.Tx) ([]Sheet, error) {
	l, err := load(ctx, tx)
	if err != nil {
		return nil, err
	}
	out := []Sheet{}
	for _, s := range l.sheets {
		if s.Kind == Target && s.Active {
			s.Lines, s.Result.Lines = nil, nil
			out = append(out, s)
		}
	}
	return out, nil
}

// SheetChange is one line of the history of a sheet.
type SheetChange struct {
	Revision      int             `json:"revision"`
	Event         string          `json:"event"`
	State         string          `json:"state"`
	UnitCostMicro *int64          `json:"unitCostMicro"`
	Snapshot      json.RawMessage `json:"snapshot"`
	ChangedBy     string          `json:"changedBy"`
	ChangedAt     time.Time       `json:"changedAt"`
}

// SheetHistory is what changed in a sheet and who did it, newest first (the last 50).
func SheetHistory(ctx context.Context, tx pgx.Tx, id string) ([]SheetChange, error) {
	if _, err := GetSheet(ctx, tx, id); err != nil {
		return nil, err
	}
	rows, err := tx.Query(ctx, `
		SELECT h.revision, h.event, h.state, h.unit_cost_micro, h.snapshot, coalesce(u.email, ''), h.changed_at
		FROM cost_sheet_history h LEFT JOIN app_user u ON u.id = h.changed_by
		WHERE h.sheet_id::text = $1 ORDER BY h.changed_at DESC, h.revision DESC LIMIT 50`, id)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []SheetChange{}
	for rows.Next() {
		var c SheetChange
		if err := rows.Scan(&c.Revision, &c.Event, &c.State, &c.UnitCostMicro, &c.Snapshot, &c.ChangedBy, &c.ChangedAt); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, rows.Err()
}

func sortByName(s []Sheet) {
	slices.SortStableFunc(s, func(a, b Sheet) int { return strings.Compare(strings.ToLower(a.Name), strings.ToLower(b.Name)) })
}
