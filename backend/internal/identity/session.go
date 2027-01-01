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

	"criedoseujeito/api/internal/db"
)

const (
	// SessionTTL is the longest a session lasts; IdleTTL ends an unused one.
	SessionTTL = 14 * 24 * time.Hour
	IdleTTL    = 12 * time.Hour
)

type Role string

const (
	RoleOwner      Role = "OWNER"
	RoleAttendant  Role = "ATTENDANT"
	RoleProduction Role = "PRODUCTION"
)

// Person is who is signed in, before any shop is chosen.
type Person struct {
	UserID string
	Email  string
	// SessionShop is the shop the session enters when a request names none; it may no longer be allowed.
	SessionShop string
}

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
	// ErrNoShop is a shop the person has no active part in: revoked, suspended or never theirs.
	ErrNoShop = errors.New("identity: no access to this shop")
	// ErrShopRequired is a request of a person with several shops that does not say which.
	ErrShopRequired = errors.New("identity: the request must say which shop")
)

type Service struct {
	pool *pgxpool.Pool
	// decoy is verified when the email does not exist, so both failures take
	// the same time.
	decoy string
}

func New(pool *pgxpool.Pool) (*Service, error) {
	decoy, err := Decoy()
	if err != nil {
		return nil, err
	}
	return &Service{pool: pool, decoy: decoy}, nil
}

// ActiveMember is the condition for a person to act on a shop, over membership m, app_user u and tenant t.
const ActiveMember = activeMember

const activeMember = `m.status = 'ACTIVE' AND u.status = 'ACTIVE' AND t.status NOT IN ('REJEITADA', 'ENCERRADA', 'SUSPENSA')`

// activeShops are the shops a person may act on, the oldest membership first.
func (s *Service) activeShops(ctx context.Context, userID string) ([]Principal, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT m.tenant_id, m.role FROM membership m
		JOIN app_user u ON u.id = m.user_id
		JOIN tenant t ON t.id = m.tenant_id
		WHERE m.user_id = $1 AND `+activeMember+`
		ORDER BY m.created_at, m.tenant_id`, userID)
	if err != nil {
		return nil, err
	}
	var out []Principal
	p := Principal{UserID: userID}
	_, err = pgx.ForEachRow(rows, []any{&p.TenantID, &p.Role}, func() error { out = append(out, p); return nil })
	return out, err
}

// Login checks the credentials and opens a session, returning its token. A person in more than one shop enters the
// last one they chose, when still allowed, or the oldest.
func (s *Service) Login(ctx context.Context, email, password string) (string, Principal, error) {
	if len(password) > MaxPasswordLen {
		return "", Principal{}, ErrCredentials
	}
	var userID, address, hash, last string
	var company bool
	err := s.pool.QueryRow(ctx, `
		SELECT u.id, u.email, u.password_hash, coalesce(u.last_tenant_id::text, '')
		FROM app_user u WHERE u.email = $1 AND u.status = 'ACTIVE'`, strings.TrimSpace(email)).
		Scan(&userID, &address, &hash, &last)
	found := err == nil
	if errors.Is(err, pgx.ErrNoRows) {
		hash = s.decoy
	} else if err != nil {
		return "", Principal{}, err
	}
	ok, err := verifyPassword(hash, userID, password)
	if err != nil {
		return "", Principal{}, err
	}
	if !found || !ok {
		return "", Principal{}, ErrCredentials
	}
	if hash, err = s.upgrade(ctx, userID, hash, password); err != nil {
		return "", Principal{}, err
	}
	shops, err := s.activeShops(ctx, userID)
	if err != nil {
		return "", Principal{}, err
	}
	p := Principal{UserID: userID}
	for _, shop := range shops {
		if p.TenantID == "" || shop.TenantID == last {
			p = shop
		}
	}
	p.Email = address
	if len(shops) == 0 {
		// Someone who only answers for a company may sign in. A company whose shop they are still a member of does
		// not count: that shop is suspended or closed, and they stay out as before.
		err := db.PlatformTx(ctx, s.pool, func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM company_member k WHERE k.user_id = $1 AND k.status = 'ACTIVE'
				AND NOT EXISTS (SELECT 1 FROM membership m JOIN tenant t ON t.id = m.tenant_id
				  WHERE t.company_id = k.company_id AND m.user_id = k.user_id AND m.status = 'ACTIVE'))`, userID).Scan(&company)
		})
		if err != nil {
			return "", Principal{}, err
		}
		if !company {
			return "", Principal{}, ErrCredentials
		}
	}

	token := newToken()
	// Old sessions of this person are cleared on the way in.
	if _, err := s.pool.Exec(ctx, `DELETE FROM staff_session WHERE user_id = $1 AND expires_at <= now()`, p.UserID); err != nil {
		return "", Principal{}, err
	}
	// Only while the password is still the one just checked: a login racing a password change opens nothing.
	opened, err := s.pool.Exec(ctx, `
		INSERT INTO staff_session (token_hash, user_id, tenant_id, expires_at)
		SELECT $1, $2, nullif($3, '')::uuid, now() + $4::interval FROM app_user WHERE id = $2 AND password_hash = $5`,
		hashToken(token), p.UserID, p.TenantID, SessionTTL, hash)
	if err != nil {
		return "", Principal{}, err
	}
	if opened.RowsAffected() != 1 {
		return "", Principal{}, ErrCredentials
	}
	return token, p, nil
}

// Person resolves a session token to who is signed in.
func (s *Service) Person(ctx context.Context, token string) (Person, error) {
	if token == "" {
		return Person{}, ErrNoSession
	}
	var p Person
	err := s.pool.QueryRow(ctx, `
		UPDATE staff_session ss SET last_seen_at = now()
		FROM app_user u
		WHERE ss.token_hash = $1 AND ss.expires_at > now() AND ss.last_seen_at > now() - $2::interval
		  AND u.id = ss.user_id AND u.status = 'ACTIVE'
		RETURNING u.id, u.email, coalesce(ss.tenant_id::text, '')`, hashToken(token), IdleTTL).
		Scan(&p.UserID, &p.Email, &p.SessionShop)
	if errors.Is(err, pgx.ErrNoRows) {
		return Person{}, ErrNoSession
	}
	return p, err
}

// Authenticate resolves a session token and the shop asked for. want comes from the browser and is only a request:
// the membership, the user and the shop are checked every time, so revoking one takes effect at once. With no want,
// a person with a single shop is in it; with several, the request is refused rather than guessed.
func (s *Service) Authenticate(ctx context.Context, token, want string) (Principal, error) {
	person, err := s.Person(ctx, token)
	if err != nil {
		return Principal{}, err
	}
	shops, err := s.activeShops(ctx, person.UserID)
	if err != nil {
		return Principal{}, err
	}
	// With no shop left to work on, there is no session to speak of on a shop's page.
	if len(shops) == 0 {
		return Principal{}, ErrNoSession
	}
	if want == "" && len(shops) > 1 {
		return Principal{}, ErrShopRequired
	}
	for _, p := range shops {
		if want == "" || p.TenantID == want {
			p.Email = person.Email
			return p, nil
		}
	}
	return Principal{}, ErrNoShop
}

// CheckPasswordOf says whether this is the password of a person, to ask it again before something serious.
func (s *Service) CheckPasswordOf(ctx context.Context, userID, password string) (bool, error) {
	var hash string
	if err := s.pool.QueryRow(ctx, `SELECT password_hash FROM app_user WHERE id = $1 AND status = 'ACTIVE'`, userID).Scan(&hash); err != nil {
		return false, err
	}
	return CheckPassword(hash, userID, password)
}

// Choose remembers the shop a person asked to work on, to enter it next time.
func (s *Service) Choose(ctx context.Context, userID, tenantID string) error {
	_, err := s.pool.Exec(ctx, `UPDATE app_user SET last_tenant_id = $2 WHERE id = $1`, userID, tenantID)
	return err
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

// upgrade rewrites a hash from before with the owner's id in it, and gives the one now in force.
func (s *Service) upgrade(ctx context.Context, userID, hash, password string) (string, error) {
	next, err := Upgrade(hash, userID, password)
	if err != nil || next == "" {
		return hash, err
	}
	tag, err := s.pool.Exec(ctx, `UPDATE app_user SET password_hash = $3 WHERE id = $1 AND password_hash = $2`, userID, hash, next)
	if err != nil || tag.RowsAffected() != 1 {
		return hash, err // changed meanwhile: the caller's own check decides
	}
	return next, nil
}
