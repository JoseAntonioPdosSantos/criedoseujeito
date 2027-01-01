package connect

// Applications of developers: submitted in the portal, reviewed by the platform, and only then registered to ask a
// person for access, never beyond the scopes reviewed. A suspension takes effect at once.

import (
	"context"
	"errors"
	"net/mail"
	"net/url"
	"slices"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/mcpauth"
	"criedoseujeito/api/internal/textguard"
)

// MaxApps is how many one developer keeps.
const MaxApps = 5

// App is an application as registered.
type App struct {
	ID, Name, Purpose, PrivacyURL, SupportEmail string
	RedirectURIs, Scopes                        []string
	Status, ReviewNote, ClientID                string
	// Calls in the last 30 days, and the refused ones.
	Calls, Refused int64
}

// FieldError is a refusal of one field.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

var ErrState = errors.New("connect: not in that step")

// Check trims and refuses.
func (a *App) Check() error {
	name, ok := textguard.Plain(a.Name, 80)
	if !ok || name == "" {
		return &FieldError{"name", "Dê um nome de até 80 letras."}
	}
	purpose, ok := textguard.Plain(a.Purpose, 500)
	if !ok || purpose == "" {
		return &FieldError{"purpose", "Diga para que serve, em até 500 letras."}
	}
	a.Name, a.Purpose, a.PrivacyURL, a.SupportEmail = name, purpose, strings.TrimSpace(a.PrivacyURL), strings.TrimSpace(a.SupportEmail)
	if u, err := url.Parse(a.PrivacyURL); err != nil || u.Scheme != "https" || u.Host == "" || len(a.PrivacyURL) > 300 {
		return &FieldError{"privacy", "Informe o endereço https da política de privacidade."}
	}
	if m, err := mail.ParseAddress(a.SupportEmail); err != nil || m.Address != a.SupportEmail || len(a.SupportEmail) > 200 {
		return &FieldError{"support", "Informe o e-mail de suporte."}
	}
	if len(a.RedirectURIs) < 1 || len(a.RedirectURIs) > 5 {
		return &FieldError{"redirect", "Informe de um a cinco endereços de volta."}
	}
	for _, r := range a.RedirectURIs {
		if mcpauth.CheckRedirect(r) != nil {
			return &FieldError{"redirect", "Endereço de volta inválido: use https, ou http em 127.0.0.1."}
		}
	}
	known := mcpauth.ScopeNames()
	if len(a.Scopes) < 1 || len(a.Scopes) > 20 || slices.ContainsFunc(a.Scopes, func(s string) bool { return !slices.Contains(known, s) }) {
		return &FieldError{"scopes", "Escolha as permissões que o aplicativo precisa."}
	}
	return nil
}

// Submit sends an application to review.
func Submit(ctx context.Context, pool *pgxpool.Pool, userID string, a App) error {
	if err := a.Check(); err != nil {
		return err
	}
	tag, err := pool.Exec(ctx, `INSERT INTO ext_app (owner_user_id, name, purpose, privacy_url, support_email, redirect_uris, scopes)
		SELECT $1, $2, $3, $4, $5, $6, $7 WHERE (SELECT count(*) FROM ext_app WHERE owner_user_id = $1 AND status <> 'WITHDRAWN') < $8`,
		userID, a.Name, a.Purpose, a.PrivacyURL, a.SupportEmail, a.RedirectURIs, a.Scopes, MaxApps)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrQuota
	}
	return err
}

const appColumns = `a.id::text, a.name, a.purpose, a.privacy_url, a.support_email, a.redirect_uris, a.scopes, a.status, a.review_note, coalesce(a.client_id, ''),
	coalesce((SELECT sum(calls) FROM connect_app_log l WHERE l.client_id = a.client_id AND l.day > current_date - 30), 0),
	coalesce((SELECT sum(calls) FROM connect_app_log l WHERE l.client_id = a.client_id AND l.day > current_date - 30 AND l.outcome <> 'ok'), 0)`

func apps(ctx context.Context, q interface {
	Query(context.Context, string, ...any) (pgx.Rows, error)
}, where string, args ...any) ([]App, error) {
	rows, err := q.Query(ctx, `SELECT `+appColumns+` FROM ext_app a WHERE `+where+` ORDER BY a.created_at DESC LIMIT 200`, args...)
	if err != nil {
		return nil, err
	}
	out := []App{}
	var a App
	_, err = pgx.ForEachRow(rows, []any{&a.ID, &a.Name, &a.Purpose, &a.PrivacyURL, &a.SupportEmail, &a.RedirectURIs, &a.Scopes, &a.Status,
		&a.ReviewNote, &a.ClientID, &a.Calls, &a.Refused}, func() error { out = append(out, a); return nil })
	return out, err
}

// Mine are a developer's own, with how they have been used.
func Mine(ctx context.Context, pool *pgxpool.Pool, userID string) ([]App, error) {
	return apps(ctx, pool, `a.owner_user_id = $1`, userID)
}

// Listed are the approved ones, shown to shops.
func Listed(ctx context.Context, pool *pgxpool.Pool) ([]App, error) {
	return apps(ctx, pool, `a.status = 'APPROVED'`)
}

// All are every application, for the review.
func All(ctx context.Context, pool *pgxpool.Pool) (list []App, err error) {
	return apps(ctx, pool, `true`)
}

// Withdraw takes a developer's own application out, and its access with it.
func Withdraw(ctx context.Context, pool *pgxpool.Pool, userID, id string) error {
	var client string
	err := pool.QueryRow(ctx, `UPDATE ext_app SET status = 'WITHDRAWN', updated_at = now() WHERE id::text = $1 AND owner_user_id = $2 AND status <> 'WITHDRAWN'
		RETURNING coalesce(client_id, '')`, id, userID).Scan(&client)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil || client == "" {
		return err
	}
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error { return block(ctx, tx, client, "retirado pelo desenvolvedor") })
}

func block(ctx context.Context, tx pgx.Tx, clientID, reason string) error {
	_, err := tx.Exec(ctx, `INSERT INTO mcp_block (kind, value, reason) VALUES ('CLIENT', $1, left($2, 200)) ON CONFLICT DO NOTHING`, clientID, reason)
	return err
}

// Approve registers a submitted application with exactly the scopes reviewed, in the platform's role.
func Approve(ctx context.Context, pool *pgxpool.Pool, id string) (clientID string, err error) {
	err = db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		var name string
		var redirects, scopes []string
		err := tx.QueryRow(ctx, `SELECT name, redirect_uris, scopes FROM ext_app WHERE id::text = $1 AND status = 'SUBMITTED' FOR UPDATE`, id).Scan(&name, &redirects, &scopes)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrState
		}
		if err != nil {
			return err
		}
		if clientID, err = mcpauth.RegisterClient(ctx, tx, name, redirects); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE mcp_client SET allowed_scopes = $2 WHERE id = $1`, clientID, scopes); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `UPDATE ext_app SET status = 'APPROVED', client_id = $2, updated_at = now() WHERE id::text = $1`, id, clientID)
		return err
	})
	return clientID, err
}

// Suspend blocks an application at once; Restore lets it back.
func Suspend(ctx context.Context, pool *pgxpool.Pool, id, reason string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		var client string
		err := tx.QueryRow(ctx, `UPDATE ext_app SET status = 'SUSPENDED', review_note = left($2, 200), updated_at = now()
			WHERE id::text = $1 AND status IN ('SUBMITTED', 'APPROVED') RETURNING coalesce(client_id, '')`, id, reason).Scan(&client)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrState
		}
		if err != nil || client == "" {
			return err
		}
		return block(ctx, tx, client, reason)
	})
}

// Restore undoes a suspension of an application that had been approved.
func Restore(ctx context.Context, pool *pgxpool.Pool, id string) error {
	return db.PlatformTx(ctx, pool, func(tx pgx.Tx) error {
		var client string
		err := tx.QueryRow(ctx, `UPDATE ext_app SET status = CASE WHEN client_id IS NULL THEN 'SUBMITTED' ELSE 'APPROVED' END, review_note = '', updated_at = now()
			WHERE id::text = $1 AND status = 'SUSPENDED' RETURNING coalesce(client_id, '')`, id).Scan(&client)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrState
		}
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `DELETE FROM mcp_block WHERE kind = 'CLIENT' AND value = $1`, client)
		return err
	})
}

// Used counts one call of an application, with nothing of the shop or the person.
func Used(ctx context.Context, pool *pgxpool.Pool, clientID, tool, outcome string) error {
	_, err := pool.Exec(ctx, `INSERT INTO connect_app_log (client_id, day, tool, outcome) VALUES ($1, current_date, left($2, 80), left($3, 40))
		ON CONFLICT (client_id, day, tool, outcome) DO UPDATE SET calls = connect_app_log.calls + 1`, clientID, tool, outcome)
	return err
}
