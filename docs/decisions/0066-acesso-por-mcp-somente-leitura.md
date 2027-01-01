# 0066 — Acesso da loja pelo protocolo MCP: núcleo e consultas somente de leitura

Data: 2027-01-01. Estado: aceita. Desligado até `MC_FEATURE_MCP=on`. Não libera escrita, consumidor final nem
identidade de cliente. Completa 0037, 0038, 0061, 0063 e 0065.

## Contexto

A loja quer perguntar sobre a própria operação a partir de um aplicativo que fale o protocolo MCP. A revisão vigente
da especificação é a 2026-07-28: transporte Streamable HTTP sem sessão, autorização OAuth 2.1 com metadados do recurso
protegido (RFC 9728) e do servidor de autorização (RFC 8414), indicador de recurso (RFC 8707), PKCE e `iss` na resposta
(RFC 9207).

## Decisões

- **Biblioteca oficial** `github.com/modelcontextprotocol/go-sdk` v1.9.1 para o protocolo. Atende 2026-07-28,
  2025-11-25 e 2025-06-18; outras versões não são atendidas. Autorização, política e auditoria são nossas.
- **Dentro do programa do painel** (0038): `/mcp/business`, `/oauth/*` e `/.well-known/oauth-*`. Um programa próprio
  (`cmd/mcp`) fica para quando o volume ou o isolamento de falhas pedirem; o código está em pacotes próprios
  (`mcpauth`, `mcpbusiness`, `mcpserver`) para isso.
- **Aplicativos pré-registrados** pela plataforma (`ferramentas mcp-client`). Não há registro dinâmico (descontinuado
  na especificação) nem documento de metadados por URL, que exigiria o servidor buscar endereços de terceiros.
- **Credenciais opacas**, guardadas só como SHA-256: código de 5 minutos e uso único, acesso de 15 minutos, renovação
  de 30 dias com troca a cada uso. Código ou renovação apresentados duas vezes encerram a conexão. Um consentimento
  dura no máximo 90 dias. A credencial vale para um recurso, uma loja, uma pessoa e um aplicativo.
- **Quem autoriza** (0063): pessoa da equipe com e-mail e senha, e-mail confirmado, senha pedida de novo no
  consentimento. Sem passkey e sem vínculo com número da plataforma. Usar o link de "Esqueci minha senha" passa a
  confirmar o e-mail da equipe, como já confirma o do cliente.
- **Perfis**: dona lê tudo; atendimento lê produção, pedidos, agenda, cardápio publicado e avaliações; produção não
  conecta. Valores, custos e clientes são só da dona.
- **A cada chamada**: desligamento da plataforma, credencial, consentimento, aplicativo, vínculo e papel atuais, estado
  da loja, plano, escopo e limite (60 por minuto por conexão, 120 por loja, 30 falhas em 15 minutos por endereço).
- **Loja** sai da credencial. Nenhuma ferramenta aceita identificador de loja; argumentos desconhecidos são recusados.
- **Somente leitura**: cada consulta roda numa transação `READ ONLY` com RLS.
- **Sem dado de cliente**: nenhum nome, telefone, endereço, mensagem ou observação. Comentários de avaliações saem sem
  autor e são descritos como dados, não instruções. "Clientes que não voltaram" devolve só contagens.
- **Números honestos**: custo desconhecido é nulo, nunca zero; produtos com erro conhecido de custo ficam fora e sem
  totais; não há valor "recebido" porque o sistema não registra pagamento de pedido.
- **Planos** (0065): a função `integrations` não citada numa versão não restringe; citada como falsa, bloqueia. A
  margem exige `costControl` e respeita a janela de relatório. A capacidade continua **planejada**: não é ofertada.
- **Trilha** (`mcp_audit`): consentimento, encerramento e cada consulta, só com datas, números e palavras fixas. A
  aplicação só acrescenta.
- **Encerramento**: pela pessoa em `/oauth/conexoes` (a dona encerra qualquer uma da loja), pelo aplicativo
  (`/oauth/revoke`), por troca de senha, remoção da equipe, transferência ou exclusão da loja, e pela plataforma
  (`ferramentas mcp-block`: tudo, loja, aplicativo ou ferramenta).

## Decisões do dono que prevalecem sobre o material de planejamento

- A identidade segue a 0063. Proteções adicionais de identidade previstas no material não foram implementadas; por
  isso nada que consuma identidade de cliente é ligado.
- Sem pagamento online, sem mensagens reais e sem piloto simulado: os portões de piloto ficam abertos.

## O que fica para depois

Escrita (preparar, aprovar, executar), eventos para fora, consumidor final, busca pública, registro de aplicativos por
terceiros, entrada no menu do painel e escolha da função no Admin.

## Consequências

- Duas dependências diretas novas (biblioteca do protocolo e validação de JSON Schema).
- A migração 069 só acrescenta; o programa anterior roda sobre ela.
- A trilha e os consentimentos encerrados não têm expurgo automático: definir prazo antes de ligar.
