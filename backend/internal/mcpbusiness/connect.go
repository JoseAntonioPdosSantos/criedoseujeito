package mcpbusiness

// What is connected to the shop, for the owner's assistant (decision 0075). It ends a connection only after the
// person approves; it never creates one nor touches a webhook.

import (
	"context"
	"errors"
	"net/url"
	"strings"
	"time"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/connect"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/mcpauth"
)

func connectOn(ctx context.Context, c *Call) error {
	if !feature.On(ctx, c.Tx, feature.Connect) {
		return &Error{Code: CodeDisabled, Message: "As integrações estão desligadas no momento.", Retryable: true}
	}
	return ownerOnly(c)
}

type connection struct {
	Grant   string   `json:"conexao"`
	App     string   `json:"aplicativo"`
	Scopes  []string `json:"permissoes"`
	Since   string   `json:"desde"`
	Expires string   `json:"vence_em"`
	Current bool     `json:"esta_conexao"`
}

func connections(ctx context.Context, c *Call, limit, offset int) ([]connection, error) {
	rows, err := c.Tx.Query(ctx, `SELECT g.id::text, k.name, g.scopes, g.created_at, g.expires_at FROM mcp_grant g JOIN mcp_client k ON k.id = g.client_id
		WHERE g.revoked_at IS NULL AND g.expires_at > now() ORDER BY g.created_at DESC, g.id LIMIT $1 OFFSET $2`, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []connection{}
	for rows.Next() {
		var k connection
		var since, until time.Time
		if err := rows.Scan(&k.Grant, &k.App, &k.Scopes, &since, &until); err != nil {
			return nil, err
		}
		k.Since, k.Expires, k.Current = since.UTC().Format(time.RFC3339), until.UTC().Format(time.RFC3339), k.Grant == c.grantID
		out = append(out, k)
	}
	return out, rows.Err()
}

func connectTools(writing bool) []*Tool {
	list := []*Tool{
		{Name: "connect_listar_integracoes", Title: "Aplicativos conectados", Scope: "integrations:read",
			Description: "Conexões em vigor desta loja: aplicativo, permissões e validade. Sem nomes de pessoas.",
			Schema:      object(nil, map[string]*jsonschema.Schema{"cursor": cursor()}),
			run: func(ctx context.Context, c *Call) (any, error) {
				if err := connectOn(ctx, c); err != nil {
					return nil, err
				}
				in, err := arguments[struct {
					Cursor string `json:"cursor"`
				}](c)
				if err != nil {
					return nil, err
				}
				limit, offset, err := c.page(25, in.Cursor, "connections")
				if err != nil {
					return nil, err
				}
				found, err := connections(ctx, c, limit+1, offset)
				if err != nil {
					return nil, err
				}
				if len(found) > limit {
					found, c.next = found[:limit], c.sign("connections", offset+limit)
				}
				return map[string]any{"conexoes": found}, nil
			}},
		{Name: "connect_status_webhooks", Title: "Estado dos avisos", Scope: "webhooks:read",
			Description: "Para cada destino de aviso da loja, quantos envios esperam, chegaram ou foram abandonados no período. Só o nome do servidor, sem caminho nem segredo.",
			Schema:      object(nil, map[string]*jsonschema.Schema{"inscricao": text(40, "Só um destino, pelo id"), "dias": integer(1, 30, "Período; 7 por padrão")}),
			run: func(ctx context.Context, c *Call) (any, error) {
				if err := connectOn(ctx, c); err != nil {
					return nil, err
				}
				in, err := arguments[struct {
					ID   string `json:"inscricao"`
					Days int    `json:"dias"`
				}](c)
				if err != nil {
					return nil, err
				}
				if in.Days == 0 {
					in.Days = 7
				}
				found, err := connect.Subscriptions(ctx, c.Tx, c.Now.AddDate(0, 0, -in.Days))
				if err != nil {
					return nil, err
				}
				out := []map[string]any{}
				for _, s := range found {
					if in.ID != "" && s.ID != in.ID {
						continue
					}
					host := ""
					if u, err := url.Parse(s.URL); err == nil {
						host = u.Host
					}
					out = append(out, map[string]any{"inscricao": s.ID, "servidor": host, "eventos": s.Events, "situacao": s.Status,
						"esperando": s.Pending, "entregues": s.Sent, "abandonados": s.Dead})
				}
				return map[string]any{"destinos": out, "dias": in.Days}, nil
			}},
	}
	if writing {
		list = append(list, prepare("connect_preparar_revogacao", "Encerrar uma conexão", "Prepara o encerramento da conexão de um aplicativo com a loja.",
			[]string{"conexao"}, map[string]*jsonschema.Schema{"conexao": text(40, "Id em connect_listar_integracoes")}))
	}
	return list
}

func revocationPlan(ctx context.Context, c *Call) (p plan, err error) {
	in, err := arguments[struct {
		Grant string `json:"conexao"`
	}](c)
	if err != nil {
		return p, err
	}
	if err = connectOn(ctx, c); err != nil {
		return p, err
	}
	found, err := connections(ctx, c, 200, 0)
	if err != nil {
		return p, err
	}
	var k *connection
	for i := range found {
		if found[i].Grant == in.Grant {
			k = &found[i]
		}
	}
	if k == nil {
		return p, gone("conexao", "Esta conexão não está em vigor.")
	}
	note := "O aplicativo perde o acesso na hora. Para voltar, a pessoa precisa autorizar de novo."
	if k.Current {
		note = "É a conexão deste assistente: depois de executar, ele não acessa mais nada."
	}
	p.preview = Preview{Summary: "Encerrar a conexão de " + k.App + ".", Changes: []Change{{Field: "permissões", Before: strings.Join(k.Scopes, " "), After: "nenhuma"}},
		Notes: []string{note}}
	p.depends = []any{k.Grant, k.Scopes}
	p.apply = func(ctx context.Context) (map[string]any, error) {
		err := mcpauth.RevokeIn(ctx, c.Tx, c.userID, c.TenantID, k.Grant)
		if errors.Is(err, mcpauth.ErrNotFound) {
			return nil, &Error{Code: CodeConflict, Message: "A conexão já foi encerrada."}
		}
		return map[string]any{"conexao": k.Grant, "situacao": "encerrada"}, err
	}
	return p, nil
}
