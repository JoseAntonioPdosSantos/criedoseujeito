package account

import (
	"context"
	"errors"
	"slices"
	"strings"

	"github.com/jackc/pgx/v5"
)

// The rules of the @ (decision 0057): 3 to 20 of a-z, 0-9, dot and underline, starting with a letter and ending
// with a letter or a digit, without two separators together. Only ASCII, so no letter of another alphabet can
// pass for one of these.
const (
	handleMin = 3
	handleMax = 20
)

var (
	ErrBadHandle = errors.New("account: not a usable handle")
	// ErrHandleUnavailable covers every reason a well formed handle cannot be had (in use, left by someone,
	// reserved, a shop's address), so the answer says nothing about which.
	ErrHandleUnavailable = errors.New("account: handle unavailable")
	// ErrHandlePermanent: the account already has its @, which is for good.
	ErrHandlePermanent = errors.New("account: the handle cannot be changed")
)

// reserved cannot be taken: they would read as the platform or as someone who speaks for it.
var reserved = []string{
	"admin", "administrador", "administracao", "ajuda", "anonimo", "anvisa", "api", "atendimento", "cdsj", "cliente",
	"conta", "contato", "crie", "equipe", "financeiro", "loja", "moderacao", "oficial", "pagamento", "painel", "pix",
	"privacidade", "root", "seguranca", "sistema", "suporte", "whatsapp", "instagram",
}

// ParseHandle gives the handle as it is kept, from what was typed (with or without the @).
func ParseHandle(typed string) (string, error) {
	s := strings.TrimPrefix(strings.TrimSpace(typed), "@")
	// Checked before lowering: some letters outside ASCII lower into ASCII ones.
	for i := 0; i < len(s); i++ {
		if s[i] >= 0x80 {
			return "", ErrBadHandle
		}
	}
	s = strings.ToLower(s)
	if len(s) < handleMin || len(s) > handleMax || s[0] < 'a' || s[0] > 'z' {
		return "", ErrBadHandle
	}
	separator := false
	for _, c := range []byte(s) {
		switch {
		case c >= 'a' && c <= 'z', c >= '0' && c <= '9':
			separator = false
		case (c == '.' || c == '_') && !separator:
			separator = true
		default:
			return "", ErrBadHandle
		}
	}
	if separator {
		return "", ErrBadHandle
	}
	return s, nil
}

// HandleKey is what two handles that read alike have in common: no separators, 0 as o, 1 and i as l, rn as m and
// vv as w. The same is done in SQL over the addresses of the shops (see shopKey).
func HandleKey(handle string) string {
	s := strings.NewReplacer(".", "", "_", "", "-", "").Replace(handle)
	s = strings.NewReplacer("0", "o", "1", "l", "i", "l").Replace(s)
	return strings.ReplaceAll(strings.ReplaceAll(s, "rn", "m"), "vv", "w")
}

const shopKey = `replace(replace(translate(replace(slug, '-', ''), '01i', 'oll'), 'rn', 'm'), 'vv', 'w')`

func reservedKey(key string) bool {
	return strings.Contains(key, HandleKey("criedoseujeito")) ||
		slices.ContainsFunc(reserved, func(r string) bool { return HandleKey(r) == key })
}

// SetHandle gives the account its @, once and for good: it is never changed or removed, and nobody else ever has
// it, even after the account is gone. The database lets the application only add and read it.
func (s *Service) SetHandle(ctx context.Context, id, typed string) (string, error) {
	handle, err := ParseHandle(typed)
	if err != nil {
		return "", err
	}
	key := HandleKey(handle)
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		// One at a time: between looking for a key and taking it there is no gap.
		if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('account-handle', 0))`); err != nil {
			return err
		}
		var current string
		err := tx.QueryRow(ctx, `SELECT handle FROM account_handle WHERE account_id = $1`, id).Scan(&current)
		switch {
		case err == nil && current == handle:
			return nil
		case err == nil:
			return ErrHandlePermanent
		case !errors.Is(err, pgx.ErrNoRows):
			return err
		}
		if reservedKey(key) {
			return ErrHandleUnavailable
		}
		var taken bool
		if err := tx.QueryRow(ctx, `
			SELECT EXISTS (SELECT 1 FROM account_handle_claimed WHERE key_hash = $2)
			    OR EXISTS (SELECT 1 FROM tenant WHERE `+shopKey+` = $1)`, key, hash(key)).Scan(&taken); err != nil {
			return err
		}
		if taken {
			return ErrHandleUnavailable
		}
		if _, err := tx.Exec(ctx, `INSERT INTO account_handle_claimed (key_hash) VALUES ($1)`, hash(key)); err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `INSERT INTO account_handle (account_id, handle) VALUES ($1, $2)`, id, handle)
		return err
	})
	if err != nil {
		return "", err
	}
	return handle, nil
}
