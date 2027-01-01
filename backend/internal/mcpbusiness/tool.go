// Package mcpbusiness is what an assistant may ask about a shop (decision 0066): questions that only read, answered
// from the same rules as the panel, and, where turned on, changes a person approves before they are made (decision
// 0067). Nothing names a customer.
package mcpbusiness

import (
	"context"
	"encoding/json"
	"errors"
	"strconv"
	"strings"
	"time"

	"github.com/google/jsonschema-go/jsonschema"
	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/scheduling"
)

// SchemaVersion is the version of the answers' shape.
const SchemaVersion = "1.0"

// Error is a refusal an assistant can act on. It never says what exists elsewhere.
type Error struct {
	Code      string         `json:"code"`
	Message   string         `json:"message"`
	Retryable bool           `json:"retryable"`
	Details   map[string]any `json:"details_minimos,omitempty"`
}

func (e *Error) Error() string { return e.Code + ": " + e.Message }

// Codes of refusal.
const (
	CodeForbidden   = "FORBIDDEN"
	CodePlanLimit   = "PLAN_LIMIT"
	CodeInvalid     = "INVALID_ARGUMENT"
	CodeUnavailable = "DATA_UNAVAILABLE"
	CodeDisabled    = "TEMPORARY_FAILURE"
)

func invalid(field, message string) error {
	return &Error{Code: CodeInvalid, Message: message, Details: map[string]any{"campo": field}}
}

// Call is one question, already authorized. Tx is a read-only transaction of the shop of the consent.
type Call struct {
	Tx       pgx.Tx
	TenantID string
	Role     identity.Role
	Limits   plans.Limits
	Now      time.Time
	Zone     *time.Location
	args     json.RawMessage
	// Cursor signs and reads the opaque position of a list, tied to this consent, tool and filters.
	sign func(filters string, offset int) string
	read func(filters, cursor string) (int, bool)
	// warnings and next go in the answer's meta.
	warnings []string
	next     string
	// What a change needs: whose consent it is, where it is approved and how an order is answered.
	grantID, userID, clientID, requestID string
	scopes                               []string
	approveURL                           func(id string) string
	decide                               Decide
}

// Decide answers an order with the same rules as the panel.
type Decide func(ctx context.Context, tx pgx.Tx, id, userID string, d ordering.Decision) (ordering.Order, error)

// Warn adds a caveat the person should hear.
func (c *Call) Warn(text string) { c.warnings = append(c.warnings, text) }

func (c *Call) today() time.Time { return scheduling.Day(c.Now, c.Zone) }

func (c *Call) decode(v any) error {
	if err := json.Unmarshal(c.args, v); err != nil {
		return invalid("argumentos", "Argumentos inválidos.")
	}
	return nil
}

// date reads a local date, or gives def when empty.
func date(field, v string, def time.Time) (time.Time, error) {
	if v == "" {
		return def, nil
	}
	d, err := time.Parse(scheduling.DateLayout, v)
	if err != nil || d.Year() < 2000 || d.Year() > 2100 {
		return d, invalid(field, "Use uma data no formato AAAA-MM-DD.")
	}
	return d, nil
}

// MaxDays is the longest period one question covers.
const MaxDays = 31

func period(from, to string, defFrom, defTo time.Time) (time.Time, time.Time, error) {
	a, err := date("inicio", from, defFrom)
	if err != nil {
		return a, a, err
	}
	b, err := date("fim", to, defTo)
	if err != nil {
		return a, b, err
	}
	if b.Before(a) || int(b.Sub(a).Hours()/24)+1 > MaxDays {
		return a, b, invalid("fim", "Escolha um período de 1 a "+strconv.Itoa(MaxDays)+" dias, com o fim depois do início.")
	}
	return a, b, nil
}

// page is the limit and the position asked for a list.
func (c *Call) page(limit int, cursor, filters string) (int, int, error) {
	if limit == 0 {
		limit = 25
	}
	if cursor == "" {
		return limit, 0, nil
	}
	offset, ok := c.read(filters, cursor)
	if !ok {
		return 0, 0, invalid("cursor", "Cursor inválido para esta consulta. Comece sem cursor.")
	}
	return limit, offset, nil
}

// Tool is one question.
type Tool struct {
	Name, Title, Description string
	Scope                    string
	// Write says the tool runs in a transaction that may write; AnyWrite that any permission to change opens it.
	Write, AnyWrite bool
	// Included says whether the shop's plan has what the tool needs; nil: every plan.
	Included func(plans.Features) bool
	Schema   *jsonschema.Schema
	run      func(context.Context, *Call) (any, error)
	resolved *jsonschema.Resolved
}

// Meta goes with every answer.
type Meta struct {
	RequestID     string   `json:"request_id"`
	AsOf          string   `json:"as_of"`
	SchemaVersion string   `json:"schema_version"`
	Timezone      string   `json:"timezone"`
	Currency      string   `json:"currency"`
	Warnings      []string `json:"warnings"`
	NextCursor    string   `json:"next_cursor,omitempty"`
}

// Answer is the envelope of every result.
type Answer struct {
	Status string `json:"status"` // ok or error
	Data   any    `json:"data,omitempty"`
	Error  *Error `json:"error,omitempty"`
	Meta   Meta   `json:"meta"`
}

// Request is what the server knows when it runs a tool.
type Request struct {
	Tx       pgx.Tx
	TenantID string
	Role     identity.Role
	Limits   plans.Limits
	Now      time.Time
	Args     json.RawMessage
	Sign     func(filters string, offset int) string
	Read     func(filters, cursor string) (int, bool)

	GrantID, UserID, ClientID, RequestID string
	Scopes                               []string
	ApproveURL                           func(id string) string
	Decide                               Decide
}

// Check validates the arguments against the tool's schema: required, types, limits and no field of another name.
func (t *Tool) Check(args json.RawMessage) (json.RawMessage, error) {
	if len(args) == 0 || string(args) == "null" {
		args = json.RawMessage(`{}`)
	}
	var v map[string]any
	if err := json.Unmarshal(args, &v); err != nil || v == nil {
		return nil, invalid("argumentos", "Envie os argumentos como um objeto.")
	}
	if err := t.resolved.Validate(v); err != nil {
		// The text names only the schema and what the caller sent.
		return nil, &Error{Code: CodeInvalid, Message: "Argumentos inválidos: " + clip(err.Error(), 200)}
	}
	return args, nil
}

func clip(s string, n int) string {
	if r := []rune(s); len(r) > n {
		return string(r[:n])
	}
	return s
}

// Run answers a question that passed Check.
func (t *Tool) Run(ctx context.Context, r Request) (data any, warnings []string, next string, zone, currency string, err error) {
	c := &Call{Tx: r.Tx, TenantID: r.TenantID, Role: r.Role, Limits: r.Limits, Now: r.Now, args: r.Args, sign: r.Sign, read: r.Read, warnings: []string{},
		grantID: r.GrantID, userID: r.UserID, clientID: r.ClientID, requestID: r.RequestID, scopes: r.Scopes, approveURL: r.ApproveURL, decide: r.Decide}
	if err = r.Tx.QueryRow(ctx, `SELECT timezone, currency FROM tenant WHERE id = $1`, r.TenantID).Scan(&zone, &currency); err != nil {
		return
	}
	if c.Zone, err = scheduling.ZoneOf(ctx, r.Tx); err != nil {
		return
	}
	zone, currency = c.Zone.String(), strings.TrimSpace(currency)
	data, err = t.run(ctx, c)
	if errors.Is(err, scheduling.ErrNotSet) {
		err = &Error{Code: CodeUnavailable, Message: "A loja ainda não configurou a agenda."}
	}
	return data, c.warnings, c.next, zone, currency, err
}

func object(required []string, props map[string]*jsonschema.Schema) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "object", Properties: props, Required: required, AdditionalProperties: &jsonschema.Schema{Not: &jsonschema.Schema{}}}
}

func day(description string) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "string", Pattern: `^\d{4}-\d{2}-\d{2}$`, Description: description + " (AAAA-MM-DD, calendário da loja)"}
}

func integer(min, max float64, description string) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "integer", Minimum: &min, Maximum: &max, Description: description}
}

func boolean(description string) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "boolean", Description: description}
}

func cursor() *jsonschema.Schema {
	n := 200
	return &jsonschema.Schema{Type: "string", MaxLength: &n, Description: "next_cursor da resposta anterior, com os mesmos filtros"}
}

// Tools are the questions of Business, in the order they are listed.
func Tools() []*Tool { return With(false, false) }

// With adds to the questions the alerts and the changes, where each is turned on.
func With(alerting, writing bool) []*Tool {
	list := []*Tool{production(), daySummary(), monthFinance(), margin(), agenda(), menu(), reviews(), lostCustomers()}
	if alerting {
		list = append(list, alerts())
	}
	if writing {
		list = append(list, writeTools()...)
	}
	if feature.Env(feature.Growth) {
		list = append(list, growthTools()...)
		if writing {
			t := prepare("growth_preparar_campanha", "Preparar campanha", "Prepara o rascunho de uma campanha para quem aceitou receber novidades. Nada é enviado: a aprovação é no painel.",
				[]string{"publico", "assunto", "mensagem"}, map[string]*jsonschema.Schema{"publico": text(10, "ALL, NEW, REPEAT ou AWAY"),
					"assunto": text(80, "Assunto, sem endereço nem telefone"), "mensagem": text(600, "Texto, sem endereço, telefone ou saúde"), "dias": integer(1, 30, "Validade em dias")})
			t.Included = growth.Included
			list = append(list, t)
		}
	}
	if feature.Env(feature.RFQ) {
		list = append(list, rfqQuestion())
		if writing {
			list = append(list, prepare("rfq_preparar_proposta", "Preparar proposta de orçamento", "Prepara a proposta a um pedido de orçamento.",
				[]string{"pedido", "valor_centavos", "descricao"}, map[string]*jsonschema.Schema{"pedido": text(40, "Id do pedido de orçamento"),
					"valor_centavos": integer(1, 100_000_000, "Valor"), "entrega_centavos": integer(0, 100_000_000, "Entrega"), "descricao": text(500, "O que inclui, sem contato nem saúde")}))
		}
	}
	if feature.Env(feature.Supply) {
		list = append(list, supplyTools(writing)...)
	}
	if feature.Env(feature.Intelligence) {
		list = append(list, intelligenceTools()...)
	}
	if feature.Env(feature.Connect) {
		list = append(list, connectTools(writing)...)
	}
	for _, t := range list {
		r, err := t.Schema.Resolve(nil)
		if err != nil {
			panic(err) // the schemas are constants
		}
		t.resolved = r
	}
	return list
}
