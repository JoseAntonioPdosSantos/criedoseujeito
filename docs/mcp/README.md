# Acesso pelo protocolo MCP (loja)

Decisão: [0066](../decisions/0066-acesso-por-mcp-somente-leitura.md). Andamento por requisito e ferramenta:
[progress.csv](progress.csv). Busca entre lojas, comércio e mudanças: decisão
[0067](../decisions/0067-busca-entre-lojas-comercio-e-mudancas-por-assistente.md). Situação anterior: [baseline.md](baseline.md). Desligado por padrão.

## Ligar num ambiente de teste

Nunca no ambiente em serviço antes de revisão e decisão do dono.

1. No `.env` de desenvolvimento, acrescente `MC_FEATURE_MCP=on`. `MC_PUBLIC_URL` precisa ser o endereço usado no
   navegador (por padrão `http://127.0.0.1:8090`). Rode `make run`.
2. A loja precisa existir e o e-mail de quem vai autorizar precisa estar confirmado. Loja criada por linha de comando
   não está: na tela de entrada do painel use "Esqueci minha senha" (sem servidor de e-mail, a mensagem vira um arquivo
   em `backend/data/mail`).
3. Registre o aplicativo, com o endereço de volta que ele informa (https, ou http em `127.0.0.1`/`localhost`; em
   endereço local a porta pode variar):

   ```sh
   set -a; . ./.env; set +a; cd backend
   go run ./cmd/ferramentas mcp-client add -name "Cliente de teste" -redirect http://localhost/oauth/callback
   ```

4. No cliente MCP, informe o endereço `http://127.0.0.1:8090/mcp/business`, transporte Streamable HTTP, autorização
   OAuth e o `client_id` impresso (sem segredo). O cliente descobre o restante pelos metadados, abre o navegador e você
   entra, escolhe a loja, marca o que pode ser lido e confirma a senha.
5. Encerrar: `http://127.0.0.1:8090/oauth/conexoes`.

Um cliente que só funcione com registro dinâmico não conecta. O servidor foi testado com o cliente da biblioteca
oficial em Go (`TestMCPWithTheOfficialClient`) e, para a autorização, com o navegador (`e2e/specs/assistentes.spec.mjs`);
nenhum cliente de terceiros foi testado.

## Ferramentas

| Ferramenta | Escopo | Perfis |
|---|---|---|
| `business_producao_da_semana` | `production:read` | dona, atendimento |
| `business_resumo_do_dia` | `orders:read` | dona, atendimento |
| `business_agenda` | `schedule:read` | dona, atendimento |
| `business_cardapio` | `catalog:read` | dona, atendimento (rascunho só dona) |
| `business_avaliacoes` | `reviews:read` | dona, atendimento |
| `business_financeiro_do_mes` | `finance:read` | dona |
| `business_margem_por_produto` | `costs:read` | dona, plano com controle de custos |
| `business_clientes_que_sumiram` | `customers:read` | dona |

Valores e margem usam a mesma leitura do painel (decisões 0076 e 0077): pedidos confirmados pela data de entrega,
produtos com o valor combinado e os ajustes, entrega em `entrega_centavos`, o que ainda será entregue em
`a_entregar_centavos` e `recebido_registrado_centavos` sempre nulo. Custo desconhecido é nulo; `cobertura_detalhe` diz
o universo, `versao_calculo` a versão, e há avisos para pedidos não conciliados e com valor a combinar. A confirmação
por `business_avancar_pedido` de um pedido com item a calcular pede `valor_combinado_centavos`.

Os esquemas estão em `backend/internal/httpapi/testdata/mcp_tools.json`. Datas são do calendário da loja
(AAAA-MM-DD), instantes em UTC, dinheiro em centavos. Períodos de até 31 dias; listas com `limite` até 100 e cursor
preso à conexão e aos filtros.

### Respostas

`{status, data | error, meta:{request_id, as_of, schema_version, timezone, currency, warnings, next_cursor}}`, em
`structuredContent` e no texto. Mudança incompatível no formato muda `schema_version`.

| Erro | Quando |
|---|---|
| HTTP 401 | sem credencial, inválida, vencida ou revogada |
| HTTP 403 | origem de outro site, loja, perfil ou plano não permitem |
| HTTP 429 | limite de consultas (`Retry-After`) |
| HTTP 503 | acesso desligado pela plataforma |
| `INVALID_ARGUMENT` | argumento ausente, desconhecido ou fora do limite |
| `FORBIDDEN` | escopo ou perfil não permitem a ferramenta |
| `PLAN_LIMIT` | o plano não inclui o recurso ou o período |
| `DATA_UNAVAILABLE` | a loja não configurou o dado |
| `TEMPORARY_FAILURE` | falha passageira ou ferramenta desligada |

Estados de uma conexão: ativa; encerrada (pela pessoa, pelo aplicativo, por reuso de credencial, por nova autorização,
por troca de senha, saída da equipe ou vencimento).

## Operação

```sh
ferramentas mcp-client list | disable ID
ferramentas mcp-block on|off all | shop SLUG | client ID | tool NOME
ferramentas mcp-block list
```

Para desligar tudo de imediato: `mcp-block on all`. Para desligar de vez: retirar `MC_FEATURE_MCP` e reiniciar.

## Ameaças consideradas

| Ameaça | Contenção | Teste |
|---|---|---|
| Ler outra loja | loja vem da credencial, RLS, argumentos fechados | `TestMCPToolsReadOnlyTheirShop` |
| Redirecionamento aberto, código interceptado | endereço registrado exato, PKCE S256, `iss`, uso único | `TestMCPAuthorizationChecksEverything`, `TestRedirectAddresses` |
| Credencial copiada | vida curta, troca a cada uso, reuso encerra, só resumo guardado | `TestMCPCredentialsExpireRotateAndAreRevoked` |
| Credencial de outro fim | audiência conferida; sessão do painel e chave de importação não valem | `TestMCPDiscoveryAndRefusals` |
| CSRF, enquadramento, DNS rebinding | proteção de origem, senha no consentimento, CSP, conferência de `Origin` | idem e e2e |
| Instrução escondida em texto de cliente | só leitura, sem dado privado, aviso de que é dado | contrato das ferramentas |
| Abuso de volume | limites por conexão, loja e endereço; mensagem de até 16 KB; prazo de 10 s | `TestMCPSwitchesPlanAndLimits` |
| Pessoa que saiu | vínculo relido a cada chamada, credenciais apagadas | `TestMCPPeopleEndConnections` |

## Mudanças, alertas, busca e comércio (decisão 0067, desligados)

Para testar, no `.env` de desenvolvimento: `MC_FEATURE_MCP_WRITE=on`, `MC_FEATURE_MCP_ALERTS=on`,
`MC_FEATURE_DISCOVER=on`, `MC_FEATURE_COMMERCE=on`.

| Ferramenta | Escopo | Perfis |
|---|---|---|
| `business_alertas` | `alerts:read` | dona |
| `business_fechar_data` | `schedule:write` | dona |
| `business_atualizar_pronta_entrega` | `ready:write` | dona, atendimento (preço só dona) |
| `business_responder_avaliacao` | `reviews:write` | dona |
| `business_atualizar_preco` | `pricing:write` | dona (rascunho) |
| `business_atualizar_cardapio` | `catalog:write` | dona (rascunho) |
| `business_avancar_pedido` | `orders:write` | dona, atendimento |
| `business_cancelar_pedido` | `orders:cancel` | dona, atendimento |
| `business_estorno` | `payments:refund` | dona; sempre recusa |
| `business_executar_acao`, `business_situacao_da_acao` | qualquer escopo de mudança | quem tem a conexão |

Erros das mudanças: `APPROVAL_REQUIRED`, `APPROVAL_EXPIRED`, `VERSION_CONFLICT`, `IDEMPOTENCY_CONFLICT`. Estados:
aguardando aprovação, aprovada, recusada, executada, vencida. A aprovação é em `/oauth/acoes/{id}`.

Comércio, em `http://127.0.0.1:8090/mcp/commerce`, sem credencial, 60 chamadas por minuto por endereço:
`commerce_buscar_lojas`, `_buscar_por_intencao`, `_buscar_por_orcamento`, `_ver_loja`, `_ver_produtos`,
`_comparar_produtos`, `_obter_opcoes_personalizacao`, `_validar_configuracao`, `_simular_pedido`,
`_consultar_disponibilidade`, `_montar_presente`, `_combinar_produtos_entre_lojas`, `_gerar_link_de_confirmacao`.
`mcp-block on all` e `mcp-block on tool NOME` também valem aqui.

A dona adere à busca em `/painel/descoberta` (também `GET`/`PUT /api/v1/shop/discovery`). A plataforma retira uma loja
só da busca com `ferramentas discover hold ENDEREÇO [motivo]`, e devolve com `discover release`. A API de busca aceita
`cidade`, `uf`, `bairro`, `data`, `texto`, `categoria`, `orcamento` (reais), `modalidade`, `evitar` (repetível), `lat`,
`lon`, `limite` (até 50) e `cursor`.

Risco que permanece: o que é respondido vai para o aplicativo escolhido pela pessoa e passa a seguir as regras dele.
Houve revisão interna por quem não escreveu o código ([auditoria.md](auditoria.md)); não houve revisão externa nem teste de carga. Houve fuzz curto (endereços de retorno e argumentos
das ferramentas) e varredura de segredos nos commits desta trilha.

## Verificação desta rodada

`make check` (com `-race`) passou. A suíte completa de navegador (`sh e2e/run.sh`) deu 254 aprovados e 1 pulado (o
de capturas de tela). Numa execução completa anterior, `estudio.spec.mjs` (página do cliente em vários tamanhos)
estourou o prazo de 150 s; passou sozinho em 18 s e na repetição completa. A causa não foi determinada.

## Insumos e compras (decisão 0073, desligado)

| Ferramenta | Escopo | Perfis |
|---|---|---|
| `supply_prever_insumos` | `supply:read` | dona, plano com fichas |
| `supply_buscar_fornecedores` | `supply:read` | dona |
| `supply_comparar_cotacoes` | `supply:read` | dona |
| `supply_solicitar_cotacao` (prepara) | `supply:write` | dona |
| `supply_aderir_compra_coletiva` (prepara) | `supply:write` | dona |

## Demanda da cidade (decisão 0074, desligado)

`intelligence_demanda_regional`, `intelligence_buscas_sem_oferta` e `intelligence_tendencias`: escopo
`intelligence:read`, só dona, plano com a função. Só leitura, agregados de meses fechados.

## Integrações (decisão 0075, desligado)

| Ferramenta | Escopo | Perfis |
|---|---|---|
| `connect_listar_integracoes` | `integrations:read` | dona |
| `connect_status_webhooks` | `webhooks:read` | dona |
| `connect_preparar_revogacao` (prepara) | `integrations:write` | dona |

Aplicativos de terceiros registram-se em `/desenvolvedores` e só pedem os escopos aprovados na revisão
(`ferramentas connect`).
