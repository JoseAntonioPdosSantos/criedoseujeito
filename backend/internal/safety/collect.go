package safety

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/cnae"
	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/registry"
	"criedoseujeito/api/internal/trust"
)

// StaleAfter is how old a consultation of the register may be before it no longer counts as current.
const StaleAfter = 35 * 24 * time.Hour

// Facts is what an assessment was made from, beyond the numbers the rules weigh.
type Facts struct {
	Input         trust.Input       `json:"input"`
	Company       *registry.Company `json:"company,omitempty"`
	Compatibility cnae.Result       `json:"compatibility"`
	Categories    []string          `json:"categories"`
}

// OfferedCategories classifies what the shop sells: the published catalogue, else what it is setting up.
func OfferedCategories(ctx context.Context, tx pgx.Tx) ([]string, error) {
	v, err := catalog.Published(ctx, tx)
	if errors.Is(err, catalog.ErrNotPublished) {
		if v, err = catalog.Draft(ctx, tx); err == nil && v.Revision == 0 {
			return nil, nil // the untouched template says nothing about the shop
		}
	}
	if err != nil {
		return nil, err
	}
	var names []string
	for _, p := range v.Document.ProductTypes {
		if p.Active {
			names = append(names, p.Name, p.Category)
		}
	}
	if v.Document.BasePerKgCents != nil {
		names = append(names, "bolo")
	}
	return cnae.Classify(names), nil
}

// Overrides are the staff's adjustments to the relation between activities and categories.
func Overrides(ctx context.Context, tx pgx.Tx) ([]cnae.Override, error) {
	rows, err := tx.Query(ctx, `SELECT code, category, allow FROM cnae_override`)
	if err != nil {
		return nil, err
	}
	var out []cnae.Override
	var o cnae.Override
	_, err = pgx.ForEachRow(rows, []any{&o.Code, &o.Category, &o.Allow}, func() error { out = append(out, o); return nil })
	return out, err
}

// LatestCompany is the last consultation of the shop's company, or nil.
func LatestCompany(ctx context.Context, tx pgx.Tx) (*registry.Company, error) {
	var raw []byte
	// Only of the CNPJ the shop answers for now: what was consulted before a change of owner stays as history.
	err := tx.QueryRow(ctx, `SELECT data FROM company_snapshot s WHERE s.cnpj = (SELECT cnpj FROM company_claim c WHERE c.tenant_id = s.tenant_id)
		ORDER BY fetched_at DESC LIMIT 1`).Scan(&raw)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var c registry.Company
	return &c, json.Unmarshal(raw, &c)
}

// Compatibility compares the company's activities with what the shop sells.
func Compatibility(ctx context.Context, tx pgx.Tx, company *registry.Company) (cnae.Result, []string, error) {
	categories, err := OfferedCategories(ctx, tx)
	if err != nil {
		return cnae.Result{}, nil, err
	}
	if company == nil {
		return cnae.Result{Compatibility: cnae.Indeterminate}, categories, nil
	}
	overrides, err := Overrides(ctx, tx)
	if err != nil {
		return cnae.Result{}, nil, err
	}
	var secondary []string
	for _, a := range company.SecondaryCNAE {
		secondary = append(secondary, a.Code)
	}
	return cnae.Compare(company.MainCNAE.Code, secondary, categories, overrides), categories, nil
}

const thisShop = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// Collect reads, inside the shop, what the rules look at. tx is of db.WithTenant.
func Collect(ctx context.Context, tx pgx.Tx, now time.Time) (f Facts, err error) {
	in := &f.Input
	var created time.Time
	var user string
	if err = tx.QueryRow(ctx, `SELECT t.kind, t.created_at, t.identity_proved_at IS NOT NULL, t.representation_proved_at IS NOT NULL, coalesce((SELECT m.user_id::text FROM membership m
		WHERE m.tenant_id = t.id AND m.role = 'OWNER' AND m.status = 'ACTIVE' ORDER BY m.created_at LIMIT 1), '') FROM tenant t WHERE t.id = `+thisShop).Scan(&in.Kind, &created, &in.IdentityProved, &in.Representation, &user); err != nil {
		return f, err
	}
	in.ShopAgeDays, in.CompanyAgeDays = int(now.Sub(created).Hours()/24), -1

	err = tx.QueryRow(ctx, `SELECT email_verified_at IS NOT NULL, phone_verified_at IS NOT NULL FROM account_identity WHERE user_id::text = $1`, user).
		Scan(&in.EmailVerified, &in.PhoneVerified)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return f, err
	}
	// Another shop the platform took down, answered for by the same person or the same document, asks for a person to
	// look. Only owners count: working at a shop, or sharing a franchise brand, makes no one answerable for it.
	if err = tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM membership m JOIN tenant t ON t.id = m.tenant_id AND t.blocked
		WHERE m.role = 'OWNER' AND m.status = 'ACTIVE' AND t.id <> `+thisShop+` AND (m.user_id::text = $1
		  OR m.user_id IN (SELECT other.user_id FROM account_identity me JOIN account_identity other ON other.cpf_mac = me.cpf_mac
		                   WHERE me.user_id::text = $1)))`, user).Scan(&in.IdentityConflict); err != nil {
		return f, err
	}

	if f.Company, err = LatestCompany(ctx, tx); err != nil {
		return f, err
	}
	if c := f.Company; c != nil {
		in.RegistryStatus, in.RegistryStale = c.Status, now.Sub(c.FetchedAt) > StaleAfter
		if opened, err := time.Parse("2006-01-02", c.OpenedOn); err == nil {
			in.CompanyAgeDays = max(int(now.Sub(opened).Hours()/24), 0)
		}
	}
	if f.Compatibility, f.Categories, err = Compatibility(ctx, tx, f.Company); err != nil {
		return f, err
	}
	in.Compatibility = string(f.Compatibility.Compatibility)

	if err = tx.QueryRow(ctx, `SELECT
		(EXISTS (SELECT 1 FROM catalog WHERE status = 'PUBLISHED'))::int * 2
		+ coalesce((SELECT (city <> '')::int + (document <> '')::int + (contact_phone <> '' OR whatsapp_e164 IS NOT NULL)::int FROM store_profile), 0)`).
		Scan(&in.Configured); err != nil {
		return f, err
	}
	// Orders count once their day passed; a confirmation by the customer is what says it happened.
	if err = tx.QueryRow(ctx, `WITH eligible AS (
		  SELECT o.id, o.link_id, d.answer, d.evidence, d.contact_mac FROM customer_order o LEFT JOIN order_delivery d ON d.order_id = o.id
		  WHERE o.status = 'CONFIRMADO' AND (o.day < $1::date OR d.declared_at IS NOT NULL OR d.answer <> '')),
		-- Only what was confirmed by a contact of the customer counts: a link alone the shop could open too.
		received AS (SELECT contact_mac, count(*) AS n FROM eligible WHERE answer = 'RECEIVED' AND evidence IN ('EMAIL', 'PHONE') GROUP BY contact_mac)
		SELECT (SELECT count(*) FROM eligible), (SELECT coalesce(sum(n), 0) FROM received), (SELECT count(*) FROM received),
		  (SELECT count(*) FROM received WHERE n > 1), (SELECT count(*) FROM eligible WHERE answer = 'NOT_RECEIVED')`,
		now).Scan(&in.EligibleOrders, &in.ConfirmedDeliveries, &in.DistinctConsumers, &in.RecurringConsumers, &in.NotReceivedReports); err != nil {
		return f, err
	}
	var day, month int
	if err = tx.QueryRow(ctx, `SELECT
		  count(*) FILTER (WHERE origin = 'ORDER' AND scope = 'SHOP' AND status = 'PUBLISHED'),
		  coalesce(avg(rating) FILTER (WHERE origin = 'ORDER' AND scope = 'SHOP' AND status = 'PUBLISHED'), 0),
		  count(*) FILTER (WHERE origin = 'EXTERNAL' AND status = 'PUBLISHED'),
		  count(*) FILTER (WHERE created_at > $1::timestamptz - interval '1 day'),
		  count(*) FILTER (WHERE created_at > $1::timestamptz - interval '31 days' AND created_at <= $1::timestamptz - interval '1 day')
		FROM review`, now).Scan(&in.OrderReviews, &in.OrderRating, &in.ExternalReviews, &day, &month); err != nil {
		return f, err
	}
	in.ReviewBurst = day >= 10 && day > 5*(month/30+1)
	if err = tx.QueryRow(ctx, `SELECT
		  count(DISTINCT reporter_mac) FILTER (WHERE status IN ('OPEN', 'IN_REVIEW', 'CONTESTED')),
		  count(*) FILTER (WHERE status = 'RESOLVED') FROM shop_complaint`).Scan(&in.OpenComplaints, &in.ResolvedComplaint); err != nil {
		return f, err
	}
	if err = tx.QueryRow(ctx, `SELECT count(*) FILTER (WHERE created_at > $1::timestamptz - interval '1 day'),
		count(*) FILTER (WHERE created_at > $1::timestamptz - interval '31 days' AND created_at <= $1::timestamptz - interval '1 day')
		FROM customer_order`, now).Scan(&day, &month); err != nil {
		return f, err
	}
	in.OrderBurstWithComplaints = day >= 20 && day > 5*(month/30+1) && in.OpenComplaints >= 3

	err = db.AsPlatform(ctx, tx, func() error {
		var contact, catalogue bool
		if err := tx.QueryRow(ctx, `SELECT
			  EXISTS (SELECT 1 FROM trust_case WHERE tenant_id = `+thisShop+` AND kind = 'ACCOUNT_COMPROMISE' AND status NOT IN ('RESOLVED', 'DISMISSED')),
			  (SELECT count(*) FROM trust_audit WHERE tenant_id = `+thisShop+` AND action = 'review.fraud'),
			  EXISTS (SELECT 1 FROM trust_event WHERE tenant_id = `+thisShop+` AND type = 'contact.changed' AND created_at > $1::timestamptz - interval '1 day'),
			  EXISTS (SELECT 1 FROM trust_event WHERE tenant_id = `+thisShop+` AND type = 'catalog.published' AND created_at > $1::timestamptz - interval '1 day')`,
			now).Scan(&in.AccountCompromise, &in.ManipulationProved, &contact, &catalogue); err != nil {
			return err
		}
		in.AbruptChange = in.ShopAgeDays > 30 && contact && catalogue
		return nil
	})
	return f, err
}

// Assess weighs a shop now, keeps the result when it changed (or a day passed) and opens a case for a person
// when the risk asks for one. It takes no action against the shop.
func Assess(ctx context.Context, pool *pgxpool.Pool, tenantID string) (trust.Assessment, error) {
	var a trust.Assessment
	err := db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		f, err := Collect(ctx, tx, time.Now())
		if err != nil {
			return err
		}
		a = trust.Assess(f.Input)
		return keep(ctx, tx, tenantID, a, f)
	})
	return a, err
}

func keep(ctx context.Context, tx pgx.Tx, tenantID string, a trust.Assessment, f Facts) error {
	raw, err := json.Marshal(struct {
		Assessment trust.Assessment `json:"assessment"`
		Facts      Facts            `json:"facts"`
	}{a, f})
	if err != nil {
		return err
	}
	// Visits are only needed for the last 90 days.
	if _, err := tx.Exec(ctx, `DELETE FROM shop_visitor WHERE day < current_date - 100`); err != nil {
		return err
	}
	return db.AsPlatform(ctx, tx, func() error {
		if _, err := tx.Exec(ctx, `INSERT INTO trust_snapshot (tenant_id, policy, trust, risk, band, profile, data)
			SELECT $1, $2, $3, $4, $5, $6, $7 WHERE NOT EXISTS (SELECT 1 FROM trust_snapshot s
			  WHERE s.id = (SELECT max(id) FROM trust_snapshot WHERE tenant_id = $1)
			    AND s.policy = $2 AND s.trust = $3 AND s.risk = $4 AND s.band = $5 AND s.profile = $6 AND s.at > now() - interval '1 day')`,
			tenantID, a.Policy, a.Trust, a.Risk, a.Band, a.Profile, raw); err != nil {
			return err
		}
		if a.Band != trust.Review && a.Band != trust.Priority {
			return nil
		}
		priority := 2
		if a.Band == trust.Priority {
			priority = 1
		}
		return OpenCase(ctx, tx, tenantID, "RISK", "risk", priority, "Sinais de risco pedem análise", map[string]any{"signals": a.Concerns, "alerts": a.Alerts})
	})
}

// OpenCase adds a case, unless one of the same subject is open. tx has the platform role.
func OpenCase(ctx context.Context, tx pgx.Tx, tenantID, kind, dedupe string, priority int, reason string, evidence map[string]any) error {
	raw, err := json.Marshal(evidence)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO trust_case (tenant_id, kind, dedupe, priority, reason, evidence) VALUES ($1, $2, $3, $4, $5, $6)
		ON CONFLICT (tenant_id, dedupe) WHERE status NOT IN ('RESOLVED', 'DISMISSED') DO NOTHING`, tenantID, kind, dedupe, priority, reason, raw)
	return err
}
