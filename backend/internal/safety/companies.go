package safety

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/registry"
)

// Companies keeps the consultations of the register.
type Companies struct {
	Pool     *pgxpool.Pool
	Registry registry.Provider
}

// Save records what the register answered for a shop's company.
func (c *Companies) Save(ctx context.Context, tenantID string, company registry.Company) error {
	raw, err := json.Marshal(company)
	if err != nil {
		return err
	}
	return db.WithTenant(ctx, c.Pool, tenantID, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `INSERT INTO company_snapshot (tenant_id, cnpj, status, data, source, official, fetched_at)
			VALUES ($1, $2, $3, $4, $5, $6, $7)`, tenantID, company.CNPJ, company.Status, raw, company.Source, company.Official, company.FetchedAt); err != nil {
			return err
		}
		// What the register says is what the company data page shows.
		if _, err := tx.Exec(ctx, `UPDATE store_profile SET legal_name = left($1, 120) WHERE $1 <> ''`, company.LegalName); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO company_claim (tenant_id, cnpj, checked_at) VALUES ($1, $2, $3)
			ON CONFLICT (tenant_id) DO UPDATE SET cnpj = excluded.cnpj, checked_at = excluded.checked_at`, tenantID, company.CNPJ, company.FetchedAt); err != nil {
			return err
		}
		return Emit(ctx, tx, tenantID, company.FetchedAt.UTC().Format(time.RFC3339Nano), CompanyChecked, "registry", map[string]any{"status": company.Status, "source": company.Source})
	})
}

// Consult asks the register about the shop's CNPJ and keeps the answer. registry.ErrUnavailable leaves what was
// known as it was.
func (c *Companies) Consult(ctx context.Context, tenantID, cnpj string) (registry.Company, error) {
	if c.Registry == nil {
		return registry.Company{}, registry.ErrUnavailable
	}
	company, err := c.Registry.Lookup(ctx, cnpj)
	if err != nil {
		return company, err
	}
	return company, c.Save(ctx, tenantID, company)
}

// Recheck consults again the companies whose answer is older than 30 days.
func (c *Companies) Recheck(ctx context.Context, most int) error {
	if c.Registry == nil {
		return nil
	}
	rows, err := c.Pool.Query(ctx, `SELECT tenant_id::text, cnpj FROM company_claim
		WHERE checked_at IS NULL OR checked_at < now() - interval '30 days' ORDER BY checked_at NULLS FIRST LIMIT $1`, most)
	if err != nil {
		return err
	}
	var tenant, cnpj string
	var list [][2]string
	if _, err := pgx.ForEachRow(rows, []any{&tenant, &cnpj}, func() error { list = append(list, [2]string{tenant, cnpj}); return nil }); err != nil {
		return err
	}
	for _, p := range list {
		_, err := c.Consult(ctx, p[0], p[1])
		switch {
		case errors.Is(err, registry.ErrNotFound): // asked and answered: try again in a month
			if _, err := c.Pool.Exec(ctx, `UPDATE company_claim SET checked_at = now() WHERE tenant_id = $1`, p[0]); err != nil {
				return err
			}
		case errors.Is(err, registry.ErrUnavailable):
			return nil // the register is down: tomorrow
		case err != nil:
			return err
		}
	}
	return nil
}
