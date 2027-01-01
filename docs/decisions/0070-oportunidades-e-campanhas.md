# 0070 — Oportunidades e campanhas

Situação: implementado e desligado (`MC_FEATURE_GROWTH=on`, `ferramentas switch growth off`). Nenhuma mensagem real.

## Decisão

- Público é só quem aceitou, loja por loja, na área da conta ("Novidades"). Começa desmarcado; retirar funciona também
  com a função desligada e pelo endereço de saída que vai na mensagem, sem entrar na conta.
- A loja vê quantidades, nunca pessoas. Menos de 5 não é informado nem recebe envio.
- Campanha: rascunho, aprovação da dona com a senha sobre o texto exato, fila, pausa, retomada, cancelamento, validade.
  Reconferidos no envio: chave, plano, consentimento e intervalo mínimo de 7 dias por pessoa.
- Texto sem endereço, telefone, rede social nem saúde.
- Único canal: simulador em arquivo (`MC_CAMPAIGN_DIR`; sem a pasta, nada sai da fila). Não há SMTP nem WhatsApp.
- Plano: capacidade `growth` no sistema configurável; versão que não a cita não restringe. Sem preço no código.
- Oportunidades são fatos da própria loja, sem promessa de venda.
- Assistente (`growth:read`, `campaign:write`): lê quantidades e, aprovado, só guarda rascunho.

## Não feito

- Canal real (e-mail, WhatsApp oficial homologado), modalidades e modelos aprovados; atribuição de venda e ROI.
- Carrinho abandonado (não há carrinho no servidor) e venda complementar.
- Link no menu do painel (a página é aberta por `/painel/campanhas`).
- Texto do consentimento é rascunho, sem revisão jurídica.
