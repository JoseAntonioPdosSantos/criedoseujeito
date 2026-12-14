# Crie do Seu Jeito: Design System e UX (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Substitui a direção inicial em `docs/design/design-system.md`. Valores são proposta a validar em protótipo (seção 11).

## 1. Marca
- **Nome:** Crie do Seu Jeito. **Tagline:** "Seu bolo. Sua criação. Sua experiência." (landing, abertura do link e confirmação; nunca dentro do configurador). Disponibilidade de nome, domínio e registro: [VERIFICAR].
- **Ideia:** ateliê digital. A foto e o bolo são o protagonista; a interface é a bancada.
- **Coassinatura:** na área do cliente a marca em destaque é a da confeiteira; "feito com Crie do Seu Jeito" no rodapé, discreto.
- **Voz:** próxima, segura, concreta. "Você", frases curtas, verbo no botão. Sem diminutivos em excesso ("bolinho dos sonhos"), sem urgência falsa, sem jargão ("tenant", "token", "OTP").

| Situação | Dizer | Não dizer |
|---|---|---|
| Preço | "Estimativa: R$ 000,00. A confeiteira confirma o valor final." | "Total: R$ 000,00" |
| Envio | "Pedido enviado. Ainda não está confirmado." | "Encomenda garantida!" |
| Data lotada | "Sem vaga nesse dia. Veja os próximos." | "Erro de capacidade" |
| Prévia | "Ilustração. O bolo real é artesanal e pode variar." | "Veja como vai ficar" |
| Link inválido | "Este link não está mais ativo. Peça um novo à confeiteira." | "Token expirado (401)" |

## 2. Tokens
### Cor (tema claro; sem modo escuro no MVP [PREMISSA])
| Token | Hex | Uso |
|---|---|---|
| `bg` | #FBF7F0 | marfim, fundo da página |
| `surface` | #FFFDF9 | cartões, barras, texto sobre ação |
| `sunken` | #F4ECDF | creme: palco do bolo, cabeçalho de tabela |
| `ink` | #2E1E17 | cacau: texto, foco, navegação do admin |
| `muted` | #6B574C | texto secundário |
| `action` | #9E4A52 | rosa queimado: CTA, link, seleção |
| `action-hover` | #84393F | hover/pressed |
| `action-tint` | #F6E4E2 | fundo de item selecionado |
| `gold` | #B08D4F | **só ornamento** em fundo claro; nunca texto, ícone informativo ou borda de controle |
| `gold-text` | #76581F | selo/sobretítulo dourado |
| `line` | #E4D8C8 | divisória decorativa (não delimita controle) |
| `control` | #8C776A | borda de campo, cartão clicável, toggle |
| `ok` / `ok-bg` | #2F6B45 / #E6F0E8 | sucesso |
| `warn` / `warn-bg` | #805100 / #FBEFD5 | atenção, alergênico |
| `err` / `err-bg` | #A12A2A / #FBE9E7 | erro |
| `info` / `info-bg` | #2F5675 / #E7EEF4 | informação |
| `night-muted` | #CDBBAB | texto secundário sobre `ink` |
| `disabled-bg` / `disabled-text` | #EAE1D4 / #6E5E53 | desabilitado (legível, com motivo escrito) |

### Contraste calculado (fórmula WCAG 2.x, script Python; texto ≥ 4,5, não textual ≥ 3)
| Texto \ fundo | `bg` | `surface` | `sunken` | `action-tint` |
|---|---|---|---|---|
| `ink` | 14,96 | 15,73 | 13,63 | 13,02 |
| `muted` | 6,36 | 6,68 | 5,79 | 5,53 |
| `action` | 5,53 | 5,81 | 5,04 | 4,81 |
| `action-hover` | 7,45 | 7,84 | 6,79 | 6,49 |
| `gold-text` | 6,17 | 6,49 | 5,62 | não usar |

| Estado | no próprio `-bg` | em `surface` | em `bg` | `ink` no `-bg` |
|---|---|---|---|---|
| `ok` | 5,44 | 6,24 | 5,94 | 13,69 |
| `warn` | 5,95 | 6,68 | 6,35 | 14,01 |
| `err` | 6,22 | 7,18 | 6,83 | 13,63 |
| `info` | 6,62 | 7,63 | 7,26 | 13,65 |

- `surface` sobre `action` 5,81; sobre `action-hover` 7,84; sobre `ink` 15,73; sobre `err` 7,18.
- `bg` sobre `ink` 14,96; `night-muted` sobre `ink` 8,59; `disabled-text` sobre `disabled-bg` 4,79.
- Não textual: `control` em `bg`/`surface`/`sunken` 3,96/4,17/3,61; `action` em `surface`/`sunken` 5,81/5,04; `gold` em `ink` 5,15.
- Pares fora destas listas não são permitidos (ex.: cor de estado sobre `sunken`). Na área do cliente, `brand-*` (seção 3) substitui `action-*`.
- Reprovados e tratados: `disabled-text` inicial #75655A (4,31) escurecido para #6E5E53; `gold` em `bg` (2,91) e `line` em `surface` (1,38) restritos a decoração.

### Tipografia (SIL Open Font License, auto-hospedadas, subset latin)
- **Fraunces** (títulos de marca e de tela, pesos 500/600). **Inter** (interface, 400/500/600; `tabular-nums` em preço, peso e tabelas).
- Escala (px/linha, em `rem`): `display` 32/38, `h1` 26/32, `h2` 20/28 (Fraunces); `body` 16/24, `label` 14/20, `caption` 12/16 (Inter). Campos nunca abaixo de 16px (evita zoom no iOS). `caption` não carrega informação crítica. Admin: tabela 14/20.

### Espaço, forma, elevação, motion, breakpoints
- **Espaço** (base 4): 4, 8, 12, 16, 24, 32, 48, 64. Margem lateral mobile 16; entre cartões 12; entre seções 32.
- **Radius:** `sm` 8 (chips, badges), `md` 12 (campos, botões), `lg` 16 (cartões), `xl` 20 (folhas/modais), `full` (swatches).
- **Elevação** (sombra cacau, nunca preta): `e0` borda `line`; `e1` `0 1px 3px rgb(46 30 23/.10)`; `e2` `0 4px 16px rgb(46 30 23/.12)` (barra fixa, menu); `e3` `0 16px 48px rgb(46 30 23/.20)` (modal). Sem glassmorphism.
- **Motion:** `fast` 120ms (toque, foco), `base` 200ms (troca de opção), `layer` 280ms (camada do bolo), `scene` 350ms (etapa, corte). Entrada `cubic-bezier(.2,.8,.2,1)`; saída `cubic-bezier(.4,0,1,1)`. Só `transform` e `opacity`; sempre interrompível; sem loop decorativo.
- **Breakpoints:** base 360 (alvo), `sm` 480, `md` 768, `lg` 1024, `xl` 1280. Reflow sem rolagem horizontal até 320.

## 3. Personalização por confeiteira
Ela define: **logo, foto de capa e uma cor**. Não define fundo, texto, fonte, cores de estado nem foco.

Derivação no servidor, ao salvar:
1. `brand-tint` = 10% da cor + 90% `surface`.
2. `brand-action` = a cor escolhida; se não atingir 4,5 contra `bg`, `surface`, `sunken` e `brand-tint`, limitar saturação HSL a 55% e reduzir a luminosidade em passos de 0,5% até atingir.
3. Texto sobre `brand-action` = `surface`; hover = 85% `brand-action` + 15% preto.

Testado por script em 35.937 cores (grade RGB), piores casos: `brand-action` nos fundos 4,50; `surface` sobre ele 5,19; no hover 6,58; `ink`/`muted` sobre `brand-tint` 12,58/5,35. Exemplos: #FFD1DC vira #C03858; #FFE600 vira #756C22; #7B2CBF permanece.

- A tela de ajuste mostra "sua cor" e "como ficará nos botões", com prévia real, antes de salvar. A cor original segue em ornamentos sem informação.
- Logo: PNG/JPEG/WebP (SVG de usuário **não** aceito), sempre sobre placa `surface` com margem; sem logo, nome em Fraunces. Capa: texto nunca direto sobre a foto, sempre em faixa sólida.
- Super Admin usa sempre a marca Crie do Seu Jeito.

## 4. Componentes e estados
Todo interativo tem: padrão, hover, foco (anel 2px `ink`, offset 2px; `bg` sobre `ink`), pressionado, desabilitado e, quando aplicável, carregando e erro. Alvo mínimo 44x44.

| Componente | Variantes e regras |
|---|---|
| Botão | primário, secundário (borda `control`), texto, destrutivo; 48px; carregando mantém largura e rótulo ("Enviando...") |
| Campo | rótulo sempre visível; ajuda; erro com ícone + texto ligado por `aria-describedby` |
| Cartão de opção | miniatura, nome, acréscimo, alergênicos; selecionado = borda 2px + `brand-tint` + ícone de check; indisponível mostra motivo ("Não combina com formato coração") |
| Swatch | 44px, com nome da cor visível na seleção; contorno `control` |
| Stepper | "Etapa 3 de 7: Recheios"; etapas concluídas são clicáveis; etapa invalidada recebe aviso |
| Barra de preço | estimativa + peso + CTA; recalculando = valor anterior atenuado com "atualizando"; falha = "Não foi possível calcular" + repetir; CTA de envio bloqueado sem cotação do servidor |
| Calendário | disponível, selecionado, sem vaga, fechado, antecedência insuficiente; cada um com texto/ícone e legenda; alternativa em lista "próximas datas" |
| Folha/Modal | bottom sheet no mobile; foco preso; fecha com Esc; devolve foco |
| Toast | só confirmação leve; erro que exige ação fica inline e persistente |
| Badge de pedido | Recebido, Em análise, Aguardando seu aceite, Confirmado, Recusado, Cancelado, Expirado (nomes finais seguem o fluxo de pedidos) |
| Vazio | frase + uma ação ("Nenhum pedido ainda. Gerar link de atendimento") |
| Carregamento | skeleton na forma do conteúdo; após 8s, aviso de rede lenta + repetir |
| Offline | faixa "Sem conexão. Suas escolhas estão salvas neste aparelho." |
| Mudou no servidor | opção/preço alterado: diálogo com antes/depois e escolha explícita, nunca troca silenciosa |

## 5. Wireframes a 360px
Valores, nomes e datas abaixo são [FICTÍCIO].

### Cliente: entrada, data e configurador
```
┌──────────────────────────────────┐   ┌──────────────────────────────────┐
│ [logo] Ateliê Flor     Instagram↗│   │ ←  Quando você quer?      1 de 7 │
│ ┌──────────────────────────────┐ │   │ (•) Retirada   ( ) Entrega       │
│ │        foto de capa          │ │   │ ‹        Janeiro 2027          › │
│ └──────────────────────────────┘ │   │  D   S   T   Q   Q   S   S       │
│ Seu bolo. Sua criação.           │   │  --  --  12  13  14  ×   16      │
│ Sua experiência.                 │   │ × sem vaga  -- fechado           │
│ Monte seu bolo e envie o pedido. │   │ Horário: [10h] [14h] [17h]       │
│ Sem pagamento por aqui.          │   │ A vaga só é garantida quando a   │
│ [      Começar a montar        ] │   │ confeiteira confirmar.           │
│ Continuar de onde parei          │   │ [          Continuar           ] │
└──────────────────────────────────┘   └──────────────────────────────────┘
┌──────────────────────────────────┐   Zonas (altura útil 640)
│ ← Ateliê Flor   14/01 14h   ⋯    │   cabeçalho 48
│ ░░░░░░░░░░░░ palco ░░░░░░░░░░░░░ │
│ ░░░░░░░░░░░ ▄▄▄▄▄▄▄▄ ░░░░░░░░░░░ │   prévia: 38svh (200 a 320),
│ ░░░░░░░░░░ ██████████ ░░░░░░░░░░ │   fixa no topo
│ ░░░░░░░░░░ ▀▀▀▀▀▀▀▀▀▀ ░░░░░░░░░░ │
│ [Ver por dentro]      Ilustração │
│ 3/7 Recheios   ●●●○○○○           │   progresso 40
│ Escolha até 2                    │
│ ┌─────────────┐ ┌──────────────┐ │   opções: única área
│ │ [amostra] ✓ │ │ [amostra]    │ │   que rola; 2 colunas
│ │ Brigadeiro  │ │ Ninho        │ │
│ │ incluso     │ │ + R$ 12      │ │
│ │ Contém leite│ │ Contém leite │ │
│ └─────────────┘ └──────────────┘ │
├──────────────────────────────────┤
│ Estimativa R$ 180  ~2 kg   [ver] │   barra fixa 88 + safe-area
│ [Voltar]  [     Próximo        ] │
└──────────────────────────────────┘
```

Etapas: data, formato/tamanho, massa, recheios, cobertura/cor, decoração/topper, revisão. "ver" abre folha com composição do preço. "⋯" traz resumo, ajuda e Instagram (nova aba).

### Cliente: revisão, verificação, confirmação, link inativo
```
┌──────────────────────────────────┐   ┌──────────────────────────────────┐
│ ←  Revise seu pedido      7 de 7 │   │ ←  Confirme seu telefone         │
│ [miniatura do bolo]              │   │ Código enviado para (**) ****-12 │
│ Retirada 14/01, 14h     [editar] │   │ [ _ ][ _ ][ _ ][ _ ][ _ ][ _ ]   │
│ Redondo, 2 kg           [editar] │   │ Reenviar em 0:42                 │
│ Chocolate / Brigadeiro  [editar] │   │ Não recebi: outras opções        │
│ ⚠ Contém: leite, ovos, trigo     │   └──────────────────────────────────┘
│ Alergia ou restrição? (opcional) │   ┌──────────────────────────────────┐
│ [______________________________] │   │ ✓ Pedido enviado                 │
│ Usado só para este pedido.       │   │ Protocolo MC-0000                │
│ Não garantimos ausência de       │   │ Ainda NÃO está confirmado.       │
│ contaminação cruzada.            │   │ O ateliê responde até [prazo].   │
│ Estimativa R$ 180 (pode variar:  │   │ [      Acompanhar pedido       ] │
│ ver política)                    │   │ Ver o Instagram do ateliê ↗      │
│ [ ] Li e aceito a política       │   └──────────────────────────────────┘
│ [       Enviar solicitação     ] │   Link inativo: ícone + frase da
└──────────────────────────────────┘   seção 1, sem dados do pedido.
```

### Confeiteira: hoje, pedido, preço
```
┌──────────────────────────────────┐ ┌──────────────────────────────────┐
│ Hoje, 14/01            [+ Link]  │ │ ← MC-0000          [Em análise]  │
│ 2 pedidos para responder         │ │ [prévia]  14/01 14h, retirada    │
│ ┌──────────────────────────────┐ │ │ Cliente A.   [Abrir WhatsApp ↗]  │
│ │ Ana F. · 14/01 · ~R$ 180     │ │ │ ⚠ Alergia informada: [ver]       │
│ │ [Recebido]        Responder ›│ │ │ Estimativa            R$ 180     │
│ └──────────────────────────────┘ │ │ Valor final [R$ ______]          │
│ Produção de hoje                 │ │ Acima da tolerância pede aceite  │
│ 10h  Bolo 2 kg      [Confirmado] │ │ Mensagem ao cliente [_________]  │
│ Capacidade da semana  ▓▓▓░░ 6/10 │ │ [Recusar]  [Confirmar pedido]    │
│ Pedidos  Agenda  Catálogo  Mais  │ └──────────────────────────────────┘
└──────────────────────────────────┘
┌──────────────────────────────────┐ Catálogo: lista por grupo, toggle
│ ← Recheio: Ninho       [Ativo]   │ "disponível", edição em tela única,
│ Nome [Ninho_____]                │ "ver como cliente". Publicar avisa
│ Cobrança [por kg ▾]  R$ [12,00]  │ que pedidos antigos não mudam.
│ Alergênicos [leite ×] [+]        │ Agenda: mês com ocupação, bloquear
│ Visual [creme claro ▾] (amostra) │ dia em 2 toques.
│ Simulação: bolo 2 kg  = + R$ 24  │
│ [           Salvar             ] │
└──────────────────────────────────┘
```

### Super Admin: empresas
```
360px (cartões)                       ≥1024 (tabela densa, nav lateral `ink`)
┌──────────────────────────────────┐  | Empresa | Status | Plano | Pedidos 30d | Criada | ⋯ |
│ Empresas      [filtro] [buscar]  │  Filtros persistentes na URL; linha de 40px;
│ Pendentes (3)  Ativas  Suspensas │  painel lateral com detalhe e auditoria.
│ Ateliê Flor        [Pendente]    │  Métricas agregadas; sem alergias, telefone
│ criada 02/12 · plano teste       │  completo ou conteúdo de pedido.
│ [Ver]  [Aprovar]                 │  Suspender exige motivo e confirmação
└──────────────────────────────────┘  digitando o nome da empresa.
```

## 6. Regras responsivas
- Cliente: <768 uma coluna como acima; ≥768 prévia à esquerda (55%, fixa) e opções à direita, barra de preço na coluna direita; largura máxima 1200.
- Paisagem com altura <500: duas colunas (45/55), cabeçalho recolhido.
- Teclado virtual aberto ou altura <560: prévia vira miniatura de 96px expansível; a barra não pode cobrir o campo focado.
- Usar `svh/dvh` e `env(safe-area-inset-bottom)`. Opções em 1 coluna a 320 ou com fonte ampliada.
- Confeiteira: abas inferiores no mobile, nav lateral ≥1024. Admin: otimizado para desktop, funcional em 360.

## 7. Acessibilidade (alvo WCAG 2.2 AA; conformidade só após auditoria)
- Estado nunca só por cor. Zoom 200% sem perda. Ordem de foco: cabeçalho, prévia (um botão), progresso, opções, barra.
- Opções são `radio`/`checkbox` nativos estilizados; setas navegam no grupo; limite ("até 2") anunciado.
- SVG: `role="img"` com descrição gerada do estado ("Bolo redondo, 2 andares, cobertura rosa, com morangos"); decorativos ocultos.
- Região `aria-live="polite"` única anuncia seleção e preço reconciliado, com debounce.
- Ao trocar de etapa, foco no título. Nenhuma função depende de arrastar ou hover. Sem tempo limite que apague o rascunho.
- `prefers-reduced-motion`: troca instantânea ou fade de 120ms, sem queda, escala ou corte animado.

## 8. Direção das camadas SVG do bolo
Ilustração plana com volume suave, vista frontal levemente de cima; `viewBox="0 0 320 280"`, base alinhada. Não fotorrealista, para não parecer promessa do resultado.

| Ordem | Camada | Muda com |
|---|---|---|
| 1 | sombra e suporte | formato |
| 2 | corpo/massa por andar | formato, tamanho, andares, massa |
| 3 | faixas de recheio (visíveis no corte) | recheios, camadas |
| 4 | cobertura (silhueta + topo) | cobertura, cor |
| 5 | textura/acabamento (liso, espatulado, naked, drip) | acabamento |
| 6 | bordas e bicos | decoração |
| 7 | adicionais em âncoras nomeadas (topo, lateral, base) | frutas, flores |
| 8 | topper e texto (Fraunces itálico, com limite de caracteres) | topper, texto |

- Cada formato exporta `silhueta`, `topo` e `âncoras`; as demais camadas derivam disso, evitando um desenho por combinação. MVP: redondo, quadrado, coração; até 3 andares [PREMISSA, validar com confeiteiras].
- Cor aplicada por variável; luz e sombra são overlays translúcidos, válidos para qualquer cor. Contorno `control` garante leitura de cobertura clara no `sunken`.
- **Corte:** abre sozinho nas etapas de massa e recheio, pois a cobertura os esconde.
- Biblioteca visual **curada pela plataforma**: a confeiteira associa cada opção a um asset (`visualKey` + cor), sem enviar SVG. Sem asset: representação neutra + selo "veja a foto".
- Renderer é função pura do estado `{ shape, tiers[], coating{key,color}, decorations[] }`; não valida nem calcula preço.
- Modo leve (automático com `Save-Data` ou quadros lentos, e manual): sem filtros, gradientes, partículas e transições de camada; limite de elementos repetidos. Orçamento inicial de assets do bolo ≤150 KB comprimidos [PREMISSA].

## 9. Respostas de UX às tensões (a regra é definida nas áreas de produto/segurança)
1. **Código de telefone:** tela agnóstica de canal, com reenvio, troca de número e fallback "pedir confirmação ao ateliê". Não prometer WhatsApp.
2. **Link x perfil público:** mesma abertura e configurador; só muda quando o telefone é pedido.
3. **Vaga:** "disponibilidade indicativa" até confirmar; se houver reserva temporária, mostrar data/hora de expiração, sem cronômetro de pressão.
4. **Variação de preço:** política visível antes do envio; acima da tolerância, tela de aceite com antes, depois e motivo.
5. **Sinal externo:** se registrado, campo no pedido rotulado "informado pelo ateliê", sem aparência de pagamento.
6. **Alergia:** campo opcional, finalidade ao lado, exibido recolhido à confeiteira, fora de listas, notificações e analytics. Base legal e consentimento [VERIFICAR].

## 10. Decisões em aberto
| ID | Pergunta | Opções | Recomendação | O que muda |
|---|---|---|---|---|
| DS-01 | Quanto a confeiteira personaliza? | (a) logo+capa+cor; (b) também fontes/fundos; (c) só logo | (a) | esforço, suporte e garantia de contraste |
| DS-02 | Opções fora da biblioteca visual? | (a) neutro + foto; (b) upload de ilustração; (c) bloquear | (a) | segurança, fidelidade da prévia, catálogo livre |
| DS-03 | Quem produz a biblioteca SVG? | (a) ilustrador contratado; (b) equipe com formas simples; (c) licenciar | (a), começando enxuto | custo, prazo e percepção premium |
| DS-04 | Cliente vê preço por opção? | (a) acréscimo em cada cartão; (b) só total; (c) confeiteira escolhe | (c), padrão (a) | configuração, cartões e transparência |

## 11. Validação com protótipos
1. **Rodada 1 (estática):** configurador, data e revisão em duas paletas (esta e uma variante de menor saturação), com 3 logos/cores reais de confeiteiras. Decidir paleta e fontes.
2. **Rodada 2 (clicável, no celular da pessoa):** 5 a 8 clientes e 5 confeiteiras [PREMISSA]. Tarefas: montar e enviar; trocar o recheio já na revisão; explicar se está confirmado e se o preço é final; confeiteira responde pedido e cria um recheio.
3. **Rodada 3 (spike do renderer, após aprovação para codar):** Android modesto, rede 3G simulada, 320/360/390, paisagem, teclado, TalkBack e VoiceOver.

Critérios de aprovação [PREMISSA]: ≥80% concluem o envio sem ajuda; mediana ≤4 min; 100% entendem que enviar não é confirmar (se falhar, o texto muda); ≥80% reconhecem a mudança na prévia a cada escolha; troca de camada percebida em até 100ms; zero falha crítica de teclado/leitor de tela.
