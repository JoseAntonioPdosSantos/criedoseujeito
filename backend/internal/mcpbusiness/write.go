package mcpbusiness

import (
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/google/jsonschema-go/jsonschema"
	"github.com/jackc/pgx/v5"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/gift"
	"criedoseujeito/api/internal/growth"
	"criedoseujeito/api/internal/identity"
	"criedoseujeito/api/internal/ordering"
	"criedoseujeito/api/internal/plans"
	"criedoseujeito/api/internal/product"
	"criedoseujeito/api/internal/protect"
	"criedoseujeito/api/internal/reputation"
	"criedoseujeito/api/internal/scheduling"
)

func ownerOnly(c *Call) error {
	if c.Role != identity.RoleOwner {
		return &Error{Code: CodeForbidden, Message: "Só quem é dono da loja faz esta mudança."}
	}
	return nil
}

func gone(field, message string) error {
	return &Error{Code: CodeInvalid, Message: message, Details: map[string]any{"campo": field}}
}

func yesNo(v bool, yes, no string) string {
	if v {
		return yes
	}
	return no
}

func money(v *int64) string {
	if v == nil {
		return "sem preço"
	}
	return discover.Reais(*v)
}

// productNamed finds one product of the draft by id or by name; two of the same name are not guessed between.
func productNamed(types []product.Type, want string) (int, error) {
	if i := slices.IndexFunc(types, func(t product.Type) bool { return t.ID == want }); i >= 0 {
		return i, nil
	}
	found := -1
	for i, t := range types {
		if discover.Fold(t.Name) == discover.Fold(want) {
			if found >= 0 {
				return 0, gone("produto", "Há mais de um produto com este nome: use o id de business_cardapio.")
			}
			found = i
		}
	}
	if found < 0 {
		return 0, gone("produto", "Não há este produto no cardápio.")
	}
	return found, nil
}

// draftChange edits the menu being written, never the published one.
func draftChange(ctx context.Context, c *Call, name string, edit func(d *catalog.Document, i int) (Preview, error)) (p plan, err error) {
	if err = ownerOnly(c); err != nil {
		return p, err
	}
	v, err := catalog.Draft(ctx, c.Tx)
	if err != nil {
		return p, err
	}
	i, err := productNamed(v.Document.ProductTypes, name)
	if err != nil {
		return p, err
	}
	p.depends = []any{v.Revision, v.Version, v.Document.ProductTypes[i]}
	if p.preview, err = edit(&v.Document, i); err != nil {
		return p, err
	}
	p.preview.Notes = append(p.preview.Notes, "Muda só o rascunho: os clientes veem depois que você publicar o cardápio no painel.")
	p.apply = func(ctx context.Context) (map[string]any, error) {
		if _, err := catalog.SaveDraft(ctx, c.Tx, v.Revision, v.Document); err != nil {
			if errors.Is(err, catalog.ErrConflict) {
				return nil, &Error{Code: CodeConflict, Message: "O cardápio mudou enquanto isso. Prepare de novo."}
			}
			return nil, &Error{Code: CodeInvalid, Message: "O cardápio não aceita esta mudança: " + clip(err.Error(), 200)}
		}
		return map[string]any{"rascunho_salvo": true, "publicado": false}, nil
	}
	return p, nil
}

func orderByProtocol(ctx context.Context, c *Call, protocol string) (o ordering.Order, err error) {
	var id string
	err = c.Tx.QueryRow(ctx, `SELECT id::text FROM customer_order WHERE protocol = upper($1)`, protocol).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return o, gone("pedido", "Não há pedido com este protocolo.")
	}
	if err != nil {
		return o, err
	}
	return ordering.Get(ctx, c.Tx, id, c.Now)
}

var statusWords = map[string]string{ordering.Sent: "aguardando resposta", ordering.Confirmed: "confirmado", ordering.Refused: "recusado",
	ordering.Expired: "expirado", ordering.Cancelled: "cancelado"}

// decision plans the shop's answer to an order. Nothing is sent to the customer: the panel shows the message.
func decision(ctx context.Context, c *Call, protocol, action, note string, agreed bool, value *int64, next string) (p plan, err error) {
	o, err := orderByProtocol(ctx, c, protocol)
	if err != nil {
		return p, err
	}
	waiting := o.Status == ordering.Sent && o.HoldExpiresAt.After(c.Now)
	switch {
	case action == "cancel" && o.Status != ordering.Confirmed, action != "cancel" && !waiting:
		return p, &Error{Code: CodeConflict, Message: "O pedido está " + statusWords[o.Status] + " e não aceita esta mudança."}
	case action == "confirm" && o.Partial && (!agreed || value == nil || *value < 0):
		return p, gone("valor_combinado_centavos", "Este pedido tem itens sem valor: combine com o cliente e informe valor_combinado=true e valor_combinado_centavos com o valor fechado dos produtos.")
	case action == "confirm" && (o.Gift || o.GiftReview):
		return p, &Error{Code: CodeForbidden, Message: "Presentes são conferidos e confirmados no painel."}
	}
	p.depends = []any{o.ID, o.Status, o.TotalCents, o.Day, o.Window}
	p.preview = Preview{Summary: "Pedido " + o.Protocol + " de " + discover.Date(o.Day) + " " + o.Window, Changes: []Change{
		{"situação", statusWords[o.Status], next}, {"valor", discover.Reais(o.TotalCents), discover.Reais(o.TotalCents)}},
		Notes: []string{"Nenhuma mensagem é enviada ao cliente: avise pelo painel.", "Não há pagamento pelo sistema: nada é cobrado nem devolvido."}}
	if note != "" {
		p.preview.Changes = append(p.preview.Changes, Change{"recado ao cliente", "", note})
	}
	if action == "confirm" && o.Partial && value != nil {
		p.preview.Changes = append(p.preview.Changes, Change{"valor combinado dos produtos", "a combinar", discover.Reais(*value)})
		p.depends = []any{o.ID, o.Status, o.TotalCents, o.Day, o.Window, *value}
	}
	p.apply = func(ctx context.Context) (map[string]any, error) {
		if c.decide == nil {
			return nil, &Error{Code: CodeDisabled, Message: "Esta mudança não está disponível."}
		}
		done, err := c.decide(ctx, c.Tx, o.ID, c.userID, ordering.Decision{Action: action, Note: note, Agreed: agreed, AgreedCents: value})
		var field *ordering.FieldError
		switch {
		case errors.Is(err, ordering.ErrState):
			return nil, &Error{Code: CodeConflict, Message: "O pedido mudou enquanto isso. Prepare de novo."}
		case errors.Is(err, ordering.ErrAgreement):
			return nil, gone("valor_combinado_centavos", "Combine o valor com o cliente antes de confirmar.")
		case errors.Is(err, protect.ErrHeld):
			return nil, &Error{Code: CodeForbidden, Message: "Este pedido é respondido no painel."}
		case errors.Is(err, gift.ErrStale), errors.Is(err, gift.ErrCheck):
			return nil, &Error{Code: CodeForbidden, Message: "Presentes são conferidos e confirmados no painel."}
		case errors.As(err, &field):
			return nil, gone("observacao", "Confira o recado.")
		case err != nil:
			return nil, err
		}
		return map[string]any{"pedido": done.Protocol, "situacao": statusWords[done.Status], "cliente_avisado": false}, nil
	}
	return p, nil
}

// arguments decodes those of a change.
func arguments[T any](c *Call) (in T, err error) { return in, c.decode(&in) }

// changeIncluded says what the plan must have for a change, for those that depend on it: checked when the change is
// listed and again when it runs.
var changeIncluded = map[string]func(plans.Features) bool{"growth_preparar_campanha": growth.Included}

var changes = map[string]change{
	"connect_preparar_revogacao":    {"integrations:write", revocationPlan},
	"supply_solicitar_cotacao":      {"supply:write", quotePlan},
	"supply_aderir_compra_coletiva": {"supply:write", pledgePlan},
	"rfq_preparar_proposta":         {"rfq:write", proposalPlan},
	"growth_preparar_campanha":      {"campaign:write", campaignPlan},
	"business_fechar_data": {"schedule:write", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			Date string `json:"data"`
			Open bool   `json:"aberta"`
		}](c)
		if err != nil {
			return p, err
		}
		if err = ownerOnly(c); err != nil {
			return p, err
		}
		day, err := date("data", in.Date, c.today())
		if err != nil {
			return p, err
		}
		if !day.After(c.today()) {
			return p, gone("data", "Só dá para fechar ou abrir datas a partir de amanhã.")
		}
		if _, err := c.Tx.Exec(ctx, `SELECT 1 FROM schedule FOR UPDATE`); err != nil {
			return p, err
		}
		s, err := scheduling.Get(ctx, c.Tx)
		if err != nil {
			return p, err
		}
		key := day.Format(scheduling.DateLayout)
		closed := slices.Contains(s.Blocked, key)
		switch {
		case in.Open && !closed:
			return p, gone("data", "Esta data não está fechada por você.")
		case !in.Open && closed:
			return p, gone("data", "Esta data já está fechada.")
		}
		var orders int
		if err := c.Tx.QueryRow(ctx, `SELECT count(*) FROM customer_order WHERE day = $1::date AND (status = $2 OR status = $3 AND hold_expires_at > $4)`,
			key, ordering.Confirmed, ordering.Sent, c.Now).Scan(&orders); err != nil {
			return p, err
		}
		p.depends = []any{s, orders}
		state := func(closed bool) string { return yesNo(closed, "fechada", "sem bloqueio") }
		p.preview = Preview{Summary: "Agenda de " + day.Format("02/01/2006"), Changes: []Change{{"data", state(closed), state(!in.Open)}}}
		if orders > 0 {
			p.preview.Notes = []string{"A data tem " + strconv.Itoa(orders) + " pedido(s): eles continuam como estão."}
		}
		if in.Open && !s.Days[day.Weekday()] {
			p.preview.Notes = append(p.preview.Notes, "Este dia da semana não tem atendimento: continuará sem receber pedidos.")
		}
		p.apply = func(ctx context.Context) (map[string]any, error) {
			next := s
			if in.Open {
				next.Blocked = slices.DeleteFunc(slices.Clone(s.Blocked), func(d string) bool { return d == key })
			} else {
				next.Blocked = append(slices.Clone(s.Blocked), key)
			}
			next, err := next.Normalize()
			if err != nil {
				return nil, &Error{Code: CodeInvalid, Message: clip(err.Error(), 200)}
			}
			return map[string]any{"data": key, "fechada": !in.Open}, scheduling.Save(ctx, c.Tx, next)
		}
		return p, nil
	}},
	"business_atualizar_pronta_entrega": {"ready:write", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			Item  string `json:"item"`
			Delta int    `json:"quantidade_a_somar"`
			Price *int64 `json:"preco_centavos"`
		}](c)
		if err != nil {
			return p, err
		}
		if in.Delta == 0 && in.Price == nil {
			return p, gone("quantidade_a_somar", "Informe a quantidade a somar ou o novo preço.")
		}
		if in.Price != nil {
			if err = ownerOnly(c); err != nil {
				return p, err
			}
		}
		stock, err := ordering.Stock(ctx, c.Tx, c.Now)
		if err != nil {
			return p, err
		}
		found := -1
		for i, s := range stock {
			if discover.Fold(s.Name) == discover.Fold(in.Item) {
				if found >= 0 {
					return p, gone("item", "Há mais de um item com este nome: mude pelo painel.")
				}
				found = i
			}
		}
		if found < 0 {
			return p, gone("item", "Não há este item de pronta entrega.")
		}
		s := stock[found]
		p.depends = s
		p.preview = Preview{Summary: "Pronta entrega: " + s.Name}
		if in.Delta != 0 {
			p.preview.Changes = append(p.preview.Changes, Change{"quantidade de hoje", strconv.Itoa(s.Quantity),
				strconv.Itoa(min(max(s.Quantity+in.Delta, s.Reserved, 0), 10000))})
			p.preview.Notes = append(p.preview.Notes, "A quantidade nunca fica abaixo do que já está reservado.")
		}
		if in.Price != nil {
			p.preview.Changes = append(p.preview.Changes, Change{"preço", discover.Reais(s.PriceCents), discover.Reais(*in.Price)})
		}
		p.apply = func(ctx context.Context) (map[string]any, error) {
			if in.Delta != 0 {
				if err := ordering.Move(ctx, c.Tx, s.ID, in.Delta, c.Now); err != nil {
					return nil, err
				}
			}
			if in.Price != nil {
				item := s.ReadyItem
				item.PriceCents = *in.Price
				// The allergens are the ones already reviewed, unchanged.
				if _, err := ordering.SaveItem(ctx, c.Tx, item, true, false); err != nil {
					return nil, err
				}
			}
			return map[string]any{"item": s.Name}, nil
		}
		return p, nil
	}},
	"business_responder_avaliacao": {"reviews:write", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			ID   string `json:"avaliacao"`
			Text string `json:"resposta"`
		}](c)
		if err != nil {
			return p, err
		}
		if err = ownerOnly(c); err != nil {
			return p, err
		}
		reply := strings.TrimSpace(in.Text)
		if reply == "" || utf8.RuneCountInString(reply) > 1000 {
			return p, gone("resposta", "Use de 1 a 1000 letras.")
		}
		var current, comment string
		var rating int
		err = c.Tx.QueryRow(ctx, `SELECT reply, comment, rating FROM review WHERE id::text = $1 AND status = 'PUBLISHED' FOR UPDATE`, in.ID).
			Scan(&current, &comment, &rating)
		if errors.Is(err, pgx.ErrNoRows) {
			return p, gone("avaliacao", "Não há esta avaliação publicada.")
		}
		if err != nil {
			return p, err
		}
		p.depends = []any{in.ID, current, comment, rating}
		p.preview = Preview{Summary: "Resposta à avaliação de nota " + strconv.Itoa(rating), Changes: []Change{{"resposta pública", current, reply}},
			Notes: []string{"A resposta aparece na página da loja."}}
		if comment != "" {
			p.preview.Notes = append(p.preview.Notes, "Comentário do cliente: "+clip(comment, 300))
		}
		p.apply = func(ctx context.Context) (map[string]any, error) {
			err := reputation.Reply(ctx, c.Tx, in.ID, c.userID, reply)
			return map[string]any{"avaliacao": in.ID, "respondida": true}, err
		}
		return p, nil
	}},
	"business_atualizar_preco": {"pricing:write", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			Product string `json:"produto"`
			Base    *int64 `json:"preco_base_centavos"`
			PerKg   *int64 `json:"preco_por_kg_centavos"`
		}](c)
		if err != nil {
			return p, err
		}
		if (in.Base == nil) == (in.PerKg == nil) {
			return p, gone("preco_base_centavos", "Informe o preço base ou o preço por kg, um dos dois.")
		}
		return draftChange(ctx, c, in.Product, func(d *catalog.Document, i int) (Preview, error) {
			t := &d.ProductTypes[i]
			out := Preview{Summary: "Preço de " + t.Name}
			if t.PriceOnRequest {
				return out, gone("produto", "Este produto é sob consulta: o preço não é publicado.")
			}
			field, cell, value := "preço base", &t.BaseCents, in.Base
			if in.PerKg != nil {
				field, cell, value = "preço por kg", &t.BasePerKgCents, in.PerKg
			}
			// A price the product does not use is not invented for it.
			if *cell == nil {
				return out, gone("produto", "Este produto não usa "+field+": ajuste pelo painel.")
			}
			out.Changes = []Change{{field, money(*cell), money(value)}}
			v := *value
			*cell = &v
			return out, nil
		})
	}},
	"business_atualizar_cardapio": {"catalog:write", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			Product  string  `json:"produto"`
			Active   *bool   `json:"ativo"`
			Name     *string `json:"nome"`
			Summary  *string `json:"descricao"`
			Category *string `json:"categoria"`
		}](c)
		if err != nil {
			return p, err
		}
		if in.Active == nil && in.Name == nil && in.Summary == nil && in.Category == nil {
			return p, gone("produto", "Diga o que mudar: ativo, nome, descricao ou categoria.")
		}
		return draftChange(ctx, c, in.Product, func(d *catalog.Document, i int) (Preview, error) {
			t := &d.ProductTypes[i]
			out := Preview{Summary: "Cardápio: " + t.Name}
			if in.Active != nil {
				if *in.Active && !t.Active && c.Limits.MaxProducts > 0 && d.ActiveProducts() >= c.Limits.MaxProducts {
					return out, &Error{Code: CodePlanLimit, Message: "O plano da loja não permite mais produtos ativos."}
				}
				out.Changes = append(out.Changes, Change{"à venda", yesNo(t.Active, "sim", "não"), yesNo(*in.Active, "sim", "não")})
				t.Active = *in.Active
			}
			set := func(field string, cell *string, value *string) {
				if value != nil {
					out.Changes = append(out.Changes, Change{field, *cell, strings.TrimSpace(*value)})
					*cell = strings.TrimSpace(*value)
				}
			}
			set("nome", &t.Name, in.Name)
			set("descrição", &t.Summary, in.Summary)
			set("categoria", &t.Category, in.Category)
			return out, nil
		})
	}},
	"business_avancar_pedido": {"orders:write", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			Order  string `json:"pedido"`
			Answer string `json:"decisao"`
			Note   string `json:"observacao"`
			Agreed bool   `json:"valor_combinado"`
			Value  *int64 `json:"valor_combinado_centavos"`
		}](c)
		if err != nil {
			return p, err
		}
		if in.Answer == "recusar" {
			return decision(ctx, c, in.Order, "refuse", in.Note, false, nil, "recusado")
		}
		return decision(ctx, c, in.Order, "confirm", in.Note, in.Agreed, in.Value, "confirmado")
	}},
	"business_cancelar_pedido": {"orders:cancel", func(ctx context.Context, c *Call) (p plan, err error) {
		in, err := arguments[struct {
			Order  string `json:"pedido"`
			Reason string `json:"motivo"`
		}](c)
		if err != nil {
			return p, err
		}
		return decision(ctx, c, in.Order, "cancel", in.Reason, false, nil, "cancelado")
	}},
}

func prepare(name, title, description string, required []string, props map[string]*jsonschema.Schema) *Tool {
	ch := changes[name]
	return &Tool{
		Name: name, Title: title, Scope: ch.scope, Write: true, Included: changeIncluded[name],
		Description: description + " Só prepara: devolve a prévia e o endereço onde a pessoa aprova. Nada muda antes de business_executar_acao.",
		Schema:      object(required, props),
		run: func(ctx context.Context, c *Call) (any, error) {
			p, err := ch.plan(ctx, c)
			if err != nil {
				return nil, err
			}
			return propose(ctx, c, name, ch.scope, p)
		},
	}
}

// writeTools are the changes, listed only where they are turned on.
func writeTools() []*Tool {
	cents := func(description string) *jsonschema.Schema { return integer(1, 100_000_000, description) }
	return []*Tool{
		prepare("business_fechar_data", "Fechar ou reabrir uma data", "Fecha uma data da agenda para novos pedidos, ou tira o bloqueio. Não muda a capacidade por dia.",
			[]string{"data", "aberta"}, map[string]*jsonschema.Schema{"data": day("Data"), "aberta": boolean("false para fechar, true para tirar o bloqueio")}),
		prepare("business_atualizar_pronta_entrega", "Atualizar pronta entrega", "Soma ou tira unidades de hoje de um item de pronta entrega, ou muda o preço dele (só a dona).",
			[]string{"item"}, map[string]*jsonschema.Schema{"item": text(80, "Nome do item"),
				"quantidade_a_somar": integer(-1000, 1000, "Unidades a somar; negativo tira"), "preco_centavos": cents("Novo preço")}),
		prepare("business_responder_avaliacao", "Responder uma avaliação", "Publica a resposta da loja a uma avaliação.",
			[]string{"avaliacao", "resposta"}, map[string]*jsonschema.Schema{"avaliacao": actionID(), "resposta": text(1000, "Texto público")}),
		prepare("business_atualizar_preco", "Mudar um preço", "Muda o preço base ou por kg de um produto no rascunho do cardápio.",
			[]string{"produto"}, map[string]*jsonschema.Schema{"produto": text(80, "Id ou nome do produto"),
				"preco_base_centavos": cents("Novo preço base"), "preco_por_kg_centavos": cents("Novo preço por kg")}),
		prepare("business_atualizar_cardapio", "Mudar um produto", "Liga ou desliga um produto, ou muda nome, descrição e categoria, no rascunho do cardápio.",
			[]string{"produto"}, map[string]*jsonschema.Schema{"produto": text(80, "Id ou nome do produto"), "ativo": boolean("À venda"),
				"nome": text(60, "Novo nome"), "descricao": text(200, "Nova descrição"), "categoria": text(40, "Nova categoria")}),
		prepare("business_avancar_pedido", "Confirmar ou recusar um pedido", "Responde a um pedido que aguarda. Não avisa o cliente e não cobra nada.",
			[]string{"pedido", "decisao"}, map[string]*jsonschema.Schema{"pedido": text(20, "Protocolo"),
				"decisao":    {Type: "string", Enum: []any{"confirmar", "recusar"}},
				"observacao": text(300, "Recado que fica no pedido"), "valor_combinado": boolean("O valor dos itens sem preço foi combinado"),
				"valor_combinado_centavos": integer(0, 2_000_000_000, "Valor fechado dos produtos, em centavos, quando o pedido tem itens sem preço")}),
		prepare("business_cancelar_pedido", "Cancelar um pedido", "Cancela um pedido confirmado. Não avisa o cliente e não devolve dinheiro.",
			[]string{"pedido", "motivo"}, map[string]*jsonschema.Schema{"pedido": text(20, "Protocolo"), "motivo": text(300, "Motivo")}),
		{Name: "business_estorno", Title: "Estorno", Scope: "payments:refund",
			Description: "Devolução de dinheiro. O sistema não recebe nem devolve pagamentos: sempre recusa e explica.",
			Schema:      object(nil, map[string]*jsonschema.Schema{"pedido": text(20, "Protocolo")}),
			run: func(context.Context, *Call) (any, error) {
				return nil, &Error{Code: CodeUnavailable, Message: "O sistema não processa pagamentos: o estorno é combinado direto com o cliente."}
			}},
		executeTool(), statusTool(),
	}
}

func executeTool() *Tool {
	min, max := 8, 80
	return &Tool{
		Name: "business_executar_acao", Title: "Executar mudança aprovada", Write: true, AnyWrite: true,
		Description: "Faz uma vez a mudança que a pessoa aprovou. Repetir com a mesma chave devolve o mesmo resultado, sem refazer.",
		Schema: object([]string{"acao", "chave"}, map[string]*jsonschema.Schema{"acao": actionID(),
			"chave": {Type: "string", MinLength: &min, MaxLength: &max, Description: "Chave de repetição, escolhida por você, uma por mudança"}}),
		run: execute,
	}
}

func execute(ctx context.Context, c *Call) (any, error) {
	in, err := arguments[struct {
		ID  string `json:"acao"`
		Key string `json:"chave"`
	}](c)
	if err != nil {
		return nil, err
	}
	tool, scope, status, ver, args, expires, key, result, err := stored(ctx, c, in.ID)
	if err != nil {
		return nil, err
	}
	sum := sha256.Sum256([]byte(in.Key))
	switch {
	case status == "EXECUTED" && slices.Equal(key, sum[:]):
		c.Warn("Mudança já feita antes com esta chave: nada foi repetido.")
		return json.RawMessage(result), nil
	case status == "EXECUTED":
		return nil, &Error{Code: CodeIdempotent, Message: "Esta mudança já foi feita com outra chave."}
	case status == "REFUSED":
		return nil, &Error{Code: CodeApproval, Message: "A pessoa recusou esta mudança."}
	case !expires.After(c.Now):
		return nil, &Error{Code: CodeExpired, Message: "A mudança venceu. Prepare de novo."}
	case status != "APPROVED":
		return nil, &Error{Code: CodeApproval, Message: "A pessoa ainda não aprovou.", Retryable: true, Details: map[string]any{"aprovar_em": c.approveURL(in.ID)}}
	case !slices.Contains(c.scopes, scope):
		return nil, &Error{Code: CodeForbidden, Message: "Esta conexão não permite mais esta mudança."}
	}
	var used bool
	if err := c.Tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM mcp_action WHERE grant_id = $1 AND idempotency_hash = $2)`, c.grantID, sum[:]).Scan(&used); err != nil {
		return nil, err
	}
	if used {
		return nil, &Error{Code: CodeIdempotent, Message: "Esta chave já foi usada em outra mudança."}
	}
	ch, ok := changes[tool]
	if !ok {
		return nil, &Error{Code: CodeDisabled, Message: "Esta mudança não existe mais."}
	}
	// A change turned off by the platform is not made, even if approved before.
	var off bool
	if err := c.Tx.QueryRow(ctx, `SELECT EXISTS (SELECT 1 FROM mcp_block WHERE kind = 'TOOL' AND value = $1)`, tool).Scan(&off); err != nil {
		return nil, err
	}
	if off {
		return nil, &Error{Code: CodeDisabled, Message: "Esta mudança está desligada no momento.", Retryable: true}
	}
	// The plan may have lost the resource since the approval.
	if has := changeIncluded[tool]; has != nil && c.Limits.Features != nil && !has(*c.Limits.Features) {
		return nil, &Error{Code: CodePlanLimit, Message: "O plano da loja não inclui este recurso."}
	}
	asked := *c
	asked.args = args
	p, err := ch.plan(ctx, &asked)
	var refused *Error
	if errors.As(err, &refused) {
		return nil, &Error{Code: CodeConflict, Message: "O que a mudança dependia mudou: " + refused.Message}
	}
	if err != nil {
		return nil, err
	}
	now, err := version(p.depends)
	if err != nil {
		return nil, err
	}
	if now != ver {
		return nil, &Error{Code: CodeConflict, Message: "Os dados mudaram desde a prévia. Prepare de novo para a pessoa ver o que vale agora."}
	}
	done, err := p.apply(ctx)
	if err != nil {
		return nil, err
	}
	done["acao"], done["situacao_da_acao"] = in.ID, "executada"
	raw, err := json.Marshal(done)
	if err != nil {
		return nil, err
	}
	if _, err := c.Tx.Exec(ctx, `UPDATE mcp_action SET status = 'EXECUTED', executed_at = $2, idempotency_hash = $3, result = $4 WHERE id::text = $1`,
		in.ID, c.Now, sum[:], raw); err != nil {
		return nil, err
	}
	if _, err := c.Tx.Exec(ctx, `INSERT INTO audit_log (tenant_id, actor_id, action, request_id) VALUES ($1, $2, $3, $4)`,
		c.TenantID, c.userID, "ASSISTANT:"+tool, c.requestID); err != nil {
		return nil, err
	}
	return done, nil
}

func statusTool() *Tool {
	return &Tool{
		Name: "business_situacao_da_acao", Title: "Situação de uma mudança", AnyWrite: true,
		Description: "Diz se uma mudança preparada foi aprovada, recusada, executada ou venceu. Só leitura.",
		Schema:      object([]string{"acao"}, map[string]*jsonschema.Schema{"acao": actionID()}),
		run: func(ctx context.Context, c *Call) (any, error) {
			in, err := arguments[struct {
				ID string `json:"acao"`
			}](c)
			if err != nil {
				return nil, err
			}
			var status string
			var expires time.Time
			err = c.Tx.QueryRow(ctx, `SELECT status, expires_at FROM mcp_action WHERE id::text = $1 AND grant_id = $2`, in.ID, c.grantID).Scan(&status, &expires)
			if errors.Is(err, pgx.ErrNoRows) {
				return nil, gone("acao", "Não há esta mudança nesta conexão.")
			}
			if err != nil {
				return nil, err
			}
			word := map[string]string{"PENDING": "aguardando_aprovacao", "APPROVED": "aprovada", "REFUSED": "recusada", "EXECUTED": "executada"}[status]
			if !expires.After(c.Now) && status != "EXECUTED" && status != "REFUSED" {
				word = "vencida"
			}
			return map[string]any{"acao": in.ID, "situacao": word, "vale_ate": expires.UTC().Format(time.RFC3339)}, nil
		},
	}
}
