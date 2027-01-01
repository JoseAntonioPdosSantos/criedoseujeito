package guide

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
)

// What a shop reads. Every function runs in the shop's own transaction (db.WithTenant): what is published is the
// platform's, what was read or said is the shop's.

// SnoozeFor is how long "later" puts a card aside.
const SnoozeFor = 7 * 24 * time.Hour

// Live is a published version that may be shown today.
type Live struct {
	TopicID     string
	Slug        string
	Version     int
	PublishedOn string
	Content     Content
}

// Feed returns what may be shown now: published, not past its review date, and with every source still verified
// and active. Drafts, reviews and authors are never read here.
func Feed(ctx context.Context, tx pgx.Tx, today string) ([]Live, error) {
	rows, err := tx.Query(ctx, `
		SELECT t.id::text, t.slug, v.version, to_char(v.published_at AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD'), v.content
		FROM guide_version v JOIN guide_topic t ON t.id = v.topic_id WHERE v.state = 'PUBLISHED' ORDER BY t.created_at, t.slug`)
	if err != nil {
		return nil, err
	}
	all, err := pgx.CollectRows(rows, func(row pgx.CollectableRow) (Live, error) {
		var l Live
		var raw []byte
		if err := row.Scan(&l.TopicID, &l.Slug, &l.Version, &l.PublishedOn, &raw); err != nil {
			return l, err
		}
		return l, json.Unmarshal(raw, &l.Content)
	})
	if err != nil {
		return nil, err
	}
	rows, err = tx.Query(ctx, `SELECT id::text FROM guide_source WHERE verification = 'VERIFIED' AND status = 'ACTIVE'`)
	if err != nil {
		return nil, err
	}
	good, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		return nil, err
	}
	return slices.DeleteFunc(all, func(l Live) bool {
		return l.Content.ReviewBy < today || slices.ContainsFunc(l.Content.SourceIDs(), func(id string) bool { return !slices.Contains(good, id) })
	}), nil
}

// ReadProfile returns what the shop said, "NAO_SEI" where it said nothing.
func ReadProfile(ctx context.Context, tx pgx.Tx) (Profile, bool, error) {
	p := Profile{Activity: "NAO_SEI", Packaging: "NAO_SEI"}
	err := tx.QueryRow(ctx, `SELECT activity, packaging, uf, city FROM guide_profile`).Scan(&p.Activity, &p.Packaging, &p.UF, &p.City)
	if errors.Is(err, pgx.ErrNoRows) {
		return p, false, nil
	}
	return p, err == nil, err
}

func SaveProfile(ctx context.Context, tx pgx.Tx, p Profile) error {
	_, err := tx.Exec(ctx, `INSERT INTO guide_profile (tenant_id, activity, packaging, uf, city)
		VALUES (current_setting('app.tenant_id')::uuid, $1, $2, $3, $4)
		ON CONFLICT (tenant_id) DO UPDATE SET activity = $1, packaging = $2, uf = $3, city = $4, updated_at = now()`, p.Activity, p.Packaging, p.UF, p.City)
	return err
}

// Mark is what a person did with an item.
type Mark struct {
	ReadVersion, Dismissed, SnoozedVersion int
	SnoozedUntil                           time.Time
}

// Aside says whether the item is to stay quiet in this version.
func (m Mark) Aside(version int, now time.Time) bool {
	return m.Dismissed >= version || (m.SnoozedVersion >= version && now.Before(m.SnoozedUntil))
}

func Marks(ctx context.Context, tx pgx.Tx, userID string) (map[string]Mark, error) {
	rows, err := tx.Query(ctx, `SELECT item, coalesce(read_version, 0), coalesce(dismissed, 0), coalesce(snoozed_version, 0), coalesce(snoozed_until, 'epoch')
		FROM guide_progress WHERE user_id = $1`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]Mark{}
	for rows.Next() {
		var item string
		var m Mark
		if err := rows.Scan(&item, &m.ReadVersion, &m.Dismissed, &m.SnoozedVersion, &m.SnoozedUntil); err != nil {
			return nil, err
		}
		out[item] = m
	}
	return out, rows.Err()
}

// Do records an educational act. It changes nothing of the catalog, of the allergens or of any rule.
func Do(ctx context.Context, tx pgx.Tx, userID, item, action string, version int) error {
	set := map[string]string{
		"read":    `read_version = $3, read_at = now()`,
		"unread":  `read_version = NULL, read_at = NULL`,
		"dismiss": `dismissed = $3`,
		"snooze":  `snoozed_version = $3, snoozed_until = $4`,
		"reopen":  `dismissed = NULL, snoozed_version = NULL, snoozed_until = NULL`,
	}[action]
	if set == "" {
		return bad("action", "Ação desconhecida.")
	}
	if _, err := tx.Exec(ctx, `INSERT INTO guide_progress (tenant_id, user_id, item) VALUES (current_setting('app.tenant_id')::uuid, $1, $2)
		ON CONFLICT (tenant_id, user_id, item) DO NOTHING`, userID, item); err != nil {
		return err
	}
	args := []any{userID, item}
	if strings.Contains(set, "$3") {
		args = append(args, version)
	}
	if strings.Contains(set, "$4") {
		args = append(args, time.Now().Add(SnoozeFor))
	}
	_, err := tx.Exec(ctx, `UPDATE guide_progress SET `+set+` WHERE user_id = $1 AND item = $2`, args...)
	return err
}

// Count adds one to a day's total of a topic, tied to nobody.
func Count(ctx context.Context, tx pgx.Tx, topicID, event, today string) error {
	_, err := tx.Exec(ctx, `INSERT INTO guide_stat (topic_id, day, event) VALUES ($1::uuid, $2::date, $3)
		ON CONFLICT (topic_id, day, event) DO UPDATE SET n = guide_stat.n + 1`, topicID, today, event)
	return err
}

// Report keeps what a shop said of a version, without what looks like someone's data.
func Report(ctx context.Context, tx pgx.Tx, topicID string, version int, kind, comment string) error {
	if kind != "USEFUL" && kind != "NOT_USEFUL" && kind != "OUTDATED" {
		return bad("kind", "Escolha uma opção.")
	}
	comment, err := plain("comment", comment, 500)
	if err != nil {
		return err
	}
	if comment = Redact(comment); len([]rune(comment)) > 500 {
		comment = string([]rune(comment)[:500])
	}
	_, err = tx.Exec(ctx, `INSERT INTO guide_feedback (tenant_id, topic_id, version, kind, comment)
		VALUES (current_setting('app.tenant_id')::uuid, $1::uuid, $2, $3, $4)`, topicID, version, kind, comment)
	return err
}

// Gone is a topic that was once published: its version and whether it was withdrawn.
func Gone(ctx context.Context, tx pgx.Tx, slug string) (version int, withdrawn bool, err error) {
	err = tx.QueryRow(ctx, `SELECT v.version, v.state = 'WITHDRAWN' FROM guide_version v JOIN guide_topic t ON t.id = v.topic_id
		WHERE t.slug = $1 AND v.published_at IS NOT NULL ORDER BY v.version DESC LIMIT 1`, slug).Scan(&version, &withdrawn)
	if errors.Is(err, pgx.ErrNoRows) {
		return 0, false, ErrNotFound
	}
	return version, withdrawn, err
}

// Matches says whether a search finds the content, accents and case aside.
func (c Content) Matches(q string) bool {
	all := []string{c.Title, c.Question, c.Summary, c.Context, c.Todo, c.Reason}
	for _, claim := range c.Claims {
		all = append(all, claim.Text)
	}
	return strings.Contains(fold(strings.Join(all, " ")), fold(q))
}
