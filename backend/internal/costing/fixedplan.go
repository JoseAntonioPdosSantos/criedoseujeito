package costing

import (
	"context"
	"encoding/json"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
)

// A plan of the fixed expenses of a period (decision 0078): what is expected to be spent and over how much volume.
// It is a reference for pricing, never a bill to pay, and it changes no price or policy by itself.

// FixedItem is one expense.
type FixedItem struct {
	Name  string `json:"name"`
	Cents int64  `json:"cents"`
}

// FixedPlan is one version.
type FixedPlan struct {
	ID         string      `json:"id"`
	From       string      `json:"from"`
	To         string      `json:"to"`
	Driver     string      `json:"driver"` // units, hours or orders: what the volume counts
	Volume     int64       `json:"volume"`
	Items      []FixedItem `json:"items"`
	TotalCents int64       `json:"totalCents"`
	// Allotment is null with no volume: there is nothing to divide over.
	Allotment *Allotment `json:"allotment"`
	CreatedAt time.Time  `json:"createdAt,omitzero"`
}

func (p FixedPlan) check() (FixedPlan, error) {
	from, e1 := time.Parse(dateLayout, p.From)
	to, e2 := time.Parse(dateLayout, p.To)
	switch {
	case e1 != nil || e2 != nil || to.Before(from) || to.Sub(from) > 366*24*time.Hour:
		return p, bad("from", "Informe um período de até 1 ano")
	case p.Driver != "units" && p.Driver != "hours" && p.Driver != "orders":
		return p, bad("driver", "Diga o que o volume conta: unidades, horas ou pedidos")
	case p.Volume < 0 || p.Volume > 100_000_000:
		return p, bad("volume", "Informe o volume previsto")
	case len(p.Items) < 1 || len(p.Items) > 50:
		return p, bad("items", "Informe de 1 a 50 despesas")
	}
	p.TotalCents = 0
	seen := map[string]bool{}
	for i := range p.Items {
		name := strings.Join(strings.Fields(p.Items[i].Name), " ")
		p.Items[i].Name = name
		if n := utf8.RuneCountInString(name); n < 1 || n > 80 || seen[strings.ToLower(name)] {
			return p, bad("items", "Cada despesa tem um nome próprio, sem repetir")
		}
		seen[strings.ToLower(name)] = true
		if p.Items[i].Cents < 0 || p.Items[i].Cents > 1_000_000_000 {
			return p, bad("items", "Informe o valor de cada despesa")
		}
		p.TotalCents += p.Items[i].Cents
	}
	return p.allot(), nil
}

func (p FixedPlan) allot() FixedPlan {
	p.Allotment = nil
	if a, ok := Allot(p.TotalCents, p.Volume); ok {
		p.Allotment = &a
	}
	return p
}

// PreviewFixedPlan works it out without saving.
func PreviewFixedPlan(p FixedPlan) (FixedPlan, error) { return p.check() }

// SaveFixedPlan keeps a new version.
func SaveFixedPlan(ctx context.Context, tx pgx.Tx, actor string, in FixedPlan) (FixedPlan, error) {
	p, err := in.check()
	if err != nil {
		return p, err
	}
	items, _ := json.Marshal(p.Items)
	err = tx.QueryRow(ctx, `INSERT INTO cost_fixed_plan (tenant_id, period_from, period_to, driver, volume, items, total_cents, created_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1::date, $2::date, $3, $4, $5, $6, nullif($7, '')::uuid)
		RETURNING id::text, created_at`, p.From, p.To, p.Driver, p.Volume, items, p.TotalCents, actor).Scan(&p.ID, &p.CreatedAt)
	return p, err
}

// FixedPlans are the last versions, newest first.
func FixedPlans(ctx context.Context, tx pgx.Tx) ([]FixedPlan, error) {
	rows, err := tx.Query(ctx, `SELECT id::text, period_from::text, period_to::text, driver, volume, items, total_cents, created_at
		FROM cost_fixed_plan ORDER BY created_at DESC, id LIMIT 24`)
	if err != nil {
		return nil, err
	}
	out := []FixedPlan{}
	var p FixedPlan
	var raw []byte
	_, err = pgx.ForEachRow(rows, []any{&p.ID, &p.From, &p.To, &p.Driver, &p.Volume, &raw, &p.TotalCents, &p.CreatedAt}, func() error {
		p.Items = nil
		if err := json.Unmarshal(raw, &p.Items); err != nil {
			return err
		}
		out = append(out, p.allot())
		return nil
	})
	return out, err
}
