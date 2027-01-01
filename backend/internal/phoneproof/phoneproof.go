// Package phoneproof proves a phone the other way round (decision 0060): the application shows a code, the person
// sends it by WhatsApp to the platform, the platform says what would be released and asks for "SIM", and only then
// does the browser that showed the code get anything. The platform only ever answers who wrote to it, and the text
// of a message is read and dropped: never kept or logged.
package phoneproof

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"errors"
	"math/big"
	"regexp"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/containment"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/phone"
	"criedoseujeito/api/internal/verify"
)

// What a proof releases.
const (
	Entry   = "ENTRY"   // enter a shop and the account, from the shop's page
	Confirm = "CONFIRM" // let a session opened by a link see every shop and choose the @
	Number  = "NUMBER"  // take an account to this number
)

const (
	TTL         = 10 * time.Minute
	maxAttempts = 5
	// alphabet has no 0, O, 1, I or L, which are read for one another.
	alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
	prefix   = "Meu código Crie do Seu Jeito: "
)

// ErrNone: there is no confirmed proof for who asks, for this purpose.
var ErrNone = errors.New("phoneproof: no confirmed proof")

// What the browser is told about its proof.
const (
	StateNone      = "none"
	StateWaiting   = "waiting"
	StateReceived  = "received" // the message arrived: it is waiting for "SIM"
	StateConfirmed = "confirmed"
)

type Service struct {
	pool  *pgxpool.Pool
	vault *verify.Vault
	// senders caps what one number can make the platform do and answer.
	senders *identity.Limiter
}

func New(pool *pgxpool.Pool, vault *verify.Vault) *Service {
	return &Service{pool: pool, vault: vault, senders: identity.NewDurable(pool, "proof-sender", 12, 15*time.Minute)}
}

// Message is what the person sends: the code inside a sentence that says what it is.
func Message(code string) string { return prefix + code }

// Request is what a new proof is for.
type Request struct {
	Purpose string
	// Binding is the secret of who shows the code: the account session, or the cookie made for it.
	Binding   string
	AccountID string // Confirm and Number
	TenantID  string // Entry: the shop of the page
	Device    string // "celular", "tablet" or "computador"
}

func binding(secret string) []byte {
	sum := sha256.Sum256([]byte("phone-proof|" + secret))
	return sum[:]
}

// Create makes a new code, ending the one the same browser had for the same purpose.
func (s *Service) Create(ctx context.Context, r Request) (string, error) {
	code, err := newCode()
	if err != nil {
		return "", err
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM phone_proof WHERE expires_at <= now() OR (binding = $1 AND purpose = $2)`,
			binding(r.Binding), r.Purpose); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `INSERT INTO phone_proof (purpose, binding, code_mac, account_id, tenant_id, device, expires_at)
			VALUES ($1, $2, $3, nullif($4, '')::uuid, nullif($5, '')::uuid, $6, now() + $7::interval)`,
			r.Purpose, binding(r.Binding), s.vault.Mark("proof-code", code), r.AccountID, r.TenantID, r.Device, TTL)
		return err
	})
	return code, err
}

func newCode() (string, error) {
	var b strings.Builder
	for i := range 8 {
		if i == 4 {
			b.WriteByte('-')
		}
		n, err := rand.Int(rand.Reader, big.NewInt(int64(len(alphabet))))
		if err != nil {
			return "", err
		}
		b.WriteByte(alphabet[n.Int64()])
	}
	return b.String(), nil
}

// State is where the proof of this browser stands.
func (s *Service) State(ctx context.Context, purpose, secret string) (string, error) {
	var received, confirmed bool
	err := s.pool.QueryRow(ctx, `SELECT received_at IS NOT NULL, confirmed_at IS NOT NULL FROM phone_proof
		WHERE binding = $1 AND purpose = $2 AND expires_at > now()`, binding(secret), purpose).Scan(&received, &confirmed)
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		return StateNone, nil
	case err != nil:
		return "", err
	case confirmed:
		return StateConfirmed, nil
	case received:
		return StateReceived, nil
	}
	return StateWaiting, nil
}

// Proven is a confirmed proof: the number that wrote.
type Proven struct {
	Phone    string
	TenantID string
	// Typed: proved by a code sent to the number and typed back (Proved), not by a message the person sent.
	Typed bool
}

// Querier is a pool or a transaction.
type Querier interface {
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

const provenWhere = ` WHERE binding = $1 AND purpose = $2 AND coalesce(account_id::text, '') = $3
	AND confirmed_at IS NOT NULL AND expires_at > now()`

// Peek reads the confirmed proof without using it up.
func (s *Service) Peek(ctx context.Context, purpose, secret, accountID string) (Proven, error) {
	return s.read(ctx, s.pool, `SELECT id::text, sender_sealed, coalesce(tenant_id::text, ''), code_mac IS NULL FROM phone_proof`+provenWhere,
		purpose, secret, accountID)
}

// Take uses the proof up, in the transaction that does what it allows. Once.
func (s *Service) Take(ctx context.Context, q Querier, purpose, secret, accountID string) (Proven, error) {
	return s.read(ctx, q, `DELETE FROM phone_proof`+provenWhere+` RETURNING id::text, sender_sealed, coalesce(tenant_id::text, ''), code_mac IS NULL`,
		purpose, secret, accountID)
}

func (s *Service) read(ctx context.Context, q Querier, sql, purpose, secret, accountID string) (Proven, error) {
	var p Proven
	var id string
	var sealed []byte
	err := q.QueryRow(ctx, sql, binding(secret), purpose, accountID).Scan(&id, &sealed, &p.TenantID, &p.Typed)
	if errors.Is(err, pgx.ErrNoRows) {
		return p, ErrNone
	}
	if err != nil {
		return p, err
	}
	p.Phone, err = s.vault.Open(sealed, "proof:"+id)
	return p, err
}

// Proved records a proof made by another way: a code sent to the number and typed back.
func (s *Service) Proved(ctx context.Context, purpose, secret, accountID, e164 string) error {
	return pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `DELETE FROM phone_proof WHERE expires_at <= now() OR (binding = $1 AND purpose = $2)`,
			binding(secret), purpose); err != nil {
			return err
		}
		var id string
		if err := tx.QueryRow(ctx, `INSERT INTO phone_proof (purpose, binding, account_id, received_at, confirmed_at, expires_at)
			VALUES ($1, $2, $3, now(), now(), now() + $4::interval) RETURNING id::text`, purpose, binding(secret), accountID, TTL).Scan(&id); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `UPDATE phone_proof SET sender_sealed = $2 WHERE id = $1`, id, s.vault.Seal(e164, "proof:"+id))
		return err
	})
}

var codeIn = regexp.MustCompile(`\b[` + alphabet + `]{4}-[` + alphabet + `]{4}\b`)

// The answers to who wrote.
const (
	replyNoGood = "Este código não vale. Volte ao aplicativo e gere outro."
	replySame   = "Este já é o número da conta. Não há o que trocar."
	replyDone   = "Pronto. Volte para o aplicativo para continuar."
)

// Handle takes a message that reached the platform's number from e164, which the channel resolved, and returns
// what to answer. Anything that is neither a code of ours nor a "SIM" that is awaited gets no answer.
func (s *Service) Handle(ctx context.Context, e164, text string) ([]string, error) {
	code := codeIn.FindString(strings.ToUpper(text))
	yes := strings.EqualFold(strings.Trim(text, " \t\r\n.!"), "sim")
	// Switched off, the platform reads and answers nothing. The count of a number is kept under a keyed hash.
	if e164 == "" || (code == "" && !yes) || !containment.On(ctx, s.pool, containment.PlatformProof) ||
		!s.senders.Allow(string(s.vault.Mark("limit", e164))) {
		return nil, nil
	}
	var reply string
	err := pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) (err error) {
		if code != "" {
			reply, err = s.received(ctx, tx, e164, code)
		} else {
			reply, err = s.said(ctx, tx, e164)
		}
		return err
	})
	if err != nil || reply == "" {
		return nil, err
	}
	return []string{reply}, nil
}

// marks are the hashes a number may be kept under: with and without the ninth digit.
func (s *Service) marks(e164 string) [][]byte {
	var out [][]byte
	for _, v := range phone.Variants(e164) {
		out = append(out, s.vault.Mark("proof-phone", v))
	}
	return out
}

// received ties a code to the number that sent it and says what a "SIM" would release.
func (s *Service) received(ctx context.Context, tx pgx.Tx, e164, code string) (string, error) {
	var id, purpose, device, accountPhone, accountName, shop string
	var sender []byte
	err := tx.QueryRow(ctx, `
		SELECT p.id::text, p.purpose, p.device, p.sender_mac, coalesce(a.phone, ''),
		       coalesce('@' || (SELECT h.handle FROM account_handle h WHERE h.account_id = a.id), nullif(split_part(a.name, ' ', 1), ''), 'sem nome'),
		       coalesce(t.display_name, '')
		FROM phone_proof p LEFT JOIN customer_account a ON a.id = p.account_id LEFT JOIN tenant t ON t.id = p.tenant_id
		WHERE p.code_mac = $1 AND p.expires_at > now() AND p.confirmed_at IS NULL FOR UPDATE OF p`,
		s.vault.Mark("proof-code", code)).Scan(&id, &purpose, &device, &sender, &accountPhone, &accountName, &shop)
	if errors.Is(err, pgx.ErrNoRows) {
		return replyNoGood, nil
	}
	if err != nil {
		return "", err
	}
	marks := s.marks(e164)
	own := slices.Contains(phone.Variants(accountPhone), e164)
	// Another number than the one the code is for, or than the one that sent it first, gets nothing.
	wrong := purpose == Confirm && !own ||
		sender != nil && !slices.ContainsFunc(marks, func(m []byte) bool { return slices.Equal(m, sender) })
	if wrong {
		_, err := tx.Exec(ctx, `UPDATE phone_proof SET attempts = attempts + 1 WHERE id = $1`, id)
		if err == nil {
			_, err = tx.Exec(ctx, `DELETE FROM phone_proof WHERE id = $1 AND attempts >= $2`, id, maxAttempts)
		}
		return replyNoGood, err
	}
	if purpose == Number && own {
		return replySame, nil
	}
	// A "SIM" answers the last warning this number read, never an older one.
	if _, err := tx.Exec(ctx, `DELETE FROM phone_proof WHERE sender_mac = ANY($1) AND confirmed_at IS NULL AND id <> $2`, marks, id); err != nil {
		return "", err
	}
	if _, err := tx.Exec(ctx, `UPDATE phone_proof SET sender_mac = $2, sender_sealed = $3, received_at = now() WHERE id = $1`,
		id, marks[0], s.vault.Seal(e164, "proof:"+id)); err != nil {
		return "", err
	}
	where := "Um " + device
	var what string
	switch purpose {
	case Entry:
		what = where + " quer entrar, com este número de WhatsApp, na sua conta da Crie do Seu Jeito: fazer pedidos na loja " + shop +
			" e ver os seus pedidos de todas as lojas."
	case Confirm:
		what = where + " em que a sua conta já está aberta quer ver os seus pedidos de todas as lojas e poder escolher o seu @."
	default:
		what = where + " quer passar para este número de WhatsApp a conta de " + accountName + ", hoje no número terminado em " +
			last4(accountPhone) + ". Quem está com essa conta aberta passa a usá-la com este número, e o que já existir neste número " +
			"(pedidos, endereços e conta) será juntado a ela."
	}
	return what + "\n\nSe foi você, responda SIM.\nSe não foi, ou se você chegou aqui por um link que alguém mandou, não responda: nada será liberado.", nil
}

func last4(e164 string) string {
	if len(e164) < 4 {
		return ""
	}
	return e164[len(e164)-4:]
}

// said takes a "SIM" from the number that a warning went to.
func (s *Service) said(ctx context.Context, tx pgx.Tx, e164 string) (string, error) {
	tag, err := tx.Exec(ctx, `UPDATE phone_proof SET confirmed_at = now() WHERE id = (
		SELECT id FROM phone_proof WHERE sender_mac = ANY($1) AND confirmed_at IS NULL AND expires_at > now()
		ORDER BY received_at DESC LIMIT 1 FOR UPDATE)`, s.marks(e164))
	if err != nil || tag.RowsAffected() == 0 {
		return "", err
	}
	return replyDone, nil
}
