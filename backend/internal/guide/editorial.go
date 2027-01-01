package guide

import (
	"context"
	"encoding/json"
	"errors"
	"regexp"
	"slices"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

// The curation. Every function here runs in the platform role (db.PlatformTx) and is told who acts: it is the one
// place that decides who may write, review and publish.

// Editorial roles.
const (
	Author            = "AUTHOR"
	ReviewerLegal     = "REVIEWER_LEGAL"
	ReviewerTechnical = "REVIEWER_TECHNICAL"
	Publisher         = "PUBLISHER"
)

var Roles = []string{Author, ReviewerLegal, ReviewerTechnical, Publisher}

var (
	ErrForbidden = errors.New("guide: this person may not do that")
	ErrNotFound  = errors.New("guide: not found")
	ErrChanged   = errors.New("guide: changed elsewhere")
)

// StateError is a move the workflow does not allow, said to whoever tried it.
type StateError struct{ Message string }

func (e *StateError) Error() string { return "guide: " + e.Message }

// Actor is who is acting: the platform profile (VIEWER, ANALYST or ADMIN) and the editorial roles granted.
type Actor struct {
	ID        string
	Profile   string
	Roles     []string
	RequestID string
}

// Who reads the actor.
func Who(ctx context.Context, tx pgx.Tx, userID, requestID string) (Actor, error) {
	a := Actor{ID: userID, RequestID: requestID}
	if err := tx.QueryRow(ctx, `SELECT role FROM platform_admin WHERE user_id = $1`, userID).Scan(&a.Profile); err != nil {
		return a, err
	}
	rows, err := tx.Query(ctx, `SELECT role FROM guide_role WHERE user_id = $1 ORDER BY role`, userID)
	if err != nil {
		return a, err
	}
	a.Roles, err = pgx.CollectRows(rows, pgx.RowTo[string])
	return a, err
}

// Has says whether the actor may act in one of these roles. The read-only profile writes nothing, whatever was
// granted to it.
func (a Actor) Has(roles ...string) bool {
	return a.Profile != "VIEWER" && slices.ContainsFunc(roles, func(r string) bool { return slices.Contains(a.Roles, r) })
}

func (a Actor) audit(ctx context.Context, tx pgx.Tx, action, subject string, detail map[string]any) error {
	raw, err := json.Marshal(detail)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO platform_audit_log (admin_id, action, subject, detail, request_id) VALUES ($1, $2, $3, $4, $5)`,
		a.ID, action, subject, raw, a.RequestID)
	return err
}

// SetRoles replaces the editorial roles of someone who already administers the platform. Only ADMIN grants.
func (a Actor) SetRoles(ctx context.Context, tx pgx.Tx, userID string, roles []string) error {
	if a.Profile != "ADMIN" {
		return ErrForbidden
	}
	// Segregation does not hold if someone can widen their own part in it: another administrator grants.
	if userID == a.ID {
		return &StateError{"Ninguém atribui função editorial a si mesmo. Peça a outro administrador."}
	}
	roles, err := subset("roles", roles, Roles)
	if err != nil {
		return err
	}
	var profile string
	if err := tx.QueryRow(ctx, `SELECT role FROM platform_admin WHERE user_id = $1`, userID).Scan(&profile); errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	} else if err != nil {
		return err
	}
	if profile == "VIEWER" && len(roles) > 0 {
		return &StateError{"O perfil de leitura não recebe função editorial."}
	}
	if _, err := tx.Exec(ctx, `DELETE FROM guide_role WHERE user_id = $1`, userID); err != nil {
		return err
	}
	for _, role := range roles {
		if _, err := tx.Exec(ctx, `INSERT INTO guide_role (user_id, role, granted_by) VALUES ($1, $2, $3)`, userID, role, a.ID); err != nil {
			return err
		}
	}
	return a.audit(ctx, tx, "GUIDE_ROLES", userID, map[string]any{"roles": roles})
}

const sourceColumns = `id::text, authority, title, doc_ref, url, sphere, uf, city, nature, coalesce(published_on::text, ''), edition,
	verification, status, coalesce(checked_on::text, ''), evidence`

func scanSource(row pgx.CollectableRow) (Source, error) {
	var s Source
	err := row.Scan(&s.ID, &s.Authority, &s.Title, &s.DocRef, &s.URL, &s.Sphere, &s.UF, &s.City, &s.Nature, &s.PublishedOn, &s.Edition,
		&s.Verification, &s.Status, &s.CheckedOn, &s.Evidence)
	return s, err
}

// Sources lists the catalog of sources, or those of these ids.
func Sources(ctx context.Context, tx pgx.Tx, ids []string) ([]Source, error) {
	rows, err := tx.Query(ctx, `SELECT `+sourceColumns+` FROM guide_source WHERE $1::text[] IS NULL OR id::text = ANY($1) ORDER BY created_at, id LIMIT 500`, ids)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, scanSource)
}

// AddSource records a document, still to be verified.
func (a Actor) AddSource(ctx context.Context, tx pgx.Tx, s Source) (string, error) {
	if !a.Has(Author, ReviewerLegal, ReviewerTechnical) {
		return "", ErrForbidden
	}
	s, err := CleanSource(s)
	if err != nil {
		return "", err
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO guide_source (authority, title, doc_ref, url, sphere, uf, city, nature, published_on, edition, created_by)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, nullif($9, '')::date, $10, $11) RETURNING id::text`,
		s.Authority, s.Title, s.DocRef, s.URL, s.Sphere, s.UF, s.City, s.Nature, s.PublishedOn, s.Edition, a.ID).Scan(&id); err != nil {
		return "", err
	}
	return id, a.audit(ctx, tx, "GUIDE_SOURCE_ADD", id, map[string]any{"url": s.URL})
}

// CheckSource records what a person found when looking at the official document. A source that stops being
// verified or active hides at once every published version that leans on it.
func (a Actor) CheckSource(ctx context.Context, tx pgx.Tx, id, verification, status, evidence string) error {
	if !a.Has(ReviewerLegal, ReviewerTechnical) {
		return ErrForbidden
	}
	if !slices.Contains([]string{"PENDING", "VERIFIED", "UNCERTAIN"}, verification) || !slices.Contains([]string{"ACTIVE", "BROKEN", "SUPERSEDED"}, status) {
		return bad("verification", "Informe a situação da fonte.")
	}
	evidence, err := plain("evidence", evidence, 500)
	if err != nil {
		return err
	}
	if verification == "VERIFIED" && len([]rune(evidence)) < 10 {
		return bad("evidence", "Diga o que foi conferido e onde.")
	}
	tag, err := tx.Exec(ctx, `UPDATE guide_source SET verification = $2, status = $3, evidence = $4, checked_on = current_date, checked_by = $5 WHERE id::text = $1`,
		id, verification, status, evidence, a.ID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return a.audit(ctx, tx, "GUIDE_SOURCE_CHECK", id, map[string]any{"verification": verification, "status": status})
}

var slugShape = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)

// Create starts a topic with a draft.
func (a Actor) Create(ctx context.Context, tx pgx.Tx, slug string, c Content) (string, error) {
	if !a.Has(Author) {
		return "", ErrForbidden
	}
	if len(slug) > 60 || !slugShape.MatchString(slug) {
		return "", bad("slug", "Use letras minúsculas, números e hífen.")
	}
	c, err := c.Clean()
	if err != nil {
		return "", err
	}
	raw, err := json.Marshal(c)
	if err != nil {
		return "", err
	}
	var id string
	err = tx.QueryRow(ctx, `INSERT INTO guide_topic (slug, created_by) VALUES ($1, $2) RETURNING id::text`, slug, a.ID).Scan(&id)
	if pg := (*pgconn.PgError)(nil); errors.As(err, &pg) && pg.Code == "23505" {
		return "", bad("slug", "Já existe um tópico com esse identificador.")
	}
	if err != nil {
		return "", err
	}
	if _, err := tx.Exec(ctx, `INSERT INTO guide_draft (topic_id, content, authors, updated_by) VALUES ($1::uuid, $2, ARRAY[$3::uuid], $3::uuid)`, id, raw, a.ID); err != nil {
		return "", err
	}
	return id, a.audit(ctx, tx, "GUIDE_CREATE", id, map[string]any{"slug": slug})
}

// lockTopic holds a topic for the transaction, so two moves never cross.
func lockTopic(ctx context.Context, tx pgx.Tx, id string) error {
	var revision int
	err := tx.QueryRow(ctx, `SELECT revision FROM guide_draft WHERE topic_id::text = $1 FOR UPDATE`, id).Scan(&revision)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	return err
}

// SaveDraft changes the draft read at this revision. A version waiting for review or publication is set aside:
// what was approved is no longer what is written.
func (a Actor) SaveDraft(ctx context.Context, tx pgx.Tx, topicID string, revision int, c Content) error {
	if !a.Has(Author) {
		return ErrForbidden
	}
	c, err := c.Clean()
	if err != nil {
		return err
	}
	raw, err := json.Marshal(c)
	if err != nil {
		return err
	}
	if err := lockTopic(ctx, tx, topicID); err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE guide_draft SET content = $3, revision = revision + 1, updated_by = $4::uuid, updated_at = now(),
		authors = CASE WHEN $4::uuid = ANY(authors) THEN authors ELSE array_append(authors, $4::uuid) END
		WHERE topic_id::text = $1 AND revision = $2`, topicID, revision, raw, a.ID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrChanged
	}
	if _, err := tx.Exec(ctx, `UPDATE guide_version SET state = 'ARCHIVED', closed_at = now(), closed_by = $2, close_reason = 'Rascunho alterado'
		WHERE topic_id::text = $1 AND state IN ('IN_REVIEW', 'APPROVED')`, topicID, a.ID); err != nil {
		return err
	}
	return a.audit(ctx, tx, "GUIDE_DRAFT", topicID, map[string]any{"revision": revision + 1})
}

// version makes a new version in review from a content, copying the sources as they are now.
func (a Actor) version(ctx context.Context, tx pgx.Tx, topicID string, c Content, authors []string, restoredFrom *int, today string, checked bool) (string, error) {
	var number int
	var open, published bool
	if err := tx.QueryRow(ctx, `SELECT coalesce(max(version), 0) + 1, coalesce(bool_or(state IN ('IN_REVIEW', 'APPROVED')), false),
		coalesce(bool_or(published_at IS NOT NULL), false) FROM guide_version WHERE topic_id::text = $1`, topicID).Scan(&number, &open, &published); err != nil {
		return "", err
	}
	if open {
		return "", &StateError{"Já há uma versão em revisão ou aprovada para este tópico."}
	}
	sources, err := Sources(ctx, tx, c.SourceIDs())
	if err != nil {
		return "", err
	}
	if err := c.Complete(sources, published, today); err != nil {
		return "", err
	}
	if checked && !Checked(sources) {
		return "", &StateError{"Uma das fontes não está verificada e ativa."}
	}
	for i := range sources {
		sources[i].Evidence, sources[i].Verification, sources[i].Status = "", "", ""
	}
	c.Sources = sources
	raw, err := json.Marshal(c)
	if err != nil {
		return "", err
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO guide_version (topic_id, version, content, authors, restored_from, submitted_by, state)
		VALUES ($1::uuid, $2, $3, $4::uuid[], $5, $6, 'IN_REVIEW') RETURNING id::text`, topicID, number, raw, authors, restoredFrom, a.ID).Scan(&id); err != nil {
		return "", err
	}
	return id, nil
}

// Submit sends the draft read at this revision to review.
func (a Actor) Submit(ctx context.Context, tx pgx.Tx, topicID string, revision int, today string) (string, error) {
	if !a.Has(Author) {
		return "", ErrForbidden
	}
	if err := lockTopic(ctx, tx, topicID); err != nil {
		return "", err
	}
	var c Content
	var authors []string
	var current int
	var raw []byte
	if err := tx.QueryRow(ctx, `SELECT content, authors::text[], revision FROM guide_draft WHERE topic_id::text = $1`, topicID).Scan(&raw, &authors, &current); err != nil {
		return "", err
	}
	if current != revision {
		return "", ErrChanged
	}
	if err := json.Unmarshal(raw, &c); err != nil {
		return "", err
	}
	if !slices.Contains(authors, a.ID) {
		authors = append(authors, a.ID)
	}
	id, err := a.version(ctx, tx, topicID, c, authors, nil, today, false)
	if err != nil {
		return "", err
	}
	return id, a.audit(ctx, tx, "GUIDE_SUBMIT", id, map[string]any{"topic": topicID, "revision": revision})
}

type held struct {
	topic, state string
	version      int
	authors      []string
	content      Content
}

func hold(ctx context.Context, tx pgx.Tx, versionID string) (v held, err error) {
	if err := tx.QueryRow(ctx, `SELECT topic_id::text FROM guide_version WHERE id::text = $1`, versionID).Scan(&v.topic); errors.Is(err, pgx.ErrNoRows) {
		return v, ErrNotFound
	} else if err != nil {
		return v, err
	}
	if err := lockTopic(ctx, tx, v.topic); err != nil {
		return v, err
	}
	var raw []byte
	if err := tx.QueryRow(ctx, `SELECT state, version, authors::text[], content FROM guide_version WHERE id::text = $1`, versionID).
		Scan(&v.state, &v.version, &v.authors, &raw); err != nil {
		return v, err
	}
	return v, json.Unmarshal(raw, &v.content)
}

// Review records the decision of a person who did not write the version.
func (a Actor) Review(ctx context.Context, tx pgx.Tx, versionID, kind, decision, note string) error {
	role := map[string]string{"LEGAL": ReviewerLegal, "TECHNICAL": ReviewerTechnical}[kind]
	if role == "" || (decision != "APPROVED" && decision != "CHANGES") {
		return bad("decision", "Diga o tipo de revisão e a decisão.")
	}
	if !a.Has(role) {
		return ErrForbidden
	}
	note, err := plain("note", note, 500)
	if err != nil {
		return err
	}
	if decision == "CHANGES" && note == "" {
		return bad("note", "Diga o que precisa mudar.")
	}
	v, err := hold(ctx, tx, versionID)
	if err != nil {
		return err
	}
	if slices.Contains(v.authors, a.ID) {
		return ErrForbidden
	}
	if v.state != "IN_REVIEW" {
		return &StateError{"Esta versão não está em revisão."}
	}
	if _, err := tx.Exec(ctx, `INSERT INTO guide_review (version_id, reviewer_id, kind, decision, note) VALUES ($1::uuid, $2, $3, $4, $5)`,
		versionID, a.ID, kind, decision, note); err != nil {
		return err
	}
	state := "IN_REVIEW"
	if decision == "CHANGES" {
		state = "CHANGES_REQUESTED"
	} else {
		approved, err := approvals(ctx, tx, versionID)
		if err != nil {
			return err
		}
		if satisfied(v.content.Required(), approved) {
			state = "APPROVED"
		}
	}
	if _, err := tx.Exec(ctx, `UPDATE guide_version SET state = $2 WHERE id::text = $1`, versionID, state); err != nil {
		return err
	}
	return a.audit(ctx, tx, "GUIDE_REVIEW", versionID, map[string]any{"kind": kind, "decision": decision, "from": v.state, "to": state})
}

func approvals(ctx context.Context, tx pgx.Tx, versionID string) ([]string, error) {
	rows, err := tx.Query(ctx, `SELECT kind FROM guide_review WHERE version_id::text = $1 AND decision = 'APPROVED'`, versionID)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowTo[string])
}

func satisfied(required [][]string, approved []string) bool {
	for _, any := range required {
		if !slices.ContainsFunc(any, func(k string) bool { return slices.Contains(approved, k) }) {
			return false
		}
	}
	return true
}

// Publish releases an approved version, by a person who neither wrote nor reviewed it, and supersedes the one that
// was live.
func (a Actor) Publish(ctx context.Context, tx pgx.Tx, versionID, today string) error {
	if !a.Has(Publisher) {
		return ErrForbidden
	}
	v, err := hold(ctx, tx, versionID)
	if err != nil {
		return err
	}
	var reviewed bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM guide_review WHERE version_id::text = $1 AND reviewer_id = $2)`, versionID, a.ID).Scan(&reviewed); err != nil {
		return err
	}
	if reviewed || slices.Contains(v.authors, a.ID) {
		return ErrForbidden
	}
	if v.state != "APPROVED" {
		return &StateError{"Só uma versão aprovada pode ser publicada."}
	}
	approved, err := approvals(ctx, tx, versionID)
	if err != nil {
		return err
	}
	sources, err := Sources(ctx, tx, v.content.SourceIDs())
	if err != nil {
		return err
	}
	if !satisfied(v.content.Required(), approved) || !Checked(sources) {
		return &StateError{"Falta aprovação, ou uma das fontes não está verificada e ativa."}
	}
	var published bool
	if err := tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM guide_version WHERE topic_id::text = $1 AND published_at IS NOT NULL)`, v.topic).Scan(&published); err != nil {
		return err
	}
	if err := v.content.Complete(sources, published, today); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `UPDATE guide_version SET state = 'SUPERSEDED', closed_at = now(), closed_by = $2 WHERE topic_id::text = $1 AND state = 'PUBLISHED'`, v.topic, a.ID); err != nil {
		return err
	}
	if _, err := tx.Exec(ctx, `UPDATE guide_version SET state = 'PUBLISHED', published_at = now(), published_by = $2 WHERE id::text = $1`, versionID, a.ID); err != nil {
		return err
	}
	return a.audit(ctx, tx, "GUIDE_PUBLISH", versionID, map[string]any{"topic": v.topic, "version": v.version})
}

// Withdraw takes a version out at once: a publisher, or an administrator in an emergency.
func (a Actor) Withdraw(ctx context.Context, tx pgx.Tx, versionID, reason string) error {
	if !a.Has(Publisher) && a.Profile != "ADMIN" {
		return ErrForbidden
	}
	reason, err := plain("reason", reason, 300)
	if err != nil {
		return err
	}
	if len([]rune(reason)) < 5 {
		return bad("reason", "Diga o motivo da retirada.")
	}
	v, err := hold(ctx, tx, versionID)
	if err != nil {
		return err
	}
	if v.state != "PUBLISHED" && v.state != "APPROVED" && v.state != "IN_REVIEW" {
		return &StateError{"Esta versão não está publicada nem em andamento."}
	}
	if _, err := tx.Exec(ctx, `UPDATE guide_version SET state = 'WITHDRAWN', closed_at = now(), closed_by = $2, close_reason = $3 WHERE id::text = $1`, versionID, a.ID, reason); err != nil {
		return err
	}
	return a.audit(ctx, tx, "GUIDE_WITHDRAW", versionID, map[string]any{"from": v.state, "reason": reason})
}

// Restore brings the text of an earlier version back, only while it still holds, as a new version that goes
// through review and publication again.
func (a Actor) Restore(ctx context.Context, tx pgx.Tx, versionID, changeNote, today string) (string, error) {
	if !a.Has(Author) {
		return "", ErrForbidden
	}
	note, err := plain("changeNote", changeNote, 300)
	if err != nil {
		return "", err
	}
	v, err := hold(ctx, tx, versionID)
	if err != nil {
		return "", err
	}
	if v.state != "SUPERSEDED" && v.state != "WITHDRAWN" {
		return "", &StateError{"Só uma versão substituída ou retirada pode voltar."}
	}
	c := v.content
	c.ChangeNote, c.Sources = strings.TrimSpace(note), nil
	authors := v.authors
	if !slices.Contains(authors, a.ID) {
		authors = append(authors, a.ID)
	}
	id, err := a.version(ctx, tx, v.topic, c, authors, &v.version, today, true)
	if err != nil {
		return "", err
	}
	return id, a.audit(ctx, tx, "GUIDE_RESTORE", id, map[string]any{"from": v.version})
}

// ReviewRecord and VersionRecord are what the administration sees of the history.
type ReviewRecord struct {
	Reviewer string    `json:"reviewer"`
	Kind     string    `json:"kind"`
	Decision string    `json:"decision"`
	Note     string    `json:"note"`
	At       time.Time `json:"at"`
}

type VersionRecord struct {
	ID           string         `json:"id"`
	Version      int            `json:"version"`
	State        string         `json:"state"`
	Content      Content        `json:"content"`
	Authors      []string       `json:"authors"`
	RestoredFrom *int           `json:"restoredFrom"`
	SubmittedAt  time.Time      `json:"submittedAt"`
	PublishedAt  *time.Time     `json:"publishedAt"`
	CloseReason  string         `json:"closeReason"`
	Required     [][]string     `json:"required"`
	Reviews      []ReviewRecord `json:"reviews"`
	// Hidden says why a published version is not shown now: EXPIRED or SOURCE.
	Hidden string `json:"hidden"`
}

type TopicRecord struct {
	ID       string          `json:"id"`
	Slug     string          `json:"slug"`
	Revision int             `json:"revision"`
	Draft    Content         `json:"draft"`
	Versions []VersionRecord `json:"versions"`
}

// Topic reads one topic with its history.
func Topic(ctx context.Context, tx pgx.Tx, id, today string) (TopicRecord, error) {
	t := TopicRecord{ID: id, Versions: []VersionRecord{}}
	var raw []byte
	err := tx.QueryRow(ctx, `SELECT t.slug, d.revision, d.content FROM guide_topic t JOIN guide_draft d ON d.topic_id = t.id WHERE t.id::text = $1`, id).
		Scan(&t.Slug, &t.Revision, &raw)
	if errors.Is(err, pgx.ErrNoRows) {
		return t, ErrNotFound
	}
	if err != nil {
		return t, err
	}
	if err := json.Unmarshal(raw, &t.Draft); err != nil {
		return t, err
	}
	sources, err := Sources(ctx, tx, nil)
	if err != nil {
		return t, err
	}
	rows, err := tx.Query(ctx, `SELECT id::text, version, state, content, authors::text[], restored_from, submitted_at, published_at, close_reason
		FROM guide_version WHERE topic_id::text = $1 ORDER BY version DESC`, id)
	if err != nil {
		return t, err
	}
	t.Versions, err = pgx.CollectRows(rows, func(row pgx.CollectableRow) (VersionRecord, error) {
		v := VersionRecord{Reviews: []ReviewRecord{}}
		var raw []byte
		if err := row.Scan(&v.ID, &v.Version, &v.State, &raw, &v.Authors, &v.RestoredFrom, &v.SubmittedAt, &v.PublishedAt, &v.CloseReason); err != nil {
			return v, err
		}
		if err := json.Unmarshal(raw, &v.Content); err != nil {
			return v, err
		}
		v.Required = v.Content.Required()
		if v.State == "PUBLISHED" {
			ids := v.Content.SourceIDs()
			if v.Content.ReviewBy < today {
				v.Hidden = "EXPIRED"
			} else if !Checked(slices.DeleteFunc(slices.Clone(sources), func(s Source) bool { return !slices.Contains(ids, s.ID) })) {
				v.Hidden = "SOURCE"
			}
		}
		return v, nil
	})
	if err != nil {
		return t, err
	}
	for i := range t.Versions {
		rows, err := tx.Query(ctx, `SELECT reviewer_id::text, kind, decision, note, created_at FROM guide_review WHERE version_id::text = $1 ORDER BY created_at`, t.Versions[i].ID)
		if err != nil {
			return t, err
		}
		if t.Versions[i].Reviews, err = pgx.CollectRows(rows, pgx.RowToStructByPos[ReviewRecord]); err != nil {
			return t, err
		}
	}
	return t, nil
}

type TopicRow struct {
	ID        string `json:"id"`
	Slug      string `json:"slug"`
	Title     string `json:"title"`
	Theme     string `json:"theme"`
	Open      string `json:"open"`
	Published int    `json:"published"`
	Last      string `json:"last"`
}

// Topics lists every topic with where it stands.
func Topics(ctx context.Context, tx pgx.Tx) ([]TopicRow, error) {
	rows, err := tx.Query(ctx, `
		SELECT t.id::text, t.slug, d.content->>'title', d.content->>'theme',
		       coalesce((SELECT state FROM guide_version v WHERE v.topic_id = t.id AND state IN ('IN_REVIEW', 'APPROVED')), ''),
		       coalesce((SELECT version FROM guide_version v WHERE v.topic_id = t.id AND state = 'PUBLISHED'), 0),
		       coalesce((SELECT state FROM guide_version v WHERE v.topic_id = t.id ORDER BY version DESC LIMIT 1), 'DRAFT')
		FROM guide_topic t JOIN guide_draft d ON d.topic_id = t.id ORDER BY t.created_at, t.slug LIMIT 500`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[TopicRow])
}

type Feedback struct {
	ID         string    `json:"id"`
	Slug       string    `json:"slug"`
	Version    int       `json:"version"`
	Kind       string    `json:"kind"`
	Comment    string    `json:"comment"`
	Status     string    `json:"status"`
	TriageNote string    `json:"triageNote"`
	At         time.Time `json:"at"`
}

// FeedbackList is the triage queue. Which shop spoke is not shown.
func FeedbackList(ctx context.Context, tx pgx.Tx) ([]Feedback, error) {
	rows, err := tx.Query(ctx, `SELECT f.id::text, t.slug, f.version, f.kind, f.comment, f.status, f.triage_note, f.created_at
		FROM guide_feedback f JOIN guide_topic t ON t.id = f.topic_id ORDER BY (f.status = 'NEW') DESC, f.created_at DESC LIMIT 200`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Feedback])
}

// Triage closes a report. It changes no content.
func (a Actor) Triage(ctx context.Context, tx pgx.Tx, id, note string) error {
	if !a.Has(Roles...) {
		return ErrForbidden
	}
	note, err := plain("note", note, 300)
	if err != nil {
		return err
	}
	tag, err := tx.Exec(ctx, `UPDATE guide_feedback SET status = 'TRIAGED', triage_note = $2, triaged_by = $3, triaged_at = now() WHERE id::text = $1`, id, note, a.ID)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return a.audit(ctx, tx, "GUIDE_TRIAGE", id, nil)
}

type Gap struct {
	ID     string    `json:"id"`
	Scope  string    `json:"scope"`
	Note   string    `json:"note"`
	At     time.Time `json:"at"`
	Closed bool      `json:"closed"`
}

func Gaps(ctx context.Context, tx pgx.Tx) ([]Gap, error) {
	rows, err := tx.Query(ctx, `SELECT id::text, scope, note, created_at, closed_at IS NOT NULL FROM guide_gap ORDER BY closed_at IS NOT NULL, created_at DESC LIMIT 200`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Gap])
}

// AddGap writes down what nobody has looked into; CloseGap when someone did.
func (a Actor) AddGap(ctx context.Context, tx pgx.Tx, scope, note string) error {
	if !a.Has(Roles...) {
		return ErrForbidden
	}
	scope, err := plain("scope", scope, 120)
	if err != nil {
		return err
	}
	note, err = plain("note", note, 500)
	if err != nil {
		return err
	}
	if scope == "" || note == "" {
		return bad("note", "Diga o âmbito e o que falta.")
	}
	var id string
	if err := tx.QueryRow(ctx, `INSERT INTO guide_gap (scope, note, created_by) VALUES ($1, $2, $3) RETURNING id::text`, scope, note, a.ID).Scan(&id); err != nil {
		return err
	}
	return a.audit(ctx, tx, "GUIDE_GAP", id, nil)
}

func (a Actor) CloseGap(ctx context.Context, tx pgx.Tx, id string) error {
	if !a.Has(Roles...) {
		return ErrForbidden
	}
	tag, err := tx.Exec(ctx, `UPDATE guide_gap SET closed_at = now() WHERE id::text = $1 AND closed_at IS NULL`, id)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrNotFound
	}
	return a.audit(ctx, tx, "GUIDE_GAP_CLOSE", id, nil)
}

type Stat struct {
	Slug  string `json:"slug"`
	Event string `json:"event"`
	N     int    `json:"n"`
}

// Stats are the totals of the last 90 days.
func Stats(ctx context.Context, tx pgx.Tx) ([]Stat, error) {
	rows, err := tx.Query(ctx, `SELECT t.slug, s.event, sum(s.n)::int FROM guide_stat s JOIN guide_topic t ON t.id = s.topic_id
		WHERE s.day > current_date - 90 GROUP BY 1, 2 ORDER BY 1, 2`)
	if err != nil {
		return nil, err
	}
	return pgx.CollectRows(rows, pgx.RowToStructByPos[Stat])
}
