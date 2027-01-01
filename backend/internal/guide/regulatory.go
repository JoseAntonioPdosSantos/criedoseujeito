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

// A change of guidance (decision 0069): an author writes the analysis, a technical reviewer who is another person
// approves it after the impact was simulated, a publisher applies it, and it can be taken back. Applied, it only
// asks the shops to look at their declarations again: nothing of a shop is ever changed.

// Change is one of them.
type Change struct {
	ID          string          `json:"id"`
	ItemID      *string         `json:"itemId"`
	Title       string          `json:"title"`
	Analysis    string          `json:"analysis"`
	Notice      string          `json:"notice"`
	Allergens   []string        `json:"allergens"`
	Impact      json.RawMessage `json:"impact"`
	Status      string          `json:"status"`
	Version     int             `json:"version"`
	ProposedBy  string          `json:"proposedBy"`
	ApprovedBy  *string         `json:"approvedBy"`
	CreatedAt   time.Time       `json:"createdAt"`
	ActivatedAt *time.Time      `json:"activatedAt"`
}

const changeColumns = `id::text, item_id::text, title, analysis, notice, allergens, impact, status, version, proposed_by::text, approved_by::text,
	created_at, activated_at`

// Changes lists them, the newest first.
func Changes(ctx context.Context, tx pgx.Tx) ([]Change, error) {
	rows, err := tx.Query(ctx, `SELECT `+changeColumns+` FROM regulatory_change ORDER BY created_at DESC LIMIT 100`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Change])
}

// ActiveNotices are what the shops are asked to look at.
func ActiveNotices(ctx context.Context, tx pgx.Tx) ([]string, error) {
	rows, err := tx.Query(ctx, `SELECT notice FROM regulatory_change WHERE status = 'ACTIVE' ORDER BY activated_at DESC LIMIT 10`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

// Propose writes a draft.
func (a Actor) Propose(ctx context.Context, tx pgx.Tx, c Change, known []string) (string, error) {
	if !a.Has(Author) {
		return "", ErrForbidden
	}
	var err error
	if c.Title, err = plain("title", c.Title, 200); err != nil {
		return "", err
	}
	if c.Analysis, err = plain("analysis", c.Analysis, 4000); err != nil {
		return "", err
	}
	if c.Notice, err = plain("notice", c.Notice, 500); err != nil {
		return "", err
	}
	if strings.TrimSpace(c.Title) == "" || strings.TrimSpace(c.Analysis) == "" || strings.TrimSpace(c.Notice) == "" {
		return "", bad("title", "Preencha título, análise e aviso às lojas.")
	}
	if c.Allergens == nil {
		c.Allergens = []string{}
	}
	for _, x := range c.Allergens {
		if !slices.Contains(known, x) {
			return "", bad("allergens", "Alergênico fora da lista.")
		}
	}
	// What came out of the monitor goes on only after a person confirmed the dossier of that very version.
	if item := deref(c.ItemID); item != "" {
		var confirmed bool
		if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM guide_dossier WHERE item_id::text = $1 AND status = 'CONFIRMED')`, item).Scan(&confirmed); err != nil {
			return "", err
		}
		if !confirmed {
			return "", &StateError{"Confirme o dossiê desta observação antes de propor a mudança."}
		}
	}
	var id string
	err = tx.QueryRow(ctx, `INSERT INTO regulatory_change (item_id, title, analysis, notice, allergens, proposed_by)
		VALUES (nullif($1, '')::uuid, $2, $3, $4, $5, $6) RETURNING id::text`, deref(c.ItemID), c.Title, c.Analysis, c.Notice, c.Allergens, a.ID).Scan(&id)
	if err != nil {
		return "", err
	}
	return id, a.audit(ctx, tx, "REGULATORY_PROPOSE", id, nil)
}

func deref(s *string) string {
	if s == nil {
		return ""
	}
	return *s
}

// Moves of a change: from, to and who may.
var moves = map[string]struct {
	from, to, role string
}{
	"approve":  {"DRAFT", "APPROVED", ReviewerTechnical},
	"reject":   {"DRAFT", "REJECTED", ReviewerTechnical},
	"activate": {"APPROVED", "ACTIVE", Publisher},
	"rollback": {"ACTIVE", "ROLLED_BACK", Publisher},
}

// Move takes a change one step, once: version is the one that was read.
func (a Actor) Move(ctx context.Context, tx pgx.Tx, id, action string, version int) error {
	m, ok := moves[action]
	if !ok {
		return ErrNotFound
	}
	if !a.Has(m.role) {
		return ErrForbidden
	}
	var status, proposed, approved string
	var current int
	var simulated, outdated bool
	err := tx.QueryRow(ctx, `SELECT c.status, c.version, c.proposed_by::text, coalesce(c.approved_by::text, ''), c.impact <> '{}',
			EXISTS (SELECT 1 FROM guide_monitor_item i JOIN guide_monitor_item n ON n.url = i.url AND n.version > i.version WHERE i.id = c.item_id)
		FROM regulatory_change c WHERE c.id::text = $1 FOR UPDATE OF c`, id).
		Scan(&status, &current, &proposed, &approved, &simulated, &outdated)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	switch {
	case current != version:
		return ErrChanged
	case status != m.from:
		return &StateError{"Esta mudança não está na etapa certa."}
	case action == "approve" && proposed == a.ID:
		return &StateError{"Quem propôs não aprova."}
	case action == "activate" && (a.ID == proposed || a.ID == approved):
		return &StateError{"Quem propôs ou aprovou não aplica."}
	case (action == "approve" || action == "activate") && outdated:
		return &StateError{"A fonte mudou depois desta proposta. Revise o dossiê novo e proponha de novo."}
	case action == "approve" && !simulated:
		return &StateError{"Simule o impacto antes de aprovar."}
	}
	_, err = tx.Exec(ctx, `UPDATE regulatory_change SET status = $2, version = version + 1,
		approved_by = CASE WHEN $3 THEN $4::uuid ELSE approved_by END, activated_at = CASE WHEN $2 = 'ACTIVE' THEN now() ELSE activated_at END
		WHERE id::text = $1`, id, m.to, action == "approve", a.ID)
	if err != nil {
		return err
	}
	return a.audit(ctx, tx, "REGULATORY_"+strings.ToUpper(action), id, map[string]any{"from": status, "to": m.to})
}

// SetImpact keeps what a simulation found.
func (a Actor) SetImpact(ctx context.Context, tx pgx.Tx, id string, impact map[string]int) error {
	if !a.Has(Author, ReviewerTechnical) {
		return ErrForbidden
	}
	raw, err := json.Marshal(impact)
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE regulatory_change SET impact = $2, version = version + 1 WHERE id::text = $1 AND status = 'DRAFT'`, id, raw)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNotFound
	}
	return err
}
