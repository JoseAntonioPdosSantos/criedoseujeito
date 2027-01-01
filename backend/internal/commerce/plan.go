package commerce

// The public tools of decisions 0071 and 0072. Neither keeps anything: the request for a quote is written by the
// person in the account, and a party plan is only worked out.

import (
	"context"
	"encoding/json"
	"net/url"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/events"
	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/rfq"
)

func off(ctx context.Context, env Env, name string) error {
	if !feature.On(ctx, env.Pool, name) {
		return refuse("FEATURE_DISABLED", "Isto está desligado no momento.", "")
	}
	return nil
}

func planTools() []*Tool {
	all := []*Tool{}
	if feature.Env(feature.RFQ) {
		all = append(all, &Tool{Name: "commerce_solicitar_orcamento", Title: "Montar pedido de orçamento",
			Description: "Confere um pedido de orçamento e devolve o endereço onde a pessoa, na própria conta, revisa e publica. Não envia nem guarda nada. Sem dados pessoais nem de saúde.",
			Schema: object([]string{"categoria", "descricao", "cidade", "uf", "data", "quantidade"}, m{
				"categoria": str(60, "Tipo de produto"), "descricao": str(500, "O que se quer, sem dados pessoais nem de saúde"), "cidade": str(80, "Cidade"),
				"uf": str(2, "Estado"), "data": date(), "quantidade": number(1, 10000, "Quantidade"), "orcamento_centavos": number(1, 100_000_000, "Valor máximo"),
				"entrega": {Type: "boolean", Description: "true para entrega"},
			}),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				if err := off(ctx, env, feature.RFQ); err != nil {
					return nil, nil, err
				}
				a, err := decode[struct {
					Category    string `json:"categoria"`
					Description string `json:"descricao"`
					City        string `json:"cidade"`
					UF          string `json:"uf"`
					Day         string `json:"data"`
					Quantity    int    `json:"quantidade"`
					Budget      *int64 `json:"orcamento_centavos"`
					Delivery    bool   `json:"entrega"`
				}](raw)
				if err != nil {
					return nil, nil, err
				}
				r := rfq.Request{Category: a.Category, Description: a.Description, City: a.City, UF: a.UF, Day: a.Day,
					Quantity: a.Quantity, BudgetCents: a.Budget, Delivery: a.Delivery}
				if err := r.Check(env.Now); err != nil {
					if field, ok := err.(*rfq.FieldError); ok {
						return nil, nil, refuse("INVALID_ARGUMENT", field.Message, field.Field)
					}
					return nil, nil, err
				}
				prefill, err := json.Marshal(r)
				if err != nil {
					return nil, nil, err
				}
				return map[string]any{"previa": r, "revisar_em": env.Origin + "/conta#orcamentos/" + url.PathEscape(string(prefill))},
					[]string{"Nada foi enviado nem guardado: a pessoa revisa e publica na própria conta."}, nil
			}})
	}
	if feature.Env(feature.Events) {
		all = append(all, &Tool{Name: "events_planejar", Title: "Planejar uma festa",
			Description: "Para cada tipo de item, o que a busca entre lojas mostra na cidade e na data. Não reserva, não pede e não soma preço desconhecido. Só leitura.",
			Schema: object([]string{"cidade", "data", "itens"}, m{"cidade": str(80, "Cidade"), "uf": str(2, "Estado"), "data": date(),
				"itens": list(1, events.MaxItems, &jsonschema.Schema{Type: "string"}, "Tipos de item, como bolo ou salgados")}),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				if err := off(ctx, env, feature.Events); err != nil {
					return nil, nil, err
				}
				a, err := decode[struct {
					City  string   `json:"cidade"`
					State string   `json:"uf"`
					Day   string   `json:"data"`
					Items []string `json:"itens"`
				}](raw)
				if err != nil {
					return nil, nil, err
				}
				found, err := events.Suggest(ctx, env.Pool, a.City, a.State, a.Day, a.Items, env.Now)
				if err != nil {
					return nil, nil, err
				}
				missing := []string{}
				for _, kind := range a.Items {
					if len(found[kind]) == 0 {
						missing = append(missing, kind)
					}
				}
				return map[string]any{"sugestoes": found, "sem_opcao": missing},
					[]string{noGuarantee, "Preço base publicado não é o preço final; frete à parte. Cada loja confirma o seu item."}, nil
			}})
	}
	return all
}
