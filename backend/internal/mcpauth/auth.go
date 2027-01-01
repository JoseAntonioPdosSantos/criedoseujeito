package mcpauth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"errors"
	"net"
	"net/url"
	"regexp"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/plans"
)

// How long each thing lasts.
const (
	CodeTTL    = 5 * time.Minute
	AccessTTL  = 15 * time.Minute
	RefreshTTL = 30 * 24 * time.Hour
	// GrantTTL ends a consent however much it is used: the person allows again.
	GrantTTL = 90 * 24 * time.Hour
)

var (
	// ErrClient is an application that is not registered, or was turned off.
	ErrClient = errors.New("mcpauth: unknown application")
	// ErrGrant is a code or token that is wrong, old, spent or revoked.
	ErrGrant = errors.New("mcpauth: the credential is not valid")
	// ErrDenied is a good credential that may not act now: the person, the shop or the plan no longer allow it.
	ErrDenied = errors.New("mcpauth: access is not allowed")
	// ErrDisabled is everything turned off by the platform.
	ErrDisabled = errors.New("mcpauth: turned off")
	// ErrNotFound is a consent that is not there for who asks.
	ErrNotFound = errors.New("mcpauth: no such consent")
)

// Client is an application the platform registered.
type Client struct {
	ID           string
	Name         string
	RedirectURIs []string
	// Allowed are the scopes it was reviewed for (decision 0075); nil: any.
	Allowed []string
}

// Within is what of the scopes the application may carry.
func (c Client) Within(scopes []string) []string {
	if c.Allowed == nil {
		return scopes
	}
	return slices.DeleteFunc(slices.Clone(scopes), func(s string) bool { return !slices.Contains(c.Allowed, s) })
}

// GetClient reads an application that may ask for access.
func GetClient(ctx context.Context, pool *pgxpool.Pool, id string) (Client, error) {
	c := Client{ID: id}
	err := pool.QueryRow(ctx, `SELECT name, redirect_uris, allowed_scopes FROM mcp_client c WHERE id = $1 AND disabled_at IS NULL
		AND NOT EXISTS (SELECT 1 FROM mcp_block b WHERE b.kind = 'CLIENT' AND b.value = c.id)`, id).Scan(&c.Name, &c.RedirectURIs, &c.Allowed)
	if errors.Is(err, pgx.ErrNoRows) {
		return c, ErrClient
	}
	return c, err
}

// CheckRedirect says whether an address may be registered: https, or this very machine for an application that
// runs on it.
func CheckRedirect(raw string) error {
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" || u.Fragment != "" || u.User != nil || len(raw) > 300 || strings.ContainsAny(raw, " ;,'\"") {
		return errors.New("mcpauth: invalid redirect address")
	}
	if u.Scheme == "https" || u.Scheme == "http" && loopback(u.Hostname()) {
		return nil
	}
	return errors.New("mcpauth: the redirect address must be https, or http on this machine (127.0.0.1 or localhost)")
}

// localhost is taken too, as the protocol asks: desktop applications use it.
func loopback(host string) bool {
	if host == "localhost" {
		return true
	}
	ip := net.ParseIP(host)
	return ip != nil && ip.IsLoopback()
}

// AllowsRedirect says whether the code may go to this address: one registered, exactly. Only for this machine
// may the port differ, as the application chooses one when it starts (RFC 8252).
func (c Client) AllowsRedirect(uri string) bool {
	if slices.Contains(c.RedirectURIs, uri) {
		return CheckRedirect(uri) == nil
	}
	got, err := url.Parse(uri)
	if err != nil || CheckRedirect(uri) != nil || got.Scheme != "http" {
		return false
	}
	return slices.ContainsFunc(c.RedirectURIs, func(r string) bool {
		want, err := url.Parse(r)
		return err == nil && want.Scheme == "http" && loopback(want.Hostname()) && want.Hostname() == got.Hostname() &&
			want.Path == got.Path && want.RawQuery == got.RawQuery
	})
}

// RegisterClient adds an application. It is the platform's act.
func RegisterClient(ctx context.Context, tx pgx.Tx, name string, redirects []string) (string, error) {
	name = strings.TrimSpace(name)
	if name == "" || len([]rune(name)) > 80 || len(redirects) < 1 || len(redirects) > 5 {
		return "", errors.New("mcpauth: a name and one to five redirect addresses")
	}
	for _, r := range redirects {
		if err := CheckRedirect(r); err != nil {
			return "", err
		}
	}
	id := "mcc_" + rand.Text()
	_, err := tx.Exec(ctx, `INSERT INTO mcp_client (id, name, redirect_uris) VALUES ($1, $2, $3)`, id, name, redirects)
	return id, err
}

var challengeShape = regexp.MustCompile(`^[A-Za-z0-9_-]{43}$`)
var verifierShape = regexp.MustCompile(`^[A-Za-z0-9._~-]{43,128}$`)

// ValidChallenge says whether this is the SHA-256 of a verifier, which is the only method taken.
func ValidChallenge(c string) bool { return challengeShape.MatchString(c) }

// Consent is what a signed-in person just allowed.
type Consent struct {
	UserID    string
	TenantID  string
	Client    Client
	Scopes    []string
	Resource  string
	Redirect  string
	Challenge string
	// Purpose names one of Purposes; empty is the first.
	Purpose string
}

// Open records a consent and returns the one-time code that the application exchanges for its tokens. The role,
// the shop and the plan are read here, whatever the page showed.
func Open(ctx context.Context, pool *pgxpool.Pool, c Consent) (code, grantID string, err error) {
	purpose, known := PurposeNamed(c.Purpose)
	if !known || !ValidChallenge(c.Challenge) || !c.Client.AllowsRedirect(c.Redirect) {
		return "", "", ErrGrant
	}
	if err := shopAllowed(ctx, pool, c.TenantID); err != nil {
		return "", "", err
	}
	code = secret()
	err = db.WithTenant(ctx, pool, c.TenantID, func(tx pgx.Tx) error {
		role, err := memberRole(ctx, tx, c.UserID, c.TenantID)
		if err != nil {
			return err
		}
		// Read again: what the application was reviewed for is not taken from the caller.
		registered, err := GetClient(ctx, pool, c.Client.ID)
		if err != nil {
			return err
		}
		scopes := registered.Within(purpose.Within(Allowed(role, c.Scopes)))
		if len(scopes) == 0 {
			return ErrDenied
		}
		// Allowing the same application again replaces what it had.
		if _, err := tx.Exec(ctx, `UPDATE mcp_grant SET revoked_at = now(), revoked_by = $2, revoke_reason = 'REPLACED'
			WHERE user_id = $1 AND client_id = $3 AND resource = $4 AND revoked_at IS NULL`, c.UserID, c.UserID, c.Client.ID, c.Resource); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM mcp_token WHERE grant_id IN (SELECT id FROM mcp_grant WHERE revoked_at IS NOT NULL)
			OR expires_at < now() - interval '1 day'`); err != nil {
			return err
		}
		if err := tx.QueryRow(ctx, `INSERT INTO mcp_grant (tenant_id, user_id, client_id, scopes, resource, expires_at, purpose)
			VALUES ($1, $2, $3, $4, $5, now() + $6::interval, $7) RETURNING id::text`,
			c.TenantID, c.UserID, c.Client.ID, scopes, c.Resource, GrantTTL, purpose.Name).Scan(&grantID); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO mcp_token (token_hash, kind, grant_id, tenant_id, user_id, expires_at, code_challenge, redirect_uri)
			VALUES ($1, 'CODE', $2, $3, $4, now() + $5::interval, $6, $7)`, hash(code), grantID, c.TenantID, c.UserID, CodeTTL, c.Challenge, c.Redirect); err != nil {
			return err
		}
		return Record(ctx, tx, Entry{UserID: c.UserID, ClientID: c.Client.ID, GrantID: grantID, Action: "consent.granted", Outcome: "ok",
			Params: map[string]any{"scopes": scopes, "purpose": purpose.Name}})
	})
	if err != nil {
		return "", "", err
	}
	return code, grantID, nil
}

// Tokens is what the application receives.
type Tokens struct {
	Access    string
	Refresh   string
	ExpiresIn int
	Scopes    []string
}

type stored struct {
	kind, grantID, tenantID, userID, challenge, redirect string
	live, used                                           bool
}

// spend reads a code or a refresh token, locked, with the grant it belongs to, and issues the next tokens. One
// presented a second time was copied by someone: the whole consent ends.
func spend(ctx context.Context, pool *pgxpool.Pool, token, kind, clientID, resource string, match func(stored) bool) (Tokens, error) {
	var out Tokens
	var refused error
	err := pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		var s stored
		err := tx.QueryRow(ctx, `SELECT kind, grant_id::text, tenant_id::text, user_id::text, code_challenge, redirect_uri,
			expires_at > now(), used_at IS NOT NULL FROM mcp_token WHERE token_hash = $1 FOR UPDATE`, hash(token)).
			Scan(&s.kind, &s.grantID, &s.tenantID, &s.userID, &s.challenge, &s.redirect, &s.live, &s.used)
		if errors.Is(err, pgx.ErrNoRows) || err == nil && s.kind != kind {
			return ErrGrant
		}
		if err != nil {
			return err
		}
		if err := db.SetTenant(ctx, tx, s.tenantID); err != nil {
			return err
		}
		var owner, audience string
		var scopes []string
		var open bool
		if err := tx.QueryRow(ctx, `SELECT client_id, resource, scopes, revoked_at IS NULL AND expires_at > now() FROM mcp_grant WHERE id = $1 FOR UPDATE`,
			s.grantID).Scan(&owner, &audience, &scopes, &open); err != nil {
			return err
		}
		// Another application's credential is refused without touching it.
		if owner != clientID {
			return ErrGrant
		}
		if s.used {
			refused = ErrGrant
			return end(ctx, tx, s.grantID, "", "REUSED")
		}
		if !s.live || !open || resource != "" && resource != audience || !match(s) {
			return ErrGrant
		}
		role, err := memberRole(ctx, tx, s.userID, s.tenantID)
		if err != nil {
			return err
		}
		out.Scopes = Allowed(role, scopes)
		if len(out.Scopes) == 0 {
			return ErrDenied
		}
		if _, err := tx.Exec(ctx, `UPDATE mcp_token SET used_at = now() WHERE token_hash = $1`, hash(token)); err != nil {
			return err
		}
		// The access token of before does not outlive the exchange.
		if _, err := tx.Exec(ctx, `DELETE FROM mcp_token WHERE grant_id = $1 AND kind = 'ACCESS'`, s.grantID); err != nil {
			return err
		}
		out.Access, out.Refresh, out.ExpiresIn = secret(), secret(), int(AccessTTL.Seconds())
		_, err = tx.Exec(ctx, `INSERT INTO mcp_token (token_hash, kind, grant_id, tenant_id, user_id, expires_at)
			VALUES ($1, 'ACCESS', $3, $4, $5, now() + $6::interval), ($2, 'REFRESH', $3, $4, $5, now() + $7::interval)`,
			hash(out.Access), hash(out.Refresh), s.grantID, s.tenantID, s.userID, AccessTTL, RefreshTTL)
		return err
	})
	if err == nil {
		err = refused
	}
	if err != nil {
		return Tokens{}, err
	}
	return out, nil
}

// Exchange trades the code of a consent for tokens, once, to who can show the verifier of its challenge.
func Exchange(ctx context.Context, pool *pgxpool.Pool, code, clientID, redirect, verifier, resource string) (Tokens, error) {
	return spend(ctx, pool, code, "CODE", clientID, resource, func(s stored) bool {
		sum := sha256.Sum256([]byte(verifier))
		return verifierShape.MatchString(verifier) && redirect == s.redirect &&
			subtle.ConstantTimeCompare([]byte(base64.RawURLEncoding.EncodeToString(sum[:])), []byte(s.challenge)) == 1
	})
}

// Refresh trades a refresh token for new tokens; the one presented is spent.
func Refresh(ctx context.Context, pool *pgxpool.Pool, token, clientID, resource string) (Tokens, error) {
	return spend(ctx, pool, token, "REFRESH", clientID, resource, func(stored) bool { return true })
}

// RevokeToken ends the consent behind a token of this application. An unknown token is not an error (RFC 7009).
func RevokeToken(ctx context.Context, pool *pgxpool.Pool, token, clientID string) error {
	var grantID, tenantID string
	err := pool.QueryRow(ctx, `SELECT grant_id::text, tenant_id::text FROM mcp_token WHERE token_hash = $1`, hash(token)).Scan(&grantID, &tenantID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	return db.WithTenant(ctx, pool, tenantID, func(tx pgx.Tx) error {
		var owner string
		if err := tx.QueryRow(ctx, `SELECT client_id FROM mcp_grant WHERE id = $1`, grantID).Scan(&owner); err != nil || owner != clientID {
			return err
		}
		return end(ctx, tx, grantID, "", "APPLICATION")
	})
}

// end revokes a consent and drops its credentials, in the shop's transaction.
func end(ctx context.Context, tx pgx.Tx, grantID, by, reason string) error {
	var user, client string
	err := tx.QueryRow(ctx, `UPDATE mcp_grant SET revoked_at = now(), revoked_by = nullif($2, '')::uuid, revoke_reason = $3
		WHERE id = $1 AND revoked_at IS NULL RETURNING user_id::text, client_id`, grantID, by, reason).Scan(&user, &client)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	// The spent ones stay until they expire: presented again, they are still known to be spent.
	if _, err := tx.Exec(ctx, `DELETE FROM mcp_token WHERE grant_id = $1 AND used_at IS NULL`, grantID); err != nil {
		return err
	}
	if by != "" {
		user = by
	}
	return Record(ctx, tx, Entry{UserID: user, ClientID: client, GrantID: grantID, Action: "consent.revoked", Outcome: strings.ToLower(reason)})
}

// Principal is who a request of an assistant is for, read anew every time.
type Principal struct {
	UserID   string
	TenantID string
	GrantID  string
	ClientID string
	Role     identity.Role
	Scopes   []string // what the consent gave and the role still allows
	Expiry   time.Time
	// Limits is what the shop's plan allows, for the tools that depend on it.
	Limits plans.Limits
}

// Authenticate resolves an access token for one resource. Nothing is trusted from before: the token, the consent,
// the application, the person's part in the shop, the shop, the plan and the switches are all read.
func Authenticate(ctx context.Context, pool *pgxpool.Pool, token, resource string) (Principal, error) {
	var p Principal
	if token == "" || len(token) > 128 {
		return p, ErrGrant
	}
	var kind string
	err := pool.QueryRow(ctx, `SELECT kind, grant_id::text, tenant_id::text, user_id::text, expires_at FROM mcp_token
		WHERE token_hash = $1 AND expires_at > now()`, hash(token)).Scan(&kind, &p.GrantID, &p.TenantID, &p.UserID, &p.Expiry)
	if errors.Is(err, pgx.ErrNoRows) || err == nil && kind != "ACCESS" {
		return Principal{}, ErrGrant
	}
	if err != nil {
		return Principal{}, err
	}
	var scopes []string
	var purpose string
	err = db.WithTenant(ctx, pool, p.TenantID, func(tx pgx.Tx) error {
		err := tx.QueryRow(ctx, `UPDATE mcp_grant g SET last_used_at = now() WHERE g.id = $1 AND g.revoked_at IS NULL AND g.expires_at > now()
			AND g.resource = $2 RETURNING g.client_id, g.scopes, g.purpose`, p.GrantID, resource).Scan(&p.ClientID, &scopes, &purpose)
		if errors.Is(err, pgx.ErrNoRows) {
			return ErrGrant
		}
		if err != nil {
			return err
		}
		p.Role, err = memberRole(ctx, tx, p.UserID, p.TenantID)
		return err
	})
	if err != nil {
		return Principal{}, err
	}
	application, err := GetClient(ctx, pool, p.ClientID)
	if err != nil {
		return Principal{}, err
	}
	if err := shopAllowed(ctx, pool, p.TenantID); err != nil {
		return Principal{}, err
	}
	cur, err := plans.Of(ctx, pool, p.TenantID)
	if err != nil {
		return Principal{}, err
	}
	what, known := PurposeNamed(purpose)
	if !known {
		return Principal{}, ErrDenied
	}
	p.Limits, p.Scopes = cur.Limits, application.Within(what.Within(Allowed(p.Role, scopes)))
	if len(p.Scopes) == 0 {
		return Principal{}, ErrDenied
	}
	return p, nil
}

// shopAllowed applies the switches and the shop's plan.
func shopAllowed(ctx context.Context, pool *pgxpool.Pool, tenantID string) error {
	var all, shop bool
	if err := pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM mcp_block WHERE kind = 'ALL'),
		EXISTS (SELECT 1 FROM mcp_block WHERE kind = 'SHOP' AND value = $1)`, tenantID).Scan(&all, &shop); err != nil {
		return err
	}
	if all {
		return ErrDisabled
	}
	if shop {
		return ErrDenied
	}
	cur, err := plans.Of(ctx, pool, tenantID)
	if err != nil {
		return err
	}
	if !cur.Includes(Included) {
		return ErrDenied
	}
	return nil
}

// Included says whether a plan lets assistants in: any that does not say otherwise.
func Included(f plans.Features) bool { return f.Integrations == nil || *f.Integrations }

// ToolBlocked says whether the platform turned a tool off.
func ToolBlocked(ctx context.Context, pool *pgxpool.Pool, tool string) (bool, error) {
	var off bool
	err := pool.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM mcp_block WHERE kind = 'TOOL' AND value = $1)`, tool).Scan(&off)
	return off, err
}

// memberRole is the role of a person who may act on the shop today.
func memberRole(ctx context.Context, tx pgx.Tx, userID, tenantID string) (identity.Role, error) {
	var role identity.Role
	err := tx.QueryRow(ctx, `SELECT m.role FROM membership m JOIN app_user u ON u.id = m.user_id JOIN tenant t ON t.id = m.tenant_id
		WHERE m.user_id = $1 AND m.tenant_id = $2 AND `+identity.ActiveMember, userID, tenantID).Scan(&role)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrDenied
	}
	return role, err
}

func secret() string {
	b := make([]byte, 32)
	rand.Read(b)
	return base64.RawURLEncoding.EncodeToString(b)
}

func hash(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
