package mcpbusiness

// Opportunities and campaigns for the owner's assistant (decision 0070): counts, never people, and at most a draft.
// Approving and queuing is done only in the panel, with the password.

import (
	"context"
	"errors"
	"strconv"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/feature"
	"criedoseujeito/api/internal/growth"
)

func growthOn(ctx context.Context, c *Call) error {
	if !feature.On(ctx, c.Tx, feature.Growth) {
		return &Error{Code: CodeDisabled, Message: "Campanhas estão desligadas no momento.", Retryable: true}
	}
	return ownerOnly(c)
}

func growthQuestion(name, title, description string, answer func(context.Context, *Call) (any, error)) *Tool {
	return &Tool{Name: name, Title: title, Description: description, Scope: "growth:read", Included: growth.Included,
		Schema: object(nil, map[string]*jsonschema.Schema{}),
		run: func(ctx context.Context, c *Call) (any, error) {
			if err := growthOn(ctx, c); err != nil {
				return nil, err
			}
			return answer(ctx, c)
		}}
}

func growthTools() []*Tool {
	return []*Tool{
		growthQuestion("growth_oportunidades", "Oportunidades da loja", "O que está esperando a loja: dias sem encomenda, cotações sem pedido, avaliações sem resposta, datas comemorativas. Sem dados de clientes e sem promessa de venda.",
			func(ctx context.Context, c *Call) (any, error) {
				list, err := growth.Opportunities(ctx, c.Tx, c.Now)
				return map[string]any{"oportunidades": list}, err
			}),
		growthQuestion("growth_segmentar", "Públicos que aceitaram receber", "Quantas pessoas que aceitaram receber novidades há em cada público. Nunca quem; menos de 5 não é informado.",
			func(ctx context.Context, c *Call) (any, error) {
				list, err := growth.Sizes(ctx, c.Tx, c.Now)
				return map[string]any{"publicos": list}, err
			}),
		growthQuestion("growth_resultados", "Resultados das campanhas", "As campanhas da loja e o que aconteceu com cada uma. O canal é um simulador: nada é enviado.",
			func(ctx context.Context, c *Call) (any, error) {
				list, err := growth.List(ctx, c.Tx)
				return map[string]any{"campanhas": list, "canal": "simulador"}, err
			}),
	}
}

func campaignPlan(ctx context.Context, c *Call) (p plan, err error) {
	in, err := arguments[struct {
		Segment string `json:"publico"`
		Subject string `json:"assunto"`
		Body    string `json:"mensagem"`
		Days    int    `json:"dias"`
	}](c)
	if err != nil {
		return p, err
	}
	if err = growthOn(ctx, c); err != nil {
		return p, err
	}
	input := growth.Input{Segment: in.Segment, Subject: in.Subject, Body: in.Body, Days: in.Days}
	var field *growth.FieldError
	if err = input.Check(); errors.As(err, &field) {
		return p, gone(field.Field, field.Message)
	} else if err != nil {
		return p, err
	}
	p.preview = Preview{Summary: "Guardar o rascunho da campanha \"" + input.Subject + "\".",
		Changes: []Change{{Field: "público", After: input.Segment}, {Field: "assunto", After: input.Subject},
			{Field: "mensagem", After: input.Body}, {Field: "validade em dias", After: strconv.Itoa(input.Days)}},
		Notes: []string{"Fica em rascunho. A aprovação e a fila são feitas no painel."}}
	p.depends = input
	p.apply = func(ctx context.Context) (map[string]any, error) {
		id, err := growth.Draft(ctx, c.Tx, c.userID, input, c.Now)
		return map[string]any{"campanha": id, "situacao": "rascunho", "proximo": "Aprovar no painel, em /painel/campanhas."}, err
	}
	return p, nil
}
