package safety

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"time"

	"github.com/jackc/pgx/v5"
)

// The trust center of the platform. Every function here runs with the platform role (db.PlatformTx or
// db.AsPlatform), and every change is written in the audit.

// Roles of the platform's staff.
const (
	Viewer  = "VIEWER"
	Analyst = "ANALYST"
	Admin   = "ADMIN"
)

var (
	ErrNotFound = errors.New("safety: not found")
	// ErrStale: someone changed it first.
	ErrStale = errors.New("safety: changed by someone else")
	// ErrState: not a change that can be made now.
	ErrState = errors.New("safety: not possible in this state")
)

// Entry is a line of the audit.
type Entry struct {
	At     time.Time       `json:"at"`
	Actor  string          `json:"actor"`
	Shop   string          `json:"shop,omitempty"`
	Action string          `json:"action"`
	Object string          `json:"object,omitempty"`
	Detail json.RawMessage `json:"detail"`
	Reason string          `json:"reason,omitempty"`
}

// Record adds to the audit. Nothing updates or deletes it.
func Record(ctx context.Context, tx pgx.Tx, actor, tenantID, action, object, reason, requestID string, detail map[string]any) error {
	if detail == nil {
		detail = map[string]any{}
	}
	raw, err := json.Marshal(detail)
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO trust_audit (actor_id, tenant_id, action, object, detail, reason, request_id)
		VALUES ($1, NULLIF($2, '')::uuid, $3, $4, $5, left($6, 300), $7)`, actor, tenantID, action, object, raw, reason, requestID)
	return err
}

// Audit reads the last lines, of one shop or of all.
func Audit(ctx context.Context, tx pgx.Tx, tenantID string, most int) ([]Entry, error) {
	rows, err := tx.Query(ctx, `SELECT a.at, coalesce(u.email::text, 'sistema'), coalesce(t.display_name, ''), a.action, a.object, a.detail, a.reason
		FROM trust_audit a LEFT JOIN app_user u ON u.id = a.actor_id LEFT JOIN tenant t ON t.id = a.tenant_id
		WHERE $1 = '' OR a.tenant_id = NULLIF($1, '')::uuid ORDER BY a.id DESC LIMIT $2`, tenantID, most)
	if err != nil {
		return nil, err
	}
	out := []Entry{}
	var e Entry
	_, err = pgx.ForEachRow(rows, []any{&e.At, &e.Actor, &e.Shop, &e.Action, &e.Object, &e.Detail, &e.Reason}, func() error { out = append(out, e); return nil })
	return out, err
}

// ShopLine is a shop in the list.
type ShopLine struct {
	ID         string     `json:"id"`
	Slug       string     `json:"slug"`
	Name       string     `json:"name"`
	Kind       string     `json:"kind"`
	Status     string     `json:"status"`
	Published  bool       `json:"published"`
	Blocked    bool       `json:"blocked"`
	Trust      *int       `json:"trust"`
	Risk       *int       `json:"risk"`
	Band       string     `json:"band"`
	Profile    string     `json:"profile"`
	AssessedAt *time.Time `json:"assessedAt"`
	OpenCases  int        `json:"openCases"`
	CreatedAt  time.Time  `json:"createdAt"`
	Registry   string     `json:"registryStatus"` // of the company, as last assessed
	Deliveries int        `json:"deliveries"`     // confirmed by customers
	Complaints int        `json:"complaints"`     // open
	LastEvent  string     `json:"lastEvent"`
	LastAt     *time.Time `json:"lastEventAt"`
	Reason     string     `json:"reason"` // of the most urgent open case
}

// Filter of the list of shops.
type ShopFilter struct {
	Search, Band, State, Kind, Sort string
	Page                            int
}

var sorts = map[string]string{
	"":      "s.risk DESC NULLS LAST, t.created_at DESC",
	"trust": "s.trust DESC NULLS LAST, t.created_at DESC",
	"new":   "t.created_at DESC",
	"old":   "t.created_at",
	"name":  "lower(t.display_name)",
}

// ShopPage is the size of a page of shops.
const ShopPage = 30

// Shops lists with the latest assessment of each, riskiest first unless asked otherwise.
func Shops(ctx context.Context, tx pgx.Tx, f ShopFilter) ([]ShopLine, bool, error) {
	order, ok := sorts[f.Sort]
	if !ok {
		order = sorts[""]
	}
	rows, err := tx.Query(ctx, `SELECT t.id::text, t.slug, t.display_name, t.kind, t.status, t.published, t.blocked,
		  s.trust, s.risk, coalesce(s.band, ''), coalesce(s.profile, ''), s.at,
		  (SELECT count(*) FROM trust_case c WHERE c.tenant_id = t.id AND c.status NOT IN ('RESOLVED', 'DISMISSED')),
		  t.created_at, coalesce(s.data->'facts'->'input'->>'registryStatus', ''),
		  coalesce((s.data->'facts'->'input'->>'confirmedDeliveries')::int, 0), coalesce((s.data->'facts'->'input'->>'openComplaints')::int, 0),
		  coalesce(e.type, ''), e.created_at,
		  coalesce((SELECT reason FROM trust_case c WHERE c.tenant_id = t.id AND c.status NOT IN ('RESOLVED', 'DISMISSED') ORDER BY priority, updated_at DESC LIMIT 1), '')
		FROM tenant t
		LEFT JOIN LATERAL (SELECT trust, risk, band, profile, at, data FROM trust_snapshot WHERE tenant_id = t.id ORDER BY id DESC LIMIT 1) s ON true
		LEFT JOIN LATERAL (SELECT type, created_at FROM trust_event WHERE tenant_id = t.id ORDER BY id DESC LIMIT 1) e ON true
		WHERE ($1 = '' OR t.display_name ILIKE '%' || $1 || '%' OR t.slug ILIKE '%' || $1 || '%') AND ($2 = '' OR s.band = $2)
		  AND ($3 = '' OR $3 = CASE WHEN t.blocked THEN 'BLOCKED' WHEN t.status <> 'ATIVA' THEN 'SUSPENDED' WHEN t.published THEN 'PUBLISHED' ELSE 'PRIVATE' END)
		  AND ($4 = '' OR t.kind = $4)
		ORDER BY `+order+`, t.id LIMIT $5 + 1 OFFSET $6`, f.Search, f.Band, f.State, f.Kind, ShopPage, max(f.Page, 0)*ShopPage)
	if err != nil {
		return nil, false, err
	}
	out := []ShopLine{}
	var s ShopLine
	_, err = pgx.ForEachRow(rows, []any{&s.ID, &s.Slug, &s.Name, &s.Kind, &s.Status, &s.Published, &s.Blocked, &s.Trust, &s.Risk, &s.Band, &s.Profile, &s.AssessedAt, &s.OpenCases,
		&s.CreatedAt, &s.Registry, &s.Deliveries, &s.Complaints, &s.LastEvent, &s.LastAt, &s.Reason},
		func() error { out = append(out, s); return nil })
	if len(out) > ShopPage {
		return out[:ShopPage], true, err
	}
	return out, false, err
}

// Week counts the cases of one week: opened, confirmed (resolved) and not confirmed (dismissed).
type Week struct {
	Week      string `json:"week"`
	Opened    int    `json:"opened"`
	Confirmed int    `json:"confirmed"`
	Dismissed int    `json:"dismissed"`
}

// Trend reads the last weeks. A case is a suspicion; only a resolved one confirmed it.
func Trend(ctx context.Context, tx pgx.Tx, weeks int) ([]Week, error) {
	rows, err := tx.Query(ctx, `SELECT to_char(w, 'YYYY-MM-DD'),
		  (SELECT count(*) FROM trust_case WHERE created_at >= w AND created_at < w + interval '7 days'),
		  (SELECT count(*) FROM trust_case WHERE status = 'RESOLVED' AND updated_at >= w AND updated_at < w + interval '7 days'),
		  (SELECT count(*) FROM trust_case WHERE status = 'DISMISSED' AND updated_at >= w AND updated_at < w + interval '7 days')
		FROM generate_series(date_trunc('week', now()) - make_interval(weeks => $1 - 1), date_trunc('week', now()), interval '7 days') w ORDER BY w`, weeks)
	if err != nil {
		return nil, err
	}
	out := []Week{}
	var w Week
	_, err = pgx.ForEachRow(rows, []any{&w.Week, &w.Opened, &w.Confirmed, &w.Dismissed}, func() error { out = append(out, w); return nil })
	return out, err
}

// Case is something for a person to look at.
type Case struct {
	ID        string          `json:"id"`
	Tenant    string          `json:"tenantId"`
	Shop      string          `json:"shop"`
	Kind      string          `json:"kind"`
	Status    string          `json:"status"`
	Priority  int             `json:"priority"`
	Assignee  string          `json:"assignee"`
	Reason    string          `json:"reason"`
	Evidence  json.RawMessage `json:"evidence"`
	Notes     json.RawMessage `json:"notes"`
	Version   int             `json:"version"`
	CreatedAt time.Time       `json:"createdAt"`
	UpdatedAt time.Time       `json:"updatedAt"`
}

// CaseStatuses in the order of the work.
var CaseStatuses = []string{"OPEN", "IN_REVIEW", "WAITING", "RESOLVED", "DISMISSED", "CONTESTED"}

var moves = map[string][]string{
	"OPEN":      {"IN_REVIEW", "WAITING", "RESOLVED", "DISMISSED"},
	"IN_REVIEW": {"OPEN", "WAITING", "RESOLVED", "DISMISSED"},
	"WAITING":   {"IN_REVIEW", "RESOLVED", "DISMISSED"},
	"RESOLVED":  {"CONTESTED"},
	"DISMISSED": {"CONTESTED"},
	"CONTESTED": {"IN_REVIEW", "RESOLVED", "DISMISSED"},
}

// Cases lists: "" means the open ones.
func Cases(ctx context.Context, tx pgx.Tx, status, kind, tenantID string, most int) ([]Case, error) {
	rows, err := tx.Query(ctx, `SELECT c.id::text, c.tenant_id::text, t.display_name, c.kind, c.status, c.priority, coalesce(u.email::text, ''),
		  c.reason, c.evidence, c.notes, c.version, c.created_at, c.updated_at
		FROM trust_case c JOIN tenant t ON t.id = c.tenant_id LEFT JOIN app_user u ON u.id = c.assignee
		WHERE CASE WHEN $1 = '' THEN c.status NOT IN ('RESOLVED', 'DISMISSED') ELSE c.status = $1 END
		  AND ($2 = '' OR c.kind = $2) AND ($3 = '' OR c.tenant_id = NULLIF($3, '')::uuid)
		ORDER BY c.priority, c.updated_at DESC LIMIT $4`, status, kind, tenantID, most)
	if err != nil {
		return nil, err
	}
	out := []Case{}
	var c Case
	_, err = pgx.ForEachRow(rows, []any{&c.ID, &c.Tenant, &c.Shop, &c.Kind, &c.Status, &c.Priority, &c.Assignee, &c.Reason, &c.Evidence, &c.Notes, &c.Version, &c.CreatedAt, &c.UpdatedAt},
		func() error {
			item := c
			item.Evidence, item.Notes = slices.Clone(c.Evidence), slices.Clone(c.Notes)
			out = append(out, item)
			return nil
		})
	return out, err
}

// Change is what a person does with a case.
type Change struct {
	Version int    `json:"version"` // as read: refused if it changed since
	Status  string `json:"status"`  // "" keeps
	Note    string `json:"note"`
	Mine    bool   `json:"mine"`
	// Priority from 1 (urgent) to 3; 0 keeps.
	Priority int `json:"priority"`
}

// UpdateCase applies a change, once: a case changed by someone else answers ErrStale.
func UpdateCase(ctx context.Context, tx pgx.Tx, id, actor, requestID string, ch Change) error {
	var tenantID, status string
	var version int
	err := tx.QueryRow(ctx, `SELECT tenant_id::text, status, version FROM trust_case WHERE id = $1::uuid FOR UPDATE`, id).Scan(&tenantID, &status, &version)
	if errors.Is(err, pgx.ErrNoRows) {
		return ErrNotFound
	}
	if err != nil {
		return err
	}
	if ch.Priority < 0 || ch.Priority > 3 {
		return ErrState
	}
	if version != ch.Version {
		return ErrStale
	}
	next := status
	if ch.Status != "" && ch.Status != status {
		if !slices.Contains(moves[status], ch.Status) {
			return ErrState
		}
		next = ch.Status
	}
	// Closing asks for the reason.
	if (next == "RESOLVED" || next == "DISMISSED") && next != status && len([]rune(ch.Note)) < 5 {
		return ErrState
	}
	note := []byte("[]")
	if ch.Note != "" {
		if len([]rune(ch.Note)) > 500 {
			return ErrState
		}
		if note, err = json.Marshal([]map[string]any{{"at": time.Now().UTC(), "by": actor, "text": ch.Note}}); err != nil {
			return err
		}
	}
	if _, err := tx.Exec(ctx, `UPDATE trust_case SET status = $2, notes = notes || $3::jsonb, assignee = CASE WHEN $4 THEN $5::uuid ELSE assignee END,
		priority = coalesce(nullif($6, 0), priority), version = version + 1, updated_at = now() WHERE id = $1::uuid`, id, next, note, ch.Mine, actor, ch.Priority); err != nil {
		return err
	}
	return Record(ctx, tx, actor, tenantID, "case.updated", id, ch.Note, requestID, map[string]any{"from": status, "to": next, "assigned": ch.Mine})
}

// Dashboard is the numbers of the center.
type Dashboard struct {
	Shops      map[string]int `json:"shops"`
	Bands      map[string]int `json:"bands"`
	OpenCases  map[string]int `json:"openCases"` // by kind
	Priority   int            `json:"urgent"`
	Closed     map[string]int `json:"closed30"` // resolved and dismissed: how often an alert was wrong
	HoursOpen  float64        `json:"hoursToClose"`
	Events     int            `json:"eventsWaiting"`
	DeadEvents int            `json:"eventsFailed"`
	Trend      []Week         `json:"trend"`
	// ByKind: open cases by type of seller, to see that the rules do not weigh on one.
	ByKind map[string]int `json:"casesByShopKind"`
}

// Summary counts for the dashboard.
func Summary(ctx context.Context, tx pgx.Tx) (d Dashboard, err error) {
	d = Dashboard{Shops: map[string]int{}, Bands: map[string]int{}, OpenCases: map[string]int{}, Closed: map[string]int{}, ByKind: map[string]int{}}
	count := func(into map[string]int, query string) error {
		rows, err := tx.Query(ctx, query)
		if err != nil {
			return err
		}
		var k string
		var n int
		_, err = pgx.ForEachRow(rows, []any{&k, &n}, func() error { into[k] = n; return nil })
		return err
	}
	for into, query := range map[*map[string]int]string{
		&d.Shops:     `SELECT CASE WHEN blocked THEN 'BLOCKED' WHEN status <> 'ATIVA' THEN 'SUSPENDED' WHEN published THEN 'PUBLISHED' ELSE 'PRIVATE' END, count(*) FROM tenant GROUP BY 1`,
		&d.Bands:     `SELECT band, count(*) FROM (SELECT DISTINCT ON (tenant_id) band FROM trust_snapshot ORDER BY tenant_id, id DESC) s GROUP BY 1`,
		&d.ByKind:    `SELECT coalesce(nullif(t.kind, ''), '-'), count(*) FROM trust_case c JOIN tenant t ON t.id = c.tenant_id WHERE c.status NOT IN ('RESOLVED', 'DISMISSED') GROUP BY 1`,
		&d.OpenCases: `SELECT kind, count(*) FROM trust_case WHERE status NOT IN ('RESOLVED', 'DISMISSED') GROUP BY 1`,
		&d.Closed:    `SELECT status, count(*) FROM trust_case WHERE status IN ('RESOLVED', 'DISMISSED') AND updated_at > now() - interval '30 days' GROUP BY 1`,
	} {
		if err := count(*into, query); err != nil {
			return d, err
		}
	}
	err = tx.QueryRow(ctx, `SELECT
		(SELECT count(*) FROM trust_case WHERE priority = 1 AND status NOT IN ('RESOLVED', 'DISMISSED')),
		(SELECT coalesce(avg(extract(epoch FROM updated_at - created_at)) / 3600, 0)::float8 FROM trust_case WHERE status IN ('RESOLVED', 'DISMISSED') AND updated_at > now() - interval '30 days'),
		(SELECT count(*) FROM trust_event WHERE processed_at IS NULL AND NOT dead),
		(SELECT count(*) FROM trust_event WHERE dead)`).Scan(&d.Priority, &d.HoursOpen, &d.Events, &d.DeadEvents)
	if err != nil {
		return d, err
	}
	d.Trend, err = Trend(ctx, tx, 8)
	return d, err
}

// Point is one assessment in the history of a shop.
type Point struct {
	At    time.Time `json:"at"`
	Trust int       `json:"trust"`
	Risk  int       `json:"risk"`
	Band  string    `json:"band"`
}

// Event is one thing that happened, in the timeline.
type Event struct {
	At     time.Time       `json:"at"`
	Type   string          `json:"type"`
	Origin string          `json:"origin"`
	Data   json.RawMessage `json:"data"`
}

// History reads the latest assessment (whole), the ones before and the events of a shop.
func History(ctx context.Context, tx pgx.Tx, tenantID string) (latest json.RawMessage, points []Point, events []Event, err error) {
	latest = json.RawMessage("null")
	err = tx.QueryRow(ctx, `SELECT data->'assessment' FROM trust_snapshot WHERE tenant_id = $1::uuid ORDER BY id DESC LIMIT 1`, tenantID).Scan(&latest)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return nil, nil, nil, err
	}
	rows, err := tx.Query(ctx, `SELECT at, trust, risk, band FROM trust_snapshot WHERE tenant_id = $1::uuid ORDER BY id DESC LIMIT 30`, tenantID)
	if err != nil {
		return nil, nil, nil, err
	}
	points, events = []Point{}, []Event{}
	var p Point
	if _, err = pgx.ForEachRow(rows, []any{&p.At, &p.Trust, &p.Risk, &p.Band}, func() error { points = append(points, p); return nil }); err != nil {
		return nil, nil, nil, err
	}
	rows, err = tx.Query(ctx, `SELECT created_at, type, origin, payload FROM trust_event WHERE tenant_id = $1::uuid ORDER BY id DESC LIMIT 100`, tenantID)
	if err != nil {
		return nil, nil, nil, err
	}
	var e Event
	_, err = pgx.ForEachRow(rows, []any{&e.At, &e.Type, &e.Origin, &e.Data}, func() error {
		item := e
		item.Data = slices.Clone(e.Data)
		events = append(events, item)
		return nil
	})
	return latest, points, events, err
}

// Publication actions of the platform on a shop.
const (
	Approve   = "approve"
	Block     = "block"
	Unblock   = "unblock"
	Unpublish = "unpublish"
	// Verify asks the shop to check something: the note appears in its panel.
	Verify = "request_verification"
	// The person of the platform saw proof; the reason says which.
	ConfirmIdentity       = "confirm_identity"
	ConfirmRepresentation = "confirm_representation"
)

// Decide applies a decision about a shop appearing to the public. It is always a person's, with a reason, and
// it can be undone.
func Decide(ctx context.Context, tx pgx.Tx, tenantID, actor, requestID, action, reason string) error {
	if len([]rune(reason)) < 5 || len([]rune(reason)) > 300 {
		return ErrState
	}
	state := func() (map[string]any, error) {
		var published, blocked, identity, representation bool
		var note string
		err := tx.QueryRow(ctx, `SELECT published, blocked, review_note, identity_proved_at IS NOT NULL, representation_proved_at IS NOT NULL
			FROM tenant WHERE id = $1::uuid`, tenantID).Scan(&published, &blocked, &note, &identity, &representation)
		if errors.Is(err, pgx.ErrNoRows) {
			err = ErrNotFound
		}
		return map[string]any{"published": published, "blocked": blocked, "note": note, "identity": identity, "representation": representation}, err
	}
	before, err := state()
	if err != nil {
		return err
	}
	var query string
	args := []any{tenantID}
	switch action {
	case ConfirmIdentity:
		query = `UPDATE tenant SET identity_proved_at = now() WHERE id = $1::uuid`
	case ConfirmRepresentation:
		query = `UPDATE tenant SET representation_proved_at = now() WHERE id = $1::uuid AND kind = 'PJ'`
	case Verify:
		query, args = `UPDATE tenant SET review_note = $2 WHERE id = $1::uuid`, append(args, reason)
	case Approve:
		query = `UPDATE tenant SET published = true, review_note = '' WHERE id = $1::uuid AND NOT blocked`
	case Block:
		query, args = `UPDATE tenant SET blocked = true, blocked_reason = $2 WHERE id = $1::uuid`, append(args, reason)
	case Unblock:
		query = `UPDATE tenant SET blocked = false, blocked_reason = '' WHERE id = $1::uuid AND blocked`
	case Unpublish:
		query = `UPDATE tenant SET published = false, committed_at = coalesce(committed_at, now()) WHERE id = $1::uuid AND published`
	default:
		return ErrState
	}
	tag, err := tx.Exec(ctx, query, args...)
	if err != nil {
		return err
	}
	if tag.RowsAffected() == 0 {
		return ErrState
	}
	// A proof is of the person, or of the company, not only of the shop it was seen on.
	switch action {
	case ConfirmIdentity:
		if _, err := tx.Exec(ctx, `INSERT INTO account_identity AS i (user_id, identity_proved_at)
			SELECT user_id, now() FROM membership WHERE tenant_id = $1::uuid AND role = 'OWNER' AND status = 'ACTIVE'
			ON CONFLICT (user_id) DO UPDATE SET identity_proved_at = coalesce(i.identity_proved_at, now())`, tenantID); err != nil {
			return err
		}
	case ConfirmRepresentation:
		if _, err := tx.Exec(ctx, `UPDATE company SET representation_proved_at = coalesce(representation_proved_at, now())
			WHERE id = (SELECT company_id FROM tenant WHERE id = $1::uuid)`, tenantID); err != nil {
			return err
		}
	}
	if action == Approve {
		if _, err := tx.Exec(ctx, `UPDATE trust_case SET status = 'RESOLVED', version = version + 1, updated_at = now()
			WHERE tenant_id = $1::uuid AND kind = 'PUBLICATION' AND status NOT IN ('RESOLVED', 'DISMISSED')`, tenantID); err != nil {
			return err
		}
	}
	after, err := state()
	if err != nil {
		return err
	}
	return Record(ctx, tx, actor, tenantID, "shop."+action, tenantID, reason, requestID, map[string]any{"before": before, "after": after})
}

// Consulted is one consultation of a company, in the timeline.
type Consulted struct {
	At       time.Time `json:"at"`
	Status   string    `json:"status"`
	CNPJ     string    `json:"cnpj"`
	MainCNAE string    `json:"mainCnae"`
	Source   string    `json:"source"`
}

// Consultations reads the consultations of a shop's company, latest first. tx is of db.WithTenant.
func Consultations(ctx context.Context, tx pgx.Tx) ([]Consulted, error) {
	rows, err := tx.Query(ctx, `SELECT fetched_at, status, cnpj, coalesce(data->'mainCnae'->>'code', ''), source FROM company_snapshot ORDER BY fetched_at DESC LIMIT 50`)
	if err != nil {
		return nil, err
	}
	out := []Consulted{}
	var c Consulted
	_, err = pgx.ForEachRow(rows, []any{&c.At, &c.Status, &c.CNPJ, &c.MainCNAE, &c.Source}, func() error { out = append(out, c); return nil })
	return out, err
}

// Contest is a shop off the air asking to be looked at again. Asking again adds to the same case.
func Contest(ctx context.Context, tx pgx.Tx, tenantID, text string) error {
	note, err := json.Marshal([]map[string]any{{"at": time.Now().UTC(), "by": "shop", "text": text}})
	if err != nil {
		return err
	}
	_, err = tx.Exec(ctx, `INSERT INTO trust_case AS c (tenant_id, kind, dedupe, status, priority, reason, notes)
		VALUES ($1, 'CONTEST', 'contest', 'CONTESTED', 2, 'A loja contesta estar fora do ar', $2)
		ON CONFLICT (tenant_id, dedupe) WHERE status NOT IN ('RESOLVED', 'DISMISSED')
		DO UPDATE SET notes = c.notes || excluded.notes, version = c.version + 1, updated_at = now()`, tenantID, note)
	return err
}
