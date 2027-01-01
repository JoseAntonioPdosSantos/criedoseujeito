package mcpbusiness

import (
	"context"
	"time"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/scheduling"
)

// alertDays is how far ahead an idle agenda is looked for.
const alertDays = 7

// alerts is what is waiting for the shop now. It is asked; nothing is sent.
func alerts() *Tool {
	return &Tool{
		Name: "business_alertas", Title: "O que pede atenção", Scope: "alerts:read",
		Description: "Pedidos aguardando resposta, dias abertos sem nenhum pedido e avaliações sem resposta. Só contagens e datas, sem clientes. Não envia nada. Só leitura.",
		Schema:      object(nil, map[string]*jsonschema.Schema{}),
		run: func(ctx context.Context, c *Call) (any, error) {
			var waiting int
			var soonest *time.Time
			if err := c.Tx.QueryRow(ctx, `SELECT count(*), min(hold_expires_at) FROM customer_order WHERE status = $1 AND hold_expires_at > $2`,
				ordering.Sent, c.Now).Scan(&waiting, &soonest); err != nil {
				return nil, err
			}
			first := c.today().AddDate(0, 0, 1)
			a, err := readAgenda(ctx, c, first, first.AddDate(0, 0, alertDays-1))
			if err != nil {
				return nil, err
			}
			busy := map[string]bool{}
			found, err := orders(ctx, c, first, first.AddDate(0, 0, alertDays-1))
			if err != nil {
				return nil, err
			}
			for _, o := range found {
				busy[o.day] = true
			}
			idle := []string{}
			for i := range alertDays {
				d := first.AddDate(0, 0, i)
				if key := d.Format(scheduling.DateLayout); a.settings.Attends(d) && !busy[key] {
					idle = append(idle, key)
				}
			}
			insights, err := reputation.Study(ctx, c.Tx)
			if err != nil {
				return nil, err
			}
			out := map[string]any{"pedidos_aguardando_resposta": waiting, "dias_abertos_sem_pedido": idle, "avaliacoes_sem_resposta": insights.Waiting}
			if soonest != nil {
				out["primeiro_prazo_vence_em"] = soonest.UTC().Format(time.RFC3339)
			}
			return out, nil
		},
	}
}
