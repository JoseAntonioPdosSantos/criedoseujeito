package commerce

// The tools of Commerce: public, without a person or a credential. They show only shops that opted in to the search,
// only what those shops publish, and never a cost, a customer or a shop's internal id.

import (
	"context"
	"encoding/json"
	"errors"
	"slices"
	"strings"
	"time"

	"github.com/google/jsonschema-go/jsonschema"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"criedoseujeito/api/internal/catalog"
	"criedoseujeito/api/internal/discover"
	"criedoseujeito/api/internal/mcpbusiness"
	"criedoseujeito/api/internal/verify"
)

// Env is what the tools run on.
type Env struct {
	Pool  *pgxpool.Pool
	Vault *verify.Vault
	// Origin is the public address the links are made of.
	Origin string
	Now    time.Time
}

// Tool is one public question or simulation; only Write keeps something, the quote.
type Tool struct {
	Name, Title, Description string
	Write                    bool
	Schema                   *jsonschema.Schema
	run                      func(context.Context, Env, json.RawMessage) (any, []string, error)
	resolved                 *jsonschema.Resolved
}

// Run checks the arguments against the schema and answers. A refusal comes back as *mcpbusiness.Error.
func (t *Tool) Run(ctx context.Context, env Env, args json.RawMessage) (data any, warnings []string, err error) {
	if len(args) == 0 || string(args) == "null" {
		args = json.RawMessage(`{}`)
	}
	var v map[string]any
	if json.Unmarshal(args, &v) != nil || v == nil {
		return nil, nil, refuse(mcpbusiness.CodeInvalid, "Envie os argumentos como um objeto.", "")
	}
	if err := t.resolved.Validate(v); err != nil {
		return nil, nil, refuse(mcpbusiness.CodeInvalid, "Argumentos inválidos.", "")
	}
	data, warnings, err = t.run(ctx, env, args)
	var field *discover.FieldError
	var problem *Problem
	switch {
	case errors.As(err, &field):
		err = refuse(mcpbusiness.CodeInvalid, field.Message, field.Field)
	case errors.As(err, &problem):
		err = refuse(mcpbusiness.CodeInvalid, problem.Message, problem.Field)
	case errors.Is(err, discover.ErrNotListed):
		err = refuse(mcpbusiness.CodeUnavailable, "Esta loja não está disponível na busca.", "loja")
	}
	return data, warnings, err
}

func refuse(code, message, field string) error {
	e := &mcpbusiness.Error{Code: code, Message: message}
	if field != "" {
		e.Details = map[string]any{"campo": field}
	}
	return e
}

type m = map[string]*jsonschema.Schema

func object(required []string, props m) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "object", Properties: props, Required: required, AdditionalProperties: &jsonschema.Schema{Not: &jsonschema.Schema{}}}
}

func str(max int, description string) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "string", MaxLength: &max, Description: description}
}

func number(min, max float64, description string) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "integer", Minimum: &min, Maximum: &max, Description: description}
}

func list(min, max int, items *jsonschema.Schema, description string) *jsonschema.Schema {
	return &jsonschema.Schema{Type: "array", MinItems: &min, MaxItems: &max, Items: items, Description: description}
}

func shopID() *jsonschema.Schema {
	return &jsonschema.Schema{Type: "string", Pattern: `^lj_[A-Z0-9]{20,36}$`, Description: "Identificador público da loja, como veio da busca"}
}

func productID() *jsonschema.Schema { return str(40, "Identificador do produto, como veio da loja") }

func date() *jsonschema.Schema {
	return &jsonschema.Schema{Type: "string", Pattern: `^\d{4}-\d{2}-\d{2}$`, Description: "Data desejada (AAAA-MM-DD)"}
}

func itemSchema() *jsonschema.Schema {
	return object([]string{"produto"}, m{
		"produto": productID(), "quantidade": number(1, 10000, "Quantidade"), "andares": number(1, 10, "Andares, quando o produto tem"),
		"escolhas": list(0, 40, object([]string{"atributo", "opcoes"}, m{
			"atributo": str(40, "Id do atributo"), "andar": number(0, 9, "Andar, começando em 0"),
			"opcoes": list(0, 40, object([]string{"id"}, m{"id": str(40, "Id da opção"), "quantity": number(1, 10000, "Quantidade")}), "Opções escolhidas"),
		}), "Escolhas por atributo. Textos livres são preenchidos pela pessoa na loja."),
	})
}

func requestProps() m {
	return m{
		"loja": shopID(), "itens": list(1, maxItems, itemSchema(), "Produtos"),
		"entrega": {Type: "boolean", Description: "true para entrega; retirada por padrão"},
		"regiao":  str(80, "Nome da região de entrega da loja; sem ela o frete fica a combinar"), "data": date(),
	}
}

func searchProps() m {
	return m{
		"cidade": str(80, "Cidade"), "uf": str(2, "Estado"), "bairro": str(80, "Bairro"), "data": date(),
		"categoria":  str(60, "Categoria de produto"),
		"modalidade": {Type: "string", Enum: []any{"retirada", "entrega"}},
		"evitar":     list(0, len(catalog.Allergens), &jsonschema.Schema{Type: "string"}, "Alergênicos a evitar, pelo que as lojas declaram"),
		"limite":     number(1, discover.MaxPageSize, "Lojas por página"), "cursor": str(10, "proximo_cursor anterior"),
	}
}

type searchArgs struct {
	City     string   `json:"cidade"`
	State    string   `json:"uf"`
	District string   `json:"bairro"`
	Date     string   `json:"data"`
	Text     string   `json:"texto"`
	Words    []string `json:"palavras"`
	Category string   `json:"categoria"`
	Modality string   `json:"modalidade"`
	Avoid    []string `json:"evitar"`
	Budget   *int64   `json:"orcamento_centavos"`
	Limit    int      `json:"limite"`
	Cursor   string   `json:"cursor"`
}

func (a searchArgs) query() discover.Query {
	return discover.Query{City: a.City, State: a.State, District: a.District, Date: a.Date, Text: a.Text, Category: a.Category,
		Modality: a.Modality, Avoid: a.Avoid, BudgetCents: a.Budget, Limit: a.Limit, Cursor: a.Cursor}
}

const (
	noGuarantee = "Alergênicos são os declarados pelas lojas: não é garantia de ausência nem de falta de contato cruzado."
	estimate    = "Valor estimado pelas regras da loja agora; frete à parte quando a combinar. Nada foi reservado nem cobrado."
)

func decode[T any](raw json.RawMessage) (v T, err error) {
	if json.Unmarshal(raw, &v) != nil {
		return v, refuse(mcpbusiness.CodeInvalid, "Argumentos inválidos.", "")
	}
	return v, nil
}

func search(words bool) func(context.Context, Env, json.RawMessage) (any, []string, error) {
	return func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
		a, err := decode[searchArgs](raw)
		if err != nil {
			return nil, nil, err
		}
		q := a.query()
		if words {
			q.Text, q.AnyWord = strings.Join(a.Words, " "), true
		}
		page, err := discover.Search(ctx, env.Pool, q, env.Now)
		if err != nil {
			return nil, nil, err
		}
		warnings := []string{noGuarantee}
		if page.Partial {
			warnings = append(warnings, "A cidade tem mais lojas do que uma busca lê: refine.")
		}
		return map[string]any{"criterios": discover.Criteria, "resultados": page.Results, "total": page.Total, "proximo_cursor": page.Next}, warnings, nil
	}
}

// open runs fn with one shop of the search.
func open(ctx context.Context, env Env, id string, fn func(pgx.Tx, discover.Loaded) (any, error)) (out any, err error) {
	err = discover.Open(ctx, env.Pool, id, func(tx pgx.Tx, _ string, l discover.Loaded) (err error) {
		out, err = fn(tx, l)
		return err
	})
	return out, err
}

type requestArgs struct {
	Shop string `json:"loja"`
	Request
}

func simulateOne(ctx context.Context, env Env, shop string, r Request) (any, error) {
	return open(ctx, env, shop, func(tx pgx.Tx, l discover.Loaded) (any, error) {
		s, err := Simulate(ctx, tx, l, r, env.Now)
		return map[string]any{"loja": shop, "nome_da_loja": l.Shop.Name, "simulacao": s}, err
	})
}

// Tools are the public ones, in the order they are listed. Following an order is not among them: it needs the
// customer's verified identity, which this connection does not have.
func Tools() []*Tool {
	searching := searchProps()
	searching["texto"], searching["orcamento_centavos"] = str(80, "Palavras do que procura"), number(1, 100_000_000, "Valor máximo")
	budget := searchProps()
	budget["texto"], budget["orcamento_centavos"] = str(80, "Palavras do que procura"), number(1, 100_000_000, "Valor máximo, sem o frete")
	intent := searchProps()
	intent["palavras"], intent["orcamento_centavos"] = list(1, 6, str(30, "Palavra"), "O que a pessoa quer, em palavras soltas"), number(1, 100_000_000, "Valor máximo")

	all := []*Tool{
		{Name: "commerce_buscar_lojas", Title: "Buscar lojas", Description: "Lojas de uma cidade que recebem encomendas, com produtos que combinam. Só leitura.",
			Schema: object([]string{"cidade"}, searching), run: search(false)},
		{Name: "commerce_buscar_por_intencao", Title: "Buscar pelo que se quer", Description: "Busca por palavras soltas, com qualquer uma delas. Mesma ordem da busca. Só leitura.",
			Schema: object([]string{"cidade", "palavras"}, intent), run: search(true)},
		{Name: "commerce_buscar_por_orcamento", Title: "Buscar por orçamento", Description: "Só produtos cujo preço mínimo publicado cabe no valor; sem preço publicado ficam de fora. Frete à parte. Só leitura.",
			Schema: object([]string{"cidade", "orcamento_centavos"}, budget), run: search(false)},
		{Name: "commerce_ver_loja", Title: "Ver uma loja", Description: "Dados públicos, formas de receber e avaliações de uma loja. Só leitura.",
			Schema: object([]string{"loja"}, m{"loja": shopID()}),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				a, err := decode[requestArgs](raw)
				if err != nil {
					return nil, nil, err
				}
				out, err := open(ctx, env, a.Shop, func(_ pgx.Tx, l discover.Loaded) (any, error) {
					return map[string]any{"loja": l.Shop, "pagina": env.Origin + "/" + l.Shop.Slug}, nil
				})
				return out, nil, err
			}},
		{Name: "commerce_ver_produtos", Title: "Ver produtos", Description: "Produtos à venda de uma loja, com preço publicado quando há. Só leitura.",
			Schema: object([]string{"loja"}, m{"loja": shopID(), "categoria": str(60, "Categoria"), "cursor": number(0, 1000, "proximo_cursor anterior")}),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				a, err := decode[struct {
					Shop     string `json:"loja"`
					Category string `json:"categoria"`
					Cursor   int    `json:"cursor"`
				}](raw)
				if err != nil {
					return nil, nil, err
				}
				out, err := open(ctx, env, a.Shop, func(_ pgx.Tx, l discover.Loaded) (any, error) {
					found := discover.Query{Category: discover.Fold(a.Category)}.Matches(l)
					start := min(a.Cursor, len(found))
					end := min(start+25, len(found))
					v := map[string]any{"versao_do_cardapio": l.Shop.CatalogVersion, "produtos": found[start:end], "total": len(found)}
					if end < len(found) {
						v["proximo_cursor"] = end
					}
					return v, nil
				})
				return out, []string{noGuarantee}, err
			}},
		{Name: "commerce_comparar_produtos", Title: "Comparar produtos", Description: "De 2 a 10 produtos, de uma ou mais lojas, lado a lado. Só leitura.",
			Schema: object([]string{"produtos"}, m{"data": date(), "produtos": list(2, 10, object([]string{"loja", "produto"}, m{"loja": shopID(), "produto": productID()}), "Produtos")}),
			run:    compare},
		{Name: "commerce_obter_opcoes_personalizacao", Title: "Opções de um produto", Description: "Atributos, opções, limites e regras de um produto, sem preços por opção. Só leitura.",
			Schema: object([]string{"loja", "produto"}, m{"loja": shopID(), "produto": productID(), "versao": number(1, 1_000_000, "Versão do cardápio que você leu")}),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				a, err := decode[struct {
					Shop    string `json:"loja"`
					Product string `json:"produto"`
					Version int    `json:"versao"`
				}](raw)
				if err != nil {
					return nil, nil, err
				}
				out, err := open(ctx, env, a.Shop, func(_ pgx.Tx, l discover.Loaded) (any, error) {
					if a.Version != 0 && a.Version != l.Shop.CatalogVersion {
						return nil, refuse(mcpbusiness.CodeConflict, "O cardápio mudou: leia os produtos de novo.", "versao")
					}
					doc := l.Doc.Offered()
					for _, t := range doc.ProductTypes {
						if t.ID == a.Product {
							return map[string]any{"versao_do_cardapio": l.Shop.CatalogVersion, "produto": t}, nil
						}
					}
					return nil, refuse(mcpbusiness.CodeUnavailable, "Produto indisponível.", "produto")
				})
				return out, []string{noGuarantee}, err
			}},
	}
	for _, s := range []struct{ name, title, description string }{
		{"commerce_validar_configuracao", "Validar escolhas", "Confere as escolhas de produtos de uma loja e diz o que falta. Não grava nada."},
		{"commerce_simular_pedido", "Simular um pedido", "Preço, frete, prazo e, com data, disponibilidade, pelas regras da loja. Não grava nem reserva."},
		{"commerce_consultar_disponibilidade", "Consultar uma data", "Se a loja tem a data para estes produtos. Não reserva."},
	} {
		required := []string{"loja", "itens"}
		if s.name == "commerce_consultar_disponibilidade" {
			required = append(required, "data")
		}
		all = append(all, &Tool{Name: s.name, Title: s.title, Description: s.description, Schema: object(required, requestProps()),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				a, err := decode[requestArgs](raw)
				if err != nil {
					return nil, nil, err
				}
				out, err := simulateOne(ctx, env, a.Shop, a.Request)
				return out, []string{estimate, noGuarantee}, err
			}})
	}
	link := requestProps()
	min8, max80 := 8, 80
	link["chave"] = &jsonschema.Schema{Type: "string", MinLength: &min8, MaxLength: &max80, Description: "Chave de repetição, uma por pedido de link"}
	separate := object([]string{"loja", "itens"}, requestProps())
	all = append(all,
		&Tool{Name: "commerce_montar_presente", Title: "Montar um presente", Description: "Para cada coisa pedida, opções cujo preço publicado cabe no orçamento. Não reúne lojas num pedido nem reserva.",
			Schema: object([]string{"cidade", "orcamento_centavos", "itens"}, m{"cidade": str(80, "Cidade"), "uf": str(2, "Estado"), "bairro": str(80, "Bairro"), "data": date(),
				"orcamento_centavos": number(1, 100_000_000, "Valor máximo do conjunto, sem fretes"), "itens": list(1, 3, str(60, "O que incluir"), "Partes do presente")}),
			run: gift},
		&Tool{Name: "commerce_combinar_produtos_entre_lojas", Title: "Cotar em várias lojas", Description: "Uma simulação separada por loja. Não há carrinho nem pagamento único.",
			Schema: object([]string{"pedidos"}, m{"pedidos": list(2, 4, separate, "Um pedido por loja")}),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				a, err := decode[struct {
					Orders []requestArgs `json:"pedidos"`
				}](raw)
				if err != nil {
					return nil, nil, err
				}
				out := []any{}
				for _, o := range a.Orders {
					v, err := simulateOne(ctx, env, o.Shop, o.Request)
					if err != nil {
						return nil, nil, err
					}
					out = append(out, v)
				}
				return map[string]any{"cotacoes": out}, []string{"Cada loja é um pedido, um frete e um pagamento à parte, combinados direto com ela.", estimate, noGuarantee}, nil
			}},
		&Tool{Name: "commerce_gerar_link_de_confirmacao", Title: "Gerar link para a pessoa confirmar", Write: true,
			Description: "Guarda um rascunho por 30 minutos e devolve o endereço onde a pessoa revisa e faz o pedido na loja. Não envia pedido, não reserva, não cobra.",
			Schema:      object([]string{"loja", "itens", "data", "chave"}, link),
			run: func(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
				a, err := decode[struct {
					requestArgs
					Key string `json:"chave"`
				}](raw)
				if err != nil {
					return nil, nil, err
				}
				out, err := Issue(ctx, env.Pool, env.Vault, a.Shop, a.Key, a.Request, env.Now)
				if err != nil {
					return nil, nil, err
				}
				return map[string]any{"endereco": env.Origin + "/encontre/cotacao/" + out.Ref, "vale_ate": out.Expires.UTC().Format(time.RFC3339),
					"simulacao": out.Quote}, []string{"O pedido só existe depois que a pessoa o enviar na loja.", estimate}, nil
			}},
	)
	all = append(all, planTools()...)
	for _, t := range all {
		r, err := t.Schema.Resolve(nil)
		if err != nil {
			panic(err) // the schemas are constants
		}
		t.resolved = r
	}
	return all
}

func compare(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
	a, err := decode[struct {
		Date     string `json:"data"`
		Products []struct {
			Shop    string `json:"loja"`
			Product string `json:"produto"`
		} `json:"produtos"`
	}](raw)
	if err != nil {
		return nil, nil, err
	}
	out := []any{}
	for _, want := range a.Products {
		v, err := open(ctx, env, want.Shop, func(tx pgx.Tx, l discover.Loaded) (any, error) {
			i := slices.IndexFunc(l.Products, func(p discover.Product) bool { return p.ID == want.Product })
			if i < 0 {
				return map[string]any{"loja": want.Shop, "produto": want.Product, "disponivel": false}, nil
			}
			row := map[string]any{"loja": want.Shop, "nome_da_loja": l.Shop.Name, "produto": l.Products[i], "avaliacoes_de_pedidos": l.Shop.Rating,
				"retirada": l.Shop.Pickup, "entrega": l.Shop.Delivery, "disponivel": true}
			if a.Date != "" {
				s, err := Simulate(ctx, tx, l, Request{Items: []Item{{Product: want.Product}}, Delivery: !l.Shop.Pickup, Day: a.Date}, env.Now)
				var problem *Problem
				switch {
				case errors.As(err, &problem):
					row["data_disponivel"] = nil
				case err != nil:
					return nil, err
				default:
					row["data_disponivel"] = s.DayAvailable
				}
			}
			return row, nil
		})
		if errors.Is(err, discover.ErrNotListed) {
			v, err = map[string]any{"loja": want.Shop, "produto": want.Product, "disponivel": false}, nil
		}
		if err != nil {
			return nil, nil, err
		}
		out = append(out, v)
	}
	return map[string]any{"produtos": out}, []string{"Preço publicado é o de partida; o total depende das escolhas.", noGuarantee}, nil
}

func gift(ctx context.Context, env Env, raw json.RawMessage) (any, []string, error) {
	a, err := decode[struct {
		City     string   `json:"cidade"`
		State    string   `json:"uf"`
		District string   `json:"bairro"`
		Date     string   `json:"data"`
		Budget   int64    `json:"orcamento_centavos"`
		Items    []string `json:"itens"`
	}](raw)
	if err != nil {
		return nil, nil, err
	}
	parts := []any{}
	cheapest, priced := int64(0), true
	for _, want := range a.Items {
		page, err := discover.Search(ctx, env.Pool, discover.Query{City: a.City, State: a.State, District: a.District, Date: a.Date, Text: want,
			BudgetCents: &a.Budget, Limit: 5}, env.Now)
		if err != nil {
			return nil, nil, err
		}
		var low *int64
		for _, r := range page.Results {
			for _, p := range r.Products {
				if p.FromCents != nil && (low == nil || *p.FromCents < *low) {
					low = p.FromCents
				}
			}
		}
		if low == nil {
			priced = false
		} else {
			cheapest += *low
		}
		parts = append(parts, map[string]any{"parte": want, "opcoes": page.Results, "disponivel": page.Total > 0})
	}
	v := map[string]any{"partes": parts}
	if priced {
		v["menor_soma_dos_precos_de_partida_centavos"], v["cabe_no_orcamento"] = cheapest, cheapest <= a.Budget
	}
	return v, []string{"Preços de partida, sem fretes: o total depende das escolhas. Cada loja é um pedido separado.", noGuarantee}, nil
}
