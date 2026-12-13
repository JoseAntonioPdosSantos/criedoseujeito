# Crie do Seu Jeito — Frontend (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Status: proposta (2026-12-07). Segue 07; remete a 01–05 sem repeti-los. Versões e APIs de bibliotecas e navegadores: [VERIFICAR] antes de fixar. Números: [PREMISSA].

## 1. Estrutura do app
Um único app Next.js (App Router), React e TypeScript estrito [VERIFICAR versões]. A API Spring fica na mesma origem via proxy; o Next não decide autorização nem preço.

```
src/
  app/
    (publico)/        /, /cadastro, /entrar, /c/[slug], /privacidade, /termos
    [slug]/a/         troca o token do fragmento por sessão
    (cliente)/atendimento/
        quando/ revisao/ revisao/verificar/ pedido/
        montar/layout  (prévia + barra de preço persistem)  montar/[etapa]/
    (loja)/painel/    rotas de 01 §4.4
    (plataforma)/admin/
  features/  configurator/ (config, validation, pricing, draft, animation)  orders/ catalog/ agenda/
  cake-renderer/      puro: sem fetch, rotas ou estado global
  ui/                 componentes e tokens de 04
  api/                clientes tipados por área (gerados de OpenAPI [PREMISSA])
```

| Área | Renderização e dados | Isolamento |
|---|---|---|
| Cliente | casca no servidor, configurador no cliente; `no-store`; `noindex` | sem scripts de terceiros na troca do token; nada de painel no bundle |
| Loja | dinâmica por sessão; `no-store`; abas no mobile | papel só esconde UI; a API nega |
| Super Admin | host, cookie e sessão próprios (05 §3); desktop primeiro | requisição ao host errado recebe 404 |
| Público | `/c/[slug]` com cache revalidável por tenant | suspensão precisa invalidar o cache |

- Etapas: `tamanho`, `massa`, `recheios`, `cobertura` (inclui acabamento e cor), `decoracao` (inclui topper, mensagem, adicionais).
- Link: adotado o formato de 05 §4.1, `/{slug}/a#{token}`, e não `/a/{token}` de 01 P7. A página faz `POST`, `history.replaceState` e vai para `/atendimento`. Slugs não podem colidir com rotas (`painel`, `admin`, `c`, `atendimento`, `api`).
- Cor da loja: variáveis `--brand-*` derivadas no servidor (04 §3).

## 2. Configurador: responsabilidades
```
catálogo + data ─► CakeValidation
ação do usuário ─► CakeConfiguration ─┬─► toVisual() ─► CakeRenderer ◄─ CakeAnimationController
                                      ├─► PricingClient ─► barra de preço
                                      └─► DraftStore ─► servidor
```

| Módulo | Faz | Não faz |
|---|---|---|
| CakeConfiguration | reducer com IDs escolhidos e `rev` crescente | preço, desenho, rede |
| CakeValidation | função pura sobre as regras do catálogo; motivo por opção | remover escolhas sozinho; ser autoridade |
| CakeRenderer | `VisualModel` → SVG | conhecer catálogo, preço ou regra |
| CakeAnimationController | modo e transições por camada | atrasar ou bloquear o estado |
| PricingClient | debounce, cancelamento, ordem, estados | calcular ou somar valores |

```ts
type Id = string; type Cents = number; // inteiro
interface CakeConfiguration {
  rev: number; catalogVersion: number; sizeId?: Id;
  selections: { optionId: Id; variantId?: Id; quantity?: number }[];
  message?: string;
  fulfillment: { mode: 'PICKUP' | 'DELIVERY'; zoneId?: Id; slotStart: string };
}
interface Validation {
  disabled: Record<Id, { code: 'EXCLUDES' | 'REQUIRES' | 'SIZE' | 'LEAD_TIME' | 'MAX'; text: string; availableFrom?: string }>;
  missingGroups: Id[]; invalidated: Id[]; canReview: boolean;
}
interface VisualModel {
  registryVersion: number; view: 'exterior' | 'cut';
  tiers: [Tier];                       // um andar no MVP; lista no modelo
  coating?: Visual; finish?: Visual;
  items: (Visual & { zone: 'TOP' | 'TOP_CENTER' | 'RIM' | 'SIDE' | 'BASE' })[];
  message?: { text: string; style: Visual };
}
type Visual = { key: string; color?: string };  // color = chave da paleta, nunca hex
type Tier = { shape: 'round' | 'square'; height: string; scale: number;
              layers: number; batter?: Visual; fillings: Visual[] };
type PriceState =
  | { status: 'idle' | 'loading'; last?: Quote }
  | { status: 'fresh'; quote: Quote } | { status: 'error'; code: string; last?: Quote };
interface Quote {
  clientSeq: number; configHash: string; priceBookVersion: number;
  lines: { label: string; amountCents?: Cents }[];   // sem valor = a definir
  totals: { totalCents: Cents; deliveryCents: Cents };
  variationPolicy: { floorCents: Cents; ceilingCents: Cents; textShown: string };
  pendingItems: string[]; quoteId?: Id; expiresAt?: string;
}
```

- Antecedência: o servidor devolve a data mínima por opção já calculada no fuso da loja; o relógio do aparelho não decide nada.
- Opção invalidada fica marcada até o cliente trocar; o CTA de revisão bloqueia e lista o que mudou (02 §3).
- Estado com `useReducer` + contexto; biblioteca externa só se a medição pedir.

## 3. Renderer SVG
`viewBox="0 0 320 280"`, base alinhada. 2D; sem girar no MVP: a inspeção é o botão "Ver por dentro".

| # | `<g data-layer>` | Entrada | Exterior | Corte |
|---|---|---|---|---|
| 1 | `stand` (sombra, suporte) | shape | sim | sim |
| 2 | `batter` | shape, scale, layers, batter | oculto | sim |
| 3 | `filling` | fillings alternados nos estratos | oculto | sim |
| 4 | `coating` (silhueta, topo) | coating | sim | contorno e topo |
| 5 | `finish` | finish | sim | borda |
| 6 | `rim` / `side` / `base` | items | sim | recortados |
| 7 | `top` | items | sim | recortados |
| 8 | `topper` / `message` | TOP_CENTER, message | sim | sim |

- Chaves: `<categoria>.<nome>` (`shape.round`, `batter.chocolate`, `filling.chunks`, `coating.ganache`, `finish.drip`, `deco.strawberry`, `topper.number`, `writing.script`), sempre com `<categoria>.generic`.
- Registro: cada chave declara formatos suportados, zonas, componente, versão e fragmento de texto alternativo. Um manifesto único é lido pelo frontend e usado pela API para validar o cadastro.
- Cada formato exporta silhueta, topo, plano de corte e âncoras. Posições são determinísticas (sem aleatoriedade), para recarga, resumo e pedido mostrarem o mesmo bolo.
- Snapshot guarda chave e `registryVersion`: desenho publicado não é apagado; redesenho incompatível vira nova chave. Chave desconhecida cai no genérico e gera alerta.
- Corte abre sozinho em `massa` e `recheios` e fecha ao sair; o botão permite alternar sempre.
- O mesmo renderer serve cliente, revisão, painel e simulador. `ids` de `<defs>` únicos por instância.
- Mensagem somente como nó `<text>`, com limite do tamanho e quebra calculada; o resumo sempre repete o texto. SVG de usuário e `dangerouslySetInnerHTML`: proibidos.
- Aviso fixo "ilustração aproximada" (02 §7).

**Animação** [VERIFICAR nome atual do pacote Framer Motion/Motion e carregamento parcial]: CSS para cor e opacidade; a biblioteca só para entrada/saída de camadas e itens. Durações de 04 §2, apenas `transform` e `opacity`; nova escolha interrompe a anterior. Modos: `full`; `reduced` (`prefers-reduced-motion`: troca instantânea ou fade de 120 ms); `lite` (manual, `Save-Data` onde existir [VERIFICAR] ou quadros lentos: sem filtros, gradientes nem transições, menos itens repetidos).

## 4. Persistência do rascunho
O **servidor é a fonte** (RF-18); o aparelho é só um colchão contra queda de rede.

1. Cada mudança grava localmente na hora e envia ao servidor com debounce de 800 ms e ao trocar de etapa, ocultar a página (`visibilitychange`, `pagehide`) ou abrir link externo.
2. Gravação com `draftRev`; conflito (outro aparelho ou link repassado) mostra as duas versões e o cliente escolhe.
3. Local: `localStorage` por `atendimentoRef` (ID público, não o token), só IDs de opções, data, etapa e `rev`; validade de 7 dias; apagado após o envio. Sem armazenamento disponível, segue em memória e servidor.
4. **Nunca localmente:** token, telefone, endereço, OTP, observação, mensagem do bolo ou alergia. O campo de alergia fica desligado (R7).
5. A faixa offline de 04 só diz "salvas neste aparelho" se a gravação local funcionou.
6. Toda chamada leva `atendimentoRef`; a API rejeita se divergir do cookie. Evita que um segundo link aberto no mesmo aparelho sobrescreva o pedido da aba anterior.

**Navegadores embutidos (WhatsApp, Instagram)**, comportamento varia por sistema e versão [VERIFICAR em aparelhos]:

| Situação | Tratamento |
|---|---|
| "Abrir no navegador" depois do `replaceState` leva URL sem token e sem cookie | `/atendimento` sem sessão pede para tocar de novo no link original; o rascunho volta do servidor |
| Webview descartada ao ir ao SMS ou WhatsApp | cookie persistente, etapa e verificação pendente guardadas no servidor |
| Armazenamento isolado ou limpo | nada crítico depende dele |
| `target="_blank"` navega na mesma view | gravar antes; testar o retorno ao abrir Instagram (`noopener noreferrer`) |
| Autopreenchimento do código falha | campo único com `autocomplete="one-time-code"`, `inputmode="numeric"` e colagem; as seis caixas de 04 são só visuais |
| Duplo toque ou recarga no envio | `Idempotency-Key` guardada por `quoteId` até a resposta |

**Verificação manual (R2):** o código fica preso à sessão que o gerou; a confirmação pela loja eleva só essa sessão, nunca qualquer portador do link. A tela mostra "aguardando a loja" e reconsulta ao voltar a ficar visível. Não é pedido nem ocupa agenda (R3). Ver DF-02.

## 5. Reconciliação de preço
Segue 03 §7 (sem motor em TypeScript; debounce 300 ms; `AbortController`). Regras do frontend:

- `clientSeq = rev`. Preço é `fresh` só se `quote.clientSeq === config.rev`; o `configHash` é opaco, o navegador não o recalcula.
- Em `loading`/`error`, mostrar o último valor atenuado e rotulado; nunca interpolar nem somar acréscimos dos cartões.
- Revisão cria a cotação; envio leva `quoteId` e total/teto exibidos.
- `409 QUOTE_EXPIRED`, `CATALOG_CHANGED` ou `SLOT_UNAVAILABLE`: diálogo antes/depois, escolha preservada, novo aceite ou volta a `quando`.
- `429`: respeitar `Retry-After`; `PRICING_UNAVAILABLE`: mensagem neutra com contato da loja.
- Itens sob consulta: "Estimativa parcial, há itens a definir".
- **Lacuna em 03:** a prévia precisa aceitar configuração incompleta (sem massa, por exemplo), devolvendo valor parcial rotulado ou "escolha o tamanho para ver a estimativa". Hoje combinação inválida não gera preço.

## 6. Orçamento de performance [PREMISSA]
Referência: Android de entrada/intermediário, 4G lento, 360 px. Calibrar nos spikes.

| Métrica (jornada do cliente) | Teto |
|---|---|
| LCP / INP / CLS (p75) | 2,5 s / 200 ms / 0,1 |
| Escolha até mudança visível na prévia | 100 ms |
| Preço confirmado (debounce + API p95 800 ms) | cerca de 1,2 s |
| JS inicial da rota, comprimido | 170 KB |
| Arte do bolo, comprimida, carregada por formato e categoria | 150 KB |
| Fontes (Inter e Fraunces, subset) / catálogo JSON | 100 KB / 50 KB |
| Miniatura de opção | 20 KB, carregamento tardio |
| Nós SVG da prévia / modo `lite` | 400 / 200 |

A CI falha ao estourar bytes; tempos são medidos em aparelho real. Painel e admin não entram no bundle do cliente.

## 7. Acessibilidade (WCAG 2.2 AA como alvo; base em 04 §7)
- Cartões são `radio`/`checkbox` nativos em `fieldset` com `legend`; indisponível continua focável e lido com o motivo.
- SVG com `role="img"` e descrição gerada do `VisualModel`; camadas internas ocultas. "Ver por dentro" é botão com `aria-pressed`.
- Uma só região `aria-live="polite"`: seleção e preço reconciliado, com debounce; "atualizando" não é repetido a cada toque.
- Troca de etapa move o foco ao título; barra fixa nunca cobre o foco (`scroll-padding`); alvos de 44 px; zoom 200% e 320 px sem rolagem horizontal.
- Cor da prévia sempre acompanhada do nome.

**Testes de aceite:** unitários de validação e `toVisual`; regressão visual por formato × vista × chave; respostas de preço fora de ordem; E2E mobile com rede lenta, offline, recarga e retorno do Instagram; axe na CI mais TalkBack e VoiceOver manuais.

## 8. Riscos e spikes antes de implementar
| Spike | Risco | Pronto quando |
|---|---|---|
| S1 Webviews WhatsApp/Instagram, Android e iOS | perder sessão ou rascunho no link, OTP, `wa.me`, Instagram | matriz testada em aparelhos reais |
| S2 Renderer: redondo e quadrado, corte, drip, itens, texto | arte não escala por composição ou parece amadora | 2 formatos × 2 vistas reconhecidos por usuários, dentro do orçamento |
| S3 Layout móvel (prévia, rolagem, barra, teclado, paisagem) | sobra pouca área para opções | 320/360/390 aprovados |
| S4 CSP restritiva × Next, `--brand-*` e animação inline | CSP frouxa ou render dinâmico forçado | política definida e testada |
| S5 Proxy: cookies `__Host-`, CSRF, hosts, IP real | limites de OTP por IP inúteis ou IP forjável | cabeçalhos confiáveis comprovados |
| S6 Desafio anti-bot em webview | bloqueia cliente legítimo no envio | provedor escolhido [VERIFICAR] |

Outros riscos: produção da biblioteca SVG (DS-03) atrasar o configurador; 04 §8 ainda cita coração e 3 andares (fora, R11); Safari/webviews antigos sem `svh/dvh` [VERIFICAR] exigem alternativa.

## 9. Decisões em aberto
| ID | Pergunta | Opções | Recomendação | O que muda |
|---|---|---|---|---|
| DF-01 | De onde vem o peso cobrado? 02 §4 (cliente escolhe Tamanho; peso pedido não altera preço) conflita com `requestedWeightG` de 03 | (a) peso de cobrança declarado em cada Tamanho; (b) cliente escolhe o peso | (a): o servidor deriva do `sizeId` e o contrato não envia peso | etapa 1, cadastro do tamanho, faixa de tolerância e API de cotação |
| DF-02 | Após a verificação manual, quem envia? | (a) intenção de envio com aceite é guardada e o servidor envia ao verificar, revalidando; (b) cliente volta e toca em enviar | (a); se a revalidação falhar, volta a rascunho com aviso | abandono no fallback, estado do atendimento e avisos |
