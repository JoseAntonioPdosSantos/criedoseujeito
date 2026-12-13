# Crie do Seu Jeito — Precificação (discovery)

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Status: proposta para aprovação. Escopo: motor de preço, cotação, snapshot e ajuste do valor final.
Todos os valores numéricos de preço são [FICTÍCIO].

## 1. Princípios

- O módulo `pricing` recebe **escolhas + peso + modalidade** e devolve **linhas + totais + política**. Não conhece SVG nem animação.
- O backend é a única fonte de preço. O navegador nunca envia valores, regras nem `tenant_id`; o tenant vem do link ou da sessão.
- Regra ausente nunca vale zero. Opção gratuita é declarada explicitamente.
- Cálculo puro e determinístico: mesma entrada + mesma tabela publicada + mesma versão do motor = mesmo resultado.
- Cotação **não reserva agenda**. Capacidade pertence a `availability` e é revalidada no envio.

## 2. Tipos de regra no MVP

| Tipo | Cálculo | Uso | Acompanha o peso final? |
|---|---|---|---|
| `PER_KG` | valor/kg × peso | preço base e acréscimo por massa, recheio ou cobertura | Sim |
| `FIXED` | valor único | topper, acabamento, mensagem, item gratuito (valor 0) | Não |
| `PER_UNIT` | valor × max(0, qtd − incluídas) | doces decorativos, camadas ou andares extras | Não |
| `DELIVERY_ZONE` | taxa fixa da região escolhida | entrega; retirada = sem linha | Não |
| `ON_REQUEST` | sem valor; "a definir pela confeiteira" | decoração sob medida, região não listada | Não |

- Há exatamente **uma** regra `PER_KG` marcada como base para cada configuração válida. Zero ou duas bases é erro de publicação.
- Peso mínimo, máximo e passo são **restrições de catálogo** por formato/tamanho, definidas pela confeiteira. O motor não presume rendimento nem converte convidados em peso.
- [PREMISSA] O peso cobrado é o do bolo pronto, sem suporte, caixa e itens não comestíveis. Itens `PER_UNIT` pesados à parte não entram na pesagem. O texto da política deve dizer isso.

**Fica para depois**

| Adiado | Contorno no MVP |
|---|---|
| Percentual (taxa de urgência, complexidade) | ajuste manual na confirmação |
| Faixas de peso com preço diferente | um valor/kg por base |
| Ficha técnica, custo e margem | confeiteira calcula fora |
| Entrega por distância ou mapa | lista de regiões com taxa |
| Cupons e descontos automáticos | ajuste manual negativo |
| Valor mínimo de pedido | peso mínimo |
| Impostos e taxas discriminados | preço informado já é o preço ao cliente [VERIFICAR com contador] |
| Preço por data (feriado, sazonal) | publicar nova tabela |

## 3. Ordem de cálculo, arredondamento e moeda

1. Resolver tenant, tabela de preços publicada e versão do catálogo.
2. Validar combinação, quantidades, limites de peso, opções ativas e região. Inválido não gera preço.
3. Linha base `PER_KG`.
4. Acréscimos `PER_KG`, cada um sobre o peso total (ver DP-05).
5. Linhas `FIXED` e `PER_UNIT`.
6. `subtotalProduto` = soma das linhas 3 a 5.
7. Linha de entrega.
8. Ajustes manuais (somente na confirmação, com motivo obrigatório).
9. `total` = subtotal + entrega + ajustes. Total negativo é rejeitado.
10. Calcular faixa de peso, piso e teto (seção 6).

Itens `ON_REQUEST` aparecem como linha sem valor, e o total é rotulado "parcial, há itens a definir".

**Moeda e números**

- Somente BRL no MVP; o campo `currency` é gravado mesmo assim.
- Dinheiro em **centavos inteiros** (`long` / `BIGINT`), inclusive na API. Peso em **gramas inteiras**. Nunca `float`/`double`.
- Intermediários em `BigDecimal`; arredondamento `HALF_UP` ao centavo **por linha**. O total é a soma das linhas já arredondadas, para a composição exibida sempre fechar.
- O frontend apenas formata (`Intl.NumberFormat('pt-BR')`).

## 4. Versionamento e validade da cotação

**Tabela de preços** (`price_book`, por tenant): `DRAFT → PUBLISHED → RETIRED`.

- Publicada é imutável; editar cria nova versão. Há uma única vigente por tenant.
- A publicação valida: toda opção ativa tem regra, base única, valores não negativos, política de variação preenchida.
- Mudança de política de variação também gera nova versão.
- `engineVersion` identifica o algoritmo; mudança de ordem ou arredondamento incrementa a versão.

**Dois níveis de consulta**

- **Prévia**: sem persistência, usada a cada escolha. Não vincula ninguém.
- **Cotação**: persistida e imutável, criada ao entrar na revisão. Tem `quoteId`, `configHash`, versões e `expiresAt`.

**Validade** [PREMISSA]: 48 h, configurável pela confeiteira de 1 h a 7 dias, e nunca além do prazo de antecedência da data escolhida.

- Nova tabela publicada não invalida cotação vigente (DP-03).
- Opção desativada ou data indisponível bloqueia o envio mesmo com cotação válida.
- Cotação expirada no envio: gerar nova, mostrar a diferença e exigir novo aceite. Nunca trocar o valor em silêncio.
- Qualquer mudança de escolha, peso ou modalidade exige nova cotação.
- Enviado o pedido, a validade da cotação deixa de importar: os valores passam a viver no snapshot.

## 5. Snapshot do pedido

O snapshot é uma sequência de **revisões imutáveis**: `ESTIMATE` (envio), `CONFIRMED` (confeiteira aceita o pedido), `CHANGE` (alteração posterior) e `FINAL` (após pesagem). Nada é sobrescrito.
Rótulos e preços são copiados, não apenas referenciados por ID.

Ilustrativo, [FICTÍCIO]:

```json
{
  "revision": 1,
  "type": "ESTIMATE",
  "createdAt": "2026-12-07T14:10:00-03:00",
  "actor": "CUSTOMER",
  "quoteId": "q_example",
  "priceBookVersion": 7,
  "catalogVersion": 12,
  "engineVersion": "1",
  "currency": "BRL",
  "rounding": "HALF_UP_PER_LINE",
  "requestedWeightG": 2500,
  "fulfillment": { "mode": "DELIVERY", "zoneLabel": "Região A", "at": "2026-12-20T15:00:00-03:00" },
  "selections": [
    { "group": "massa", "optionId": "opt_m1", "label": "Chocolate", "allergensDeclared": ["glúten", "ovo", "leite"] }
  ],
  "lines": [
    { "code": "BASE", "label": "Bolo base", "type": "PER_KG", "unitCents": 9000, "quantityG": 2500, "amountCents": 22500 },
    { "code": "FILLING", "label": "Recheio especial", "type": "PER_KG", "unitCents": 1200, "quantityG": 2500, "amountCents": 3000 },
    { "code": "LAYER", "label": "Camada extra", "type": "PER_UNIT", "unitCents": 800, "quantity": 3, "included": 2, "amountCents": 800 },
    { "code": "SWEETS", "label": "Doces decorativos", "type": "PER_UNIT", "unitCents": 450, "quantity": 12, "included": 0, "amountCents": 5400 },
    { "code": "TOPPER", "label": "Topper", "type": "FIXED", "unitCents": 2500, "amountCents": 2500 },
    { "code": "DELIVERY", "label": "Entrega Região A", "type": "DELIVERY_ZONE", "unitCents": 1800, "amountCents": 1800 }
  ],
  "totals": { "subtotalProductCents": 34200, "deliveryCents": 1800, "adjustmentCents": 0, "totalCents": 36000 },
  "variationPolicy": {
    "mode": "BY_ACTUAL_WEIGHT", "toleranceBps": 1000,
    "minWeightG": 2250, "maxWeightG": 2750,
    "floorCents": 33450, "ceilingCents": 38550,
    "textShown": "texto exato exibido ao cliente"
  },
  "acceptance": { "acceptedAt": "2026-12-07T14:10:00-03:00", "channel": "CUSTOMER_PAGE" }
}
```

- `allergensDeclared` vem do catálogo. A **alergia informada pelo cliente não entra no snapshot de preço**: pode ser dado sensível e precisa de acesso e retenção próprios [VERIFICAR LGPD].
- Sinal combinado fora da plataforma, se registrado, é anotação do pedido e não altera linhas nem total.

## 6. Tolerância, valor final e aprovação

A confeiteira configura o modo e a tolerância; ambos são exibidos e aceitos **antes** do envio.

- `BY_ACTUAL_WEIGHT`: linhas `PER_KG` são recalculadas com o peso real e os preços do snapshot.
- `FIXED_PRICE`: o peso real não altera o preço; piso = teto = total.
- Faixa de peso = solicitado × (1 ± tolerância). Mínimo arredondado para cima e máximo para baixo, em gramas.
- Teto e piso = o mesmo cálculo no peso máximo e mínimo. Mensagem: "estimado R$ X; pode variar de R$ Y a R$ Z conforme a pesagem".

| Situação na pesagem | Resultado |
|---|---|
| Peso dentro da faixa | valor final automático; confeiteira confirma e cliente é informado |
| Acima da faixa | exige aprovação do cliente para cobrar acima do teto; **sem resposta ou com recusa, vale o teto** |
| Abaixo da faixa | cobra o peso real (menor que o piso) e sinaliza a divergência à confeiteira para avisar o cliente |
| Item `ON_REQUEST` definido | aprovação na confirmação, antes da produção |
| Ajuste manual positivo, troca de opção ou de região com aumento | nova revisão com aprovação; sem ela, vale a anterior |
| Ajuste que só reduz o valor | aplica e notifica |

- Aprovação: confeiteira compartilha o link do pedido (WhatsApp manual no MVP); o cliente aceita na própria página, com token válido e telefone verificado.
- O aceite vale para uma revisão específica (número + total). Se a revisão mudar, o aceite anterior não serve.
- Como a pesagem ocorre perto da entrega, o fluxo nunca fica bloqueado esperando resposta: o teto resolve.
- Cobrança por peso, texto da política e tolerância admissível: [VERIFICAR] regras de consumo e de venda por peso antes do lançamento.

## 7. Reconciliação otimista frontend/servidor

Decisão: **não duplicar o motor em TypeScript**. O otimismo é visual (o bolo muda na hora); o preço mostrado é sempre o último confirmado pelo servidor.

1. Escolha alterada: prévia do bolo atualiza imediatamente; preço fica atenuado com "atualizando".
2. Debounce de ~300 ms [PREMISSA]; requisição anterior é cancelada.
3. Cada requisição leva `clientSeq`; resposta mais antiga que a atual é descartada.
4. CTA de envio desabilitado enquanto o preço não corresponder à configuração atual (`configHash` retornado).
5. Falha de rede: manter rascunho e último preço marcado como "desatualizado", com tentar novamente.
6. `CATALOG_CHANGED`: recarregar catálogo, preservar escolhas ainda válidas e apontar as removidas.
7. Mudança de preço é anunciada em região `aria-live="polite"`, sem animação de contagem que esconda o valor.

## 8. Contrato conceitual da API

Contexto do tenant pelo link/sessão. Serve tanto para link individual quanto para entrada pública.

| Operação | Quem | Função |
|---|---|---|
| `POST /public/price-preview` | cliente | calcula sem persistir |
| `POST /public/quotes` | cliente | cria cotação |
| `GET /public/quotes/{id}` | cliente dono da sessão | relê cotação |
| `POST /public/orders` + `Idempotency-Key` | cliente | envia com `quoteId` e total/teto aceitos |
| `POST /admin/orders/{id}/revisions` | confeiteira | confirmação, alteração ou peso final |
| `POST /public/orders/{id}/revisions/{n}/decision` | cliente | aprova ou recusa |

Requisição de prévia e cotação:

```json
{ "clientSeq": 14, "catalogVersion": 12, "requestedWeightG": 2500,
  "selections": [ { "optionId": "opt_m1" }, { "optionId": "opt_doce", "quantity": 12 } ],
  "fulfillment": { "mode": "DELIVERY", "zoneId": "zone_a", "at": "2026-12-20T15:00:00-03:00" } }
```

Resposta: `clientSeq`, `configHash`, `priceBookVersion`, `lines[]`, `totals`, `variationPolicy`, `pendingItems[]`; na cotação, também `quoteId` e `expiresAt`.

| Erro | HTTP |
|---|---|
| `INVALID_COMBINATION`, `WEIGHT_OUT_OF_RANGE`, `OPTION_UNAVAILABLE` (com campos) | 422 |
| `PRICING_UNAVAILABLE` (regra ausente; alerta a confeiteira, mensagem neutra ao cliente) | 422 |
| `CATALOG_CHANGED`, `QUOTE_EXPIRED`, `REVISION_CONFLICT`, `SLOT_UNAVAILABLE` | 409 |
| Recurso de outro tenant ou sessão | 404 |
| Excesso de requisições | 429 |

## 9. Exemplo calculado [FICTÍCIO]

Pedido do snapshot acima: 2,500 kg, tolerância 10%, modo `BY_ACTUAL_WEIGHT`.
Base R$ 90,00/kg; recheio +R$ 12,00/kg; 1 camada extra a R$ 8,00; 12 doces a R$ 4,50; topper R$ 25,00; entrega R$ 18,00.

| Linha | 2,250 kg (piso) | 2,500 kg (estimado) | 2,750 kg (teto) |
|---|---|---|---|
| Base | 202,50 | 225,00 | 247,50 |
| Recheio | 27,00 | 30,00 | 33,00 |
| Camada, doces e topper | 87,00 | 87,00 | 87,00 |
| Entrega | 18,00 | 18,00 | 18,00 |
| **Total (R$)** | **334,50** | **360,00** | **385,50** |

- Pesou 2,630 kg: 236,70 + 31,56 + 87,00 + 18,00 = **R$ 373,26**, dentro da faixa, sem aprovação.
- Pesou 2,900 kg: calculado R$ 400,80, acima do teto. Aprovado: R$ 400,80. Sem aprovação: **R$ 385,50**.

## 10. Casos de teste críticos

| # | Caso | Esperado |
|---|---|---|
| 1 | Exemplo da seção 9 | valores exatos, inclusive final com e sem aprovação |
| 2 | R$ 89,90/kg × 1,250 kg = 11237,5 centavos | 11238 |
| 3 | Várias linhas com meio centavo | total = soma das linhas arredondadas |
| 4 | Peso no mínimo, máximo, 1 g fora e fora do passo | aceita limites; rejeita o resto |
| 5 | Pesagem exatamente no limite e 1 g acima | limite é automático; acima segue a regra do teto |
| 6 | `PER_UNIT` com quantidade abaixo, igual e acima das incluídas; negativa | 0, 0, cobra excedente; rejeita |
| 7 | Combinação proibida ou opção inativa enviada direto à API | 422, sem preço |
| 8 | Opção sem regra; zero ou duas bases | publicação bloqueada; runtime nunca soma zero |
| 9 | Valor ou `tenant_id` forjado no corpo | ignorado ou rejeitado |
| 10 | Opção, cotação ou região de outro tenant | 404 |
| 11 | Tabela publicada entre cotação e envio | cotação vigente honrada |
| 12 | Envio um instante antes e depois de `expiresAt` | aceita / `QUOTE_EXPIRED` (relógio do servidor) |
| 13 | Catálogo alterado após o pedido | snapshot e valor final inalterados |
| 14 | Duplo toque no envio (mesma chave) | um único pedido |
| 15 | Duas revisões simultâneas | uma vence; outra recebe `REVISION_CONFLICT` |
| 16 | Aceite de revisão já substituída | rejeitado |
| 17 | Duas publicações simultâneas de tabela | uma única vigente |
| 18 | Respostas de prévia fora de ordem | tela mostra a mais recente |
| 19 | Item `ON_REQUEST` | total marcado parcial; confirmação exige valor e aceite |

## 11. Decisões em aberto

| ID | Pergunta | Opções | Recomendação | O que muda no produto |
|---|---|---|---|---|
| DP-01 | O peso real altera o preço? | (a) sempre; (b) preço fechado; (c) confeiteira escolhe | (c) | política exibida, tela de pesagem e fluxo de aprovação |
| DP-02 | Quem define a tolerância? | (a) fixa da plataforma; (b) por confeiteira com limite; (c) por produto | (b), preenchimento obrigatório, teto de 20% [PREMISSA] | onboarding e texto ao cliente |
| DP-03 | Reajuste invalida cotação vigente? | (a) honra até expirar; (b) invalida | (a) | confiança do cliente x rapidez do reajuste |
| DP-04 | Permitir itens "sob consulta"? | (a) sim; (b) tudo precificado | (a) | total pode ser parcial e exige segundo aceite |
| DP-05 | Dois ou mais recheios com acréscimo por kg | (a) somar sobre o peso total; (b) cobrar só o maior; (c) ratear | (a) no MVP; validar com confeiteiras antes de construir | preço percebido e configuração do catálogo |
| DP-06 | Confeiteira pode registrar aceite recebido fora da plataforma? | (a) não; (b) sim, identificado como declarado por ela e auditado | (b) | menos atrito, porém prova mais fraca em disputa |
