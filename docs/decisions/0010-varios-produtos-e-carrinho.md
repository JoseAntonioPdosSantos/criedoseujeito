# 0010 — Vários produtos por loja e pedido com mais de uma linha

2026-12-11 · **Aceita; Fase 1 implementada.** Decisões do produto abaixo, em "Respostas".
Pesquisa e lacunas em `docs/product/produtos-de-padaria.md`.

## Contexto

Hoje o catálogo, o preço, a agenda e o pedido são de um único produto, o **bolo confeitado**. Cada
loja precisa escolher com quais produtos trabalha e configurar cada um: bolo confeitado, bolo simples,
cento de salgados e outros itens de padaria. Um cliente pode querer, no mesmo pedido, um cento de
salgados e um bolo simples para o mesmo dia.

## Alternativas

1. **Um app por produto** (catálogos e links separados). Simples, mas o cliente faria dois pedidos, duas
   datas, dois contatos. Descartada.
2. **Catálogo genérico "tudo é item"** (um modelo único de produto com atributos livres). Flexível, mas
   joga a montagem de bolo (3D, andares, peso) e o cento (sabores que somam 100) num formulário
   genérico e perde a experiência. Descartada.
3. **Tipos de produto fixos no código, ativados por loja, mais um pedido com várias linhas.**
   Cada tipo tem seu configurador, suas regras de preço e de validação, e o pedido soma linhas.
   **Recomendada.**

## Decisão proposta

### Tipos de produto (fechados no código)

| Tipo | O que o cliente monta | O que a loja configura |
|---|---|---|
| `festive_cake` — Bolo confeitado | O que existe hoje (9 etapas adaptativas). | O catálogo atual, sem mudança. |
| `simple_cake` — Bolo simples | Sabor, tamanho, cobertura opcional, quantidade. | Sabores, tamanhos (nome, fatias, preço), coberturas opcionais (nenhuma, chocolate…) com preço. |
| `savory_pack` — Cento de salgados | Quantidade de centos e a divisão em tipos até fechar o total do pacote. | Tipos de salgado (frito/assado, tamanho), tamanho do pacote (100 por padrão), máximo de tipos por pacote, mínimo por tipo, preço, alergênicos. |
| `item` — Outros produtos | Itens da prateleira (pães, doces, tortas…) com quantidade. | Itens com preço por unidade, mínimo e passo de quantidade, categoria. |

### Estrutura

- **Documento do catálogo** ganha `products.enabled` (lista dos tipos que a loja vende; vazio = só o
  bolo confeitado, que é o que toda loja antiga vendia). A configuração do bolo confeitado **continua nos
  campos de hoje**, sem migração do JSON: os tipos novos entram como blocos irmãos (`simple_cake`,
  `savory_pack`, `items`) nas fases seguintes. Um tipo ainda em construção aparece na lista mas não pode
  ser ligado.
- **Pedido** passa a ter `lines[]`: cada linha tem `kind`, a seleção do tipo, o preço calculado no
  servidor e o retrato (snapshot) daquela linha. Total = soma. O gatilho de imutabilidade continua
  valendo para o conjunto.
- **Agenda:** cada linha consome pontos de produção definidos pela loja por tipo (o bolo confeitado
  segue a regra de peso/andares). O prazo mínimo do pedido é o maior prazo entre as linhas.
- **Preço:** continua só no servidor; cada tipo tem seu cálculo, testado separadamente.
- **Cliente:** a tela inicial mostra cartões dos produtos ativos da loja; cada um abre seu
  configurador; uma barra do pedido (carrinho) acompanha; data, contato e revisão são comuns.
- **Dono:** nova tela "Produtos" para ativar os tipos; "Catálogo e preços" passa a ter uma seção por
  produto ativo. A biblioteca de tipos ganha os salgados (lista fornecida pela dona, não inventada).

### Fases (cada uma entregável e testada)

1. Documento v2 + migração + registro de produtos ativos (bolo confeitado idêntico ao de hoje).
2. Pedido com linhas, preço por tipo e agenda por pontos; compatibilidade com pedidos antigos.
3. Painel do dono: tela Produtos e editores de bolo simples, cento e itens.
4. App do cliente: tela inicial, configuradores novos e carrinho.
5. Avisos do WhatsApp, documentação e testes de ponta a ponta.

## Impactos e riscos

- Muda o formato do retrato do pedido e a API pública do cliente: pedidos antigos precisam continuar
  legíveis (migração para `lines` com uma linha).
- A regra "data revalidada ao enviar" passa a considerar o conjunto de linhas.
- Aumenta o tamanho do documento do catálogo; o limite de 2 MB do salvamento cobre.
- O que é de cada loja (quantidade mínima, prazo, regra de preço dos salgados) **não pode ter padrão
  inventado**: fica obrigatório informar antes de publicar, como já é o preço.

## Respostas (2026-12-11)

1. **Carrinho: sim.** Um pedido com várias linhas, uma data, um contato.
2. **Preço do cento: um preço por cento**, qualquer mistura de tipos custa o mesmo.
3. Lista de tipos de salgado e de itens de padaria: virá da dona, como veio a de bolos (ainda não recebida).

## Andamento

- **Fase 1 — feita:** `catalog.Products`, `Kinds`, normalização, validação, `Offered` e diferença de
  alterações não publicadas, com testes. Nada muda para o cliente nem para o dono.
- **Fase 2 — feita (servidor):** blocos `simpleCakes`, `savory` e `shelf` no catálogo, com validação e
  publicação (preço e alergênicos conferidos só para os produtos ligados); `pricing.ComputeCart` soma o
  bolo confeitado (opcional) e as linhas extras; o pedido guarda as linhas no retrato e usa um só total,
  pontos e prazo (o maior entre as linhas). Os campos antigos do pedido e da cotação continuam iguais.
- Fases 3 a 5: a fazer.
