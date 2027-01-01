# Rastreabilidade: vitrine central (kit complementar, fase C4, COMPL-09)

Decisão: [0080](../decisions/0080-vitrine-central.md). Desligado por padrão (`MC_FEATURE_DISCOVER`); só dados sintéticos.

Estados: **OK** implementado e com teste automatizado; **PARCIAL** parte do pedido, com o que falta; **EXISTENTE** já
atendido antes e não reavaliado item a item; **NÃO FEITO**; **GATE** depende de decisão ou aprovação de pessoas.
OK vale para o comportamento do programa, não é liberação para uso.

A revisão independente (COMPL-08) **não foi feita**: quem implementou foi quem testou.

Testes: `backend/internal/httpapi/discover_test.go` (`TestDiscover*`, `TestShopWindow*`) e
`e2e/specs/descoberta.spec.mjs`.

Conferência em 2027-01-01, na branch `feat/prontidao`: `make web`; `make check` (gofmt, vet e testes com `-race`) sem
falha; `sh e2e/run.sh` completa com 259 testes aprovados e 1 pulado. Depois dela houve um ajuste de uma linha no estilo
da página (rótulo da região em 320 px), conferido só com `sh e2e/run.sh descoberta` (3 aprovados). Nada foi publicado em
ambiente em serviço.

## Reaproveitamento (C0)

| O que | Situação | Onde |
|---|---|---|
| Elegibilidade, adesão, retirada | REUTILIZADO | `backend/internal/discover/discover.go` |
| Ordenação | AJUSTADO: a mesma, separada em `ranked`, com `Search` e `Browse` sobre ela | `discover/search.go` |
| Página `/encontre` | AJUSTADO | `httpapi/loja/discover.go`, `discover_page.*` |
| Cotação do assistente | AJUSTADO: leva o carrinho também para outra aba | `httpapi/loja/quote.go` |
| Vitrine da loja e modelos | AJUSTADO só para receber `?produto=` | `apps/loja/vitrine.js` |
| Aplicativo do pedido | AJUSTADO: lê a escolha feita antes da identificação | `apps/usuario/src/handoff.ts`, `main.ts` |
| Conta e favoritos | REUTILIZADO; em "Meu Espaço" o produto favorito leva ao produto | `personal`, `telas/pessoal.js` |
| Rota nova | `GET /encontre/vitrine.js` | `httpapi/testdata/routes.txt` |
| Tabela, migração, serviço | nenhum | |

## Marketplace (MK)

| ID | Estado | Evidência ou o que falta |
|---|---|---|
| MK-01 | PARCIAL / GATE | Inventário acima; sem motor paralelo. E-G0, E-G1 e a contenção de A1/A2/A3 **não foram conferidos** nesta fase; nada foi ligado |
| MK-02 | PARCIAL | Cartões reais, celular, tablet, desktop, teclado, axe; Guia e gestão fora. "Não alimentar" não testado com uma loja de outro nicho nesta página |
| MK-03 | OK | Só lojas com adesão e elegíveis; sair, reter e despublicar vale na hora (`TestDiscoverOptInSearchAndOptOut`, `TestShopWindow`) |
| MK-04 | OK | Uma ordenação para página, API e ferramentas; sem projeção nova; RFQ não tocado |
| MK-05 | PARCIAL | Feito em sequência por um só executor; sem revisão independente |
| MK-06 | PARCIAL | CSP sem script em linha, limite por endereço, sem segredo nem dado pessoal na página. Sem medição de desempenho com volume, sem teste de rede lenta |
| MK-07 | PARCIAL | Descoberta anônima até o configurador da loja certa, favoritos com conta. O envio do pedido depois do handoff é o fluxo existente e não foi repetido aqui |

## Busca e favoritos (DESC)

| ID | Estado | Evidência ou o que falta |
|---|---|---|
| DESC-01 | OK | `discover` reaproveitado; privado e fora da busca não aparecem em resultado, categoria ou favorito |
| DESC-02 | PARCIAL | Acentos e caixa, categorias, vazio, valor inválido, mobile e teclado. Sem correção de erro de digitação; o erro do servidor tem "Tentar de novo" sem teste automatizado; sem estado próprio sem conexão; o cursor é uma posição |
| DESC-03 | PARCIAL / GATE M1 | Data, valor, sob consulta, modalidade, região. A equivalência com as ferramentas vem da função compartilhada, sem comparação dedicada. Sem GPS. Piloto e densidade não decididos |
| DESC-04 | PARCIAL / GATE E-G1 | Anônimo busca; salvar pede a conta; salvar e remover pelo identificador público (`TestShopWindowFavorites`, `TestPersonalSpace`). Depende de `MC_FEATURE_PERSONAL` |
| DESC-05 | OK | A loja não recebe quem favoritou; nenhuma notificação, cobrança ou métrica nova |
| DESC-06 | PARCIAL | Testes reproduzíveis; sem medição de latência, carga ou coleta automatizada |

## Jornada (JORN)

| ID | Estado | Evidência ou o que falta |
|---|---|---|
| JORN-01 | PARCIAL | Handoff por `/{loja}?produto=`, sem rota espelho e sem token no endereço; voltar preserva a busca. Os cinco modelos usam o mesmo script, mas o handoff foi testado só no padrão da loja de teste; `templates.spec` cobre os modelos |
| JORN-02 | EXISTENTE / PARCIAL | O configurador é o da loja; conferido que abre no navegador. Produto simples aparece como "Ver na loja" |
| JORN-03 | GATE | Nenhum acesso novo: favoritos usam a sessão da conta. E-G1 não conferido |
| JORN-04 | EXISTENTE | Carrinho por loja, agenda e pedido sem mudança |
| JORN-05 | NÃO FEITO / GATE | Presentes e proteção não aparecem na vitrine central |
| JORN-06 | PARCIAL | Esta matriz; sem revisão independente |

Das verificações cruzadas (CQ), as de número 02, 03, 04, 09 e 10 têm aqui só a evidência do executor.

## Diferenças para o desenho de referência

Marca, cores e fonte são as da plataforma; fotos são as das lojas (nos testes, cores sólidas geradas). Não há ordenação
por preço ou nota, "próximos dias", faixas fixas, diálogo de produto, cartaz de presente, lista de favoritos na própria
página nem animação. A lista completa e os motivos estão na decisão 0080.

## Capturas

Geradas pelo teste, com lojas fictícias: `VITRINE_SHOTS=<pasta> sh e2e/run.sh descoberta`.

| Arquivo | O que mostra |
|---|---|
| [inicio-320.png](inicio-320.png) | Abertura em celular pequeno |
| [inicio-390.png](inicio-390.png) | Abertura no celular |
| [inicio-1280.png](inicio-1280.png) | Abertura no desktop |
| [lojas-390.png](lojas-390.png) | Visão de lojas |
| [filtros-768.png](filtros-768.png) | Filtros em tablet |
| [favorito-390.png](favorito-390.png) | Produto salvo |
| [configurador-390.png](configurador-390.png) | Configurador da loja aberto pela vitrine |
