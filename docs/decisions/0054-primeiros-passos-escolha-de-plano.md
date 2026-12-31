# 0054 — Primeiros passos em seis etapas e escolha de plano no cadastro

Data: 2026-12-31. Estado: aceita. Entrega parcial da especificação recebida (ver a tabela).

## Decisões

- As etapas (identificação, catálogo, personalização, disponibilidade, revisão, publicação)
  são concluídas só pelo que o servidor informa. Visitar não conclui; o WhatsApp não conta.
- A revisão é opcional: "prévia aberta" vem do link de prévia já criado; "dispensada" é
  gravada em `tenant.review_skipped_at` (migração 053), pelo botão ou ao publicar sem prévia.
- Publicada a loja, a tela mostra a "Visão geral"; a configuração fica em "Rever configuração".
- A escolha de plano reaproveita "Meu plano" e os contratos (0051). Fica **desligada**
  (`choosePlanAtSignup`, em Contratos → Regras comerciais). Lojas existentes não são desviadas.
- A vaga de WhatsApp do plano é contada e tomada sob um bloqueio por loja.
- A regra de downgrade já decidida (a loja se adequa antes) foi mantida, embora a
  especificação peça para não exigir isso. Mudar depende de decisão do proprietário.

## Situação por grupo da especificação

| Grupo | Situação | Falta |
|---|---|---|
| CAD | parcial | retomar a escolha interrompida (a loja já tem o plano padrão e fica em "Meu plano"); loja adicional não passa pela escolha |
| PLAN | parcial | comparação em tabela, ciclo em abas, checkout (não há provedor), conflito de preço entre escolha e aceite não tem teste próprio |
| ENT | como antes (0050) | nada novo |
| ON | entregue, com ressalvas | menu continua "Primeiros passos" depois de publicar; métricas além de produtos à venda |
| PRE | parcial | link de teste compartilhável com validade e revogação; pedido de teste simulado |
| PUB, POST | regras de publicação inalteradas; visão geral entregue | publicar o catálogo continua na tela do catálogo |
| W | parcial | API oficial (não há adaptador nem credenciais); permissão e limite por modalidade; escolha de conexões no downgrade; restrição de envio em excedente |
| SEC, MIG | cobertos no que foi alterado | revisão de segurança dedicada de toda a matriz não foi feita |
| UI | navegador automatizado (Chrome) | celular físico e leitor de tela |
| REG | suíte completa | — |

## Retorno

A migração 053 só acrescenta uma coluna; a versão anterior a ignora.
