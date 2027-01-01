# Volta de versão e restauração (E-V2-18)

Ensaio de 2027-01-01 em bancos criados só para isso (`ensaio_*`, no PostgreSQL 17.6 do ambiente de desenvolvimento),
com dados sintéticos, apagados no fim. Nada foi executado na instância publicada. Para repetir:
`sh infra/ensaio/reversao.sh` (leva cerca de 2 minutos).

## Resposta curta

- **O esquema permite voltar**: as migrações 056 a 067 não impedem os programas anteriores de subir e de atender.
- **A regra de acesso não permite voltar sem perda de segurança**: os programas anteriores reabrem o histórico de
  outras lojas a quem não devia (tabela abaixo). Enquanto a regra da decisão 0063 valer, **prefira corrigir para a
  frente**. Voltar só se o programa atual estiver inutilizável.
- **Restaurar a cópia desfaz tudo o que aconteceu depois dela.** A única cópia é a da última publicação.

## O que foi ensaiado

Dois pontos de partida: `556083a` (antes do #89, migração 055) e `0aea167` (`main` com o #89, migração 063). Em cada
um: dados criados pelo próprio programa anterior (2 lojas, 48 pedidos, contas com senha), migração até a 067, escritas
do programa atual, cópia, restauração e o programa anterior sobre o banco atualizado.

| Verificação | De 055 | De 063 |
| --- | --- | --- |
| Migração até a 067 | 0,19 s | 0,12 s |
| Repetir a migração (esquema, contagens e registro iguais) | 0,02 s, sem mudança | 0,02 s, sem mudança |
| Esquema `public` idêntico ao de uma instalação nova | sim | sim |
| Linhas de tabelas existentes alteradas | nenhuma, só o registro de migrações | idem |
| Erro no meio (objeto no caminho) | 059 desfeita inteira, parou na 058 | 064 desfeita inteira, parou na 063 |
| Programa de migração morto esperando uma trava | parou na 059, sem sessão nem trava sobrando; repetir concluiu | parou na 064, idem |
| `pg_dump -Fc` | 0,3 s, 524 KiB | idem |
| `pg_restore --single-transaction` em banco novo | 0,7 s | idem |
| Contagens (153 tabelas, `public` e `wa`), esquema, pedidos com retrato de preço | iguais | iguais |
| Invariantes (`infra/ensaio/invariantes.sql`, 11) | nenhum quebrado | nenhum quebrado |
| Programa atual sobre a cópia restaurada | entra, lista, confirma, pede, cria conta | idem |
| Mesma cópia com outro `MC_PASSWORD_PEPPER` | ninguém entra (401) | idem |

Uma conta com senha criada antes da 067 mantém a senha, começa como não confirmada e não vê outras lojas até usar o
link enviado no próximo login (`httpapi/upgrade_test.go`).

Cada migração é uma transação: uma falha deixa o banco no fim da migração anterior, e os programas anteriores rodam
sobre esse estado. A migração não tem `lock_timeout`: se outra sessão segurar uma tabela, ela espera sem limite, e as
consultas que vierem atrás da alteração esperam junto.

## O que quebra ao voltar o programa (banco já na 067)

Os testes Go dos dois programas anteriores, rodados com as migrações novas, só falham em `TestEveryTableIsClassified`
(tabelas que eles não conhecem). O `migrate` anterior termina sem erro. O que muda para as pessoas:

| Comportamento | Volta para `0aea167` | Volta para `556083a` |
| --- | --- | --- |
| Conta sem e-mail confirmado | vê os pedidos de **todas** as lojas | idem, pela lista de lojas |
| Só com link de loja, sem senha | vê só a loja do link | vê **todas** as lojas |
| E-mail trocado durante a volta | continua marcado como confirmado, sem prova | idem |
| Excluir conta sem e-mail confirmado | permite | permite |
| Chaves de contenção `space`, `platform_proof`, `number_change` | **ignoradas** | ignoradas |
| Limites de tentativa | voltam à memória de cada processo | idem |
| Trilha `security_event` | deixa de ser escrita | idem |
| Bloqueio de quem escolhe presente (065) e presente retido para reconferir | ignorados | não há presentes |
| "Esqueci a senha" e confirmação de e-mail | as telas não existem; links já enviados não funcionam | idem |
| Link juntado por troca de número | não aparece | linha vazia aparece nos clientes |
| Excluir uma loja que usou o Guia | apaga tudo | o perfil do Guia **fica no banco** |
| Histórico `GET /account/orders` | funciona | não existe nessa versão |

Continuam funcionando nas duas: entrada da dona, pedidos do painel, confirmar pedido, link de cliente antigo, pedido
novo com repetição idempotente, link novo, conta nova, apagar cliente sem pedido em andamento, exclusão de loja.

## Como voltar o programa, mantendo os dados

Faça da pasta do repositório. `D` é a pasta da instância.

1. Feche a entrada: `sh infra/compose.sh D stop proxy`.
2. **Antes de qualquer outra coisa**, tire as cópias de `D/backup/` (a próxima publicação que terminar bem apaga as
   anteriores; depois de uma publicação que não termina, a cópia de antes dela é mantida até a seguinte que terminar) e
   faça outra do estado atual:
   ```sh
   mkdir -p D/guardado && cp D/backup/*.dump D/guardado/
   (umask 077; sh infra/compose.sh D exec -T db pg_dump -U postgres -Fc <banco> > D/guardado/antes-da-volta.dump)
   cp -a D/uploads D/guardado/uploads
   ```
3. Encerre as sessões de cliente, para ninguém seguir com uma sessão da regra nova:
   `DELETE FROM account_session;`
4. Volte as imagens. A publicação marca a imagem que deixa de valer como `anterior`, **só quando ela muda**: confira a
   data de cada uma com `docker image ls 'criedoseujeito-*'`.
   ```sh
   for p in ferramentas worker usuario loja painel admin proxy; do
     docker image tag criedoseujeito-$p:anterior criedoseujeito-$p:latest
   done
   sh infra/compose.sh D up -d --no-build
   ```
   Se alguma `anterior` não for a versão desejada, construa a partir de um `git worktree` do commit desejado, com o mesmo
   `.env`. Não rode `publicar.sh` para voltar: ele faz nova cópia e, terminando bem, apaga as de
   antes.
5. Confira: `curl -sf http://127.0.0.1:<porta>/readyz`, entrada da dona, lista de pedidos.
6. Ao publicar de novo a versão atual, anule o que a versão antiga marcou sem prova:
   ```sql
   UPDATE customer_account SET email_verified_at = NULL;
   DELETE FROM account_session;
   ```
   Cada pessoa confirma o e-mail outra vez no próximo login.

Os passos 4 e 6 não foram ensaiados em Docker: o ensaio usou os binários dos mesmos commits.

## Como restaurar a cópia

Use quando os dados estiverem errados. **Perde tudo o que foi feito depois da cópia** (pedidos, contas, fotos novas).
Restaure em um banco novo e mantenha o antigo.

1. `sh infra/compose.sh D stop proxy usuario loja painel admin worker`.
2. Guarde as cópias (passo 2 acima).
3. ```sh
   sh infra/compose.sh D exec -T db psql -U postgres -c 'CREATE DATABASE criedoseujeito_restaurado OWNER mc_owner'
   sh infra/compose.sh D exec -T db pg_restore -U postgres -d criedoseujeito_restaurado --exit-on-error --single-transaction < D/guardado/<cópia>.dump
   sh infra/compose.sh D exec -T db psql -U postgres -d criedoseujeito_restaurado < infra/ensaio/invariantes.sql
   ```
   Todos os números dos invariantes têm de ser 0.
4. Em `D/instance.env`, `MC_DB=criedoseujeito_restaurado`; depois `sh infra/compose.sh D up -d` (a migração traz a
   cópia para o nível do programa em uso).
5. Confira a entrada, os pedidos e as fotos. O banco anterior só é apagado quando o dono do produto mandar.

A cópia **não contém** o `.env` (senhas do banco, `MC_LINK_KEY`, `MC_PASSWORD_PEPPER`) nem os arquivos de `uploads/`.
Sem o `MC_PASSWORD_PEPPER` certo ninguém entra; sem a `MC_LINK_KEY` os links guardados não são reexibidos.

## RPO e RTO

| Medida | Valor | Condição |
| --- | --- | --- |
| RPO do banco | **o tempo desde a última publicação**, sem limite | só há a cópia feita ao publicar; não há cópia periódica nem arquivo de WAL |
| RPO das fotos e logos | **não há cópia** | `publicar.sh` não copia `uploads/` |
| RTO medido no ensaio (restaurar e migrar) | menos de 1 s | banco sintético de cerca de 10 MB, sem o tempo de decidir e parar programas |
| RTO do banco com 200 mil pedidos | `pg_dump` 1,8 a 1,9 s; `pg_restore` 4,3 s (3 rodadas) | banco de 303 MB, arquivo de 20 MB; `sh infra/ensaio/escala.sh` |

Nas três rodadas os pedidos e retratos voltaram iguais e os invariantes não quebraram. Máquina: i7-11370H, 8 núcleos,
31 GiB, disco NVMe, banco em contêiner. Os pedidos sintéticos são menores e mais uniformes que os reais.

O tempo de uma pessoa perceber o problema, decidir e executar os passos não foi medido.

## Decisões que ficam com o dono

- Cópia periódica (e fora da máquina), com cifragem: hoje não há, e a única cópia fica no mesmo disco do banco.
- Incluir `uploads/` na cópia.
- `lock_timeout` na migração.
