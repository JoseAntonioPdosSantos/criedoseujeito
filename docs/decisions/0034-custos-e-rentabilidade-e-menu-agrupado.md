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
3. Fichas técnicas, ligadas aos modelos e opções existentes, em duas partes: **3A** receitas, fichas e custo individual (este PR); **3B** motor de custo da configuração, estratégias de consumo e pendências por produto (PR seguinte).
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
