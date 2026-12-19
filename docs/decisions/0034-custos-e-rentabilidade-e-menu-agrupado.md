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
3. Fichas técnicas, ligadas aos modelos e opções existentes.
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
