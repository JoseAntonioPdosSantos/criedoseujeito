package mcpbusiness

import (
	"cmp"
	"context"
	"time"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/costconfig"
	"criedoseujeito/api/internal/costing"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/scheduling"
)

func monthFinance() *Tool {
	return &Tool{
		Name: "business_financeiro_do_mes", Title: "Valores do mês", Scope: "finance:read",
		Description: "Valor dos pedidos confirmados com entrega ou retirada no mês, o que aguarda resposta e o que foi cancelado. Não é caixa: o sistema não registra pagamentos de pedidos. Só leitura.",
		Schema:      object([]string{"mes"}, map[string]*jsonschema.Schema{"mes": {Type: "string", Pattern: `^\d{4}-(0[1-9]|1[0-2])$`, Description: "Mês (AAAA-MM)"}}),
		run: func(ctx context.Context, c *Call) (any, error) {
			var in struct {
				Month string `json:"mes"`
			}
			if err := c.decode(&in); err != nil {
				return nil, err
			}
			first, err := time.Parse("2006-01", in.Month)
			if err != nil {
				return nil, invalid("mes", "Use o formato AAAA-MM.")
			}
			last := first.AddDate(0, 1, -1)
			var confirmed, toAgree, pending, cancelled, ready int
			var revenue, pendingCents, cancelledCents, readyCents int64
			if err := c.Tx.QueryRow(ctx, `SELECT
				  count(*) FILTER (WHERE status = $3), coalesce(sum(total_cents) FILTER (WHERE status = $3), 0)::bigint,
				  count(*) FILTER (WHERE status = $3 AND partial),
				  count(*) FILTER (WHERE status = $4 AND hold_expires_at > $6), coalesce(sum(total_cents) FILTER (WHERE status = $4 AND hold_expires_at > $6), 0)::bigint,
				  count(*) FILTER (WHERE status = $5), coalesce(sum(total_cents) FILTER (WHERE status = $5), 0)::bigint,
				  count(*) FILTER (WHERE status = $3 AND kind = $7), coalesce(sum(total_cents) FILTER (WHERE status = $3 AND kind = $7), 0)::bigint
				FROM customer_order WHERE day BETWEEN $1::date AND $2::date`,
				first.Format(scheduling.DateLayout), last.Format(scheduling.DateLayout), ordering.Confirmed, ordering.Sent, ordering.Cancelled, c.Now, ordering.Ready).
				Scan(&confirmed, &revenue, &toAgree, &pending, &pendingCents, &cancelled, &cancelledCents, &ready, &readyCents); err != nil {
				return nil, err
			}
			// Revenue is the products only, with the value settled and later adjustments: the same reading the panel
			// and the closing use. Delivery is apart.
			sales, _, err := costconfig.Sales(ctx, c.Tx, first.Format(scheduling.DateLayout), last.Format(scheduling.DateLayout), c.today().Format(scheduling.DateLayout))
			if err != nil {
				return nil, err
			}
			var delivery, upcoming int64
			valued := 0
			revenue, toAgree = 0, 0
			for _, s := range sales {
				if !s.ValueKnown {
					toAgree++
					continue
				}
				valued++
				revenue += s.ProductsCents
				delivery += s.DeliveryCents
				if s.Upcoming {
					upcoming += s.ProductsCents
				}
			}
			var ticket *int64
			if valued > 0 {
				v := (revenue*2 + int64(valued)) / (2 * int64(valued))
				ticket = &v
			}
			c.Warn(noPayments)
			if toAgree > 0 {
				c.Warn("Há pedidos confirmados sem valor combinado registrado: eles não entram na receita.")
			}
			if !last.Before(c.today()) {
				c.Warn("O mês não terminou: os valores ainda mudam.")
			}
			return map[string]any{
				"mes": in.Month, "criterio": "data de entrega ou retirada do pedido",
				"receita_confirmada_centavos": revenue, "entrega_centavos": delivery, "a_entregar_centavos": upcoming, "pedidos_confirmados": confirmed, "ticket_medio_centavos": ticket,
				"confirmados_com_valor_a_combinar": toAgree,
				"aguardando_resposta":              map[string]any{"pedidos": pending, "valor_centavos": pendingCents},
				"cancelados":                       map[string]any{"pedidos": cancelled, "valor_centavos": cancelledCents},
				"da_pronta_entrega":                map[string]any{"pedidos": ready, "valor_centavos": readyCents},
				"recebido_registrado_centavos":     nil,
				"recebido":                         "DATA_UNAVAILABLE",
			}, nil
		},
	}
}

type marginProduct struct {
	Name         string `json:"produto"`
	Units        int    `json:"unidades"`
	Lines        int    `json:"vendas"`
	LinesKnown   int    `json:"vendas_com_custo"`
	PriceCents   *int64 `json:"receita_centavos"`
	CostCents    *int64 `json:"custo_centavos"`
	Contribution *int64 `json:"margem_centavos"`
	Bps          *int64 `json:"margem_pontos_base"`
	Unavailable  string `json:"indisponivel,omitempty"`
}

const costCaveat = "Estimativa pelas fichas da loja: só entra o que foi lançado nelas. Não é lucro contábil nem dinheiro recebido."

func margin() *Tool {
	return &Tool{
		Name: "business_margem_por_produto", Title: "Margem por produto", Scope: "costs:read",
		Description: "Receita, custo e margem de contribuição por produto nos pedidos confirmados do período, com a cobertura. Custo desconhecido fica em branco, nunca zero. Só leitura.",
		Included:    func(f plans.Features) bool { return f.CostControl },
		Schema: object([]string{"inicio", "fim"}, map[string]*jsonschema.Schema{
			"inicio": day("Primeiro dia de entrega"), "fim": day("Último dia de entrega"),
			"limite": integer(1, 100, "Produtos por página, 25 por padrão"), "cursor": cursor(),
		}),
		run: func(ctx context.Context, c *Call) (any, error) {
			var in struct {
				From   string `json:"inicio"`
				To     string `json:"fim"`
				Limit  int    `json:"limite"`
				Cursor string `json:"cursor"`
			}
			if err := c.decode(&in); err != nil {
				return nil, err
			}
			from, to, err := period(in.From, in.To, c.today(), c.today())
			if err != nil {
				return nil, err
			}
			if w := c.Limits.MaxReportDays; w != nil && int(to.Sub(from).Hours()/24)+1 > *w {
				return nil, &Error{Code: CodePlanLimit, Message: "O plano da loja mostra um período menor por consulta.", Details: map[string]any{"dias_por_consulta": *w}}
			}
			a, b := from.Format(scheduling.DateLayout), to.Format(scheduling.DateLayout)
			filters := a + "|" + b
			limit, offset, err := c.page(in.Limit, in.Cursor, filters)
			if err != nil {
				return nil, err
			}
			policy, err := costing.GetPolicy(ctx, c.Tx)
			if err != nil {
				return nil, err
			}
			o, err := costconfig.OverviewOf(ctx, c.Tx, a, b, c.today().Format(scheduling.DateLayout), policy)
			if err != nil {
				return nil, err
			}
			list := []marginProduct{}
			for _, p := range o.Products {
				v := marginProduct{Name: p.Name, Units: p.Units, Lines: p.Lines, LinesKnown: p.LinesKnown,
					PriceCents: p.PriceCents, CostCents: p.CostCents, Contribution: p.ContributionCents, Bps: p.ContributionBps}
				if p.LinesKnown == 0 {
					v.Unavailable = cmp.Or(p.Reason, "sem custo completo: falta ficha ou preço de insumo")
				}
				list = append(list, v)
			}
			if offset < len(list) {
				end := min(offset+limit, len(list))
				if end < len(list) {
					c.next = c.sign(filters, end)
				}
				list = list[offset:end]
			} else {
				list = []marginProduct{}
			}
			totals := o.Totals
			if o.Orders.Unreconciled > 0 {
				c.Warn("Há pedidos antigos com custo não reconciliado: eles ficam fora da margem e não são reescritos.")
			}
			if o.Orders.ToAgree > 0 {
				c.Warn("Há pedidos com valor a combinar não registrado: eles ficam fora da receita e da margem.")
			}
			if o.Orders.Complete < o.Orders.Confirmed {
				c.Warn("Cobertura parcial: há pedidos confirmados sem custo completo, fora da margem.")
			}
			if o.Truncated {
				c.Warn("Há pedidos demais no período: a resposta é parcial.")
			}
			if !policy.Saved {
				c.Warn("A loja não salvou taxas e perdas: elas contam como zero.")
			}
			c.Warn(costCaveat)
			return map[string]any{
				"inicio": a, "fim": b, "criterio": "pedidos confirmados pela data de entrega, com o custo guardado na confirmação",
				"cobertura": o.Orders, "cobertura_detalhe": o.Coverage, "receita_confirmada_centavos": o.RevenueCents, "entrega_centavos": o.DeliveryCents,
				"recebido_registrado_centavos": nil, "versao_calculo": costconfig.Version, "totais_com_custo_completo": totals,
				"produtos": list, "alertas": o.Alerts,
			}, nil
		},
	}
}
