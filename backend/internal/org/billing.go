package org

import (
	"context"
	"encoding/json"
	"errors"
	"slices"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/db"
)

// Tier is a discount for a payer with at least so many shops.
type Tier struct {
	MinShops int `json:"minShops"`
	Percent  int `json:"percent"`
}

// Discount applies the highest tier the number of shops reaches to their total, in cents, rounding the discount down.
func Discount(tiers []Tier, shops int, totalCents int64) (percent int, discountCents int64) {
	best := 0
	for _, t := range tiers {
		if shops >= t.MinShops && t.MinShops > best {
			best, percent = t.MinShops, t.Percent
		}
	}
	return percent, totalCents * int64(percent) / 100
}

// CurrentTiers is the discount policy in force and its version; none configured is version 0.
func CurrentTiers(ctx context.Context, tx pgx.Tx) ([]Tier, int, error) {
	var raw []byte
	var version int
	err := tx.QueryRow(ctx, `SELECT value, version FROM org_policy WHERE kind = 'DISCOUNT' ORDER BY version DESC LIMIT 1`).Scan(&raw, &version)
	if errors.Is(err, pgx.ErrNoRows) {
		return []Tier{}, 0, nil
	}
	if err != nil {
		return nil, 0, err
	}
	tiers := []Tier{}
	return tiers, version, json.Unmarshal(raw, &tiers)
}

// SaveTiers records a new version of the policy. What was already charged or contracted does not change.
func SaveTiers(ctx context.Context, tx pgx.Tx, a Actor, tiers []Tier) error {
	if len(tiers) > 10 {
		return problem("tiers", "Use até 10 faixas.")
	}
	slices.SortFunc(tiers, func(x, y Tier) int { return x.MinShops - y.MinShops })
	for i, t := range tiers {
		if t.MinShops < 2 || t.MinShops > 1000 || t.Percent < 1 || t.Percent > 90 || i > 0 && t.MinShops == tiers[i-1].MinShops {
			return problem("tiers", "Cada faixa pede a partir de 2 lojas, sem repetir, com desconto de 1% a 90%.")
		}
	}
	if tiers == nil {
		tiers = []Tier{}
	}
	raw, err := json.Marshal(tiers)
	if err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtext('org_policy'))`); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO org_policy (kind, version, value, created_by)
		SELECT 'DISCOUNT', coalesce(max(version), 0) + 1, $1, $2 FROM org_policy WHERE kind = 'DISCOUNT'`, raw, a.UserID); err != nil {
		return err
	}
	return audit(ctx, tx, a, "", "discount.saved", "", "", map[string]any{"tiers": tiers})
}

// Subscription is the plan of one shop of a company.
type Subscription struct {
	Shop       string `json:"shop"`
	Plan       string `json:"plan"`
	PriceCents int64  `json:"priceCents"`
	State      string `json:"state"`
	PeriodEnd  string `json:"periodEnd"`
}

// Statement is what a company pays for: each shop keeps its own subscription, and only shops the company itself
// operates are summed. A franchise network never joins payers.
type Statement struct {
	Shops      []Subscription `json:"shops"`
	TotalCents int64          `json:"totalCents"`
	// Percent and DiscountCents are the condition configured for this many shops; 0 when none applies. Nothing is
	// charged by the system.
	Percent       int   `json:"percent"`
	DiscountCents int64 `json:"discountCents"`
}

// statement sums the subscriptions that are not cancelled, each shop once.
func statement(ctx context.Context, tx pgx.Tx, companyID string) (out Statement, err error) {
	out.Shops = []Subscription{}
	rows, err := tx.Query(ctx, `SELECT trim(t.display_name || ' ' || t.unit_label), s.plan, s.price_cents,
		  CASE WHEN s.state = 'CANCELADA' THEN 'CANCELADA' WHEN s.price_cents = 0 THEN 'EM_DIA' WHEN s.period_end + s.grace_days < $2::date THEN 'INADIMPLENTE'
		       WHEN s.period_end < $2::date THEN 'EM_ATRASO' WHEN s.state = 'TESTE' THEN 'TESTE' ELSE 'EM_DIA' END,
		  to_char(s.period_end, 'YYYY-MM-DD')
		FROM tenant t JOIN subscription s ON s.tenant_id = t.id WHERE t.company_id::text = $1
		ORDER BY lower(t.display_name), lower(t.unit_label)`, companyID, clock.Today())
	if err != nil {
		return out, err
	}
	var s Subscription
	paying := 0
	if _, err := pgx.ForEachRow(rows, []any{&s.Shop, &s.Plan, &s.PriceCents, &s.State, &s.PeriodEnd}, func() error {
		out.Shops = append(out.Shops, s)
		if s.State != "CANCELADA" {
			paying++
			out.TotalCents += s.PriceCents
		}
		return nil
	}); err != nil {
		return out, err
	}
	tiers, _, err := CurrentTiers(ctx, tx)
	if err != nil {
		return out, err
	}
	out.Percent, out.DiscountCents = Discount(tiers, paying, out.TotalCents)
	return out, nil
}

// CompanyStatement is the statement of a company, for who answers for it.
func CompanyStatement(ctx context.Context, pool *pgxpool.Pool, a Actor, companyID string) (out Statement, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		role, err := companyRole(ctx, tx, a.UserID, companyID)
		if err != nil {
			return err
		}
		if role != CompanyOwner {
			return ErrDenied
		}
		out, err = statement(ctx, tx, companyID)
		return err
	})
	return out, err
}
