package chat

import (
	"context"
	"encoding/json"
	"errors"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"criedoseujeito/api/internal/defaults"
)

// MaxFlows is how many custom flows one shop can have: a safety bound for storage and for the screens, not a
// commercial limit.
const MaxFlows = 20

var (
	ErrFlowNotFound       = errors.New("chat: unknown flow")
	ErrFlowNameTaken      = errors.New("chat: flow name already used")
	ErrTooManyFlows       = errors.New("chat: too many flows")
	ErrConnectionNotFound = errors.New("chat: unknown connection")
)

// FlowInUseError is a flow that connections still use: they must be moved first.
type FlowInUseError struct{ Connections []ConnectionRef }

func (e *FlowInUseError) Error() string { return "chat: flow in use" }

// ConnectionRef names a WhatsApp connection of the shop.
type ConnectionRef struct {
	ID    string `json:"id"`
	Label string `json:"label"`
}

// Flow is a custom attendance flow: a complete menu with its own on/off switch. It does not fall back to the shop's
// default flow when it is off: it stays silent.
type Flow struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Enabled   bool      `json:"enabled"`
	Menu      Menu      `json:"menu"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

// FlowSummary is a flow in a list, with how many connections use it.
type FlowSummary struct {
	ID          string    `json:"id"`
	Name        string    `json:"name"`
	Enabled     bool      `json:"enabled"`
	Connections int       `json:"connections"`
	CreatedAt   time.Time `json:"createdAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

const thisTenant = `nullif(current_setting('app.tenant_id', true), '')::uuid`

// CleanFlowName trims a name and refuses an empty, long or control-character one.
func CleanFlowName(name string) (string, error) {
	name = strings.TrimSpace(name)
	if name == "" || utf8.RuneCountInString(name) > 60 {
		return "", errors.New("o nome do fluxo tem de 1 a 60 letras")
	}
	if strings.ContainsFunc(name, unicode.IsControl) {
		return "", errors.New("o nome do fluxo tem caracteres que não podem ser usados")
	}
	return name, nil
}

// fillMessages gives a menu the default wording for the messages it left empty.
func fillMessages(ctx context.Context, tx pgx.Tx, m *Menu) error {
	if m.Messages.OrderLinkNote != "" && m.Messages.NoInstagram != "" && m.Messages.OrderCode != "" {
		return nil
	}
	var d Menu
	if err := defaults.Get(ctx, tx, defaults.ChatMenu, &d); err != nil {
		return err
	}
	m.Messages.Fill(d.Messages)
	return nil
}

// Flows lists the shop's custom flows and how many connections use each; defaultConnections is how many follow the
// shop's default flow.
func Flows(ctx context.Context, tx pgx.Tx) (list []FlowSummary, defaultConnections int, err error) {
	rows, err := tx.Query(ctx, `
		SELECT f.id::text, f.name, f.enabled, f.created_at, f.updated_at,
		       (SELECT count(*) FROM chat_device d WHERE d.tenant_id = f.tenant_id AND d.flow_id = f.id)::int
		FROM chat_flow f ORDER BY lower(f.name)`)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	list = []FlowSummary{}
	for rows.Next() {
		var f FlowSummary
		if err := rows.Scan(&f.ID, &f.Name, &f.Enabled, &f.CreatedAt, &f.UpdatedAt, &f.Connections); err != nil {
			return nil, 0, err
		}
		list = append(list, f)
	}
	if err := rows.Err(); err != nil {
		return nil, 0, err
	}
	err = tx.QueryRow(ctx, `SELECT count(*)::int FROM chat_device WHERE tenant_id = `+thisTenant+` AND flow_id IS NULL`).Scan(&defaultConnections)
	return list, defaultConnections, err
}

// GetFlow reads one custom flow of the shop and the connections that use it.
func GetFlow(ctx context.Context, tx pgx.Tx, id string) (Flow, []ConnectionRef, error) {
	f, err := scanFlow(tx.QueryRow(ctx, `SELECT id::text, name, enabled, menu, created_at, updated_at FROM chat_flow WHERE id::text = $1`, id))
	if err != nil {
		return f, nil, err
	}
	refs, err := flowConnections(ctx, tx, f.ID)
	return f, refs, err
}

func scanFlow(row pgx.Row) (Flow, error) {
	var f Flow
	var raw []byte
	if err := row.Scan(&f.ID, &f.Name, &f.Enabled, &raw, &f.CreatedAt, &f.UpdatedAt); errors.Is(err, pgx.ErrNoRows) {
		return f, ErrFlowNotFound
	} else if err != nil {
		return f, err
	}
	return f, json.Unmarshal(raw, &f.Menu)
}

func flowConnections(ctx context.Context, tx pgx.Tx, flowID string) ([]ConnectionRef, error) {
	rows, err := tx.Query(ctx, `SELECT id::text, label FROM chat_device WHERE tenant_id = `+thisTenant+` AND flow_id::text = $1 ORDER BY created_at`, flowID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	refs := []ConnectionRef{}
	for rows.Next() {
		var c ConnectionRef
		if err := rows.Scan(&c.ID, &c.Label); err != nil {
			return nil, err
		}
		refs = append(refs, c)
	}
	return refs, rows.Err()
}

func isPg(err error, code string) bool {
	var pg *pgconn.PgError
	return errors.As(err, &pg) && pg.Code == code
}

// CreateFlow makes a custom flow from a menu that passed Validate: always a copy of the default flow or of another
// flow, which the caller read first, never a reference to it.
func CreateFlow(ctx context.Context, tx pgx.Tx, name string, enabled bool, m Menu) (Flow, error) {
	var n int
	if err := tx.QueryRow(ctx, `SELECT count(*)::int FROM chat_flow`).Scan(&n); err != nil {
		return Flow{}, err
	}
	if n >= MaxFlows {
		return Flow{}, ErrTooManyFlows
	}
	raw, err := json.Marshal(m)
	if err != nil {
		return Flow{}, err
	}
	f, err := scanFlow(tx.QueryRow(ctx, `
		INSERT INTO chat_flow (tenant_id, name, enabled, menu) VALUES (`+thisTenant+`, $1, $2, $3)
		RETURNING id::text, name, enabled, menu, created_at, updated_at`, name, enabled, raw))
	if isPg(err, "23505") {
		return Flow{}, ErrFlowNameTaken
	}
	return f, err
}

// UpdateFlow replaces a flow's name, switch and menu. Conversations in progress keep their place: a step that no
// longer exists simply restarts at the first screen.
func UpdateFlow(ctx context.Context, tx pgx.Tx, id, name string, enabled bool, m Menu) (Flow, error) {
	raw, err := json.Marshal(m)
	if err != nil {
		return Flow{}, err
	}
	f, err := scanFlow(tx.QueryRow(ctx, `
		UPDATE chat_flow SET name = $2, enabled = $3, menu = $4, updated_at = now() WHERE id::text = $1
		RETURNING id::text, name, enabled, menu, created_at, updated_at`, id, name, enabled, raw))
	if isPg(err, "23505") {
		return Flow{}, ErrFlowNameTaken
	}
	return f, err
}

// DeleteFlow removes a flow no connection uses. One in use is refused with the connections that must be moved first.
func DeleteFlow(ctx context.Context, tx pgx.Tx, id string) error {
	var fid string
	if err := tx.QueryRow(ctx, `SELECT id::text FROM chat_flow WHERE id::text = $1 FOR UPDATE`, id).Scan(&fid); errors.Is(err, pgx.ErrNoRows) {
		return ErrFlowNotFound
	} else if err != nil {
		return err
	}
	refs, err := flowConnections(ctx, tx, fid)
	if err != nil {
		return err
	}
	if len(refs) > 0 {
		return &FlowInUseError{refs}
	}
	_, err = tx.Exec(ctx, `DELETE FROM chat_flow WHERE id::text = $1`, fid)
	return err
}

// AssignFlow makes a connection use a custom flow, or the shop's default one (flowID empty). Moving it forgets where
// the customers of that connection were, and only of that connection. It reports whether anything changed.
func AssignFlow(ctx context.Context, tx pgx.Tx, connectionID, flowID string) (changed bool, err error) {
	var old *string
	err = tx.QueryRow(ctx, `SELECT flow_id::text FROM chat_device WHERE tenant_id = `+thisTenant+` AND id::text = $1 FOR UPDATE`, connectionID).Scan(&old)
	if errors.Is(err, pgx.ErrNoRows) {
		return false, ErrConnectionNotFound
	}
	if err != nil {
		return false, err
	}
	var target *string
	if flowID != "" {
		var found string
		if err := tx.QueryRow(ctx, `SELECT id::text FROM chat_flow WHERE id::text = $1`, flowID).Scan(&found); errors.Is(err, pgx.ErrNoRows) {
			return false, ErrFlowNotFound
		} else if err != nil {
			return false, err
		}
		target = &found
	}
	if (old == nil) == (target == nil) && (old == nil || *old == *target) {
		return false, nil
	}
	if _, err := tx.Exec(ctx, `UPDATE chat_device SET flow_id = $2::uuid WHERE tenant_id = `+thisTenant+` AND id::text = $1`, connectionID, target); err != nil {
		if isPg(err, "23503") { // the flow was removed between reading and writing
			return false, ErrFlowNotFound
		}
		return false, err
	}
	_, err = tx.Exec(ctx, `DELETE FROM chat_flow_contact WHERE connection_id::text = $1`, connectionID)
	return true, err
}

// FlowOf says which custom flow a connection of the shop uses; none means the default flow. The connection must
// belong to the shop of the transaction.
func FlowOf(ctx context.Context, tx pgx.Tx, connectionID string) (flowID string, err error) {
	var id *string
	err = tx.QueryRow(ctx, `SELECT flow_id::text FROM chat_device WHERE tenant_id = `+thisTenant+` AND id::text = $1 FOR SHARE`, connectionID).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", ErrConnectionNotFound
	}
	if err != nil || id == nil {
		return "", err
	}
	return *id, nil
}

// FlowNames maps the custom flows of the shop by id, for the connection list.
func FlowNames(ctx context.Context, tx pgx.Tx) (flowOfConnection map[string]string, names map[string]string, err error) {
	flowOfConnection, names = map[string]string{}, map[string]string{}
	rows, err := tx.Query(ctx, `SELECT d.id::text, f.id::text, f.name FROM chat_device d JOIN chat_flow f ON f.tenant_id = d.tenant_id AND f.id = d.flow_id WHERE d.tenant_id = `+thisTenant)
	if err != nil {
		return nil, nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var conn, flow, name string
		if err := rows.Scan(&conn, &flow, &name); err != nil {
			return nil, nil, err
		}
		flowOfConnection[conn], names[flow] = flow, name
	}
	return flowOfConnection, names, rows.Err()
}
