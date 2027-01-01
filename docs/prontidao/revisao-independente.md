# Revisão independente (E-V2-20) — `0aea167..HEAD` de `feat/prontidao`

Segunda passagem, separada de quem escreveu, sobre o código e os testes (não sobre os relatórios). Banco de
desenvolvimento, dados sintéticos, WhatsApp e e-mail simulados. **Não é pentest nem parecer jurídico ou sanitário**, e
não substitui o aceite humano.

## Parecer

- Nenhum caminho encontrado que entre numa conta **que já tem senha** sem a senha ou o link do e-mail.
- Dois defeitos médios corrigidos, com teste de regressão.
- Um risco alto que depende de decisão do dono (R3): ocupar, pela troca de número, um número que ainda não tem dados.
- Publicar, parear o número da plataforma e ligar presentes, saúde ou Guia continuam dependendo do dono e dos gates.

## Achados

### R1 — `?loja=` em `/conta` levava para fora do site. Médio. Corrigido (`ff93272`)

Cenário: alguém manda `…/conta?loja=/site.exemplo&entrar=1`. A pessoa entra com e-mail ainda não confirmado, e o link
"Voltar à loja" aponta para `//site.exemplo/a`, fora do site, com a confiança de quem acabou de digitar a senha.
Prova: `e2e/specs/conta.spec.mjs`, "the shop named in the address cannot lead out of the site" (falhava com o link
visível). Correção: só o formato de nome de loja é aceito (`apps/usuario/telas/conta.js`).

### R2 — Publicar de novo depois de uma falha apagava a única cópia boa. Médio. Corrigido (`27eecdf`)

Cenário: a publicação copia o banco, migra e não fica pronta (ou a migração estraga dados). Quem publica tenta outra
vez: a nova cópia é do banco já alterado e, terminando bem, a cópia de antes era apagada.
Prova: `backend/internal/publish/publish_test.go` (com `docker` e `curl` substituídos); falhava com
`copies hold ["later"], want ["good" "later"]`. Correção: `infra/publicar.sh` anota a cópia de antes da primeira
tentativa que não terminou e a mantém até a próxima que terminar. Em operação normal continua uma cópia só.
Limite: publicação que termina "pronta" com dados já estragados não é detectada; a publicação seguinte apaga a cópia
anterior, como decidido (uma cópia por publicação).

### R3 — Código enviado pela própria loja permite ocupar um número ainda sem dados. Alto. Aberto (decisão do dono)

Condição de hoje: sem número da plataforma e sem envio oficial, o código da troca de número sai pelo WhatsApp de uma
loja da conta, e a chave `number_change` vem ligada.
Cenário: alguém abre uma loja, tem nela a própria conta com senha, pede a troca para o número de uma pessoa que ainda
não tem pedidos, e-mail nem @, lê o código no aparelho da loja e confirma. Os vínculos daquele número, em todas as
lojas, passam para a conta dele. Quando a pessoa pedir em qualquer loja, os pedidos (com endereço) aparecem na conta de
quem ocupou; ela não consegue criar conta ("já tem senha") e o "Esqueci a senha" vai para o e-mail do outro.
Prova: `TestACodeSentByAShopStillTakesAnEmptyAccount` mostra a troca aceita (`204`). Reprodução desta revisão, feita com
teste temporário: depois da troca, o titular recebeu um link de outra loja (`loja-b`), `GET /account/shops` de quem
ocupou passou a listar `loja-b`, e `GET /account/me` do titular respondeu `hasPassword: true`.
Relação com o já aceito: as pré-condições são as da 0063 ("a loja cria a conta antes do cliente"), e a revisão anterior
registrou como resíduo do A1. A 0063 não cita este caminho nem o efeito de o titular ficar sem saída.
Opções: (a) publicar com `MC_FEATURE_NUMBER_CHANGE=off` (ou `ferramentas switch number-change off`) até haver número da
plataforma ou envio oficial; (b) com prova por código de loja, recusar sempre a troca; (c) aceitar e registrar.
Recomendação: (a).

### Baixos, não corrigidos (anteriores à branch ou sem cenário de acesso)

| # | Achado |
|---|---|
| R4 | O limite de login da conta é por endereço **e** e-mail: tentativas espalhadas por muitos endereços não têm teto por conta. |
| R5 | O registro de falha de e-mail troca por "…" só a grafia digitada ou guardada do endereço, não as duas; o de falha do código da conta grava o erro do WhatsApp sem retirar o número. |
| R6 | `publicar.sh` confere a cópia com `pg_restore --list`, que lê só o índice; um corte é pego pela saída do `pg_dump`, não por essa leitura. |

## O que foi conferido e não gerou achado

- Rotas da conta para quem só tem link ou código: recusadas (`access_test.go` percorre as rotas); sessões abertas por
  link antes da 0063 valem como link.
- Loja: sem login, só pedidos em andamento e sem endereço; avaliar, confirmar entrega e reclamar seguem a mesma regra.
- Tokens de e-mail: 256 bits, só o hash, uso único, prazo, presos ao e-mail atual, no fragmento do endereço; trocar a
  senha encerra sessões da conta e das lojas.
- Enumeração: "Esqueci a senha" responde antes de consultar.
- CSRF: `CrossOriginProtection` em todos os programas, testado na conta.
- Migrações 064 a 067: RLS forçada em `guide_feedback` com política própria da curadoria; a exclusão de loja define a
  loja antes de apagar; permissões novas restritas ao necessário.
- Exportação: exige sessão com senha e a senha de novo, limite de 5 por hora, e não inclui lojas que a sessão não vê.
- XSS: telas novas escrevem com `textContent` e atributos; o link do monitor só aceita `https` por restrição do banco.
- Limites no banco: chave em HMAC, falha fechada.

## Honestidade dos status

Amostra conferida contra o teste citado e o texto de aceite do kit: VIT-02, VIT-07, VIT-09, VIT-11, CONF-06, CONF-09,
CONTA-01, CONTA-02, ID-01, ID-02, ID-04, GIFT-01, GIFT-03, REG-09, REG-15, GOV-05, GOV-08, GOV-15, SEC-07 e QA-05.

- **VIT-11**: `VALIDADO` → `PARCIAL` (o aceite pede rascunho preservado; só o carrinho é).
- **ID-04**: mantido, com o teste do R1 (o aceite cita retorno externo, que não estava coberto).
- **E-V2-13**: `IMPLEMENTADO` → `PARCIAL` (o mínimo cita paletas; o VIT-03 registra que não há três por modelo).
- **E-V2-01**: estava sem preenchimento; registrado com a evidência que já existia.
- Os demais da amostra têm teste que sustenta o que afirmam; os de presentes e Guia valem com a chave desligada.

Ledger depois da revisão: 44 validados, 47 parciais, 3 bloqueados externos, 2 fora de escopo, 1 não validado.

## Resultados

Em `27eecdf`, o último commit com código:

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0, sem diferença nos arquivos versionados |
| `set -a; . ./.env; set +a; make check` | saiu com 0; todos os pacotes com testes `ok`, com `-race` |
| `sh e2e/run.sh` (completa) | saiu com 0: 247 passaram, 1 pulado (14,5 min) |

## Não coberto por esta revisão

Varredura dinâmica, concorrência além dos testes existentes, cabeçalhos atrás do proxy publicado, dependências,
WhatsApp, aparelhos e SMTP reais, ambiente 8091.
