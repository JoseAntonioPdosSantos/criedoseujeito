# D5 — Rastreabilidade: código enviado pelo cliente e troca de número

Situação geral: **implementado não validado com número real** (WhatsApp simulado). Não publicado. Decisão 0060.

| Requisito | Onde | Teste | Situação |
|---|---|---|---|
| Código mostrado no app, botão `wa.me` e cópia | `packages/comum/prova.js`, vitrine, Meu Espaço | `prova-whatsapp.spec.mjs` | implementado não validado com número real |
| Só vale do telefone da conta; sem número, falha fechada | `phoneproof`, `whatsapp/sessions` | `phoneproof_test.go`, `platform_test.go` | implementado não validado com número real |
| Ligado ao navegador, só hash, uso único, 10 min, limites | migração 062, `phoneproof` | `phoneproof_test.go` | implementado |
| Aviso e "SIM" do mesmo número | `phoneproof.Handle` | `phoneproof_test.go` | implementado não validado com número real |
| Só responde; texto não guardado | `sessions.Manager` | `platform_test.go` | implementado não validado com número real |
| Conexão da plataforma por QR, só ADMIN, com auditoria | `admin/platformwa.go`, Configurações | `phoneproof_test.go`, e2e | implementado não validado com número real |
| Número não é de loja e plataforma | `sessions.record` | `place_test.go` | implementado |
| Sem conexão, código da loja continua | telas e rotas | e2e | implementado |
| Trocar número: sessão por senha, senha e prova | `usuario/number.go` | `number_test.go`, e2e | implementado não validado com número real |
| Vínculos, pedidos, @, permissões acompanham; antigo não herda | `account/number.go`, migração 063 | `number_test.go` | implementado |
| Junção só com confirmação; sem perder pedidos | idem | `number_test.go`, e2e | implementado |
| "Já tenho conta" | Meu Espaço, visão geral | e2e | implementado (no Meu Espaço, não na tela do montador) |
| Telas a 320 px e axe | | `prova-whatsapp.spec.mjs` | verificado no navegador de teste |

## Pendências

- Validação com número real em Android e iPhone.
- Quem perdeu o número antigo e não tem e-mail e senha não troca sozinho.
- O número antigo não é avisado da troca.
- Dados técnicos da biblioteca do WhatsApp sem prazo de limpeza.
- Revisão jurídica da Política de Privacidade.
