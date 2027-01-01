package mcpbusiness

import (
	"context"
	"encoding/json"
	"slices"
	"strings"
	"time"

	"github.com/google/jsonschema-go/jsonschema"

	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/scheduling"
)

// maxOrders bounds what one question reads; past it the answer says it is partial.
const maxOrders = 3000

// order is what a question reads of one: no name, no phone, no address, no text the customer wrote.
type order struct {
	day, status, kind, window string
	totalCents                int64
	partial                   bool
	holdExpires               time.Time
	snapshot                  ordering.Snapshot
	load                      []byte
}

// holding is a confirmed order, or one still keeping its place while the shop does not answer. An order whose wait
// ran out is neither, though the panel only marks it when someone looks.
func orders(ctx context.Context, c *Call, from, to time.Time) ([]order, error) {
	rows, err := c.Tx.Query(ctx, `SELECT day::text, status, kind, time_window, total_cents, partial, hold_expires_at, snapshot, load
		FROM customer_order WHERE day BETWEEN $1::date AND $2::date AND (status = $3 OR status = $4 AND hold_expires_at > $5)
		ORDER BY day, created_at LIMIT $6`, from.Format(scheduling.DateLayout), to.Format(scheduling.DateLayout),
		ordering.Confirmed, ordering.Sent, c.Now, maxOrders+1)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []order{}
	for rows.Next() {
		var o order
		var snapshot []byte
		if err := rows.Scan(&o.day, &o.status, &o.kind, &o.window, &o.totalCents, &o.partial, &o.holdExpires, &snapshot, &o.load); err != nil {
			return nil, err
		}
		if err := json.Unmarshal(snapshot, &o.snapshot); err != nil {
			return nil, err
		}
		out = append(out, o)
	}
	if len(out) > maxOrders {
		out = out[:maxOrders]
		c.Warn("Há pedidos demais no período: a resposta é parcial. Peça um período menor.")
	}
	return out, rows.Err()
}

// Item is how many of a product a day makes.
type Item struct {
	Product   string `json:"produto"`
	Confirmed int    `json:"quantidade_confirmada"`
	Pending   int    `json:"quantidade_aguardando_resposta"`
}

type items map[string]*Item

// add counts the product lines of an order, with the names they had when it was made.
func (m items) add(o order, ready map[string]string) {
	count := func(name string, n int) {
		it := m[name]
		if it == nil {
			it = &Item{Product: name}
			m[name] = it
		}
		if o.status == ordering.Confirmed {
			it.Confirmed += n
		} else {
			it.Pending += n
		}
	}
	if o.kind == ordering.Ready {
		var taken map[string]int
		_ = json.Unmarshal(o.load, &taken)
		for id, n := range taken {
			name := ready[id]
			if name == "" {
				name = "item de pronta entrega"
			}
			count(name, n)
		}
		return
	}
	// A cake of the model from before the shop's own products is kept apart from the other lines.
	if s := o.snapshot.Selection; s.WeightG > 0 || s.TierCount > 0 {
		count("Bolo festivo", 1)
	}
	for i, e := range o.snapshot.Extras {
		n := 1
		if i < len(o.snapshot.Lines) {
			if cfg := o.snapshot.Lines[i].Config; cfg != nil {
				n = max(cfg.Quantity, 1)
			}
		}
		count(e.Title, n)
	}
}

func (m items) list() []Item {
	out := []Item{}
	for _, it := range m {
		out = append(out, *it)
	}
	slices.SortFunc(out, func(a, b Item) int { return strings.Compare(a.Product, b.Product) })
	return out
}

func readyNames(ctx context.Context, c *Call) (map[string]string, error) {
	rows, err := c.Tx.Query(ctx, `SELECT id::text, name FROM ready_item`)
	if err != nil {
		return nil, err
	}
	out := map[string]string{}
	var id, name string
	for rows.Next() {
		if err := rows.Scan(&id, &name); err != nil {
			return nil, err
		}
		out[id] = name
	}
	return out, rows.Err()
}

// Line is how much of a production a day has taken.
type Line struct {
	Name     string `json:"producao"`
	Used     int    `json:"usado"`
	Capacity int    `json:"capacidade"`
	Left     int    `json:"vagas"`
}

// agendaRead is the shop's agenda and what the period already holds of it.
type agendaRead struct {
	settings scheduling.Settings
	used     scheduling.Used
}

func readAgenda(ctx context.Context, c *Call, from, to time.Time) (agendaRead, error) {
	s, err := scheduling.Get(ctx, c.Tx)
	if err != nil {
		return agendaRead{}, err
	}
	used, err := ordering.Usage(ctx, c.Tx, s, from, to, c.Now)
	return agendaRead{s, used}, err
}

// day says how a date stands: "aberta", "lotada" or "fechada", with the productions when the agenda limits them.
func (a agendaRead) day(d time.Time) (string, []Line) {
	lines := []Line{}
	if slices.Contains(a.settings.Blocked, d.Format(scheduling.DateLayout)) {
		return "fechada_pela_loja", lines
	}
	if !a.settings.Attends(d) {
		return "sem_atendimento", lines
	}
	if !a.settings.Limited {
		return "aberta_sem_limite", lines
	}
	room := false
	for n, l := range a.settings.Lines {
		of := l.Capacity[d.Weekday()]
		if of == 0 {
			continue
		}
		left := max(a.settings.Room(n, d, a.used), 0)
		lines = append(lines, Line{Name: l.Name, Used: a.used[d.Format(scheduling.DateLayout)][n], Capacity: of, Left: left})
		room = room || left > 0
	}
	switch {
	case len(lines) == 0:
		return "sem_atendimento", lines
	case !room:
		return "lotada", lines
	}
	return "aberta", lines
}

type productionDay struct {
	Date      string `json:"data"`
	Confirmed int    `json:"pedidos_confirmados"`
	Pending   int    `json:"pedidos_aguardando_resposta"`
	Items     []Item `json:"itens"`
	Agenda    string `json:"agenda"`
	Lines     []Line `json:"capacidade"`
}

const noPayments = "O sistema não registra sinais nem pagamentos de pedidos; nenhum valor recebido é informado."

func production() *Tool {
	return &Tool{
		Name: "business_producao_da_semana", Title: "Produção por dia", Scope: "production:read",
		Description: "O que a loja precisa produzir em cada dia de entrega ou retirada: pedidos confirmados e, à parte, os que aguardam resposta, com produtos, quantidades e vagas da agenda. Sem dados de clientes. Só leitura.",
		Schema: object([]string{"inicio"}, map[string]*jsonschema.Schema{
			"inicio":            day("Primeiro dia"),
			"dias":              integer(1, MaxDays, "Quantos dias, 7 por padrão"),
			"incluir_pendentes": boolean("Incluir pedidos ainda sem resposta da loja; sim por padrão"),
		}),
		run: func(ctx context.Context, c *Call) (any, error) {
			var in struct {
				From    string `json:"inicio"`
				Days    int    `json:"dias"`
				Pending *bool  `json:"incluir_pendentes"`
			}
			if err := c.decode(&in); err != nil {
				return nil, err
			}
			from, err := date("inicio", in.From, c.today())
			if err != nil {
				return nil, err
			}
			if in.Days == 0 {
				in.Days = 7
			}
			to := from.AddDate(0, 0, in.Days-1)
			found, err := orders(ctx, c, from, to)
			if err != nil {
				return nil, err
			}
			ready, err := readyNames(ctx, c)
			if err != nil {
				return nil, err
			}
			a, err := readAgenda(ctx, c, from, to)
			if err != nil && err != scheduling.ErrNotSet {
				return nil, err
			}
			set := err == nil
			if !set {
				c.Warn("A agenda não está configurada: não há capacidade para informar.")
			}
			out := make([]productionDay, 0, in.Days)
			for i := range in.Days {
				d := from.AddDate(0, 0, i)
				v := productionDay{Date: d.Format(scheduling.DateLayout), Agenda: "nao_configurada", Lines: []Line{}}
				if set {
					v.Agenda, v.Lines = a.day(d)
				}
				m := items{}
				for _, o := range found {
					if o.day != v.Date {
						continue
					}
					switch {
					case o.status == ordering.Confirmed:
						v.Confirmed++
					case in.Pending == nil || *in.Pending:
						v.Pending++
					default:
						continue
					}
					m.add(o, ready)
				}
				v.Items = m.list()
				out = append(out, v)
			}
			c.Warn(noPayments)
			return map[string]any{"dias": out}, nil
		},
	}
}

type windowCount struct {
	Window string `json:"horario"`
	Orders int    `json:"pedidos"`
}

type summaryDay struct {
	Date           string        `json:"data"`
	Confirmed      int           `json:"pedidos_confirmados"`
	Pending        int           `json:"pedidos_aguardando_resposta"`
	ConfirmedCents int64         `json:"valor_confirmado_centavos"`
	ToAgree        int           `json:"confirmados_com_valor_a_combinar"`
	Items          []Item        `json:"itens"`
	Windows        []windowCount `json:"horarios_confirmados"`
}

func daySummary() *Tool {
	return &Tool{
		Name: "business_resumo_do_dia", Title: "Resumo do dia e do dia seguinte", Scope: "orders:read",
		Description: "Pedidos de um dia e do seguinte, o que aguarda resposta da loja e, se o dia for hoje, a pronta entrega. Sem dados de clientes. Só leitura.",
		Schema:      object(nil, map[string]*jsonschema.Schema{"data": day("Dia; hoje por padrão")}),
		run: func(ctx context.Context, c *Call) (any, error) {
			var in struct {
				Date string `json:"data"`
			}
			if err := c.decode(&in); err != nil {
				return nil, err
			}
			d, err := date("data", in.Date, c.today())
			if err != nil {
				return nil, err
			}
			found, err := orders(ctx, c, d, d.AddDate(0, 0, 1))
			if err != nil {
				return nil, err
			}
			ready, err := readyNames(ctx, c)
			if err != nil {
				return nil, err
			}
			summary := func(d time.Time) summaryDay {
				v := summaryDay{Date: d.Format(scheduling.DateLayout), Windows: []windowCount{}}
				m, windows := items{}, map[string]int{}
				for _, o := range found {
					if o.day != v.Date {
						continue
					}
					if o.status == ordering.Confirmed {
						v.Confirmed++
						v.ConfirmedCents += o.totalCents
						windows[o.window]++
						if o.partial {
							v.ToAgree++
						}
					} else {
						v.Pending++
					}
					m.add(o, ready)
				}
				for w, n := range windows {
					v.Windows = append(v.Windows, windowCount{w, n})
				}
				slices.SortFunc(v.Windows, func(a, b windowCount) int { return strings.Compare(a.Window, b.Window) })
				v.Items = m.list()
				return v
			}
			var waiting struct {
				Orders int        `json:"pedidos"`
				Cents  int64      `json:"valor_centavos"`
				First  *time.Time `json:"primeiro_vence_em"`
			}
			if err := c.Tx.QueryRow(ctx, `SELECT count(*), coalesce(sum(total_cents), 0)::bigint, min(hold_expires_at) FROM customer_order
				WHERE status = $1 AND hold_expires_at > $2`, ordering.Sent, c.Now).Scan(&waiting.Orders, &waiting.Cents, &waiting.First); err != nil {
				return nil, err
			}
			out := map[string]any{"dia": summary(d), "dia_seguinte": summary(d.AddDate(0, 0, 1)), "aguardando_resposta_em_qualquer_data": waiting}
			if d.Equal(c.today()) {
				today, err := ordering.Today(ctx, c.Tx, c.Now)
				if err != nil {
					return nil, err
				}
				stock, err := ordering.Stock(ctx, c.Tx, c.Now)
				if err != nil {
					return nil, err
				}
				list := []map[string]any{}
				for _, s := range stock {
					if s.Quantity > 0 || s.Reserved > 0 {
						list = append(list, map[string]any{"produto": s.Name, "quantidade": s.Quantity, "reservadas": s.Reserved, "restantes": s.Left})
					}
				}
				out["pronta_entrega"] = map[string]any{"vendendo_agora": today.Selling(c.Now), "encerra_as": today.Closes, "itens": list}
			}
			c.Warn(noPayments)
			return out, nil
		},
	}
}
