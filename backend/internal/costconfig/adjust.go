package costconfig

import (
	"context"
	"errors"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/costing"
)

// Adjustment is a later fact about a confirmed order: a correction of a wrong calculation, a discount, a refund,
// rework, a gift, a cost incurred by a cancelled order. The order and its kept cost are never rewritten; an
// adjustment is added beside them and only a reversal, which is another one, undoes it (decision 0077).
type Adjustment struct {
	ID             string    `json:"id"`
	Kind           string    `json:"kind"`
	RevenueCents   int64     `json:"revenueCents"` // what changes in the revenue, may be negative
	CostMicro      int64     `json:"costMicro"`    // what changes in the cost, may be negative
	CompetenceDate string    `json:"competenceDate"`
	Reason         string    `json:"reason"`
	Evidence       string    `json:"evidence"`
	Key            string    `json:"key"` // the same key writes once
	Reverses       string    `json:"reverses,omitempty"`
	CreatedAt      time.Time `json:"createdAt,omitzero"`
}

// History is an order's cost as first recorded, what was added later and what results.
type History struct {
	OrderID string `json:"orderId"`
	Status  string `json:"status"`
	// Original is what was kept at confirmation, as it was kept.
	Original struct {
		State       string `json:"state"`
		PriceCents  *int64 `json:"priceCents"`
		CostMicro   *int64 `json:"costMicro"`
		CalcVersion *int   `json:"calculationVersion"`
	} `json:"original"`
	AdjustedRevenueCents int64        `json:"revenueDeltaCents"`
	AdjustedCostMicro    int64        `json:"costDeltaMicro"`
	Adjustments          []Adjustment `json:"adjustments"`
}

var adjustmentKinds = map[string]bool{"cost_correction": true, "incurred_cost": true, "discount": true, "refund": true,
	"rework": true, "gift": true, "substitution": true, "partial_delivery": true, "reversal": true}

// ErrAdjustment: the order cannot take this adjustment.
var ErrAdjustment = errors.New("costconfig: the order does not take this adjustment")

const columnsAdjustment = `id::text, kind, revenue_cents, cost_micro, competence_date::text, reason, evidence, idempotency_key, coalesce(reverses::text, ''), created_at`

func scanAdjustment(row pgx.Row) (a Adjustment, err error) {
	err = row.Scan(&a.ID, &a.Kind, &a.RevenueCents, &a.CostMicro, &a.CompetenceDate, &a.Reason, &a.Evidence, &a.Key, &a.Reverses, &a.CreatedAt)
	return a, err
}

// HistoryOf reads one order of the shop.
func HistoryOf(ctx context.Context, tx pgx.Tx, orderID string) (History, error) {
	h := History{OrderID: orderID, Adjustments: []Adjustment{}}
	err := tx.QueryRow(ctx, `SELECT o.status, coalesce(c.state, ''), c.price_cents, c.cost_micro, c.calc_version
		FROM customer_order o LEFT JOIN order_cost_snapshot c ON c.tenant_id = o.tenant_id AND c.order_id = o.id
		WHERE o.id::text = $1`, orderID).Scan(&h.Status, &h.Original.State, &h.Original.PriceCents, &h.Original.CostMicro, &h.Original.CalcVersion)
	if errors.Is(err, pgx.ErrNoRows) {
		return h, costing.ErrNotFound
	}
	if err != nil {
		return h, err
	}
	rows, err := tx.Query(ctx, `SELECT `+columnsAdjustment+` FROM order_adjustment WHERE order_id::text = $1 ORDER BY created_at, id`, orderID)
	if err != nil {
		return h, err
	}
	defer rows.Close()
	reversed := map[string]bool{}
	for rows.Next() {
		a, err := scanAdjustment(rows)
		if err != nil {
			return h, err
		}
		h.Adjustments = append(h.Adjustments, a)
		if a.Reverses != "" {
			reversed[a.Reverses] = true
		}
	}
	for _, a := range h.Adjustments {
		if a.Kind != "reversal" && !reversed[a.ID] {
			h.AdjustedRevenueCents += a.RevenueCents
			h.AdjustedCostMicro += a.CostMicro
		}
	}
	return h, rows.Err()
}

// Adjust adds one adjustment. The same key with the same content is answered with what was written before.
func Adjust(ctx context.Context, tx pgx.Tx, actor, orderID string, in Adjustment, today time.Time) (Adjustment, error) {
	bad := func(field, message string) (Adjustment, error) {
		return Adjustment{}, &costing.FieldError{Field: field, Message: message}
	}
	in.Reason, in.Evidence = strings.TrimSpace(in.Reason), strings.TrimSpace(in.Evidence)
	date, err := time.Parse("2006-01-02", in.CompetenceDate)
	switch {
	case !adjustmentKinds[in.Kind]:
		return bad("kind", "Escolha o tipo do ajuste")
	case err != nil || date.After(today):
		return bad("competenceDate", "Informe a data a que o ajuste se refere (não pode ser futura)")
	case utf8.RuneCountInString(in.Reason) < 3 || utf8.RuneCountInString(in.Reason) > 300 || strings.ContainsRune(in.Reason, 0):
		return bad("reason", "Diga o motivo (de 3 a 300 letras)")
	case utf8.RuneCountInString(in.Evidence) < 3 || utf8.RuneCountInString(in.Evidence) > 300 || strings.ContainsRune(in.Evidence, 0):
		return bad("evidence", "Diga qual é a prova: nota, conta refeita, conversa (de 3 a 300 letras)")
	case len(in.Key) < 8 || len(in.Key) > 80:
		return bad("key", "Identificação do ajuste inválida: recarregue a página")
	case in.Kind != "reversal" && in.Reverses != "":
		return bad("reverses", "Só um estorno aponta para outro ajuste")
	}
	// One adjustment of an order at a time.
	var status string
	err = tx.QueryRow(ctx, `SELECT status FROM customer_order WHERE id::text = $1 FOR UPDATE`, orderID).Scan(&status)
	if errors.Is(err, pgx.ErrNoRows) {
		return Adjustment{}, costing.ErrNotFound
	}
	if err != nil {
		return Adjustment{}, err
	}
	old, err := scanAdjustment(tx.QueryRow(ctx, `SELECT `+columnsAdjustment+` FROM order_adjustment WHERE idempotency_key = $1 AND order_id::text = $2`, in.Key, orderID))
	if err == nil {
		if old.Kind != in.Kind || old.Kind != "reversal" && (old.RevenueCents != in.RevenueCents || old.CostMicro != in.CostMicro) {
			return Adjustment{}, ErrAdjustment
		}
		return old, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return Adjustment{}, err
	}
	// A confirmed order takes anything; a cancelled one only the cost it did incur.
	if !(status == "CONFIRMADO" || status == "CANCELADO" && (in.Kind == "incurred_cost" || in.Kind == "reversal")) {
		return Adjustment{}, ErrAdjustment
	}
	var reverses *string
	if in.Kind == "reversal" {
		target, err := scanAdjustment(tx.QueryRow(ctx, `SELECT `+columnsAdjustment+` FROM order_adjustment WHERE id::text = $1 AND order_id::text = $2`, in.Reverses, orderID))
		if err != nil || target.Kind == "reversal" {
			return bad("reverses", "Escolha o ajuste a estornar")
		}
		reverses, in.RevenueCents, in.CostMicro = &target.ID, -target.RevenueCents, -target.CostMicro
	} else if in.RevenueCents == 0 && in.CostMicro == 0 {
		return bad("revenueCents", "O ajuste não muda nada: informe a diferença de valor ou de custo")
	}
	out, err := scanAdjustment(tx.QueryRow(ctx, `INSERT INTO order_adjustment
		(tenant_id, order_id, kind, revenue_cents, cost_micro, competence_date, reason, evidence, idempotency_key, reverses, created_by)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5::date, $6, $7, $8, $9::uuid, nullif($10, '')::uuid)
		RETURNING `+columnsAdjustment, orderID, in.Kind, in.RevenueCents, in.CostMicro, in.CompetenceDate, in.Reason, in.Evidence, in.Key, reverses, actor))
	var pg *pgconn.PgError
	if errors.As(err, &pg) && pg.Code == "23505" {
		return Adjustment{}, ErrAdjustment
	}
	return out, err
}
