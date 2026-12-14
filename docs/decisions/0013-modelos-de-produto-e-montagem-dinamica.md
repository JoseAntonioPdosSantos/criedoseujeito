# 0013 — Biblioteca de modelos de produto e montagem dinâmica

Estado: **fases 1 a 6 implementadas (o bolo confeitado segue no motor próprio, ver fase 6)** (pacote `internal/product`, ainda sem ligação ao catálogo, ao pedido nem às telas);
motor dinâmico ao lado dos tipos atuais, configuração dentro do catálogo JSON. Substitui, em parte, a decisão 0010 (que descartou o "catálogo genérico").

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

## Fase 1: o que existe

`apps/api/internal/product` (puro: sem banco, sem relógio, sem ponto flutuante; não depende de `catalog`, que passará
a depender dele):

- `model.go`: `Type`, `Group`, `Attribute`, `Option`, `Rule`. Respostas possíveis: `single`, `multi`, `layers`
  (lista ordenada que pode repetir), `size` (opção com peso) e `text`. Cobranças: fixo, por kg, por unidade, sob
  consulta. `repeat: "tier"` faz o atributo ser respondido uma vez por andar.
- `check.go`: `Check(tipo, publicar, vocabulário)` valida a definição; rascunho pode não ter preço, publicação não.
- `select.go` e `price.go`: `Compute` valida a seleção (etapa existe e está visível, opção ativa, limites, repetição,
  quantidade, regras `requires`/`excludes`, dependências `visibleWhen` só de etapas anteriores) e calcula preço,
  peso, prazo, pontos e alergênicos. Faltando resposta obrigatória, devolve incompleto e lista o que falta
  (inclusive "Massa (andar 2)").
- `view.go`: `Offer` é o que o app recebe (só o ativo e completo, nunca etapa vazia) e `TakeSnapshot` congela
  nomes, escolhas e preço do pedido.
- `templates.go` e `templates/*.json`: os 7 modelos como **dados**, em ordem, com `Clone()` independente e `origin`.
- Teste de paridade: o motor novo reproduz o preço do bolo confeitado atual (catálogo fictício, 1, 2 e 3 andares,
  sem a taxa de montagem da tabela de tamanhos antiga, que ficou para a fase 6).

Decisões tomadas na implementação:

- **Peso e preço por kg:** o peso vem do atributo `size`; com `repeat: tier`, cada andar tem o seu e o preço-base por
  kg vira uma linha por andar, arredondada isoladamente (como o motor atual). Sem tamanho respondido, qualquer
  cobrança por kg deixa o resultado incompleto ("Tamanho").
- **Vocabulário externo:** aparências (`looks`) e lista de alergênicos entram por parâmetro (`Vocab`), para o pacote não
  depender de `catalog`.
- **Fora desta fase:** taxa de montagem por quantidade de andares, entrega, agenda por pontos no pedido e cálculo de
  faixa de tolerância por pesagem (`Terms`); entram quando o motor ligar ao pedido (fases 5 e 6).

## Fase 2: biblioteca global

- Migração 013: `product_template` (modelo atual, com `version`) e `product_template_version` (cada versão guardada,
  imutável por gatilho). Tabelas globais, listadas de propósito no teste de classificação. A API só **lê**; salvar é
  `admin_save_template` (`SECURITY DEFINER`), que usa a versão que quem edita viu e devolve conflito se outra pessoa
  salvou antes (nada muda).
- Semeadura: `criedoseujeito migrate` insere os 7 modelos de `internal/product/templates/*.json` que ainda não existem.
  Nunca sobrescreve o que a administração já editou.
- API do admin: `GET/POST /admin/templates`, `GET/PUT /admin/templates/{key}`, `GET .../versions/{n}`. Salvar valida a
  definição como rascunho (preço pode faltar) e guarda no formato do motor. Modelos não são apagados: desativa-se.
- Tela `/admin`, "Biblioteca de modelos": lista, editor (nome, descrição, definição comercial, ordem, ativo) e a
  definição do produto como **JSON**, histórico de versões com "carregar no formulário" (salvar cria versão nova, que
  é como se restaura uma antiga). O editor visual de atributos e opções é o da fase 4 (painel da empresa) e será
  reaproveitado aqui.
- Alterar a biblioteca **não muda empresas existentes**: elas só recebem cópia na fase 3.

## Fase 3: cópia para a empresa e atualização controlada

- **Cópia no cadastro:** empresa criada pelo link ou pelo admin recebe um primeiro rascunho do catálogo com uma cópia
  de cada modelo ativo da biblioteca (`catalog.SeedDraft`, `Document.ProductTypes`). Cada cópia guarda `origin`
  (modelo e versão) e **começa desligada**: a empresa precisa precificar e ligar, então nada trava a publicação nem
  aparece para o cliente (o app só passará a ler isso na fase 5; `Offered()` não leva os produtos configuráveis).
  Se a cópia falhar, a empresa existe do mesmo jeito e pode adicionar os modelos pela página nova. Empresas criadas
  antes, ou pela linha de comando, usam a mesma página.
- **O primeiro rascunho não conta** como "catálogo salvo" no guia de primeiros passos (só revisão acima de 1 ou
  catálogo publicado).
- **Atualização controlada:** `product.Diff(base, latest, ours)` compara a versão que a empresa copiou (`base`), a
  mais nova (`latest`) e a cópia dela (`ours`) e devolve mudanças com código estável: etapa nova/retirada/alterada,
  opção nova/retirada/alterada, regra nova/retirada, dados do produto. Mudança em algo que a empresa também alterou
  vem marcada como **conflito** e começa desmarcada. `product.Apply` aplica só o que foi escolhido:
  preço, ligado/desligado e ordem da empresa nunca mudam; opção nova chega sem preço; o que a biblioteca retira é
  **desativado**, não apagado; mudar a forma de cobrar zera o preço antigo; alergênico novo exige nova revisão.
  Aplicar leva a cópia à versão nova; o que não foi marcado fica de lado de propósito.
- **API da empresa:** `GET /shop/library`, `POST /shop/library/{key}/add`, `GET .../changes`, `POST .../apply`
  (dono; a recepção só lê). Painel: `/painel/modelos` ("Modelos de produto" no menu).

## Fase 4: editor visual

- `tipoeditor.js` (`ProductEditor.mount`) edita um produto no lugar, sem conhecer tipo, etapa ou opção: tudo vem do
  objeto. Cobre produto (nome, descrição, ligado, preço base e por kg, quantidades, andares, prazo), grupos
  (criar, ordenar, remover), etapas (pergunta, dica, grupo, forma de resposta, obrigatória, ligada, mínimo e
  máximo, repetir por andar, desenho do bolo, condição "aparece só se…", ordem), opções (nome, ligada, ordem, forma de
  cobrar, valor, peso, unidades gratuitas e máximo, aparência, alergênicos "contém / pode conter", alimento e
  conferido) e regras (exige / não pode junto, com mensagem). Remover etapa ou opção limpa condições e regras que
  apontavam para ela. A seção "O que o cliente vai ver" mostra, ao vivo, quais etapas aparecem e por que uma some.
- **Empresa:** `/painel/modelos` lista modelos e produtos, e cada um tem Editar e Remover (duas confirmações);
  "Criar um produto do zero"; `/painel/modelos/editar?id=…` edita e salva no rascunho do catálogo (mesma API e
  controle de revisão do catálogo). O servidor valida ao salvar e diz o que ainda falta para vender o produto.
- **Plataforma:** o mesmo editor substitui o JSON em `/admin` (o JSON ficou em "avançado" e continua sincronizado).
- Lições: a classe `.step` já era do guia de primeiros passos (renomeada para `.pstep`), e a página não pode trocar
  o objeto editado pela resposta do servidor depois de salvar, senão as edições seguintes não são salvas.

## Fase 5: app do cliente dinâmico

- `GET /public/catalog` passa a trazer `productTypes`: só os produtos ligados, só as etapas com opção ativa e **sem
  nenhum preço** (`withoutPrices`). Etapa vazia nunca chega ao cliente.
- O pedido ganhou a linha `kind: "configured"` (`productId` + `config {quantity, tiers, answers}`), precificada por
  `pricing.configured` com o motor `product`; o retrato (`snapshot`) vai dentro da linha do pedido, com nomes e
  preços do dia. Sem tabela nova. Preço divergente no envio continua devolvendo `PRICE_CHANGED`.
- Cliente (`configured.ts`, puro, e `shop.ts`): cada produto vira um cartão no menu; as perguntas vêm da
  configuração (única, múltipla, camadas, tamanho com peso, texto, unidades), a etapa que depende de outra só
  aparece depois da resposta e some, com a resposta, se a anterior mudar. Regras `requires/excludes` mostram a frase
  da loja. O preço continua vindo só do servidor. Carrinho salvo é revalidado contra o catálogo.
- Fora desta fase: o desenho/3D ainda não reage aos produtos configurados (`visual` já viaja, falta ligar), e
  os 4 tipos antigos seguem no motor antigo (fase 6).

## Fase 6: migração dos 4 tipos (paridade primeiro)

Decisão do usuário: completar o motor, provar paridade em testes e só então migrar os dados, tipo por tipo, com o
motor antigo vivo até cada um passar.

**6.1 feito (motor):** `Type.TierFees` (taxa de montagem, prazo e pontos por quantidade de andares),
`Type.WeightBands` (prazo e pontos por faixa de peso), `Type.Weighing` (tolerância de pesagem) e `Result.Terms`
(faixa mínima e máxima). `TestItPricesTheCurrentCakeTheSame` agora compara com o motor antigo o total **com** a montagem,
o prazo, os pontos e a faixa de pesagem (1, 2 e 3 andares): iguais.

**6.2 a 6.6 feitos (2026-12-12):**

- **Motor:** `Type.Points` e `Type.Lot` (vende por lote: `baseCents` paga `lot.size` unidades e o preço segue a quantidade em
  proporção), interação `split` (divide a quantidade entre opções: passo, mínimo de cada, tipos por lote) e, nas opções,
  `category`, `note`, `minQuantity` e `step`. O editor visual cobre tudo isso, mais taxa por andares, faixas de peso e pesagem.
- **Pesagem no pedido:** a linha configurada leva `floorCents/ceilingCents`; o carrinho soma a faixa e o cliente lê "valor final
  entre X e Y". **Entrega** já era do pedido e vale para qualquer produto (teste novo).
- **Conversão (6.5):** `catalog/legacy.go`. Ao carregar qualquer catálogo (rascunho ou publicado), bolo simples, cento de salgados
  e outros produtos viram produtos do motor (`bolo-simples`, `cento-de-salgados`, `outros-produtos`), ligados se a loja os vendia,
  e os blocos antigos são esvaziados. É idempotente e não precisa de migração de banco nem de comando. Uma loja que não vendia o
  bolo confeitado continua sem ele (`products.enabled` pode ser vazio). Pedidos antigos não mudam: o retrato está no pedido.
- **Remoção (6.6):** saíram `simpleCake`, `savoryPack`, `shelfItems` do cálculo, as telas do cliente deles, os editores de lista do
  painel e as validações antigas. Paridade provada antes de remover: preço, prazo, pontos, alergênicos e as recusas
  (`TestConvertedProductsKeepTheirPrices`, `...RefuseWhatTheFixedKindsRefused`).
- **Regra nova:** produto ligado com opção comestível sem alergênicos conferidos não publica ("revise os alergênicos"), como
  já era nos tipos antigos.
- **Bolo confeitado:** ficou para a etapa seguinte (6.7), porque o desenho e o 3D dependiam do motor próprio.

**6.7 feita (2026-12-13): o bolo confeitado também é um produto do motor.**

- **Conversão:** `catalog/legacy_cake.go` (`adoptCake`) transforma o bolo antigo no produto `bolo-confeitado` ao carregar o
  catálogo. Se a loja também tinha copiado o modelo da biblioteca, fica um só: a cópia quando tem preço, senão o bolo que ela já
  vendia. Preço, prazo, pontos, alergênicos e faixa da pesagem têm teste de paridade (`legacy_cake_test.go`).
- **Motor:** `TierFee` ganhou `minG` (peso mínimo por quantidade de andares), `splitBps` (divisão do peso) e `off`.
- **3D e desenho:** ligados pelo papel `visual` das perguntas (`web/src/cake.ts`). Todo produto com massa ou cobertura abre o
  montador em passos com prévia (`web/src/builder.ts`); os outros, a tela única (`shop.ts`).
- **Painel:** as telas de massa, recheio etc. e o simulador de preço saíram; tudo se edita no editor de produto, que ganhou a
  biblioteca de opções, o gerador de pesos e as regras por andar. Entrega, aviso de alergênicos e porções continuam no catálogo.
- **Removido:** motor de preço antigo, `POST /shop/catalog/preview` e o montador antigo do cliente.
- **Atenção:** loja nova começa sem nenhum produto ligado (escolhe um modelo). O modelo `bolo-confeitado` da biblioteca ganhou
  formato desenhado e acabamento, mas um banco já semeado mantém a versão anterior (a semeadura nunca sobrescreve).

## Preço por sabor e tamanho (2026-12-13)

Bolos tradicionais costumam ter preço por sabor, e cada loja vende de um jeito: por unidade, por quilo ou os dois. A regra do
produto é o sistema suportar o que a loja já faz.

- **Cobrança `by_size`:** a opção guarda uma tabela (`prices`), com uma célula por tamanho vendido por unidade e uma coluna `*`
  para os vendidos por quilo (`byWeight`, valor por quilo). Célula: valor, sob consulta (`onRequest`) ou não feito (`off`).
- **Peso opcional:** tamanho por unidade só precisa de peso se algo se calcula por ele (preço por kg ou pesagem).
- **`priceRule: "highest"`:** numa pergunta de várias escolhas, cobra só a mais cara; o que é por unidade continua somando.
- **Andares:** cada andar usa a coluna do seu tamanho. Um tamanho único por unidade não precifica sabor por andar (bloqueado na
  publicação).
- **Cliente:** nunca recebe os valores da tabela; só quais tamanhos não são feitos.
- **Editor:** grade por opção, "vendido por quilo" no tamanho, preenchimento em lote por categoria e "cobrar só a mais cara".
- **Cliente:** vendendo dos dois jeitos, a primeira pergunta é "Por tamanho" ou "Por quilo"; o que a tabela marca como não feito fica desabilitado, com o motivo, e uma combinação já feita é explicada. Tamanho por unidade é chamado pelo nome dado pela loja e não precisa de peso.
- **Modelo:** "Bolo Tradicional" versão 2 vem com o sabor cobrado por tamanho, P, M e G por unidade e 1 a 5 kg por quilo. Gerar pesos troca só os tamanhos por peso.
- **Biblioteca:** `migrate` leva ao banco a versão nova de um modelo que acompanha o programa, desde que o administrador nunca o tenha editado. Numa loja que já pôs preço, a troca da forma de cobrança vem desmarcada na revisão da atualização.

## Riscos e pontos em aberto

- **Salgados por cento** (soma por tipo, mínimo, proporcional) não são só "escolha múltipla": entram como componente
  `quantity-split` do vocabulário, não como exceção no código.
- **Alergênicos** continuam por opção, com "não revisado" distinto de "sem alergênico".
- **Arte visual:** só massa/recheio/cobertura/cor/decoração têm desenho hoje; o resto usa seleção funcional.
- Escopo grande: estimar várias etapas de trabalho; não há como entregar tudo numa só vez com segurança.
