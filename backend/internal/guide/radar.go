package guide

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
)

// The Radar of the curation (decision 0079): what each source was read of, what was observed and the dossier the
// system drafted, which only a person with a reviewer's role decides.

// RadarSource is a source meant to be followed. Without a success it was never covered.
type RadarSource struct {
	Code          string     `json:"code"`
	Name          string     `json:"name"`
	Jurisdiction  string     `json:"jurisdiction"`
	URL           string     `json:"url"`
	LastAttemptAt *time.Time `json:"lastAttemptAt"`
	LastSuccessAt *time.Time `json:"lastSuccessAt"`
	LastError     string     `json:"lastError"`
}

// RadarRun is one reading.
type RadarRun struct {
	At      time.Time `json:"at"`
	OK      bool      `json:"ok"`
	Partial bool      `json:"partial"`
	Found   int       `json:"found"`
	Note    string    `json:"note"`
}

// Occurrence is a version observed and, once the system studied it, its dossier.
type Occurrence struct {
	ItemID      string          `json:"itemId"`
	URL         string          `json:"url"`
	Title       string          `json:"title"`
	Version     int             `json:"version"`
	Kind        string          `json:"kind"`
	Source      string          `json:"source"`
	PublishedOn *string         `json:"publishedOn"`
	ObservedAt  time.Time       `json:"observedAt"`
	ID          *string         `json:"dossierId"`
	Facts       json.RawMessage `json:"facts"`
	Priority    string          `json:"priority"`
	Reasons     []string        `json:"reasons"`
	Status      string          `json:"status"`
	Note        string          `json:"note"`
	Revision    int             `json:"revision"`
}

// Radar is the whole screen.
type Radar struct {
	Sources     []RadarSource `json:"sources"`
	Runs        []RadarRun    `json:"runs"`
	Occurrences []Occurrence  `json:"occurrences"`
}

func list[T any](ctx context.Context, tx pgx.Tx, query string) ([]T, error) {
	rows, err := tx.Query(ctx, query)
	if err != nil {
		return nil, err
	}
	out, err := pgx.CollectRows(rows, pgx.RowToStructByPos[T])
	if out == nil {
		out = []T{}
	}
	return out, err
}

// ReadRadar reads it: what waits for a decision first, the most urgent on top.
func ReadRadar(ctx context.Context, tx pgx.Tx) (out Radar, err error) {
	if out.Sources, err = list[RadarSource](ctx, tx, `SELECT code, name, jurisdiction, url, last_attempt_at, last_success_at, last_error
		FROM guide_monitor_source ORDER BY code`); err != nil {
		return out, err
	}
	if out.Runs, err = list[RadarRun](ctx, tx, `SELECT at, ok, partial, found, note FROM guide_monitor_run ORDER BY id DESC LIMIT 10`); err != nil {
		return out, err
	}
	out.Occurrences, err = list[Occurrence](ctx, tx, `SELECT i.id::text, i.url, i.title, i.version, i.kind, coalesce(i.source, ''),
			to_char(i.published_on, 'YYYY-MM-DD'), i.observed_at, d.id::text, coalesce(d.facts, '{}'), coalesce(d.priority, ''),
			coalesce(d.reasons, '{}'), coalesce(d.status, ''), coalesce(d.note, ''), coalesce(d.version, 0)
		FROM guide_monitor_item i LEFT JOIN guide_dossier d ON d.item_id = i.id
		ORDER BY (coalesce(d.status, 'DRAFT') IN ('DRAFT', 'RETURNED')) DESC,
			array_position(ARRAY['HIGH', 'MEDIUM', 'LOW'], d.priority), i.observed_at DESC LIMIT 100`)
	return out, err
}

var decisions = map[string]string{"confirm": "CONFIRMED", "return": "RETURNED", "dismiss": "DISMISSED"}

// Decide records what a reviewer made of a dossier, once: revision is the one that was read. Confirming says the
// observation is real and worth a proposal; it approves and publishes nothing.
func (a Actor) Decide(ctx context.Context, tx pgx.Tx, id, decision string, revision int, note string) error {
	to, ok := decisions[decision]
	if !ok {
		return ErrNotFound
	}
	if !a.Has(ReviewerLegal, ReviewerTechnical) {
		return ErrForbidden
	}
	note, err := plain("note", note, 1000)
	if err != nil {
		return err
	}
	if note == "" && to != "CONFIRMED" {
		return bad("note", "Diga o motivo.")
	}
	var status, item string
	var current int
	err = tx.QueryRow(ctx, `SELECT status, version, item_id::text FROM guide_dossier WHERE id::text = $1 FOR UPDATE`, id).Scan(&status, &current, &item)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if current != revision {
		return ErrChanged
	}
	if !slices.Contains([]string{"DRAFT", "RETURNED"}, status) {
		return &StateError{"Este dossiê já foi decidido."}
	}
	if _, err := tx.Exec(ctx, `UPDATE guide_dossier SET status = $2, note = $3, version = version + 1, decided_by = $4, decided_at = now()
		WHERE id::text = $1`, id, to, note, a.ID); err != nil {
		return err
	}
	if to != "RETURNED" {
		seen := map[string]string{"CONFIRMED": "REVIEWED", "DISMISSED": "DISMISSED"}[to]
		if _, err := tx.Exec(ctx, `UPDATE guide_monitor_item SET status = $2, reviewed_by = $3, reviewed_at = now() WHERE id::text = $1`,
			item, seen, a.ID); err != nil {
			return err
		}
	}
	return a.audit(ctx, tx, "RADAR_"+to, id, map[string]any{"from": status, "item": item})
}
