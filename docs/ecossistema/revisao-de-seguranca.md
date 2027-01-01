# Revisão de segurança e privacidade — `feat/ecossistema` contra `main`

Revisão independente do código (decisões 0056 a 0060, migrações 056 a 063). Dados sintéticos e WhatsApp simulado.
**Não é parecer jurídico nem sanitário** e não substitui as revisões pedidas nos gates G1, G4 e G5.

## Parecer

- Nenhum achado crítico. Três altos: um **corrigido** nesta revisão; dois **abertos**, que dependem de decisão do dono.
- Os dois altos abertos afetam funções que não têm chave de desligar (entrada e troca de número por mensagem,
  confirmação por código). Não recomendo publicar com o número da plataforma pareado sem decidir o A2, nem tratar a
  confirmação por código da loja como prova forte sem decidir o A3.
- Presentes, alergias e Guia seguem desligados e devem continuar assim até os gates G1, G4 e G5.

## Depois desta revisão (decisão 0061)

O comportamento de acesso não mudou: **A2 e A3 continuam abertos**. O dono aceitou o A2 por ora; para o A3 há um
desenho em confirmação com ele, ainda não implementado (0061). Foram
tratados M4, B2, B3 e B6, e entraram as chaves `space`, `platform_proof` e `number_change`, ligadas por padrão, que
permitem conter um incidente. Nenhuma delas fecha A2 ou A3 enquanto estiver ligada. O texto abaixo é o da revisão como
foi feita.

## Achados

### Alto

**A1 — Código enviado por uma loja permitia tomar a conta de outra pessoa. Corrigido.**
Sem o número da plataforma conectado (e sem canal próprio de envio), o código da troca de número saía pelo WhatsApp de
uma loja ligada à conta de quem pedia. Quem controla essa loja lê o código. Cenário: o atacante abre uma loja, tem nela
a própria conta de cliente com senha, pede a troca para o número da vítima, lê o código no aparelho da loja e confirma a
junção. Resultado: pedidos de todas as lojas, endereços e @ passam para a conta dele e o login da vítima é apagado. A
sessão, a senha e a "confirmação de junção" eram todas do próprio atacante.
Evidência: `TestACodeSentByAShopJoinsNobodysData` respondia `204` antes da correção, nos três casos (pedidos, login,
@). Correção: a prova por código de loja não junta nada que alguém possa perder (pedidos, e-mail e senha, @), mesmo com
"sim" (`account.Joined.Holds`, `account.MoveNumber`, `usuario/number.go`). A conta vazia criada por um link continua
podendo ser juntada (`TestACodeSentByAShopStillTakesAnEmptyAccount`).
Muda o comportamento: quem já tem pedidos no número novo só junta pela mensagem à plataforma ou pelo canal dela.
Resta: o atacante pode ocupar um número que ainda não tem nada; pedidos futuros daquele número cairiam na conta dele
(o mesmo que o canal de loja já permite na `main`, ver A3).

**A2 — Golpe do link com mensagem pronta. Aberto (decisão do dono).**
O atacante gera o código no aparelho dele e manda à vítima o `wa.me` pronto. Se ela enviar e responder "SIM": na
vitrine, ele entra na conta dela; na confirmação, uma sessão por link repassado passa a ver todas as lojas; na troca de
número, a conta do atacante passa ao número dela e **absorve a conta, os pedidos e os endereços dela**. A única barreira
é a pessoa ler o aviso. Evidência: `phoneproof.received`/`said`; já descrito na decisão 0060.
Alternativas:
1. Na junção, exigir também a senha (ou uma sessão aberta) da conta que vai ser absorvida quando ela tiver algo a
   perder. É a regra do A1 aplicada também à mensagem. Fecha o pior caso; quem esqueceu a senha antiga precisa de suporte.
2. Junção com espera de 24 a 72 h e cancelamento pelo número afetado. Dá chance de desistir; mais estados e telas.
3. Trocar o "SIM" por uma frase que nomeie o efeito (por exemplo, "SIM JUNTAR"). Barato; reduz pouco.
4. Na vitrine, voltar ao código recebido e digitado. Elimina o golpe ali; custa a mensagem da loja e reabre o A3.
5. Aceitar o risco e registrar quem aceitou.

**A3 — Quem controla a loja lê os códigos que o WhatsApp dela envia. Aberto (decisão do dono).**
O código da loja vale para confirmar a sessão por link (pedidos de todas as lojas, criação do @), cadastrar senha e
excluir a conta. Um operador pode pedir o código para o telefone de um cliente pela vitrine, lê-lo no próprio aparelho,
entrar como o cliente e ver o que ele comprou em outras lojas; com senha cadastrada, também alergias, se a função for
ligada. Evidência: `usuario/accountcode.go` (`accountCode`, `accountConfirm`) e `loja/storefront_order.go`, ambos com
`WhatsApp.Send` da loja. A `main` já confiava nesse canal; a branch põe o histórico entre lojas atrás dele.
Alternativas: com o número da plataforma conectado, aceitar só a mensagem à plataforma para confirmar, cadastrar senha
e excluir (some a opção "Receber um código da loja"); ou manter e declarar a loja como parte confiável na Política de
Privacidade. Sem número da plataforma não há terceira via.

### Médio

| # | Achado | Estado |
|---|---|---|
| M1 | Sessão por link vê em `GET /account/gifts` que há consentimento de alergia e com quem há autorizações, e pode revogar (o que apaga os dados). | Aberto: conflita com "revogar nunca pede mais que estar dentro" (0058). Decidir antes de ligar. |
| M2 | Com presentes ou saúde desligados, as rotas dão `404`: a pessoa não consegue ver nem revogar o que já foi coletado, só excluir a conta. | Aberto. Decidir antes de ligar pela primeira vez. |
| M3 | O esquema `wa` (biblioteca do WhatsApp) guarda número e nome de quem escreveu sem prazo. | Aberto, já registrado na 0060. |
| M4 | Limites de tentativa ficam na memória: reiniciar zera; não servem para mais de uma instância. | Aberto, anterior à branch. |
| M5 | Quem tem autorização para presentear pode inferir alergias comparando o cardápio filtrado. | Residual declarado (SEC-05); flags desligadas. |

### Baixo

| # | Achado | Estado |
|---|---|---|
| B1 | O log de falha no envio do código de número podia manter o número sem o `+` (forma usada pelo WhatsApp). | Corrigido. |
| B2 | `MoveNumber` trava conta e depois loja; `Ensure` faz o inverso. Em corrida rara o banco aborta uma das duas (erro 500, sem perda). | Aberto, não reproduzido. |
| B3 | `phone.Variants` tira o nono dígito sem olhar o seguinte; em teoria um celular e um fixo podem colidir. | Aberto, anterior à branch. |
| B4 | `guide_feedback` tem `tenant_id` sem RLS; o isolamento é por permissão (`mc_app` só insere, conferido). | Aceitável. |
| B5 | A curadoria devolve o e-mail dos administradores a qualquer perfil da plataforma. | Aberto. |
| B6 | Sessão por link pode encerrar as outras sessões da conta, inclusive as por senha (incômodo, sem acesso). | Aberto. |

## Matriz do que é novo (endpoint × ator × loja ou conta)

Atores: **An** anônimo; **L** sessão por link não confirmada; **C** sessão por link confirmada; **S** sessão com senha;
**X** outra conta; **D** dona e **At** atendente; **X-loja** equipe de outra loja; **Adm**, **Ana** e **VW** perfis da
plataforma. "própria" = só o que é da conta ou da loja da sessão; nenhum id enviado pelo navegador escolhe a loja.

### Conta do cliente (`/api/v1/account`)

| Rota | An | L | C | S | Alcance para X ou outra loja |
|---|---|---|---|---|---|
| `GET /orders`, `GET /orders/{shop}/{protocol}` | 401 | só a loja do link | todas | todas, com endereço e observações | `404` igual para alheio e inexistente |
| `PUT /handle` | 401 | 403 | própria | própria | uma vez, permanente |
| `GET, DELETE /sessions` | 401 | própria | própria | própria | não alcança |
| `POST /confirm` (código da loja) | 401 | confirma (ver A3) | 204 | 204 | loja vem da sessão |
| `POST, GET /proof` `confirm`; `POST /proof/confirm` | 401 | própria | própria | própria | prova presa à sessão e à conta |
| `POST /proof` `number`; `GET, POST /number`, `/number/code`, `/number/verify` | 401 | 403 | 403 | própria + senha + prova | prova de outra sessão não vale |
| `GET /gifts`; `PUT /gifts/consents` (revogar); `POST /gifts/redeem`, `/later`; `PUT /tastes`; `DELETE` convite ou autorização | 401 | própria (ver M1) | própria | própria | `404` para id alheio |
| `PUT /gifts/consents` (conceder); `POST /gifts/invites`; `GET, PUT /health` | 401 | 409 `NEED_PASSWORD` | 409 | própria | não alcança |

### Vitrine e app do cliente

| Rota | Quem | Controle |
|---|---|---|
| `POST, GET /public/shops/{slug}/proof`, `POST .../proof/session` | anônimo | cookie `__Host-`, loja do código conferida, uso único, limite por endereço |
| `GET /public/shops/{slug}?previa=rascunho` e imagens | D, At da loja | outros recebem a página publicada; `no-store` |
| `GET /public/gifts`, cabeçalho `X-Choosing-For` | conta ligada ao link aberto | autorização vigente; recusa neutra; nunca ignorado |

### Loja (`/api/v1/shop/guide*`) e plataforma (`/api/v1/admin`)

| Rota | An / cliente | D | At | produção | X-loja | Adm | Ana | VW |
|---|---|---|---|---|---|---|---|---|
| Ler o Guia, estado, relato | 401 | própria | própria | 403 | só a dela (RLS) | - | - | - |
| `PUT /shop/guide/profile` | 401 | própria | 403 | 403 | só a dela | - | - | - |
| `GET /admin/guide*` | 401 | 401 | 401 | 401 | 401 | sim | sim | sim |
| Escrever, revisar, publicar (função editorial; autor não revisa nem publica) | 401 | 401 | 401 | 401 | 401 | com função | com função | não |
| `PUT .../people/{id}/roles` | 401 | - | - | - | - | sim | 403 | 403 |
| `GET, POST, DELETE /admin/platform-whatsapp` | 401 | - | - | - | - | sim | 403 | 403 |

Com a chave desligada, Guia, curadoria, presentes e saúde respondem `404` antes de qualquer outra coisa.

## SEC-01 a SEC-08

| Item | Estado | Evidência e o que falta |
|---|---|---|
| SEC-01 atores e ameaças | Parcial | Esta matriz e as decisões 0057 a 0060. Falta o inventário de tratamento e a revisão jurídica de papéis. |
| SEC-02 autorização, RLS, CSRF, XSS | Atende, salvo A3 | RLS forçada em `order_gift`, `guide_profile`, `guide_progress`; `mc_app` sem loja lê 0 linhas; `CrossOriginProtection` em todos os programas; telas novas usam `textContent`; fontes só `https` `.gov.br`/`.leg.br`; vitrine emoldurável só pela mesma origem; testes de `httpapi`, `db`. |
| SEC-03 sessões e verificação | Parcial | Remetente errado, "SIM" alheio, reuso, vencimento, outra sessão ou navegador e inundação em `phoneproof_test.go`. Abertos A2 e A3. |
| SEC-04 consentimento | Parcial | Por finalidade, versionado, sem pré-marca, revogação imediata (`gift_test.go`). Texto é rascunho (G1); ver M1 e M2. |
| SEC-05 presente e @ | Parcial | Sem busca por @; recusa neutra; risco de inferência (M5). Desligado. |
| SEC-06 compatibilidade | Atende no código | Falha fechada (`gift/filter.go`, revalidação no envio e na confirmação). Critérios sem validação sanitária (G4). |
| SEC-07 Guia e curadoria | Atende no código | Separação de autor, revisor e publicador; versão imutável por permissão de coluna; `guide_test.go`. Conteúdo sem aprovação (G5). |
| SEC-08 retenção, exclusão, migração | Parcial | Exclusão de conta leva as tabelas novas por cascata, salvo o resumo do @ (0057); exclusão de loja e retenção incluem `order_gift` e `guide_*`. Falta exportação, prazo do esquema `wa`, backups e incidentes. |

## Atualização de um banco da `main`

Banco temporário no container de testes (removido ao fim), criado e povoado com o programa da `main` (55 migrações; loja,
cardápio, conta, link, pedido, sessão) e atualizado com o da branch, duas vezes. Resultado: 63 migrações, mesmas
contagens e pedidos idênticos; loja antiga em `classic` e loja nova em `atelier`; sessão antiga sem loja nem
confirmação (como descreve a 0057); `mc_app` sem `UPDATE`/`DELETE` em `account_handle` e sem escrita em
`guide_version`; `mc_platform` sem acesso a conta, alergias ou provas.

## Não testado

Número e aparelho reais (inclusive LID, conta sem nono dígito, `wa.me`); pareamento real da plataforma; concorrência de
trocas de número e de pedidos durante a junção; carga e inundação reais; cabeçalhos atrás do proxy publicado; varredura
dinâmica de XSS; suíte completa de navegador (rodaram só os specs afetados); backups; ambiente 8091.

## Depois da decisão 0063 (conta com e-mail e senha)

Vale sobre o que a revisão acima diz a respeito de A3, B6 e da matriz da conta; a matriz atual é
`docs/prontidao/matriz-de-autorizacao.md`.

- **A3, parte fechada**: código ou link de loja não dá acesso a conta que já tem senha, não troca senha nem e-mail, não
  mostra outras lojas nem histórico e não exclui.
- **A3, parte aberta e aceita pelo dono**: a loja pode criar a conta antes do cliente.
- **A2** continua aberto; sem o número da plataforma pareado, não há como explorá-lo.

### Modelo de ameaças do que é novo

| Ameaça | Controle | Resíduo |
|---|---|---|
| Link de atendimento repassado | sessão só para pedidos; endereço e histórico fora; conta só se cria com o código enviado ao número | quem tem o link vê os pedidos em andamento daquela loja e pede nela |
| Adivinhar ou reusar o link do e-mail | 256 bits, só o hash, uso único, 48 h / 30 min, o novo substitui o anterior, preso ao e-mail atual | quem lê a caixa de e-mail controla a conta |
| Token em log ou `Referer` | vai depois do `#`, sai da barra ao abrir, corpo de POST | histórico do navegador antes da limpeza |
| Enumerar contas | "esqueci a senha" responde igual e antes de consultar; login com uma só mensagem | `EMAIL_TAKEN` na criação, com sessão de link, código e limite |
| Inundar e-mail de alguém | 3 por hora por endereço, 10 por IP; reenvio 5 por hora por conta, 20 por IP | terceiro pode gastar o limite do dono por uma hora |
| Programa de e-mail abre o link | confirmar e trocar exigem apertar o botão | - |
| Sessão que sobrevive à troca | trocar a senha pelo link encerra as da conta e das lojas | - |
| CSRF | `CrossOriginProtection`, cookie `__Host-` | - |
| XSS nas telas novas | só `textContent` e atributos; nada vira HTML | - |

### Lista de verificação

- [x] Servidor recusa toda rota da conta a quem só tem o link (teste percorre `routes.txt`).
- [x] Senha com o mesmo hash e força das demais; tokens guardados como hash.
- [x] Limites duráveis em criação, login, e-mails e sugestões.
- [x] Sem e-mail, telefone ou token nos registros.
- [ ] Segundo fator para a conta de cliente (não há).
- [ ] Envio real de e-mail, entregabilidade, SPF/DKIM/DMARC.
- [ ] Revisão jurídica do texto de privacidade.

Testes negativos: `backend/internal/httpapi/access_test.go`, `containment_test.go`, `number_test.go`,
`phoneproof_test.go`; navegador: `e2e/specs/conta.spec.mjs`.
