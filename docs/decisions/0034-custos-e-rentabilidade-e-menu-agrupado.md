# ADR 0034 — Custos e rentabilidade, e o menu agrupado do painel

Status: Aceito (2026-12-18). Entregue em partes; esta página é atualizada a cada PR.

## Contexto

O painel não tem nenhum dado de custo, estoque ou margem. A confeiteira precisa saber quanto custa cada produto configurável, quanto sobra de cada venda e se o consumo real bate com o esperado. O painel também repetia o mesmo bloco de menu, escrito à mão, em 12 páginas, sem ícones e sem gaveta no celular.

## Decisões do módulo

1. **Custo por pedido:** o `snapshot` do pedido é imutável. O custo de cada pedido vai para uma tabela própria (`order_cost_snapshot`), gravada na **confirmação** do pedido. Pedido sem ficha completa recebe snapshot marcado como incompleto; pedidos antigos ficam "sem custo" (nunca zero).
2. **Precisão:** inteiros com escala fixa (centavos × 10⁴), sem ponto flutuante. O preço sugerido arredonda sempre para cima, até o centavo.
3. **Isolamento:** tabelas novas com `tenant_id` e RLS; rotas privadas `/api/v1/shop/costs/...`, só do dono. Nada de custo em rota pública, no catálogo público ou no app do cliente.
4. **Regras no código (ADR 0028):** o cálculo mora em Go (`internal/costing`), sem função nem gatilho SQL.
5. **Receita:** pedidos `CONFIRMADO` no período, pela data do pedido; cancelar depois de confirmar tira da conta. A dedução é um percentual de taxas configurado pela empresa (não há pagamento online).
6. **CMV real:** fechamento gerencial manual por período, pois o sistema não tem estoque.

## Entregas

1. **Menu agrupado, com ícones e gaveta no celular** (este PR).
2. Base de custos e aba Insumos.
3. Fichas técnicas, ligadas aos modelos e opções existentes, em duas partes: **3A** receitas, fichas e custo individual (este PR); **3B** motor de custo da configuração, estratégias de consumo e pendências por produto (feita).
4. Precificação (simulador).
5. Visão geral, snapshot de custo na confirmação e tabela de rentabilidade.
6. CMV real e meta de CMV.

## Entrega 1 — menu

- `assets/nav.js` é a única lista de itens, grupos, ícones e destinos (Operação; Produtos & gestão; Configurações). As páginas só trazem `<nav class="side">` com a marca da empresa; o script monta o resto.
- Barra lateral de 240 px a partir de 1024 px; abaixo disso, gaveta aberta por botão "Menu", com foco preso, Escape, toque fora, botão ×, fundo travado e retorno do foco. Fechada, a gaveta é `inert`.
- Ícones Lucide (licença ISC) embutidos no arquivo: nenhuma dependência nova e nada de CDN.
- O item ativo vem da rota (inclusive subrotas: `/painel/modelos/editar` e `/painel/modelos-predefinidos` pertencem a "Modelos de produto" e "Catálogo e preços").
- "Minha empresa" fica em Configurações. "Custos e rentabilidade" entra em Produtos & gestão quando a rota existir (entrega 2 em diante): não há rota fictícia.
- Quem pode fazer o quê continua sendo decidido no servidor, não pela presença de um item no menu.

## Entrega 2 — base de custos e aba Insumos

- **Banco (migração 030):** `cost_ingredient` (insumo: tipo, unidade e quantidade de compra, preço da embalagem, rendimento, custo normalizado, origem, vigência, ativo, revisão) e `cost_ingredient_history` (só inclusão: preço e custo antes e depois, quem e quando). Ambas com `tenant_id` e RLS forçada. Não há permissão de `DELETE`: insumo não se apaga, **inativa-se**; o nome só é único entre os ativos. Nada de função ou gatilho SQL (decisão 0028).
- **Contas (`internal/costing`):** inteiros, sem ponto flutuante. Quantidade em milésimos, rendimento em pontos-base e custo unitário em **micro-reais por g, ml ou un**, arredondado para cima no meio. Exemplos de teste: 1 kg a R$ 6,50 = 6500 µR$/g; R$ 40/kg com 80% de rendimento = R$ 50/kg utilizável. Peso, volume e unidade **nunca se convertem entre si** (kg para um líquido é recusado); a conversão com fator explícito fica para quando houver necessidade.
- **API (só o dono):** `GET/POST /api/v1/shop/costs/ingredients`, `GET/PUT …/{id}`, `POST …/{id}/deactivate|reactivate`. A loja vem da sessão; o custo é sempre calculado no servidor (o que o navegador mandar como custo é ignorado). Edição com `revision` (409 se outra pessoa salvou antes). Busca sem diferenciar maiúsculas, com `%` e `_` como letras comuns; filtro por tipo e situação; páginas de até 100.
- **Histórico e auditoria:** cada mudança grava o histórico do insumo e uma linha em `audit_log` (`COST_INGREDIENT_*`). Mudança de custo registra preço e custo antes e depois.
- **Tela `/painel/custos`:** cinco abas; só **Insumos** funciona, as outras aparecem como "em breve" e não levam a lugar nenhum. Lista (tabela no computador, cartões no celular), busca, filtros, páginas de 25, gaveta de cadastro/edição com prévia do custo (mesma conta do servidor), histórico e inativar/reativar.
- **Fora desta entrega:** ficha técnica, simulador, indicadores, custo nos pedidos e CMV real; a "política de rentabilidade" (meta de CMV e taxas) vem com a primeira tela que a usa. A trava "insumo usado em ficha não pode ser inativado sem aviso" entra junto com as fichas (entrega 3), pois ainda não há vínculo a proteger.

## Entrega 3A — receitas, fichas técnicas e custo individual

- **Banco (migração 031):** `cost_sheet` (ficha: `recipe` com nome, reaproveitável, ou `target`, de um componente do cardápio: produto, atributo, opção e, se a opção tem preço por tamanho, a coluna), `cost_sheet_line` (linhas: insumo ou outra receita, quantidade, unidade, fator de correção) e `cost_sheet_history` (só inclusão, com a fotografia da ficha e o custo naquele momento). RLS forçada nas três; nada se apaga (as linhas são trocadas inteiras a cada edição e o histórico guarda a anterior). O componente do cardápio é só texto: o catálogo continua dono dele.
- **Conta (`internal/costing/sheet.go`):** só inteiros. Linha de insumo = custo por g/ml/un × quantidade × fator de correção; linha de receita = custo total da receita × (quantidade ÷ rendimento) × fator. Fator de correção vai de 100% a 1000% ("110" usa 10% a mais que o líquido). O núcleo não conhece confeitaria: uma ficha é composição de insumos e receitas.
- **Custo desconhecido nunca é zero.** Cada ficha tem estado `complete`, `partial` (o que se sabe soma, o que falta é listado) ou `unavailable` (sem custo, não zero). Estado parcial passa adiante a quem usa a receita. Custo manual igual a zero é uma escolha da loja e conta como conhecido.
- **Regras na hora de salvar:** custo manual e composição não se somam (um ou outro); peso, volume e unidade não se convertem; sem repetir o mesmo item na ficha; até 50 linhas; receita não contém a si mesma, direta ou indiretamente (e, se um ciclo chegasse ao banco, o cálculo termina e devolve "indisponível"); receita ou insumo inativo não entra em ficha nova, mas, se já estava, continua contando e aparece sinalizado. Um componente do cardápio tem no máximo uma ficha ativa e ele precisa existir no rascunho do catálogo.
- **API (só o dono; a loja vem da sessão):** `GET/POST /api/v1/shop/costs/sheets` (lista de receitas), `GET/PUT …/sheets/{id}`, `POST …/{id}/deactivate|reactivate`, `GET …/costs/targets` (produtos ligados → atributos → opções → estado da ficha, mais fichas órfãs de componentes que saíram do cardápio) e `GET …/costs/refs` (insumos e receitas que uma linha pode usar). Auditoria `COST_SHEET_*`. Nenhuma rota pública devolve custo.
- **Tela:** aba **Fichas técnicas** em `/painel/custos` (`#fichas`): produtos ligados com contagem de componentes pendentes, filtro "só pendentes", receitas, editor em gaveta (composição ou custo direto, prévia com a mesma conta do servidor, histórico), cartões no celular. Pendências ficam só nesta aba; as mensagens seguem o formato de `product.Issue` para uma futura Central de Pendências, mas nada é enviado para lá agora.
- **O que não muda:** preço, catálogo, publicação e o app do cliente. Faltar ficha não impede publicar nem vender; só deixa o custo e a margem incompletos.
- **Fora desta entrega (3B):** custo da configuração do cliente, estratégias de consumo por atributo (igual, proporcional, quantidade fixa, integral), configuração de referência, trava de inativação de insumo com lista de fichas afetadas.

## Entrega 3B — custo da configuração, consumo por atributo e pendências

- **O motor de custo é separado do de preço.** `product.Compute` não mudou. O pacote `product` ganhou só uma função de leitura, `product.Resolve(tipo, seleção)`, que devolve o que foi escolhido (opções, quantidades, andar, coluna de tamanho) e o peso de cada parte. Um teste de paridade confere, sobre todos os modelos da biblioteca e as quantidades de andares que cada um vende, que o peso, o que falta responder e as opções escolhidas batem com os do `Compute`. A junção entre cardápio e fichas fica em `internal/costconfig`; `internal/costing` continua sem saber de produto.
- **Consumo por atributo (migração 032, `cost_consumption` + histórico):** a ficha de cada opção diz quanto custa o preparo; o consumo do atributo diz quanto dele vai em um produto. Sem consumo, a ficha entra inteira (uma vez; vezes as peças, se a opção é contada). Base: `sheet` (inteira), `product` (quantidade por produto ou andar), `kg` (por kg do produto ou do andar) ou `option_qty` (por unidade escolhida). A quantidade é a **destinada ao atributo**, não o peso total do produto. Estratégia entre as opções escolhidas na mesma resposta: `equal` (dividir por igual), `proportional` (cotas, que contam só entre as escolhidas), `fixed` (quantidade fixa por opção, sem usar a do atributo) e `integral` (cada opção usa tudo). Opção cobrada por tamanho usa a ficha do tamanho escolhido, inteira, por parte.
- **Custo desconhecido nunca é zero.** `costconfig.Evaluate` devolve `complete`, `partial` ou `unavailable` e, linha a linha, o motivo (sem ficha, ficha incompleta, falta consumo, falta cota, falta peso, unidade que não combina, tamanho não escolhido). Opção cobrada por quilo sem consumo definido fica sem custo, não é chutada. A base do produto só é cobrada quando o produto tem preço de base. O tamanho só entra se a loja deu ficha a ele. Seleção que o produto não aceita volta com o motivo e sem custo. O custo é por produto; o total multiplica pela quantidade (também nos produtos vendidos por lote).
- **Configuração de referência:** o custo mostrado por produto é o de um modelo predefinido: o escolhido pela loja (`cost_reference`) ou, se ninguém escolheu, o destacado ou o primeiro ativo. `POST /api/v1/shop/costs/evaluate` custeia qualquer configuração sem gravar nada (a precificação da próxima entrega parte dele). Hoje o custo é calculado sobre o rascunho do cardápio; o custo do pedido (entrega 5) usará a versão publicada do pedido.
- **Pendências só na aba Fichas técnicas**, no formato de `product.Issue` (códigos `cost.sheet.missing`, `cost.sheet.incomplete`, `cost.consumption.missing`, `.stale`, `.share.missing`, `.fixed.missing`, `.unit`; categoria `costs`; sempre `WARNING`), calculadas na leitura. Nada vai para a Central de Pendências agora e nada bloqueia publicar ou vender.
- **Trava de insumo e receita em uso:** inativar um insumo ou uma receita usados por fichas ativas responde `409 IN_USE` com a lista das fichas afetadas (nomeadas pelo cardápio); só com `{"confirm": true}` inativa. As fichas mantêm o custo que têm, sinalizadas.
- **API (só o dono):** `PUT /costs/consumption`, `PUT /costs/reference`, `POST /costs/evaluate`; `GET /costs/targets` passou a trazer consumo, pendências, modelos e a referência de cada produto. Auditoria `COST_CONSUMPTION_SAVED`, `COST_REFERENCE_SAVED`. Nada disso aparece na vitrine do cliente (há teste), e o app do cliente não foi tocado.

## Entrega 4 — precificação (simulador) e política da loja

- **Conta (`internal/costing/profit.go`):** só inteiros (centavos, micro-reais e pontos-base), sem ponto flutuante. CMV = C ÷ P; margem de contribuição = P − C − P·v; resultado = P − C − P·v − F; preço por CMV = C ÷ meta; preço por margem = (C + F) ÷ (1 − v − m). Conferido com os valores da especificação: custo 42, preço 120, taxas 5%, rateio 15 dá CMV 35%, contribuição R$ 72,00 (60%) e resultado R$ 57,00 (47,5%); meta de CMV de 30% sobre custo 42 dá R$ 140,00; custo 50, rateio 15, taxas 9% e margem 20% dão R$ 91,55. Resultado negativo (prejuízo) não é cortado em zero. Preço sugerido arredonda **para cima**, até o centavo, para nunca ficar abaixo da meta; se taxas + margem somam 100% ou mais, não existe preço e a mensagem diz isso.
- **Política da loja (migração 033, `cost_policy` + histórico):** taxas e perdas sobre a venda (0 a 90%), rateio de custos fixos por venda, meta de CMV e meta de margem (as metas podem ficar vazias: vazio não vira zero). Uma linha por empresa, com revisão para edição concorrente.
- **Simulação (`costconfig.Simulate`, `POST /api/v1/shop/costs/simulate`):** junta o custo da configuração (entrega 3B), o preço que o motor de preço dá ao cardápio para ela (`product.Compute`, que não mudou) e a política (a salva ou a digitada, sem gravar). O preço usado é o digitado ou, se vazio, o do cardápio quando ele é fechado (preço "a combinar" não serve; produto vendido por peso é avisado como estimativa). **Sem custo completo não há margem nem preço sugerido**: a resposta traz só o que se sabe e os motivos. Simular não grava nada e não toca o cardápio nem a política (há teste da revisão do rascunho).
- **API (só o dono):** `GET/PUT /api/v1/shop/costs/policy` (auditoria `COST_POLICY_SAVED`) e o `simulate`. Nenhum valor de custo, margem ou política aparece na vitrine do cliente (há teste).
- **Tela:** aba **Precificação**: produto, configuração (modelo predefinido), preço simulado e a política em campos que valem só para a simulação até "Salvar como política da loja"; resultado em cartões (custo e estado, preço, CMV, contribuição, rateio, resultado), alertas (CMV acima da meta, margem abaixo da meta, prejuízo), preços sugeridos com "Simular com este preço". Tudo o que se mostra vem do servidor. Celular: cartões em uma coluna, sem rolagem lateral.
- **Fora desta entrega:** tabela de rentabilidade de todos os produtos, snapshot de custo no pedido e visão geral (entrega 5); CMV real (entrega 6). Configuração livre (montar qualquer combinação) fica na API; a tela usa os modelos predefinidos.

## Entrega 5 — visão geral e custo guardado no pedido

- **O custo do pedido é guardado quando a loja o confirma** (migração 034, `order_cost_snapshot`, uma linha por pedido, só inclusão: o papel do aplicativo não tem `UPDATE` nem `DELETE`). Na mesma transação da confirmação, o servidor refaz o custo de cada linha de produto com as fichas e o consumo **daquele momento**, aplicados à configuração que o cliente escolheu, na **versão do cardápio contra a qual o pedido foi precificado** (`catalog.AtVersion`, publicada ou já aposentada). Guarda também o preço das linhas, a entrega à parte, a política da loja que valia e o detalhe por linha. Mudar uma ficha, um insumo ou a política depois não reescreve vendas passadas; o pedido (`customer_order`) não muda.
- **Custo desconhecido nunca é zero:** o pedido é *completo* só se toda linha é completa; se nada se sabe, `cost_micro` fica vazio (estado *indisponível*); o meio-termo é *parcial*. Confirmar nunca é barrado por custo: se o custo não pode ser calculado (versão do cardápio sumida, pedido sem a configuração guardada, como as reservas de pronta entrega), grava-se o registro *indisponível* com o motivo.
- **Pedidos confirmados antes desta entrega não têm registro** e aparecem como "confirmados antes de o custo ser registrado". Não há reconstrução retroativa: o custo daquele dia não é conhecido, e inventá-lo falsearia o resultado.
- **Entrega fora da margem:** o preço guardado é só o dos produtos. A taxa de entrega aparece à parte e não entra em CMV nem em margem, porque o custo da entrega não é modelado.
- **Visão geral (`GET /api/v1/shop/costs/overview?from&to`, só o dono):** pedidos confirmados com data de entrega no período (até 1 ano; padrão: últimos 30 dias). Resultado (vendido, custo, CMV, taxas e perdas, margem de contribuição, rateio e resultado) **só dos pedidos de custo completo**, usando a política guardada em cada um; cobertura ("2 de 4 com custo completo"); alertas contra as metas da política; e rentabilidade por produto, das linhas de custo conhecido, sem rateio de custos fixos (o rateio é por venda). Limite de 20 mil pedidos por consulta, com aviso. Pedido cancelado depois de confirmado sai da conta; o registro fica.
- **Tela:** a aba Visão geral passa a ser a primeira e a abertura padrão da página. Cartões em uma coluna no celular; a tabela de produtos vira lista de cartões abaixo de 640 px.
- **Correção na entrega 4:** o aviso `role="status"` na lista de alertas quebrava a semântica da lista (axe: `listitem`); agora o `role` fica no contêiner e a lista continua lista.
- **Fora desta entrega:** CMV real por fechamento de período (feito na entrega 6).

## Entrega 6 — CMV real por fechamento manual

- **Por que manual:** o sistema não controla estoque. Quem fecha o período informa o valor do estoque no início, as compras do período e o estoque no fim (migração 035, `cost_closing` + histórico só de inclusão; auditoria `COST_CLOSING_SAVED`). **Custo real = estoque inicial + compras − estoque final.** Estoque final maior que o disponível é erro de digitação e é recusado em palavras, nunca um custo negativo.
- **CMV real** = custo real ÷ vendido no período. **Vendido** = produtos dos pedidos confirmados com data de entrega no período (sem a taxa de entrega; para pedido confirmado antes do registro de custo, o total, e a tela avisa).
- **CMV teórico** = custo guardado em cada pedido (entrega 5) dos pedidos de custo completo ÷ o vendido por eles. Conferido com a especificação: 6.800 + 5.400 − 5.960 = R$ 6.240 sobre R$ 16.212 dá 38,49%; custo teórico de R$ 5.972 dá 36,84%; diferença de R$ 268, 1,65 p.p.
- **Só se compara o que é comparável:** a diferença (real − teórico) só é calculada quando **todos** os pedidos do período têm custo completo. Caso contrário cada lado mostra o seu número e a tela diz por que não há diferença: o teórico seria de outras vendas. Sem nenhum pedido completo, o teórico é "desconhecido", nunca zero.
- **Cálculo na leitura:** o fechamento guarda só os três valores, o período e a observação; vendido e teórico são lidos na hora. Pedido confirmado cancelado depois sai do vendido e do teórico; a tela mostra a cobertura do período.
- **Regras do período:** até 1 ano, termina hoje ou antes (não se fecha um mês que não acabou), e não se sobrepõe a outro fechamento. Edição com revisão (conflito 409 se outra pessoa mudou) e histórico. Não há exclusão.
- **API (só o dono):** `GET /api/v1/shop/costs/closings`, `POST` (criar), `PUT /{id}` (editar) e `POST /closings/preview` (calcula com os valores digitados sem gravar). Nada disso chega ao cliente.
- **Tela:** aba **CMV real**: formulário (o próximo fechamento começa no dia seguinte ao último, com o estoque final dele como inicial), resultado ao vivo do servidor, alerta se o CMV real passa da meta da política, e lista dos fechamentos com "Editar". Fim do plano de 7 entregas.

