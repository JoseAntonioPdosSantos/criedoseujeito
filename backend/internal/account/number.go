// The change of the number of an account (decision 0060). The caller has already seen that who asks entered with
// the password and proved the new number. Everything happens in one transaction: the account takes the number, the
// shops' links follow, so the history stays with the person and whoever gets the old number finds nothing, and
// another account that the new number already had is joined, only when the person said so.
package account

import (
	"context"
	"errors"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/phone"
)

var (
	ErrSameNumber = errors.New("account: that is already the number")
	// ErrNeedMerge: the new number already has data, which is joined only with an explicit yes.
	ErrNeedMerge = errors.New("account: joining needs to be confirmed")
	// ErrNumberBusy: the new number is tied in a way that cannot be joined.
	ErrNumberBusy = errors.New("account: the number cannot be taken")
)

// Joined is what the new number already has and would become part of the account.
type Joined struct {
	// Account: there is another account with the number, which stops existing. Handle is its @, Email says it has a
	// way to enter of its own.
	Account bool     `json:"account"`
	Handle  string   `json:"handle,omitempty"`
	Email   bool     `json:"email,omitempty"`
	Shops   []string `json:"shops"`
	Orders  int      `json:"orders"`
}

// Holds says there is something somebody may miss: orders, a way in of its own or an @. An account a link has just
// made has none of it.
func (j Joined) Holds() bool { return j.Orders > 0 || j.Email || j.Handle != "" }

// Needed says there is something to join, so the person is asked.
func (j Joined) Needed() bool { return j.Account || j.Orders > 0 }

// NumberPlan says what moving to e164 would join, changing nothing.
func (s *Service) NumberPlan(ctx context.Context, a Account, e164 string) (Joined, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return Joined{}, err
	}
	defer tx.Rollback(ctx)
	m, err := newMove(ctx, tx, a.ID, e164, false)
	if err != nil {
		return Joined{}, err
	}
	return m.joined, m.shops(ctx, false)
}

// MoveNumber gives the account the number that prove returns, in the same transaction, so a proof is used only when
// the change happens. token is the session that stays; merge is the person's yes to joining what the number has.
// weak says the proof came by a channel that somebody else may read (see httpapi/usuario): with it nothing that
// holds anything is joined, whatever the person says.
func (s *Service) MoveNumber(ctx context.Context, a Account, token string, merge bool, prove func(pgx.Tx) (e164 string, weak bool, err error)) error {
	return s.retry(ctx, func(tx pgx.Tx) error {
		e164, weak, err := prove(tx)
		if err != nil {
			return err
		}
		m, err := newMove(ctx, tx, a.ID, e164, true)
		if err != nil {
			return err
		}
		if err := m.shops(ctx, true); err != nil {
			return err
		}
		// Seen while moving, so nothing that appeared since the person was asked is joined without a yes: the
		// whole of it is undone.
		if weak && m.joined.Holds() {
			return ErrNumberBusy
		}
		if m.joined.Needed() && !merge {
			return ErrNeedMerge
		}
		return m.account(ctx, hash(token))
	})
}

// retry runs a transaction again when the database aborted it to break a deadlock or a conflict.
func (s *Service) retry(ctx context.Context, fn func(pgx.Tx) error) error {
	var err error
	for attempt := range 3 {
		err = pgx.BeginFunc(ctx, s.pool, fn)
		var pg *pgconn.PgError
		if !errors.As(err, &pg) || pg.Code != "40P01" && pg.Code != "40001" {
			return err
		}
		time.Sleep(time.Duration(attempt+1) * 20 * time.Millisecond)
	}
	return err
}

type move struct {
	tx     pgx.Tx
	id     string
	number string // as it will be kept
	old    []string
	new    []string
	// others are the accounts the new number already had.
	others []string
	joined Joined
}

func newMove(ctx context.Context, tx pgx.Tx, id, e164 string, lock bool) (*move, error) {
	var current string
	if err := tx.QueryRow(ctx, `SELECT phone FROM customer_account WHERE id = $1`, id).Scan(&current); err != nil {
		return nil, err
	}
	m := &move{tx: tx, id: id, number: e164, old: phone.Variants(current), new: phone.Variants(e164), joined: Joined{Shops: []string{}}}
	if slices.Contains(m.old, e164) {
		return nil, ErrSameNumber
	}
	if lock {
		if err := m.lock(ctx); err != nil {
			return nil, err
		}
		var still string
		if err := tx.QueryRow(ctx, `SELECT phone FROM customer_account WHERE id = $1 FOR UPDATE`, id).Scan(&still); err != nil {
			return nil, err
		}
		if still != current {
			return nil, ErrNumberBusy // it moved while we waited
		}
	}
	rows, err := tx.Query(ctx, `
		SELECT a.id::text, a.phone, coalesce((SELECT h.handle FROM account_handle h WHERE h.account_id = a.id), ''), a.password_hash IS NOT NULL
		FROM customer_account a WHERE a.phone = ANY($1) AND a.id <> $2 ORDER BY (a.phone = $3) DESC FOR UPDATE OF a`, m.new, id, e164)
	if err != nil {
		return nil, err
	}
	var other, kept, handle string
	var email bool
	_, err = pgx.ForEachRow(rows, []any{&other, &kept, &handle, &email}, func() error {
		if len(m.others) == 0 {
			m.number = kept
		}
		m.others = append(m.others, other)
		m.joined.Account = true
		m.joined.Email = m.joined.Email || email
		if m.joined.Handle == "" {
			m.joined.Handle = handle
		}
		return nil
	})
	return m, err
}

// lock takes, for both numbers, the locks a link takes when it is made (attendance.Links.Ensure) in the same
// order: the shop's number first, then the account's. Otherwise the two wait for each other in a circle.
func (m *move) lock(ctx context.Context) error {
	all := slices.Concat(m.old, m.new)
	slices.Sort(all)
	rows, err := m.tx.Query(ctx, `SELECT id::text FROM tenant ORDER BY id`)
	if err != nil {
		return err
	}
	shops, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return err
	}
	for _, shop := range shops {
		for _, v := range all {
			if _, err := m.tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended($1, 0))`, shop+v); err != nil {
				return err
			}
		}
	}
	for _, v := range all {
		if _, err := m.tx.Exec(ctx, `SELECT pg_advisory_xact_lock(hashtextextended('account' || $1, 0))`, v); err != nil {
			return err
		}
	}
	return nil
}

type movingLink struct {
	id, phone, account, name string
	maxWaiting, orders       int
}

// shops goes through every shop, each inside its own tenant: a link the staff made is not in any list of the
// account, and a conversation may exist without a link.
func (m *move) shops(ctx context.Context, apply bool) error {
	rows, err := m.tx.Query(ctx, `SELECT id::text, display_name FROM tenant ORDER BY id`)
	if err != nil {
		return err
	}
	type shop struct{ id, name string }
	list, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (s shop, err error) {
		return s, row.Scan(&s.id, &s.name)
	})
	if err != nil {
		return err
	}
	for _, s := range list {
		if err := m.shop(ctx, s.id, s.name, apply); err != nil {
			return err
		}
	}
	return nil
}

func (m *move) shop(ctx context.Context, tenantID, name string, apply bool) error {
	tx := m.tx
	if _, err := tx.Exec(ctx, `SELECT set_config('app.tenant_id', $1, true)`, tenantID); err != nil {
		return err
	}
	both := slices.Concat(m.old, m.new)
	mine := append([]string{m.id}, m.others...)
	// The first of the list is the link that stays: one that works, the account's own, verified, the last used.
	rows, err := tx.Query(ctx, `
		SELECT l.id::text, l.phone, coalesce(l.account_id::text, ''), l.name, l.max_waiting,
		       (SELECT count(*) FROM customer_order o WHERE o.link_id = l.id)
		FROM customer_link l
		WHERE NOT l.preview AND l.erased_at IS NULL AND (l.account_id = ANY($1::uuid[]) OR l.phone = ANY($2))
		ORDER BY (l.revoked_at IS NULL) DESC, coalesce(l.account_id = $3, false) DESC, l.phone_verified DESC,
		         coalesce(l.last_used_at, l.created_at) DESC, l.id
		FOR UPDATE OF l`, mine, both, m.id)
	if err != nil {
		return err
	}
	found, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (l movingLink, err error) {
		return l, row.Scan(&l.id, &l.phone, &l.account, &l.name, &l.maxWaiting, &l.orders)
	})
	if err != nil {
		return err
	}
	var links []movingLink
	there := false
	for _, l := range found {
		if l.account != "" && !slices.Contains(mine, l.account) {
			if slices.Contains(m.new, l.phone) {
				return ErrNumberBusy
			}
			continue // the old number, now of somebody else's account
		}
		links = append(links, l)
		if l.account != m.id && slices.Contains(m.new, l.phone) || slices.Contains(m.others, l.account) {
			m.joined.Orders += l.orders
			there = there || l.orders > 0
		}
	}
	if there {
		m.joined.Shops = append(m.joined.Shops, name)
	}
	if !apply {
		return nil
	}
	// A conversation left under either number would go on, with what it knows, for whoever writes next.
	for _, table := range []string{"chat_contact", "chat_flow_contact", "phone_code"} {
		if _, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE phone = ANY($1)`, both); err != nil {
			return err
		}
	}
	if len(links) == 0 {
		return nil
	}
	keeper := links[0]
	limit := 0
	for _, l := range links {
		if l.maxWaiting > 0 && (limit == 0 || l.maxWaiting < limit) {
			limit = l.maxWaiting
		}
		if keeper.name == "" {
			keeper.name = l.name
		}
		// The old addresses of the shop and the sessions they opened end.
		for _, table := range []string{"link_route", "customer_session"} {
			if _, err := tx.Exec(ctx, `DELETE FROM `+table+` WHERE tenant_id = $1 AND link_id = $2`, tenantID, l.id); err != nil {
				return err
			}
		}
	}
	for _, l := range links[1:] {
		if _, err := tx.Exec(ctx, `
			UPDATE customer_order o SET link_id = $2, idempotency_key = CASE WHEN EXISTS (SELECT 1 FROM customer_order k
				WHERE k.link_id = $2 AND k.idempotency_key = o.idempotency_key)
				THEN left(o.idempotency_key, 27) || '-' || o.id::text ELSE o.idempotency_key END
			WHERE o.link_id = $1`, l.id, keeper.id); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `UPDATE order_photo SET link_id = $2 WHERE link_id = $1`, l.id, keeper.id); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `DELETE FROM account_shop WHERE tenant_id = $1 AND link_id = $2`, tenantID, l.id); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `
			UPDATE customer_link SET phone = 'apagado:' || id::text, name = '', token_enc = '\x', account_id = NULL,
			  phone_verified = false, erased_at = $2, revoked_at = coalesce(revoked_at, $2), merged_into = $3
			WHERE id = $1`, l.id, time.Now(), keeper.id); err != nil {
			return err
		}
	}
	// The link takes the new number with no token: the next one asked for is new.
	if _, err := tx.Exec(ctx, `
		UPDATE customer_link SET phone = $2, account_id = $3, phone_verified = true, token_enc = '\x', expires_at = now(),
		  max_waiting = $4, name = $5
		WHERE id = $1`, keeper.id, m.number, m.id, limit, keeper.name); err != nil {
		return err
	}
	// The notices about orders still being served go to the number of now. What is finished keeps the contact it
	// was made with.
	if _, err := tx.Exec(ctx, `
		UPDATE order_pii SET phone = $2 WHERE erased_at IS NULL AND phone = ANY($3)
		  AND order_id IN (SELECT id FROM customer_order WHERE link_id = $1
		    AND (status = 'ENVIADO' OR status = 'CONFIRMADO' AND day >= current_date - 1))`, keeper.id, m.number, m.old); err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `
		INSERT INTO account_shop (account_id, tenant_id, link_id) VALUES ($1, $2, $3)
		ON CONFLICT (account_id, tenant_id) DO UPDATE SET link_id = excluded.link_id`, m.id, tenantID, keeper.id)
	return err
}

// account joins the others into this one, which takes the number, and ends every other session.
func (m *move) account(ctx context.Context, session []byte) error {
	tx := m.tx
	for _, other := range m.others {
		// The @ of this account stays. Without one, it takes the other's: it is the same person's. Either way the
		// other's is never anybody else's.
		var handle, name string
		var avatar []byte
		err := tx.QueryRow(ctx, `SELECT coalesce((SELECT handle FROM account_handle WHERE account_id = a.id), ''), a.name, a.avatar
			FROM customer_account a WHERE a.id = $1`, other).Scan(&handle, &name, &avatar)
		if err != nil {
			return err
		}
		// Its consents, tastes, allergies, invitations and permissions go with it: none is carried over.
		if _, err := tx.Exec(ctx, `DELETE FROM customer_account WHERE id = $1`, other); err != nil {
			return err
		}
		if _, err := tx.Exec(ctx, `INSERT INTO account_tombstone (account_id, merged_into) VALUES ($1, $2)`, other, m.id); err != nil {
			return err
		}
		if handle != "" {
			if _, err := tx.Exec(ctx, `INSERT INTO account_handle (account_id, handle) VALUES ($1, $2) ON CONFLICT (account_id) DO NOTHING`, m.id, handle); err != nil {
				return err
			}
		}
		if _, err := tx.Exec(ctx, `UPDATE customer_account SET name = CASE WHEN name = '' THEN $2 ELSE name END,
			avatar = coalesce(avatar, $3) WHERE id = $1`, m.id, name, avatar); err != nil {
			return err
		}
	}
	if _, err := tx.Exec(ctx, `UPDATE customer_account SET phone = $2 WHERE id = $1`, m.id, m.number); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `DELETE FROM account_session WHERE account_id = $1 AND token_hash <> $2`, m.id, session); err != nil {
		return err
	}
	_, err := tx.Exec(ctx, `DELETE FROM phone_proof WHERE account_id = $1`, m.id)
	return err
}
