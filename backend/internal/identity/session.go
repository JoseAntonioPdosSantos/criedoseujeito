package identity

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"errors"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const (
	// SessionTTL is the longest a session lasts; IdleTTL ends an unused one.
	SessionTTL = 14 * 24 * time.Hour
	IdleTTL    = 12 * time.Hour
)

type Role string

const (
	RoleOwner     Role = "OWNER"
	RoleAttendant Role = "ATTENDANT"
)

// Principal is who is making a request, and for which shop.
type Principal struct {
	UserID   string
	TenantID string
	Email    string
	Role     Role
}

var (
	ErrCredentials = errors.New("identity: wrong email or password")
	ErrNoSession   = errors.New("identity: no valid session")
)

type Service struct {
	pool *pgxpool.Pool
	// decoy is verified when the email does not exist, so both failures take
	// the same time.
	decoy string
}

func New(pool *pgxpool.Pool) (*Service, error) {
	decoy, err := HashPassword(rand.Text())
	if err != nil {
		return nil, err
	}
	return &Service{pool: pool, decoy: decoy}, nil
}

// activeMember is the condition for a person to act on a shop.
const activeMember = `m.status = 'ACTIVE' AND u.status = 'ACTIVE' AND t.status NOT IN ('REJEITADA', 'ENCERRADA', 'SUSPENSA')`

// Login checks the credentials and opens a session, returning its token. A
// person in more than one shop enters the oldest membership.
func (s *Service) Login(ctx context.Context, email, password string) (string, Principal, error) {
	if len(password) > MaxPasswordLen {
		return "", Principal{}, ErrCredentials
	}
	var p Principal
	var hash string
	err := s.pool.QueryRow(ctx, `
		SELECT u.id, u.email, u.password_hash, m.tenant_id, m.role
		FROM app_user u
		JOIN membership m ON m.user_id = u.id
		JOIN tenant t ON t.id = m.tenant_id
		WHERE u.email = $1 AND `+activeMember+`
		ORDER BY m.created_at, m.tenant_id LIMIT 1`, strings.TrimSpace(email)).
		Scan(&p.UserID, &p.Email, &hash, &p.TenantID, &p.Role)
	found := err == nil
	if errors.Is(err, pgx.ErrNoRows) {
		hash = s.decoy
	} else if err != nil {
		return "", Principal{}, err
	}
	ok, err := verifyPassword(hash, password)
	if err != nil {
		return "", Principal{}, err
	}
	if !found || !ok {
		return "", Principal{}, ErrCredentials
	}

	token := newToken()
	// Old sessions of this person are cleared on the way in.
	if _, err := s.pool.Exec(ctx, `DELETE FROM staff_session WHERE user_id = $1 AND expires_at <= now()`, p.UserID); err != nil {
		return "", Principal{}, err
	}
	// Only while the password is still the one just checked: a login racing a password change opens nothing.
	opened, err := s.pool.Exec(ctx, `
		INSERT INTO staff_session (token_hash, user_id, tenant_id, expires_at)
		SELECT $1, $2, $3, now() + $4::interval FROM app_user WHERE id = $2 AND password_hash = $5`,
		hashToken(token), p.UserID, p.TenantID, SessionTTL, hash)
	if err != nil {
		return "", Principal{}, err
	}
	if opened.RowsAffected() != 1 {
		return "", Principal{}, ErrCredentials
	}
	return token, p, nil
}

// Authenticate resolves a session token. Membership, user and shop are checked
// on every request, so revoking one takes effect at once.
func (s *Service) Authenticate(ctx context.Context, token string) (Principal, error) {
	if token == "" {
		return Principal{}, ErrNoSession
	}
	var p Principal
	err := s.pool.QueryRow(ctx, `
		UPDATE staff_session ss SET last_seen_at = now()
		FROM membership m, app_user u, tenant t
		WHERE ss.token_hash = $1 AND ss.expires_at > now() AND ss.last_seen_at > now() - $2::interval
		  AND m.user_id = ss.user_id AND m.tenant_id = ss.tenant_id
		  AND u.id = ss.user_id AND t.id = ss.tenant_id
		  AND `+activeMember+`
		RETURNING u.id, u.email, ss.tenant_id, m.role`, hashToken(token), IdleTTL).
		Scan(&p.UserID, &p.Email, &p.TenantID, &p.Role)
	if errors.Is(err, pgx.ErrNoRows) {
		return Principal{}, ErrNoSession
	}
	return p, err
}

func (s *Service) Logout(ctx context.Context, token string) error {
	_, err := s.pool.Exec(ctx, `DELETE FROM staff_session WHERE token_hash = $1`, hashToken(token))
	return err
}

func newToken() string {
	b := make([]byte, 32)
	rand.Read(b)
	return base64.RawURLEncoding.EncodeToString(b)
}

func hashToken(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
