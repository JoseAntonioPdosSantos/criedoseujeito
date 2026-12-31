package tenant

import (
	"context"
	"criedoseujeito/api/internal/contracts"
	"errors"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/clock"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

// CreateShop registers an active shop and its owner. It runs as the schema
// owner, from the command line: the API role cannot create shops or users. An
// existing email is never reused, so the command cannot take over an account.
func CreateShop(ctx context.Context, ownerURL, slug, name, email, userID, passwordHash string) error {
	conn, err := pgx.Connect(ctx, ownerURL)
	if err != nil {
		return fmt.Errorf("connect: %w", err)
	}
	defer conn.Close(ctx)

	return pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
		planVersion, err := plans.DefaultVersion(ctx, tx)
		if err != nil {
			return err
		}
		_, err = OpenShop(ctx, tx, Shop{Slug: slug, Name: name, Email: email, PasswordHash: passwordHash, Source: "CLI", Details: Details{NewUserID: userID}}, planVersion)
		return err
	})
}

// Shop is what it takes to open one.
type Shop struct {
	Slug, Name, OwnerName, Email, PasswordHash, Source string
	Details
	// UserID is an account that exists and becomes the owner; empty creates the account of Email.
	UserID string
	// CompanyID is the company that operates the shop, already authorized by the caller; empty creates one.
	CompanyID string
	// Unit tells apart shops of the same name.
	Unit string
}

// OpenShop creates the shop, its owner when the account is new, the company when none is given, the subscription (a trial, on the plan version
// given) and the shop's first profile and chat menu, copied from the platform's defaults.
// The caller runs it with the platform role (or the schema owner) in one transaction.
func OpenShop(ctx context.Context, tx pgx.Tx, in Shop, planVersion string) (string, error) {
	if in.Source != "SELF" && in.Source != "ADMIN" && in.Source != "CLI" {
		return "", errors.New("tenant: unknown signup source")
	}
	companyID, userID := in.CompanyID, in.UserID
	if userID == "" {
		// A request that waited for its code since before has no id, and a hash that needs none.
		if in.NewUserID == "" && identity.NeedsOwner(in.PasswordHash) {
			return "", errors.New("tenant: a new owner needs the id their password was hashed with")
		}
		if err := tx.QueryRow(ctx, `INSERT INTO app_user (id, email, password_hash)
			VALUES (coalesce(nullif($1, '')::uuid, gen_random_uuid()), $2, $3) RETURNING id`,
			in.NewUserID, in.Email, in.PasswordHash).Scan(&userID); err != nil {
			return "", fmt.Errorf("create the owner: %w", err)
		}
	}
	if companyID == "" {
		var err error
		if companyID, err = NewCompany(ctx, tx, userID, in.Kind, companyName(in), in.CNPJ); err != nil {
			return "", err
		}
	}
	if in.CNPJ != "" {
		if _, err := tx.Exec(ctx, `INSERT INTO company_establishment (company_id, cnpj) VALUES ($1, $2) ON CONFLICT DO NOTHING`, companyID, in.CNPJ); err != nil {
			return "", err
		}
	}
	var tenantID string
	if err := keptForAnother(ctx, tx, in.Slug, ""); err != nil {
		return "", err
	}
	if err := tx.QueryRow(ctx, `INSERT INTO tenant (slug, display_name, owner_name, status, signup_source, kind, published, company_id, unit_label)
		VALUES ($1, $2, $3, 'ATIVA', $4, $5, $6, $7, $8) RETURNING id`,
		in.Slug, in.Name, in.OwnerName, in.Source, in.Kind, !in.Unpublished, companyID, in.Unit).Scan(&tenantID); err != nil {
		return "", fmt.Errorf("create the shop: %w", err)
	}
	if _, err := tx.Exec(ctx, `INSERT INTO membership (user_id, tenant_id, role) VALUES ($1, $2, 'OWNER')`, userID, tenantID); err != nil {
		return "", err
	}
	// The company data page starts with what the signup gave; a shop made by the staff starts empty.
	responsible, contact := "", ""
	if in.Kind != "" {
		responsible, contact = in.OwnerName, in.Email
	}
	var trial int
	if err := tx.QueryRow(ctx, `SELECT (value->>'trialDays')::int FROM platform_default WHERE key = 'shop'`).Scan(&trial); err != nil {
		return "", err
	}
	day, err := time.Parse(clock.DateLayout, clock.Today())
	if err != nil {
		return "", err
	}
	end := day.AddDate(0, 0, trial).Format(clock.DateLayout)
	tag, err := tx.Exec(ctx, `INSERT INTO subscription (tenant_id, state, period_end, plan_version_id, plan, price_cents)
		SELECT $1::uuid, 'TESTE', $2::date, v.id, v.name, CASE WHEN v.price_cents = 0 THEN 0 ELSE coalesce((SELECT o.price_cents FROM plan_offer o
		  WHERE o.plan_id = v.plan_id AND o.cycle = 'MONTHLY' AND o.off_sale_at IS NULL AND o.starts_on <= $4::date ORDER BY o.starts_on DESC LIMIT 1), v.price_cents) END
		FROM plan_version v WHERE v.id = $3::uuid`, tenantID, end, planVersion, clock.Today())
	if err != nil {
		return "", err
	}
	if tag.RowsAffected() == 0 {
		return "", errors.New("tenant: plan version not found")
	}
	if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
		return "", err
	}
	// The contract starts with the shop. Accepting its conditions is the owner's act, later: nothing is assumed here.
	origin := "SIGNUP"
	if in.Source == SourceAdmin {
		origin = "PLATFORM"
	}
	if _, err := contracts.Sync(ctx, tx, tenantID, origin, "", clock.Today()); err != nil {
		return "", fmt.Errorf("open the contract: %w", err)
	}
	if _, err := tx.Exec(ctx, `INSERT INTO store_profile (tenant_id, about_text, legal_name, responsible_name, document, contact_email, contact_phone)
		SELECT $1, coalesce(value->>'aboutText', ''), $2, $3, $4, $5, $6 FROM platform_default WHERE key = 'shop'`,
		tenantID, in.LegalName, responsible, in.CNPJ, contact, in.Phone); err != nil {
		return "", err
	}
	if in.CNPJ != "" {
		if _, err := tx.Exec(ctx, `INSERT INTO company_claim (tenant_id, cnpj) VALUES ($1, $2)`, tenantID, in.CNPJ); err != nil {
			return "", err
		}
	}
	if in.Kind != "" && in.UserID == "" { // signed up by the person: who they are and what they accepted
		if _, err := tx.Exec(ctx, `INSERT INTO account_identity (user_id, full_name, phone, email_verified_at, terms_version, terms_accepted_at)
			VALUES ($1, $2, $3, CASE WHEN $4 THEN now() END, $5, now())`, userID, in.OwnerName, in.Phone, in.EmailVerified, in.TermsVersion); err != nil {
			return "", err
		}
	}
	_, err = tx.Exec(ctx, `INSERT INTO chat_menu (tenant_id, enabled, menu) SELECT $1, true, value FROM platform_default WHERE key = 'chat_menu'`, tenantID)
	return tenantID, err
}

func companyName(in Shop) string {
	for _, name := range []string{in.LegalName, in.OwnerName, in.Name} {
		if in.Kind == "PF" && name == in.LegalName {
			continue
		}
		if name != "" {
			return name
		}
	}
	return in.Slug
}

// NewCompany creates a company that userID answers for.
func NewCompany(ctx context.Context, tx pgx.Tx, userID, kind, name, cnpj string) (string, error) {
	root := ""
	if len(cnpj) == 14 {
		root = cnpj[:8]
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO company (kind, name, root_cnpj, created_by) VALUES ($1, left($2, 120), $3, $4) RETURNING id`,
		kind, name, root, userID).Scan(&id); err != nil {
		return "", fmt.Errorf("create the company: %w", err)
	}
	_, err := tx.Exec(ctx, `INSERT INTO company_member (company_id, user_id, role) VALUES ($1, $2, 'OWNER')`, id, userID)
	return id, err
}

// CreateAdmin makes someone an administrator of the platform. An email that
// already has an account keeps its password; a new one gets the hash given.
// It runs as the schema owner, from the command line, never from the API.
func CreateAdmin(ctx context.Context, ownerURL, email, newUserID, passwordHash string) (created bool, err error) {
	conn, err := pgx.Connect(ctx, ownerURL)
	if err != nil {
		return false, fmt.Errorf("connect: %w", err)
	}
	defer conn.Close(ctx)
	err = pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
		var userID string
		err := tx.QueryRow(ctx, `SELECT id FROM app_user WHERE email = $1`, email).Scan(&userID)
		if errors.Is(err, pgx.ErrNoRows) {
			created = true
			err = tx.QueryRow(ctx, `INSERT INTO app_user (id, email, password_hash) VALUES ($1, $2, $3) RETURNING id`, newUserID, email, passwordHash).Scan(&userID)
		}
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `INSERT INTO platform_admin (user_id) VALUES ($1) ON CONFLICT DO NOTHING`, userID)
		return err
	})
	return created, err
}
