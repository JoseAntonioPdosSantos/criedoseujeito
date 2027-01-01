# 0075 — Integrações: aplicativos, avisos assinados e kits

Situação: implementado e desligado (`MC_FEATURE_CONNECT=on`).

## Aplicativos

- Quem tem conta no painel e e-mail confirmado registra em `/desenvolvedores/aplicativos` (hoje exige ser dona de uma
  loja). A plataforma revisa (`ferramentas connect list|approve|suspend|restore`).
- Aprovado vira cliente OAuth do MCP que só pede e recebe os escopos revisados. Suspender ou retirar bloqueia na hora.
- Cota de 300 chamadas por minuto por aplicativo, além das de conexão e loja. Uso contado por dia, ferramenta e
  resultado, sem loja nem pessoa.

## Avisos (webhooks)

- A loja cadastra até 3 destinos em `/painel/integracoes`, com a senha. O segredo aparece uma vez e fica cifrado; na
  troca, o anterior assina junto por 24 horas.
- O aviso é gravado pela aplicação na mesma transação da mudança do pedido (o banco não tem gatilho, decisão 0028),
  com protocolo, situação e dia. Nada do cliente. A expiração é percebida quando alguém consulta os pedidos.
- Assinatura HMAC-SHA256 de `t.corpo`; identificador do evento; cinco novas tentativas (1 min a 6 h); depois é
  abandonado, pode ser reenviado (fica quem pediu) e, com 5 seguidos, o destino é desligado. Histórico de 30 dias.
- Destino: https sem credencial; endereço privado, local ou reservado é recusado no cadastro e de novo no momento da
  conexão (inclusive o que o nome resolver); redirecionamento não é seguido.
- Nada é enviado para fora da lista `MC_WEBHOOK_TEST_HOSTS`. Envio real exige decisão e revisão de segurança.

## Documentação, kits e ambiente de teste

- `/desenvolvedores` e OpenAPI 3.1 da busca pública e dos avisos; kits em `sdk/go` e `sdk/typescript` (`make sdk`).
- Ambiente de teste é outra instância, com banco e credenciais próprios, marcada com `MC_CONNECT_SANDBOX=on`.

## Assistentes

`connect_listar_integracoes`, `connect_status_webhooks` e `connect_preparar_revogacao` (só prepara).

## Não feito

- Homologação com clientes de terceiros (ChatGPT, Claude e outros): exige canal e acesso externos.
- Publicação dos kits, cobrança por uso ou por extensão, catálogo de provedores (logística, fiscal, ERP).
- Edição de aplicativo registrado (retira e registra de novo) e tela de revisão para a administração.
- API privada REST para terceiros: o acesso privado é só por MCP.

## Antes de publicar

`fornecedor` e `desenvolvedores` passam a ser endereços reservados: rodar `ferramentas reserved-addresses` e, se houver
loja em um deles, trocar o endereço dela antes de publicar as rotas.
