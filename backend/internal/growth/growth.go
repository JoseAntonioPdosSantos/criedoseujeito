// Package growth helps a shop see what is waiting to be done and write to who asked to hear from it (decision 0070).
// A shop never reads who is in an audience, only how many, and small numbers are not told. Nothing here sends a real
// message: the only channel writes files.
package growth

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"log/slog"
	"os"
	"path/filepath"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/db"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/textguard"
)

// NoticeVersion names the consent text shown. It is a draft without legal review.
const NoticeVersion = "rascunho-1"

// Smallest is the smallest audience that is told or written to.
const Smallest = 5

// awayDays is how long without an order makes somebody away; quiet is the least between two messages of one shop
// to one person.
const (
	awayDays = 90
	quiet    = 7 * 24 * time.Hour
	attempts = 3
)

// Segments, in the order they are shown. Every one holds only who said yes to the shop.
var Segments = []struct{ Code, Label string }{
	{"ALL", "Todos que aceitaram receber novidades"},
	{"NEW", "Fizeram um pedido"},
	{"REPEAT", "Fizeram dois pedidos ou mais"},
	{"AWAY", "Sem pedido há mais de 90 dias"},
}

var (
	ErrNotFound = errors.New("growth: not found")
	ErrState    = errors.New("growth: the campaign is not in that step")
	ErrChanged  = errors.New("growth: what was approved is not what is there")
	ErrSmall    = errors.New("growth: the audience is too small")
	ErrPlan     = errors.New("growth: the plan does not include it")
)

// FieldError is a refusal of one field, said to whoever wrote it.
type FieldError struct{ Field, Message string }

func (e *FieldError) Error() string { return e.Field + ": " + e.Message }

// Included says whether a plan has it: any that does not say otherwise.
func Included(f plans.Features) bool { return f.Growth == nil || *f.Growth }

// SetOptIn records or withdraws the yes of one person to the shop of the transaction.
func SetOptIn(ctx context.Context, tx pgx.Tx, accountID string, on bool) error {
	if !on {
		_, err := tx.Exec(ctx, `UPDATE shop_optin SET revoked_at = now() WHERE account_id = $1 AND revoked_at IS NULL`, accountID)
		return err
	}
	_, err := tx.Exec(ctx, `INSERT INTO shop_optin (tenant_id, account_id, notice_version)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2)
		ON CONFLICT (tenant_id, account_id) DO UPDATE SET notice_version = excluded.notice_version, granted_at = now(), revoked_at = NULL
		WHERE shop_optin.revoked_at IS NOT NULL`, accountID, NoticeVersion)
	return err
}

// ShopChoice is one shop the person knows and whether it may write.
type ShopChoice struct {
	Shop string `json:"shop"` // the address of the shop
	Name string `json:"name"`
	On   bool   `json:"on"`
}

// Choices lists the shops of the account.
func Choices(ctx context.Context, pool *pgxpool.Pool, accountID string) ([]ShopChoice, error) {
	rows, err := pool.Query(ctx, `SELECT t.id::text, t.slug, t.display_name FROM account_shop s JOIN tenant t ON t.id = s.tenant_id
		WHERE s.account_id = $1 ORDER BY t.display_name`, accountID)
	if err != nil {
		return nil, err
	}
	type shop struct{ ID, Slug, Name string }
	shops, err := pgx.CollectRows(rows, pgx.RowToStructByPos[shop])
	if err != nil {
		return nil, err
	}
	out := []ShopChoice{}
	for _, s := range shops {
		c := ShopChoice{Shop: s.Slug, Name: s.Name}
		if err := db.ReadTenant(ctx, pool, s.ID, func(tx pgx.Tx) error {
			return tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM shop_optin WHERE account_id = $1 AND revoked_at IS NULL)`, accountID).Scan(&c.On)
		}); err != nil {
			return nil, err
		}
		out = append(out, c)
	}
	return out, nil
}

// Choose sets the yes for one shop the account knows, named by its address.
func Choose(ctx context.Context, pool *pgxpool.Pool, accountID, slug string, on bool) error {
	var shop string
	err := pool.QueryRow(ctx, `SELECT t.id::text FROM account_shop s JOIN tenant t ON t.id = s.tenant_id WHERE s.account_id = $1 AND t.slug = $2`,
		accountID, slug).Scan(&shop)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	return db.WithTenant(ctx, pool, shop, func(tx pgx.Tx) error { return SetOptIn(ctx, tx, accountID, on) })
}

// members is who is in a segment today. It never leaves this package.
func members(ctx context.Context, tx pgx.Tx, segment string, now time.Time) ([]string, error) {
	rows, err := tx.Query(ctx, `SELECT x.account_id::text FROM shop_optin x
		LEFT JOIN LATERAL (SELECT count(*) AS n, max(o.created_at) AS last FROM customer_order o
		  JOIN customer_link l ON l.tenant_id = o.tenant_id AND l.id = o.link_id
		  WHERE l.account_id = x.account_id AND o.status = 'CONFIRMADO') h ON true
		WHERE x.revoked_at IS NULL AND CASE $1
		  WHEN 'ALL' THEN true WHEN 'NEW' THEN h.n = 1 WHEN 'REPEAT' THEN h.n >= 2
		  WHEN 'AWAY' THEN h.last < $2::timestamptz - make_interval(days => $3) ELSE false END
		ORDER BY 1`, segment, now, awayDays)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

// Size is how many a segment holds, as it may be told.
type Size struct {
	Segment string `json:"segment"`
	Label   string `json:"label"`
	Count   *int   `json:"count"` // nil when fewer than Smallest
	Shown   string `json:"shown"`
}

// Sizes tells every segment.
func Sizes(ctx context.Context, tx pgx.Tx, now time.Time) ([]Size, error) {
	out := []Size{}
	for _, s := range Segments {
		ids, err := members(ctx, tx, s.Code, now)
		if err != nil {
			return nil, err
		}
		size := Size{Segment: s.Code, Label: s.Label, Shown: fmt.Sprintf("menos de %d", Smallest)}
		if n := len(ids); n >= Smallest {
			size.Count, size.Shown = &n, fmt.Sprint(n)
		}
		out = append(out, size)
	}
	return out, nil
}

// Campaign is one message to one segment.
type Campaign struct {
	ID        string    `json:"id"`
	Segment   string    `json:"segment"`
	Subject   string    `json:"subject"`
	Body      string    `json:"body"`
	Status    string    `json:"status"`
	Digest    string    `json:"digest"`
	ExpiresAt time.Time `json:"expiresAt"`
	CreatedAt time.Time `json:"createdAt"`
	Queued    int       `json:"queued"`
	Sent      int       `json:"sent"`
	Skipped   int       `json:"skipped"`
	Failed    int       `json:"failed"`
	Left      int       `json:"left"` // who withdrew after receiving it
}

// Input is what is written to prepare one.
type Input struct {
	Segment, Subject, Body string
	Days                   int // how long it may still be sent, 1 to 30
}

// Check trims and refuses what a campaign may not carry.
func (in *Input) Check() error {
	if !slices.ContainsFunc(Segments, func(s struct{ Code, Label string }) bool { return s.Code == in.Segment }) {
		return &FieldError{"segment", "Escolha um público."}
	}
	for _, f := range []struct {
		name  string
		value *string
		max   int
	}{{"subject", &in.Subject, 80}, {"body", &in.Body, 600}} {
		v, ok := textguard.Plain(*f.value, f.max)
		switch {
		case v == "" || !ok:
			return &FieldError{f.name, fmt.Sprintf("Escreva até %d letras, sem marcação.", f.max)}
		case textguard.Contact(v):
			return &FieldError{f.name, "Não inclua endereço, telefone ou rede social: o link da loja vai junto."}
		case textguard.Health(v):
			return &FieldError{f.name, "Não fale de saúde, alergia ou restrição alimentar numa campanha."}
		}
		*f.value = v
	}
	if in.Days == 0 {
		in.Days = 7
	}
	if in.Days < 1 || in.Days > 30 {
		return &FieldError{"days", "A validade vai de 1 a 30 dias."}
	}
	return nil
}

func digest(segment, subject, body string) string {
	sum := sha256.Sum256([]byte(segment + "\x00" + subject + "\x00" + body))
	return hex.EncodeToString(sum[:])
}

// Draft writes one down. Nothing is queued.
func Draft(ctx context.Context, tx pgx.Tx, userID string, in Input, now time.Time) (string, error) {
	if err := in.Check(); err != nil {
		return "", err
	}
	var id string
	err := tx.QueryRow(ctx, `INSERT INTO campaign (tenant_id, segment, subject, body, digest, created_by, expires_at)
		VALUES (nullif(current_setting('app.tenant_id', true), '')::uuid, $1, $2, $3, $4, $5, $6) RETURNING id::text`,
		in.Segment, in.Subject, in.Body, digest(in.Segment, in.Subject, in.Body), userID, now.AddDate(0, 0, in.Days)).Scan(&id)
	return id, err
}

// Approve queues exactly what was shown: seen is the digest of the text the owner read.
func Approve(ctx context.Context, tx pgx.Tx, id, userID, seen string, now time.Time) error {
	var status, segment, sum string
	var expires time.Time
	err := tx.QueryRow(ctx, `SELECT status, segment, digest, expires_at FROM campaign WHERE id::text = $1 FOR UPDATE`, id).Scan(&status, &segment, &sum, &expires)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	switch {
	case status != "DRAFT" || !expires.After(now):
		return ErrState
	case seen != sum:
		return ErrChanged
	}
	ids, err := members(ctx, tx, segment, now)
	if err != nil {
		return err
	}
	if len(ids) < Smallest {
		return ErrSmall
	}
	if _, err := tx.Exec(ctx, `INSERT INTO campaign_delivery (tenant_id, campaign_id, account_id)
		SELECT nullif(current_setting('app.tenant_id', true), '')::uuid, $1, x::uuid FROM unnest($2::text[]) x ON CONFLICT DO NOTHING`, id, ids); err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `UPDATE campaign SET status = 'APPROVED', approved_by = $2, approved_at = $3 WHERE id::text = $1`, id, userID, now)
	return err
}

// Moves of an approved campaign.
var moves = map[string]struct {
	from []string
	to   string
}{
	"pause":  {[]string{"APPROVED"}, "PAUSED"},
	"resume": {[]string{"PAUSED"}, "APPROVED"},
	"cancel": {[]string{"DRAFT", "APPROVED", "PAUSED"}, "CANCELLED"},
}

// Move pauses, resumes or cancels.
func Move(ctx context.Context, tx pgx.Tx, id, action string) error {
	m, ok := moves[action]
	if !ok {
		return ErrNotFound
	}
	tag, err := tx.Exec(ctx, `UPDATE campaign SET status = $2 WHERE id::text = $1 AND status = ANY($3)`, id, m.to, m.from)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrState
	}
	return err
}

// List is what the shop sees of its campaigns: texts and counts, never who.
func List(ctx context.Context, tx pgx.Tx) ([]Campaign, error) {
	rows, err := tx.Query(ctx, `SELECT c.id::text, c.segment, c.subject, c.body, c.status, c.digest, c.expires_at, c.created_at,
		  count(d.id) FILTER (WHERE d.status = 'PENDING'), count(d.id) FILTER (WHERE d.status = 'SENT'),
		  count(d.id) FILTER (WHERE d.status = 'SKIPPED'), count(d.id) FILTER (WHERE d.status = 'FAILED'),
		  count(d.id) FILTER (WHERE d.status = 'SENT' AND x.revoked_at > d.done_at)
		FROM campaign c LEFT JOIN campaign_delivery d ON d.campaign_id = c.id
		  LEFT JOIN shop_optin x ON x.account_id = d.account_id
		GROUP BY c.id ORDER BY c.created_at DESC LIMIT 50`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Campaign])
}

func hashToken(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}

// Leaving says which shop a way out is of.
func Leaving(ctx context.Context, pool *pgxpool.Pool, token string) (shop, name, accountID string, err error) {
	err = pool.QueryRow(ctx, `SELECT t.id::text, t.display_name, k.account_id::text FROM optin_token k JOIN tenant t ON t.id = k.tenant_id
		WHERE k.token_hash = $1`, hashToken(token)).Scan(&shop, &name, &accountID)
	if errors.Is(err, pgx.ErrNoRows) {
		err = ErrNotFound
	}
	return
}

// Leave withdraws the yes by the way out sent with a message. It asks no sign in.
func Leave(ctx context.Context, pool *pgxpool.Pool, token string) error {
	shop, _, accountID, err := Leaving(ctx, pool, token)
	if err != nil {
		return err
	}
	return db.WithTenant(ctx, pool, shop, func(tx pgx.Tx) error { return SetOptIn(ctx, tx, accountID, false) })
}

// Dispatch hands the queued deliveries to the simulator: one file each, named by the delivery, so that doing it
// again writes nothing new. Without a folder nothing leaves the queue. Every condition is looked at again at the
// moment: the switch, the plan, the shop, the campaign, the yes and the quiet time.
func Dispatch(ctx context.Context, pool *pgxpool.Pool, dir, origin string, now time.Time) (sent int, err error) {
	if !feature.On(ctx, pool, feature.Growth) || dir == "" {
		return 0, nil
	}
	rows, err := pool.Query(ctx, `SELECT id::text, slug FROM tenant WHERE status = 'ATIVA'`)
	if err != nil {
		return 0, err
	}
	type shop struct{ ID, Slug string }
	shops, err := pgx.CollectRows(rows, pgx.RowToStructByPos[shop])
	if err != nil {
		return 0, err
	}
	for _, s := range shops {
		current, err := plans.Of(ctx, pool, s.ID)
		if err != nil && !errors.Is(err, pgx.ErrNoRows) {
			return sent, err
		}
		if err == nil && !current.Includes(Included) {
			continue
		}
		n, err := dispatchShop(ctx, pool, s.ID, s.Slug, dir, origin, now)
		sent += n
		if err != nil {
			return sent, err
		}
	}
	return sent, nil
}

func dispatchShop(ctx context.Context, pool *pgxpool.Pool, shop, slug, dir, origin string, now time.Time) (sent int, err error) {
	err = db.WithTenant(ctx, pool, shop, func(tx pgx.Tx) error {
		if _, err := tx.Exec(ctx, `UPDATE campaign SET status = 'EXPIRED' WHERE status IN ('DRAFT', 'APPROVED', 'PAUSED') AND expires_at <= $1`, now); err != nil {
			return err
		}
		rows, err := tx.Query(ctx, `SELECT d.id::text, d.account_id::text, c.subject, c.body,
			  EXISTS (SELECT 1 FROM shop_optin x WHERE x.account_id = d.account_id AND x.revoked_at IS NULL)
			  AND NOT EXISTS (SELECT 1 FROM campaign_delivery e WHERE e.account_id = d.account_id AND e.status = 'SENT' AND e.done_at > $1)
			FROM campaign_delivery d JOIN campaign c ON c.id = d.campaign_id
			WHERE d.status = 'PENDING' AND c.status = 'APPROVED' ORDER BY c.approved_at, d.id LIMIT 100 FOR UPDATE OF d SKIP LOCKED`, now.Add(-quiet))
		if err != nil {
			return err
		}
		type delivery struct {
			ID, Account, Subject, Body string
			May                        bool
		}
		list, err := pgx.CollectRows(rows, pgx.RowToStructByPos[delivery])
		if err != nil {
			return err
		}
		told := map[string]bool{}
		for _, d := range list {
			status := "SKIPPED"
			if d.May && !told[d.Account] {
				told[d.Account] = true
				status = "SENT"
				raw := make([]byte, 24)
				rand.Read(raw)
				token := base64.RawURLEncoding.EncodeToString(raw)
				text := fmt.Sprintf("SIMULAÇÃO: nenhuma mensagem foi enviada.\nPara: conta %s\nAssunto: %s\n\n%s\n\nLoja: %s/loja/%s\nNão quero mais: %s/encontre/sair/%s\n",
					d.Account, d.Subject, d.Body, origin, slug, origin, token)
				wrote, err := write(filepath.Join(dir, d.ID+".txt"), text)
				switch {
				case err != nil:
					if _, err := tx.Exec(ctx, `UPDATE campaign_delivery SET attempts = attempts + 1,
						status = CASE WHEN attempts + 1 >= $2 THEN 'FAILED' ELSE 'PENDING' END WHERE id::text = $1`, d.ID, attempts); err != nil {
						return err
					}
					continue
				case wrote:
					if _, err := tx.Exec(ctx, `INSERT INTO optin_token (token_hash, tenant_id, account_id) VALUES ($1, $2, $3)`, hashToken(token), shop, d.Account); err != nil {
						return err
					}
				}
				sent++
			}
			if _, err := tx.Exec(ctx, `UPDATE campaign_delivery SET status = $2, done_at = $3 WHERE id::text = $1`, d.ID, status, now); err != nil {
				return err
			}
		}
		_, err = tx.Exec(ctx, `UPDATE campaign c SET status = 'DONE' WHERE status = 'APPROVED'
			AND NOT EXISTS (SELECT 1 FROM campaign_delivery d WHERE d.campaign_id = c.id AND d.status = 'PENDING')`)
		return err
	})
	return sent, err
}

// write creates the file once; false when it was already there.
func write(path, text string) (bool, error) {
	f, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if errors.Is(err, os.ErrExist) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	_, err = f.WriteString(text)
	return err == nil, errors.Join(err, f.Close())
}

// Run dispatches every minute.
func Run(ctx context.Context, pool *pgxpool.Pool, dir, origin string, log *slog.Logger) {
	for {
		if _, err := Dispatch(ctx, pool, dir, origin, time.Now()); err != nil && ctx.Err() == nil {
			log.Error("campaigns", "error", err)
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(time.Minute):
		}
	}
}
