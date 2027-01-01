# 0060 — Prova do telefone por mensagem enviada à plataforma (e troca de número)

## Contexto

Até aqui o telefone era provado por um código que a **loja** enviava pelo WhatsApp dela (0022, 0057): custa uma mensagem
à loja, exige que ela esteja conectada e obriga o visitante a digitar o número. O proprietário aprovou o caminho inverso:
o aplicativo mostra um código e a pessoa o envia à **plataforma**. Aprovou também as regras de segurança abaixo.

Implementado e testado com WhatsApp simulado. **Não validado com número real.**

## Como funciona

1. O aplicativo pede um código. Ele vale 10 minutos, serve uma vez e fica ligado ao navegador que o mostrou (cookie
   próprio na vitrine; a sessão da conta, no Meu Espaço). O banco guarda só o HMAC do código.
2. A pessoa o envia pelo botão `wa.me`, com a mensagem pronta, ou copia o texto.
3. A plataforma responde dizendo, em linguagem comum, o que será liberado e para que tipo de aparelho (celular, tablet ou
   computador) e pede "SIM". Sem "SIM" do **mesmo número**, nada é liberado.
4. O navegador que mostrou o código pergunta em que pé está e então usa a prova (uma vez).

| Finalidade | Quem pode enviar | O que libera |
|---|---|---|
| Entrar pela vitrine | qualquer número; ele **é** o telefone da conta | sessão da loja e sessão da conta já confirmada |
| Confirmar sessão por link | só o telefone da conta (com ou sem o nono dígito) | pedidos de todas as lojas e a criação do @ |

Regras: só código da plataforma e "SIM" esperado recebem resposta; o resto é ignorado (não há menu). A plataforma nunca
inicia conversa (`Send` recusa a conexão dela). Número que não possa ser resolvido (LID sem telefone) não entra: falha
fechada. Mensagens do próprio aparelho e de grupos são ignoradas. O texto é lido e descartado: não é guardado nem
registrado. Um novo código recebido de um número cancela os avisos anteriores dele, para o "SIM" responder ao último que
foi lido. Cinco envios do número errado queimam o código. Um número recebe no máximo 12 respostas em 15 minutos; uma
conta pede 10 códigos por hora (30 por endereço); a vitrine, 20 por hora por endereço.

## Conexão da plataforma

Pareada por QR em Administração → Configurações gerais, só pelo perfil `ADMIN` (a leitura também, pois o QR vem nela),
com registro em `platform_audit_log` antes do ato. É uma só, separada das conexões das lojas (`platform_wa_device`), sem
fluxo nem menu. O mesmo número não pode ser de loja e de plataforma: conferido pelo worker, sob trava, ao salvar o
pareamento (sem gatilho no banco, 0028). No contrato com o worker ela usa o identificador `platform`, que não é um UUID e
portanto não pode ser o de uma loja.

**Sem conexão ativa nada muda:** as telas não oferecem o envio e o código da loja continua. Com ela ativa, o envio pela
pessoa passa a ser o caminho principal e "Receber um código da loja" fica como alternativa. A vitrine continua exigindo a
loja conectada para pedir, como antes.

## Modelo de ameaças

Ativos: a sessão da conta, o histórico entre lojas, o endereço e as observações, o @ e o número da conta.

| Ameaça | Mitigação | Risco que fica |
|---|---|---|
| **Golpe do link com mensagem pronta**: o atacante gera um código no aparelho dele e manda à vítima o `wa.me` pronto; se ela enviar e responder "SIM", o atacante entra na conta dela (vitrine), confirma uma sessão por link repassado ou, na troca de número, leva a conta dela | aviso antes do "SIM", dizendo o que será liberado, o tipo de aparelho e "se você chegou aqui por um link que alguém mandou, não responda"; na troca, o aviso mostra de quem é a conta e o final do número atual; a tela diz para nunca enviar código de outra pessoa | **alto e não eliminado**: depende de a pessoa ler. Não há como a plataforma saber quem está diante do aparelho. Alternativas mais fortes (digitar no WhatsApp um número mostrado só na tela de quem vai usar não ajuda neste golpe; voltar ao código recebido e digitado resolve, ao custo da mensagem) |
| Adivinhar o código | 31⁸ combinações, 10 minutos, HMAC no banco, limite por número | desprezível |
| Enviar o código de outro número | confirmação: só o telefone da conta; vitrine: o número do remetente é o da sessão, e o primeiro remetente fica preso ao código | quem vir o código na tela pode enviá-lo antes; entra na conta dele mesmo, e o navegador da vítima mostraria essa conta |
| Outra aba, navegador ou loja usar a prova | ligada ao segredo do navegador ou da sessão, conferida com a conta e a loja; uso único | - |
| "SIM" de outro número, sem código ou atrasado | comparado com o número que recebeu o aviso; validade de 10 minutos | - |
| Inundar a plataforma | limites por número e por conta; fila limitada; silêncio para o que não é código nem "SIM" | os limites ficam na memória do programa |
| Número reatribuído | não muda o que já valia (0020) | existe |
| Número da plataforma banido ou desconectado | volta o código da loja, sozinho | enquanto o estado disser "conectado" e nada chegar, resta "Receber um código da loja" |
| Número falso no botão (aplicativo adulterado) | endereço vem do servidor | - |
| Administrador pareia número próprio e lê o que chega | só `ADMIN`, com auditoria; códigos de confirmação só servem ao número da conta | quem controla o número vê números e nomes de quem escreve; quem controla o número **e** o aplicativo não ganha sessão alheia, pois a sessão fica no navegador que pediu o código |
| CSRF, IDOR | `CrossOriginProtection`; tudo derivado do cookie ou da sessão, nunca de id enviado | - |

## Dados e retenção

`phone_proof` (migração 062): finalidade, HMAC do código e do número, o número cifrado, tipo de aparelho, conta ou loja.
Apagada ao ser usada; vencida, no próximo pedido de código ou na varredura de retenção. A biblioteca do WhatsApp mantém,
no esquema `wa`, dados técnicos da conexão que podem incluir número e nome de quem escreveu, **sem prazo automático**:
pendência a tratar antes de uso real (também vale para as lojas).

## Antes de usar de verdade (checklist)

- [ ] Número próprio da plataforma, pareado, e o fluxo inteiro validado em Android e iPhone (inclusive `wa.me` com o
  texto, contas sem nono dígito e remetente com número oculto/LID).
- [ ] Risco de bloqueio do número pela Meta avaliado (cliente não oficial, 0003).
- [ ] Texto do aviso e da Política de Privacidade revistos por quem responde juridicamente.
- [ ] Decidir prazo de limpeza do armazenamento técnico da conexão.

## API

| Rota | Resposta |
|---|---|
| `POST /api/v1/public/shops/{slug}/proof` | `200 {code, message, number, url, minutes}` e cookie; `503 PROOF_UNAVAILABLE`, `429` |
| `GET .../proof` | `{state}`: `none`, `waiting`, `received`, `confirmed` |
| `POST .../proof/session` `{name}` | `200 {url}` e cookies; `403 CODE_REQUIRED` |
| `POST /api/v1/account/proof` `{purpose: confirm|number}` | como acima; `401`, `403 PASSWORD_REQUIRED` |
| `GET /api/v1/account/proof?purpose=` | `{state}` |
| `POST /api/v1/account/proof/confirm` | `204`; `403 CODE_REQUIRED` |
| `GET, POST, DELETE /api/v1/admin/platform-whatsapp` | só `ADMIN` |

## Testes

`httpapi/phoneproof_test.go` (remetente errado, sem "SIM", "SIM" de outro número, vencido, reusado, outra sessão, outro
navegador, outra loja, inundação, sem conexão, outra origem, perfis da administração), `whatsapp/sessions/platform_test.go`
e `place_test.go`, `e2e/specs/prova-whatsapp.spec.mjs` com `internal/wasim` (320 px, axe).
