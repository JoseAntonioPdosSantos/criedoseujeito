# 0013 — Biblioteca de modelos de produto e montagem dinâmica

Estado: **proposta aprovada nas linhas gerais** (motor dinâmico ao lado dos tipos atuais; configuração dentro do
catálogo JSON). Nada implementado ainda. Substitui, em parte, a decisão 0010 (que descartou o "catálogo genérico").

## Por que mudar a 0010

A 0010 fixou quatro tipos no código porque o formulário genérico perderia a montagem do bolo (3D, andares, peso). O
pedido novo exige o contrário: nenhum tipo, atributo ou opção comercial no código, e o app do cliente montando as
etapas só a partir do que a empresa configurou. A solução é um **motor de atributos** com componentes de interação
suportados (escolha única, múltipla, camadas, tamanho, cor, quantidade). A parte visual (3D/SVG) vira uma
**camada opcional** ligada a atributos por um "papel visual" (massa, recheio, cobertura, cor, decoração), e não a
um tipo de produto.

## Escolhas

- **Transição:** o motor entra ao lado. Bolo confeitado, simples, salgados e itens continuam como estão e migram, um
  a um, para modelos do motor (começando pelo bolo confeitado, o mais complexo, para provar o desenho). Nada quebra
  na 8090/8091 nem nos pedidos antigos.
- **Armazenamento:** a configuração da empresa fica no **documento do catálogo** (rascunho/publicado, versionado,
  sob RLS, com retrato no pedido). A biblioteca global é a única parte em tabelas novas.

## Desenho

### Biblioteca global (tabelas globais, escrita só por função `SECURITY DEFINER` do admin da plataforma)

`product_template (id, key, name, summary, definition jsonb, version int, active, position)` e
`product_template_version` (histórico imutável de cada versão). O conteúdo de `definition` é o mesmo formato que a
empresa usa (abaixo). Os 7 modelos iniciais são dados semeados, **não código**: Bolo Confeitado, Tradicional, para
Casamento, Mini, Caseiro, no Pote e Baby, cada um com seus atributos (o Caseiro sem recheio nem decoração; o no
Pote com base, camadas, recipiente e finalização; o de Casamento com andares independentes). São ponto de partida,
não regra.

### Configuração da empresa (dentro do catálogo)

```
productTypes[]: {
  id, name, summary, active, position,
  origin: { templateId, templateVersion } | null,   // de onde veio; null se criado do zero
  basePriceCents, quantity: {min,max,step},
  groups[]: { id, name, position, attributes[] },
  attributes[]: {
    id, name, active, position,
    interaction: "single" | "multi" | "layers" | "size" | "color" | "quantity" | "text",
    required, min, max,                              // limites de seleção
    visualRole: "sponge"|"filling"|"frosting"|"color"|"decoration"|null,
    repeatPer: null | "tier",                        // andares independentes
    options[]: { id, name, active, position, look, allergens..., price: {charge, cents} },
    visibleWhen: [ {attr, in:[optionIds]} ],         // dependência entre atributos
  },
  rules[]: { kind: "requires"|"excludes"|"limit", ... }  // compatibilidade entre opções
}
```

- Os tipos de cobrança (fixo, por kg, por unidade, sob consulta) e os componentes de interação são o **vocabulário
  fechado** do motor; tipos, atributos e opções são livres.
- Regra de exibição (6.2): um atributo só vai para o cliente se estiver ativo **e** tiver ao menos uma opção ativa
  (ou for do tipo `size`/`quantity`/`text` com configuração válida). Nenhuma etapa vazia.
- Publicar valida o conjunto (mínimo ≤ máximo, dependência aponta para atributo/opção existente, sem ciclos,
  obrigatório com opções, todo preço definido).

### Clonagem e atualizações

- Empresa nova: o servidor copia os modelos ativos da biblioteca para `productTypes` do catálogo (dentro de
  `signup_shop`/cadastro), com `origin`. Cada empresa fica independente; editar não toca a biblioteca nem outras empresas.
- Nova versão de um modelo na biblioteca **não é aplicada sozinha**: o painel mostra "há atualização" e uma
  comparação (reaproveita `catalog/diff.go`); a empresa escolhe aplicar tudo, partes, ou ignorar. Itens que a empresa
  alterou ou removeu não são sobrescritos sem confirmação.

### Contrato com o app do cliente

`GET` público do catálogo publicado devolve, por produto, só o que está ativo e completo, já normalizado (etapas na
ordem, opções ativas, limites, dependências, preços de exibição). O app **não conhece tipos**: percorre as etapas e
desenha o componente da `interaction`. Dependências escondem/limitam opções na hora; o 3D/SVG usa `visualRole` quando
houver arte e, sem arte, cai na seleção simples. Layout: celular em etapas com resumo fixo; computador com visual e
opções lado a lado.

### Preço, validação e histórico

- Um **motor genérico no servidor** calcula: base + variação de tamanho + acréscimos de cada opção escolhida
  (incluindo por andar) + adicionais, × quantidade. O navegador só mostra; o servidor recalcula e recusa preço divergente.
- Antes de ir ao carrinho/pedido o servidor valida obrigatoriedade, pertencimento e atividade das opções, limites,
  compatibilidade e preço contra a versão publicada.
- O pedido guarda o **retrato** (nomes, opções, preços e regras usadas), como já faz hoje, sem depender do catálogo depois.

## Fases (cada uma testada e entregável)

1. **Modelo e motor** em Go: tipos do documento, validação de publicação, regras de visibilidade/dependência, preço
   genérico, retrato; testes com os 7 modelos. Sem tela ainda.
2. **Biblioteca global:** migração, semeadura dos 7 modelos, funções de escrita, `/admin` para editar modelos e versões.
3. **Clonagem no cadastro** + atualização controlada (comparar e aplicar).
4. **Painel da empresa:** criar/editar/desativar tipos, grupos, atributos, opções, dependências e preços.
5. **App do cliente dinâmico:** renderizador por `interaction`, resumo de preço, responsivo, ligação ao 3D por papel visual.
6. **Migração dos tipos atuais** (confeitado, simples, salgados, itens) para modelos, mantendo pedidos e links antigos.

## Riscos e pontos em aberto

- **Bolo confeitado atual** tem preço por peso e andares com regras próprias; precisa caber no motor sem mudar o
  preço de quem já vende. É a primeira prova (fase 1 inclui reproduzir os preços atuais em testes).
- **Salgados por cento** (soma por tipo, mínimo, proporcional) não são só "escolha múltipla": entram como componente
  `quantity-split` do vocabulário, não como exceção no código.
- **Alergênicos** continuam por opção, com "não revisado" distinto de "sem alergênico".
- **Arte visual:** só massa/recheio/cobertura/cor/decoração têm desenho hoje; o resto usa seleção funcional.
- Escopo grande: estimar várias etapas de trabalho; não há como entregar tudo numa só vez com segurança.
