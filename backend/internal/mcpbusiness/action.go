package mcpbusiness

// A change goes in three steps (decision 0067): the assistant prepares it and gets a preview, the person of the
// consent approves it on a page of the system, with the password, and only then the assistant executes it, once. What
// the change depended on is read again at that moment; if it moved, nothing is done.

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"time"

	"github.com/google/jsonschema-go/jsonschema"
	"github.com/jackc/pgx/v5"
)

// Codes of refusal of a change.
const (
	CodeApproval   = "APPROVAL_REQUIRED"
	CodeExpired    = "APPROVAL_EXPIRED"
	CodeConflict   = "VERSION_CONFLICT"
	CodeIdempotent = "IDEMPOTENCY_CONFLICT"
)

// ActionTTL is how long a prepared change waits to be approved and executed.
const ActionTTL = 10 * time.Minute

// maxWaiting bounds how many changes a consent leaves waiting.
const maxWaiting = 10

// Preview is what the person is asked to approve.
type Preview struct {
	Summary string   `json:"resumo"`
	Changes []Change `json:"mudancas"`
	Notes   []string `json:"avisos"`
}

// Change is one value, before and after.
type Change struct {
	Field  string `json:"campo"`
	Before string `json:"antes"`
	After  string `json:"depois"`
}

// plan is a change worked out against the shop as it is now: what it depends on, what it would do, and doing it.
type plan struct {
	depends any
	preview Preview
	apply   func(context.Context) (map[string]any, error)
}

type change struct {
	scope string
	plan  func(context.Context, *Call) (plan, error)
}

func version(v any) (string, error) {
	raw, err := json.Marshal(v)
	sum := sha256.Sum256(raw)
	return hex.EncodeToString(sum[:]), err
}

// propose stores a change for approval.
func propose(ctx context.Context, c *Call, tool, scope string, p plan) (any, error) {
	v, err := version(p.depends)
	if err != nil {
		return nil, err
	}
	if p.preview.Notes == nil {
		p.preview.Notes = []string{}
	}
	var waiting int
	if err := c.Tx.QueryRow(ctx, `SELECT count(*) FROM mcp_action WHERE grant_id = $1 AND status IN ('PENDING', 'APPROVED') AND expires_at > $2`,
		c.grantID, c.Now).Scan(&waiting); err != nil {
		return nil, err
	}
	if waiting >= maxWaiting {
		return nil, &Error{Code: CodeDisabled, Message: "Há mudanças demais esperando aprovação. Aprove, recuse ou aguarde vencerem.", Retryable: true}
	}
	preview, err := json.Marshal(p.preview)
	if err != nil {
		return nil, err
	}
	expires := c.Now.Add(ActionTTL)
	var id string
	if err := c.Tx.QueryRow(ctx, `INSERT INTO mcp_action (tenant_id, grant_id, user_id, client_id, tool, scope, args, preview, version, expires_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id::text`,
		c.TenantID, c.grantID, c.userID, c.clientID, tool, scope, []byte(c.args), preview, v, expires).Scan(&id); err != nil {
		return nil, err
	}
	c.Warn("Nada foi alterado ainda. A pessoa precisa abrir o endereço, conferir e aprovar; depois chame business_executar_acao.")
	return map[string]any{"acao": id, "previa": p.preview, "aprovar_em": c.approveURL(id), "vale_ate": expires.UTC().Format(time.RFC3339),
		"situacao": "aguardando_aprovacao"}, nil
}

// Action is a prepared change, as the approval page and the assistant see it.
type Action struct {
	ID, Tool, Scope, Status, GrantID, UserID, App string
	Preview                                       Preview
	CreatedAt, ExpiresAt                          time.Time
}

// ErrNoAction is a change that is not there to this person.
var ErrNoAction = errors.New("mcpbusiness: no such action")

// FindAction reads one change of the transaction's shop asked in the name of a person.
func FindAction(ctx context.Context, tx pgx.Tx, id, userID string) (a Action, err error) {
	var preview []byte
	err = tx.QueryRow(ctx, `SELECT a.id::text, a.tool, a.scope, a.status, a.grant_id::text, a.user_id::text, c.name, a.preview, a.created_at, a.expires_at
		FROM mcp_action a JOIN mcp_grant g ON g.id = a.grant_id AND g.tenant_id = a.tenant_id JOIN mcp_client c ON c.id = a.client_id
		WHERE a.id::text = $1 AND a.user_id::text = $2 AND g.revoked_at IS NULL AND g.expires_at > now()`, id, userID).
		Scan(&a.ID, &a.Tool, &a.Scope, &a.Status, &a.GrantID, &a.UserID, &a.App, &preview, &a.CreatedAt, &a.ExpiresAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return a, ErrNoAction
	}
	if err != nil {
		return a, err
	}
	return a, json.Unmarshal(preview, &a.Preview)
}

// DecideAction records the person's answer to a change still waiting.
func DecideAction(ctx context.Context, tx pgx.Tx, id, userID string, approve bool, now time.Time) error {
	status := "REFUSED"
	if approve {
		status = "APPROVED"
	}
	tag, err := tx.Exec(ctx, `UPDATE mcp_action SET status = $3, decided_at = $4 WHERE id::text = $1 AND user_id::text = $2 AND status = 'PENDING' AND expires_at > $4`,
		id, userID, status, now)
	if err == nil && tag.RowsAffected() == 0 {
		err = ErrNoAction
	}
	return err
}

func text(max int, description string) *jsonschema.Schema {
	min := 1
	return &jsonschema.Schema{Type: "string", MinLength: &min, MaxLength: &max, Description: description}
}

func actionID() *jsonschema.Schema {
	return &jsonschema.Schema{Type: "string", Pattern: `^[0-9a-f-]{36}$`, Description: "Identificador devolvido quando a mudança foi preparada"}
}

// stored reads, locked, a change of this consent.
func stored(ctx context.Context, c *Call, id string) (tool, scope, status, ver string, args []byte, expires time.Time, key, result []byte, err error) {
	err = c.Tx.QueryRow(ctx, `SELECT tool, scope, status, version, args, expires_at, idempotency_hash, result FROM mcp_action
		WHERE id::text = $1 AND grant_id = $2 FOR UPDATE`, id, c.grantID).Scan(&tool, &scope, &status, &ver, &args, &expires, &key, &result)
	if errors.Is(err, pgx.ErrNoRows) {
		err = &Error{Code: CodeInvalid, Message: "Não há esta mudança nesta conexão."}
	}
	return
}
