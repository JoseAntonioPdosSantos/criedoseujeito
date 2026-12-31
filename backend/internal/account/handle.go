package account

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

// The rules of the @ (decision 0057): 3 to 20 of a-z, 0-9, dot and underline, starting with a letter and ending
// with a letter or a digit, without two separators together. Only ASCII, so no letter of another alphabet can
// pass for one of these.
const (
	handleMin = 3
	handleMax = 20
	// HandleWait is how long a handle stays before it can be changed again.
	HandleWait = 30 * 24 * time.Hour
)

var (
	ErrBadHandle = errors.New("account: not a usable handle")
	// ErrHandleUnavailable covers every reason a well formed handle cannot be had (in use, left by someone,
	// reserved, a shop's address), so the answer says nothing about which.
	ErrHandleUnavailable = errors.New("account: handle unavailable")
	ErrHandleTooSoon     = errors.New("account: the handle was changed recently")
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

// lockHandles makes changes of handle one at a time: between leaving one and taking it there is no gap.
func lockHandles(ctx context.Context, tx pgx.Tx) error {
	_, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('account-handle', 0))`)
	return err
}

// retire keeps the handle of an account from ever going to someone else.
func retire(ctx context.Context, tx pgx.Tx, accountID string) error {
	var key *string
	if err := tx.QueryRow(ctx, `SELECT handle_key FROM customer_account WHERE id = $1 FOR UPDATE`, accountID).Scan(&key); err != nil || key == nil {
		return err
	}
	_, err := tx.Exec(ctx, `
		INSERT INTO account_handle_retired (key_hash, account_id) VALUES ($1, $2)
		ON CONFLICT (key_hash) DO UPDATE SET retired_at = now()`, hash(*key), accountID)
	return err
}

// SetHandle chooses or changes the @ of the account.
func (s *Service) SetHandle(ctx context.Context, id, typed string) (string, error) {
	handle, err := ParseHandle(typed)
	if err != nil {
		return "", err
	}
	key := HandleKey(handle)
	if reservedKey(key) {
		return "", ErrHandleUnavailable
	}
	err = pgx.BeginFunc(ctx, s.pool, func(tx pgx.Tx) error {
		if err := lockHandles(ctx, tx); err != nil {
			return err
		}
		var current, currentKey *string
		var changed *time.Time
		if err := tx.QueryRow(ctx, `SELECT handle, handle_key, handle_changed_at FROM customer_account WHERE id = $1 FOR UPDATE`, id).
			Scan(&current, &currentKey, &changed); err != nil {
			return err
		}
		if current != nil && *current == handle {
			return nil
		}
		// Writing the same one with other dots or underlines is not a change of who the person is.
		if currentKey != nil && *currentKey == key {
			_, err := tx.Exec(ctx, `UPDATE customer_account SET handle = $2 WHERE id = $1`, id, handle)
			return err
		}
		if changed != nil && time.Since(*changed) < HandleWait {
			return ErrHandleTooSoon
		}
		var taken bool
		if err := tx.QueryRow(ctx, `
			SELECT EXISTS (SELECT 1 FROM customer_account WHERE handle_key = $1)
			    OR EXISTS (SELECT 1 FROM account_handle_retired WHERE key_hash = $2 AND account_id IS DISTINCT FROM $3::uuid)
			    OR EXISTS (SELECT 1 FROM tenant WHERE `+shopKey+` = $1)`, key, hash(key), id).Scan(&taken); err != nil {
			return err
		}
		if taken {
			return ErrHandleUnavailable
		}
		if err := retire(ctx, tx, id); err != nil {
			return err
		}
		_, err := tx.Exec(ctx, `UPDATE customer_account SET handle = $2, handle_key = $3, handle_changed_at = now() WHERE id = $1`, id, handle, key)
		return err
	})
	if err != nil {
		return "", err
	}
	return handle, nil
}
