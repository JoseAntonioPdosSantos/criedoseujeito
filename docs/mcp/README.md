# Acesso pelo protocolo MCP (loja)

Decisão: [0066](../decisions/0066-acesso-por-mcp-somente-leitura.md). Andamento por requisito e ferramenta:
[progress.csv](progress.csv). Situação anterior: [baseline.md](baseline.md). Desligado por padrão.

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

Risco que permanece: o que é respondido vai para o aplicativo escolhido pela pessoa e passa a seguir as regras dele.
Não houve revisão de segurança independente, teste de carga, fuzz nem varredura de segredos.
