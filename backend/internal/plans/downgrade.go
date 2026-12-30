package plans

import (
	"context"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
)

// Usage is how much of a plan a shop takes. WhatsApp is -1 when the connections could not be counted: they live in
// the worker.
type Usage struct {
	Products, ProductPhotos, Users, MonthlyOrders, Sheets, Ingredients int
	WhatsApp                                                           int
}

// UsageOf counts what is in the database. It runs in the shop's own transaction.
func UsageOf(ctx context.Context, tx pgx.Tx, tenantID string) (u Usage, err error) {
	draft, err := catalog.Draft(ctx, tx)
	if err != nil {
		return u, err
	}
	u.Products, u.WhatsApp = draft.Document.ActiveProducts(), -1
	// The month is the shop's own, not the server's.
	err = tx.QueryRow(ctx, `SELECT
		(SELECT count(DISTINCT product_id) FROM product_image WHERE content <> ''::bytea),
		(SELECT count(*) FROM membership WHERE tenant_id = t.id AND status = 'ACTIVE'),
		(SELECT count(*) FROM customer_order WHERE created_at >= date_trunc('month', now() AT TIME ZONE t.timezone) AT TIME ZONE t.timezone),
		(SELECT count(*) FROM cost_sheet WHERE active),
		(SELECT count(*) FROM cost_ingredient WHERE active)
		FROM tenant t WHERE t.id = $1::uuid`, tenantID).Scan(&u.ProductPhotos, &u.Users, &u.MonthlyOrders, &u.Sheets, &u.Ingredients)
	return u, err
}

// Downgrade refuses a change to a plan the shop does not fit yet (decision 0050): Todo is what it has to do first.
type Downgrade struct{ Todo []string }

func (d *Downgrade) Error() string {
	return "Antes de passar para este plano, a loja precisa: " + strings.Join(d.Todo, "; ") + "."
}

// Excess is what a shop has to give up to go from one set of limits to another. Only what the new one tightens
// counts: a shop already above a limit may still move to a plan that is no smaller. The orders of the month are not
// asked: nothing the shop does takes them back.
func Excess(from, to Limits, u Usage) (todo []string) {
	over := func(current, next *int, used int, what string) {
		if next == nil || current != nil && *next >= *current {
			return
		}
		switch {
		case used < 0:
			todo = append(todo, "aguardar a conferência de "+what+", que não respondeu agora (tente de novo)")
		case used > *next:
			todo = append(todo, fmt.Sprintf("reduzir %s de %d para %d", what, used, *next))
		}
	}
	over(&from.MaxProducts, &to.MaxProducts, u.Products, "os produtos ativos")
	over(&from.MaxProductPhotos, &to.MaxProductPhotos, u.ProductPhotos, "os produtos com foto")
	over(from.MaxUsers, to.MaxUsers, u.Users, "os usuários")
	over(from.MaxWhatsApp, to.MaxWhatsApp, u.WhatsApp, "as conexões de WhatsApp")
	lost := func(has func(Features) bool, used int, what string) {
		if used > 0 && (Current{Limits: from}).Includes(has) && !(Current{Limits: to}).Includes(has) {
			todo = append(todo, fmt.Sprintf("desativar %s (%d em uso)", what, used))
		}
	}
	lost(func(f Features) bool { return f.Sheets }, u.Sheets, "as fichas técnicas")
	lost(func(f Features) bool { return f.Supplies }, u.Ingredients, "os insumos")
	return todo
}
