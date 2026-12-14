# Crie do Seu Jeito — Domínio de Confeitaria

Status: proposta de discovery (2026-12-07). Nada aqui foi validado com confeiteiras reais (ver §10).
Convenções: [PREMISSA], [FICTÍCIO], [VERIFICAR].

## 1. Princípios

1. **A confeiteira declara; a plataforma não deduz.** Peso, porções, prazo, capacidade, estabilidade e alergênicos nunca são calculados por densidade, diâmetro ou nome do sabor.
2. **Ausente é diferente de negativo.** Alergênico não informado não significa "não contém".
3. **A plataforma controla a forma; o tenant controla o conteúdo.** Estrutura de grupos e aparência vêm da plataforma; nomes, opções, regras e valores vêm da loja.
4. **Preço fica fora do catálogo.** O catálogo expõe IDs estáveis e atributos; o motor de preço os consome.

## 2. Glossário

| Termo | Definição |
|---|---|
| Produto-base (modelo) | Tipo de bolo montável que a loja oferece (ex.: "Bolo de festa"). Define quais grupos aparecem. |
| Grupo de seleção | Pergunta do configurador, com mínimo e máximo de escolhas (ex.: Recheio, 1–2). |
| Opção | Item escolhível de um grupo (ex.: "Brigadeiro"). |
| Variante | Versão de uma opção que muda atributo, não identidade (ex.: topper "Parabéns" em dourado ou rosa). |
| Tamanho | Combinação formato + dimensão + altura, com dados declarados de peso, porções, camadas, prazo e capacidade. |
| Andar | Bolo empilhado sobre outro, visível por fora. |
| Camada | Disco de massa ou estrato de recheio **dentro** de um andar. |
| Cobertura | Material que reveste o bolo (ex.: chantilly, ganache). |
| Acabamento | Técnica ou textura aplicada à cobertura (ex.: liso, espatulado). |
| Decoração | Elemento posicionado numa zona (topo, borda, lateral, base), incluindo frutas e flores. |
| Topper | Peça no topo, em geral não comestível. |
| Mensagem | Texto curto a ser escrito no bolo ou no topper. |
| Adicional | Item que acompanha o pedido sem alterar o bolo (ex.: velas). |
| Regra de compatibilidade | Condição entre opções ou tamanhos. Não confundir com restrição alimentar. |
| Peso estimado | Faixa declarada pela confeiteira para o tamanho. |
| Peso final | Valor registrado pela confeiteira após a produção. |
| Porções | Faixa declarada, referente à fatia que a loja descreve. |

## 3. Modelo conceitual do catálogo

```
Tenant
 └─ ProdutoBase
     ├─ Tamanho (formato, dimensões, camadas, peso, porções, prazo, pontos)
     ├─ GrupoSelecao (tipo, min, max, ordem)
     │    └─ Opcao (nome, descrição, foto, visual, alergênicos, prazo, pontos, status)
     │         └─ Variante (nome, visual, sobrescritas)
     └─ RegraCompatibilidade (origem, tipo, alvo, mensagem ao cliente)
```

- **Tipo de grupo é fechado pela plataforma:** `MASSA, RECHEIO, COBERTURA, ACABAMENTO, COR, DECORACAO, TOPPER, MENSAGEM, ADICIONAL`. Frutas entram em `DECORACAO`; fruta dentro do recheio é uma opção de `RECHEIO`. O tenant renomeia, ativa e define min/max, mas não cria tipos novos.
- **Variante** só existe quando muda cor, aparência ou atributo pontual. Se muda receita ou alergênico de forma relevante, preferir uma opção nova. Se a variante sobrescreve alergênicos, valem os da variante.
- **Status:** `RASCUNHO → ATIVA → PAUSADA (sem estoque/sazonal) → ARQUIVADA`. Opção usada em pedido nunca é apagada fisicamente.

### Regras de compatibilidade

| Tipo | Exemplo [FICTÍCIO] |
|---|---|
| `EXCLUI` (simétrica) | Fruta fresca não combina com a cobertura X |
| `EXIGE` | Topo com flores exige acabamento liso |
| `APENAS_TAMANHOS` | Topper grande só nos tamanhos M e G |

- Padrão **permitido**: tudo combina, salvo regra. Lista positiva de combinações não escala para quem cadastra pelo celular.
- Sem linguagem de expressões nem condições compostas no MVP.
- Cardinalidade é do grupo; limite de caracteres da mensagem é do tamanho.
- O backend é a autoridade. A UI desabilita a opção **com o motivo**.
- Troca anterior que invalide escolhas posteriores (ex.: reduzir tamanho) nunca remove em silêncio: listar o que saiu e pedir nova escolha.
- No cadastro, bloquear publicação se algum grupo obrigatório ficar sem opção válida em algum tamanho.
- Revalidar o rascunho inteiro no envio (opção pode ter sido pausada).

## 4. Formatos, tamanhos, camadas, peso e porções

**O cliente escolhe um Tamanho, não calcula quilos.** A loja decide o rótulo ("20 cm", "2 kg", "Médio"); a entidade é a mesma. Quem vende por quilo cadastra um tamanho por faixa de peso.

| Campo do Tamanho | Obrigatório | Observação |
|---|---|---|
| formato | sim | chave da plataforma |
| diâmetro ou lados (cm), classe de altura | sim | informativo e proporção do desenho |
| camadas de massa / de recheio | sim | fixas por tamanho; cliente não altera |
| peso estimado (mín–máx) | sim | declarado |
| porções (mín–máx) + descrição da fatia | sim | declarado, nunca derivado do peso |
| antecedência mínima (dias) | não | herda a da loja |
| pontos de capacidade | sim | padrão 1 |
| máx. caracteres da mensagem | não | 0 = sem mensagem |

- Número de convidados serve apenas para **sugerir** tamanho pela faixa de porções declarada, sem garantir que sirva.
- **MVP: um andar.** Modelar o tamanho como lista de andares com um item evita remodelar depois (DOM-01).
- **Camadas:** uma massa para o bolo todo; até 2 sabores de recheio, distribuídos pela plataforma de forma alternada nos estratos. Ex. [FICTÍCIO]: 3 massas e 2 recheios, um sabor em cada.
- **Peso:** três campos distintos. `peso_estimado` (faixa, no snapshot), `peso_solicitado` (somente se o cliente escrever um desejo; não altera preço) e `peso_final` (registrado pela confeiteira).
- **Estimado x final (tensão 4):** o domínio guarda faixa estimada, peso final e a política de variação vigente. Recomendação: valor dentro da faixa/tolerância aceita no envio não exige novo aceite; acima disso, exige aprovação do cliente. O percentual é do tenant e a regra monetária é do motor de preço.
- Estabilidade, transporte, conservação e validade: apenas texto opcional escrito pela loja. A plataforma não valida nem sugere.

## 5. Alergênicos, restrições e preferências

| Conceito | Natureza | Quem declara | Tratamento no MVP |
|---|---|---|---|
| Alergênico | atributo da receita/produto | confeiteira, por opção | estruturado, agregado e exibido |
| Restrição alimentar (sem glúten, vegano etc.) | alegação sobre receita **e processo** | confeiteira | sem selo nem filtro (DOM-07) |
| Preferência ("sem coco", "pouco doce") | gosto | cliente | observação livre, sem garantia |

**Declaração por opção:** para cada item da lista controlada, `CONTEM` ou `PODE_CONTER`; mais o estado da declaração: `NAO_INFORMADO` ou `REVISADO` (data e autor).

- Lista inicial controlada pela plataforma: trigo/glúten, leite, lactose, ovos, soja, amendoim, castanhas/nozes (detalhar espécies), peixes, crustáceos, látex natural, mais "outro" em texto. Conferir contra a norma da Anvisa vigente [VERIFICAR]; a lista não implica conformidade de rotulagem [VERIFICAR].
- Massa, recheio, cobertura, acabamento, decoração comestível e adicional comestível **não publicam** sem `REVISADO`. "Nenhum item marcado" é mostrado como "nenhum alergênico da lista declarado pela loja", nunca como "livre de".
- A configuração mostra a união de `CONTEM` e, à parte, `PODE_CONTER`, antes do envio.
- Aviso de contaminação cruzada sempre visível, com texto padrão da plataforma que a loja pode complementar, não remover.
- Decoração de texto livre ou pedida em observação fica fora da lista agregada: informar isso na revisão.

**Alergias do cliente (tensão 6):** podem ser dado pessoal sensível sobre saúde [VERIFICAR]. Recomendação: não ter campo estruturado de alergia. Exibir "Tem alergia? Fale com a confeiteira antes de enviar", exigir ciência dos alergênicos e orientar a não escrever dados de saúde na observação. A observação livre ainda pode recebê-los: segurança deve tratá-la como potencialmente sensível (acesso, retenção, exclusão, fora de logs).

## 6. Prazo e capacidade

**Prazo mínimo** = **maior** valor entre antecedência da loja, do tamanho e de cada opção escolhida (não soma). Dias corridos no MVP [PREMISSA].

Como a data vem antes da montagem: ao montar, mostrar opções que exigem mais prazo como indisponíveis para a data, com "disponível a partir de DD/MM"; no envio, revalidar.

**Unidade de capacidade: ponto de produção.**
- Consumo do pedido = pontos do tamanho + pontos extras das opções (padrão 0).
- Loja define pontos por dia. Com tudo no padrão, equivale a "N bolos por dia"; quem precisar pondera bolos complexos.
- Consumo recai na **data de entrega/retirada** [PREMISSA]; produção em vários dias não é modelada (a antecedência é a proteção).
- Janela de horário é limite à parte (nº de pedidos por janela, opcional) e não consome pontos.
- Entrega x retirada: não altera pontos; área, taxa e janelas são de disponibilidade e preço.
- Confeiteira pode exceder a capacidade manualmente, com registro.

**Reserva (tensão 3):** o envio reserva os pontos atomicamente como **pré-reserva com expiração** configurável; confirmação converte em reserva; recusa ou expiração libera. Rascunho não reserva. Texto ao cliente: "solicitação recebida, aguardando confirmação".

## 7. O que cada opção declara ao renderer SVG

A plataforma mantém um **registro versionado de chaves visuais**. O tenant escolhe numa galeria; não envia SVG, CSS nem posicionamento (segurança e consistência).

| Origem | Declaração |
|---|---|
| Tamanho | `shape_key`, classe de altura, escala relativa, nº de camadas |
| Massa | `visual_key` (textura do miolo), `color_key` |
| Recheio | `visual_key` (liso, pedaços, geleia), `color_key` |
| Cobertura | `visual_key`, `color_key` padrão, cores permitidas |
| Acabamento | `visual_key`, coberturas suportadas |
| Decoração/topper | `visual_key`, `zone` (`TOP`, `TOP_CENTER`, `RIM`, `SIDE`, `BASE`), `color_key` se aplicável |
| Mensagem | estilo da escrita, `color_key`; texto sempre escapado |
| Adicional | nenhuma (aparece só no resumo) |

```json
{ "optionId": "opt_exemplo", "visual": { "key": "deco.strawberry", "zone": "RIM", "color": null } }
```

- Ordem de empilhamento, âncoras e adaptação por formato são da plataforma. Cada chave informa os formatos que suporta.
- Chaves `*.generic` + cor cobrem sabores sem desenho próprio; a opção nunca fica sem representação.
- Uma opção por vez em `TOP_CENTER`; demais zonas respeitam o máximo do grupo.
- **Massa e recheio só aparecem em corte:** o renderer precisa de uma visão de fatia/corte, acionada ao escolher esses grupos. Sem ela o critério de aceite da prévia não é atendido.
- Cada chave tem descrição textual para compor o texto alternativo.
- Chave removida ou redesenhada: pedido antigo guarda chave e versão do registro no snapshot.
- Aviso fixo: "ilustração aproximada; o bolo é artesanal".

**Snapshot (contribuição do domínio):** nomes e IDs, tamanho com todos os dados declarados, alergênicos exibidos e texto do aviso, regras vigentes, prazo, pontos, chaves visuais e versão do registro.

## 8. Catálogo template de onboarding [FICTÍCIO]

Importado como **rascunho**: sem preços, com alergênicos `NAO_INFORMADO`. A loja revisa antes de publicar. Os números abaixo só ilustram o preenchimento.

| Tamanho (redondo) | Camadas massa/recheio | Peso est. | Porções | Pontos | Antecedência |
|---|---|---|---|---|---|
| P, 15 cm | 3 / 2 | 1,2–1,5 kg | 10–14 | 1 | 3 dias |
| M, 20 cm | 3 / 2 | 2,0–2,5 kg | 20–25 | 1 | 3 dias |
| G, 25 cm | 3 / 2 | 3,0–3,8 kg | 30–40 | 2 | 5 dias |

| Grupo (min–max) | Opções |
|---|---|
| Massa (1–1) | Baunilha, Chocolate, Red velvet |
| Recheio (1–2) | Brigadeiro, Doce de leite, Creme branco, Geleia de frutas vermelhas |
| Cobertura (1–1) | Chantilly, Ganache, Buttercream |
| Acabamento (1–1) | Liso, Espatulado, Escorrido (drip) |
| Cor (0–1) | Marfim, Rosa queimado, Azul suave, Cacau |
| Decoração (0–3) | Morangos, Flores artificiais, Raspas de chocolate, Pérolas de açúcar |
| Topper (0–1) | "Parabéns", Número |
| Mensagem (0–1) | até 30 caracteres |
| Adicional (0–2) | Vela |

Assistente de publicação: revisar tamanhos → desativar o que não faz → declarar alergênicos → preços → capacidade → pré-visualizar → publicar.

## 9. Limites do que o MVP configura

| A loja configura | A plataforma fixa | Fora do MVP |
|---|---|---|
| Opções, nomes, fotos, ordem, min/max | Tipos de grupo e ordem do fluxo | Grupos personalizados |
| Tamanhos e seus dados declarados | Formatos disponíveis (redondo, quadrado) | Dimensão livre, bolo esculpido, andares |
| Regras dos 3 tipos | Motor de validação | Regras compostas |
| Cores oferecidas (da paleta) e seus nomes | Paleta e chaves visuais | Hex livre, SVG próprio, 3D |
| Prazo, pontos, capacidade, janelas | Cálculo de prazo e capacidade | Agenda por etapa, equipe ou forno |
| Alergênicos e aviso complementar | Lista controlada e aviso base | Ficha técnica, estoque, custo de insumos |
| Mensagem e observação | Limites e sanitização | Imagem de referência, foto comestível sob medida |

Um bolo por solicitação. Doces, kits e outros produtos ficam fora [PREMISSA].

## 10. Decisões em aberto

| ID | Pergunta | Opções | Recomendação | O que muda |
|---|---|---|---|---|
| DOM-01 | Bolo de andares no MVP? | não; até 2 | não, com modelo preparado | renderer, preço, regras; pode excluir lojas de casamento |
| DOM-02 | Unidade de escolha | tamanho; kg livre | tamanho com peso declarado | UI, preço, renderer |
| DOM-03 | Massa/recheio por camada | por bolo + 2 recheios; livre por camada | primeira | complexidade da montagem e do preço |
| DOM-04 | Unidade de capacidade | bolos/dia; pontos; horas; kg | pontos com padrão 1 | agenda e cadastro |
| DOM-05 | Pré-reserva no envio | sem reserva; com expiração | com expiração (prazo a validar) | estados do pedido, risco de overbooking |
| DOM-06 | Coletar alergia do cliente | não; campo com consentimento | não | LGPD, formulário, responsabilidade |
| DOM-07 | Selos "sem glúten/lactose/vegano" | nenhum; texto da loja; selo estruturado | nenhum selo; só descrição, com revisão jurídica [VERIFICAR] | risco à saúde e filtros |
| DOM-08 | Formatos iniciais | redondo; +quadrado; +coração/retangular | redondo e quadrado | cada formato multiplica desenhos |
| DOM-09 | Imagem de referência do cliente | não; anexo opcional | não no MVP; revisar após entrevistas | upload, moderação, preço manual; pode ser essencial na venda |
| DOM-10 | Confeiteira pode alterar a configuração ao confirmar? | só aceitar/recusar; contraproposta com aceite | contraproposta como nova versão com aceite | estados, snapshot, notificações |

### Validar com confeiteiras reais (antes do protótipo)

Amostra sugerida: 5 a 8 ateliês de portes diferentes [PREMISSA]. Pedir cardápio, tabela e 10 pedidos recentes e tentar cadastrá-los neste modelo.

1. Vendem por tamanho, por quilo ou por número de pessoas? Que variação de peso o cliente aceita hoje? (DOM-02)
2. Que fração do faturamento vem de bolos de andares, formatos especiais e temas por foto? (DOM-01, 08, 09)
3. Camadas e recheios variam por tamanho? O cliente combina sabores? (DOM-03)
4. Como decidem que o dia lotou? Pontos fazem sentido para elas? (DOM-04)
5. Quanto tempo levam para confirmar? Quando a vaga é considerada garantida (sinal)? (DOM-05)
6. Quais combinações recusam? Os 3 tipos de regra bastam?
7. Sabem declarar alergênicos dos insumos que usam? Aceitam o bloqueio de publicação?
8. Quanto tempo levam para cadastrar o catálogo pelo celular partindo do template?
9. A ilustração genérica é aceitável ou gera expectativa errada?

### Riscos do domínio

- Declaração de alergênico errada ou desatualizada (troca de marca de insumo): exibir data da revisão e pedir nova revisão ao editar a opção; responsabilidade em termos de uso [VERIFICAR].
- Cliente tratar a ilustração, as porções ou o peso como garantia.
- Cadastro longo derrubar a ativação das lojas.
- Excluir andares e referência por foto reduzir o valor percebido.
