# Crie do Seu Jeito — Discovery de Produto

> **Parcialmente superado** por `12-decisoes-do-cliente.md`, que prevalece.

Status: proposta para aprovação (2026-12-07). Marcas: [PREMISSA] a validar; [FICTÍCIO] número de exemplo, configurável; [VERIFICAR] depende de terceiro ou parecer; DA-xx em §9.

## 1. Personas e JTBD

| Persona [PREMISSA] | Dor | Job-to-be-done |
|---|---|---|
| **Confeiteira solo ou ateliê pequeno** (compradora do SaaS) | Orçamento repetitivo no WhatsApp, preço calculado de cabeça, agenda estourada | "Quando pedem um bolo, quero receber a escolha completa, com preço pelas minhas regras e data viável, para responder em minutos sem perder margem." |
| **Ajudante/atendente** | Depende da dona para tudo | "Quero ver pedidos e agenda e gerar links sem mexer em preço." |
| **Cliente final** (celular, uso esporádico) | Não visualiza o bolo, não sabe quanto vai custar | "Quando preciso de um bolo para uma data, quero montar, ver e saber a faixa de preço sem criar conta." |
| **Super Admin** (operador da plataforma) | Entrada de lojas sem controle | "Quero aprovar, suspender e acompanhar lojas sem acessar mais dados do que preciso." |

## 2. Decisões de produto propostas

| # | Tensão | Proposta |
|---|---|---|
| P1 | Verificação sem API do WhatsApp | OTP por **SMS** atrás de interface trocável (custo e entregabilidade [VERIFICAR]), com teto por loja. Fallback: a confeiteira envia o código ao número cadastrado via `wa.me` com texto pronto; fica auditado como "verificação manual" (DA-01). |
| P2 | Link único x mini-site | MVP: o pedido nasce só de link gerado pela loja. O perfil público mostra a loja e o CTA "Pedir meu link no WhatsApp". Atendimento já guarda `origem`, para abrir entrada espontânea depois (DA-02). |
| P3 | Reserva x não prometer vaga | Montagem não reserva. O envio cria **pré-reserva atômica** com validade definida pela loja; a confirmação a converte em reserva. Texto ao cliente: "Solicitação recebida. Data pré-reservada até DD/MM HH:mm, sujeita à confirmação" (DA-03). |
| P4 | Estimado x final | Tolerância por loja, exibida e aceita no envio, gravada no snapshot. Final até o teto (estimado + tolerância) sem mudança de itens: confirma direto. Acima do teto ou com itens/data alterados: exige aceite do cliente (DA-04). |
| P5 | Cobrança e sinal | Assinatura cobrada fora da plataforma; Super Admin registra plano e situação. Sinal é anotação opcional no pedido (valor, data, recebido), sem processar dinheiro (DA-05, DA-06). |
| P6 | Alergias | Campo opcional, tratado como potencial dado sensível [VERIFICAR]: consentimento específico, acesso restrito, fora de logs, notificações e analytics, guardado **fora do snapshot imutável** para permitir eliminação (DA-07). |
| P7 | Token na URL | `/a/{token}` troca o token por sessão em cookie e redireciona para rota sem token, evitando vazamento em histórico, logs e analytics. |

## 3. Requisitos

### 3.1 Funcionais (MVP)

| ID | Requisito |
|---|---|
| RF-01 | Confeiteira cadastra empresa; entra como pendente até aprovação do Super Admin. |
| RF-02 | Login, logout e recuperação de senha para confeiteira, equipe e Super Admin. |
| RF-03 | Super Admin aprova, rejeita, suspende, reativa e encerra empresas, com motivo. |
| RF-04 | Super Admin define plano e situação de cobrança manualmente e vê métricas agregadas e auditoria. |
| RF-05 | Onboarding guiado; só gera link a loja com catálogo, preço, agenda e políticas mínimas. |
| RF-06 | Loja configura identidade, endereço de retirada, políticas (tolerância, validade da pré-reserva, cancelamento) e Instagram (usuário, URL validada, ativo, rótulo, locais). |
| RF-07 | Equipe com dois papéis: dona (tudo) e atendente (pedidos, links e agenda). |
| RF-08 | Catálogo por loja: formato, tamanho, massa, recheio, cobertura, cor, decoração, topper, texto e adicionais; ativar/desativar; foto. |
| RF-09 | Regras de compatibilidade, mínimos/máximos por grupo, alergênicos por opção e antecedência especial por opção. |
| RF-10 | Cada opção visual é associada a um recurso do renderizador SVG; sem arte própria usa representação genérica sinalizada. |
| RF-11 | Regras de preço configuráveis e versionadas; loja simula uma configuração antes de publicar. |
| RF-12 | Preço estimado, peso e rendimento (quando a loja informar) calculados no servidor, com composição e identificador de cotação. |
| RF-13 | Agenda: dias e faixas semanais, exceções por data, bloqueios, antecedência, horizonte, capacidade, retirada e/ou entrega. |
| RF-14 | Entrega por áreas com taxa fixa ou "a combinar"; sem cálculo por mapa. |
| RF-15 | Loja gera link informando nome e telefone, copia ou abre `wa.me`, revoga e regenera. |
| RF-16 | Cliente escolhe modalidade, data e faixa antes de montar. |
| RF-17 | Configurador com prévia animada a cada escolha, opções incompatíveis desabilitadas com motivo. |
| RF-18 | Rascunho salvo no servidor, vinculado ao atendimento; sobrevive a recarga, troca de aba e abertura do Instagram. |
| RF-19 | Revisão com resumo, preço, tolerância, alergênicos, aviso de contaminação cruzada, políticas e aceite. |
| RF-20 | Verificação do telefone antes do envio (P1). |
| RF-21 | Envio idempotente que revalida catálogo, preço, antecedência e capacidade; gera protocolo, snapshot e pré-reserva. |
| RF-22 | Loja confirma, recusa, propõe alteração (valor, data, itens), cancela e avança a produção; todo evento vai para o histórico. |
| RF-23 | Cliente acompanha o pedido, aceita ou recusa proposta e cancela solicitação não confirmada. |
| RF-24 | Loja registra pedido manual (combinado fora do configurador) ou bloqueia capacidade, para a agenda refletir a realidade. |
| RF-25 | Avisos: e-mail e painel para a loja; botão `wa.me` com mensagem pronta para avisar o cliente; e-mail ao cliente se informado. |
| RF-26 | Perfil público em `/c/{slug}` com identidade, fotos e Instagram. |
| RF-27 | Atendimento a titular: exportar e eliminar/anonimizar dados do cliente. |

### 3.2 Não funcionais (metas são [PREMISSA])

| ID | Requisito verificável |
|---|---|
| RNF-01 | Jornada do cliente completa a partir de 360 px, sem rolagem horizontal; alvos de toque de 44 px ou mais. |
| RNF-02 | Em celular intermediário com 4G: LCP até 2,5 s; resposta visual à escolha até 100 ms; cotação p95 até 800 ms. |
| RNF-03 | WCAG 2.2 AA como alvo; teclado, leitor de tela com descrição textual do bolo, `prefers-reduced-motion`. |
| RNF-04 | Isolamento por tenant derivado de sessão ou token; testes cruzados A x B em todo endpoint de negócio. |
| RNF-05 | Token com 128 bits ou mais, armazenado como hash; OTP com validade curta, limite de tentativas e rate limit por telefone, IP e loja. |
| RNF-06 | Nenhuma sobrevenda de capacidade sob envios concorrentes (teste automatizado). |
| RNF-07 | Snapshot imutável; alteração de catálogo não muda pedido existente. |
| RNF-08 | Dinheiro em decimal/centavos, nunca ponto flutuante; datas em UTC com fuso da loja. |
| RNF-09 | Rede lenta ou queda: estados de erro, nova tentativa sem perder escolhas nem duplicar pedido. |
| RNF-10 | PII mascarada em logs; ações administrativas e verificação manual auditadas. |
| RNF-11 | Backup diário com restauração testada; disponibilidade-alvo 99,5% mensal. |
| RNF-12 | Uploads validados (tipo real, tamanho), reprocessados e sem metadados. |

## 4. Fluxos e rotas

### 4.1 Cliente
```mermaid
flowchart TD
  A[Recebe link no WhatsApp] --> B{Link válido?}
  B -- não --> X[Orientação genérica e contato com a loja]
  B -- sim --> C[Boas-vindas da loja]
  C --> D[Retirada ou entrega, data e faixa]
  D --> E[Monta o bolo com prévia e preço]
  E -- opção exige mais prazo --> D
  E --> F[Revisão, alergias e aceite]
  F --> G{Telefone verificado?}
  G -- não --> H[OTP SMS ou código manual] --> I
  G -- sim --> I{Revalidação no envio}
  I -- data indisponível --> D
  I -- preço ou item mudou --> F
  I -- ok --> J[Protocolo e pré-reserva]
  J --> K[Acompanha e responde propostas]
```

### 4.2 Confeiteira
```mermaid
flowchart TD
  A[Cadastro] --> B[Aguarda aprovação]
  B --> C[Onboarding: loja, catálogo, preço, agenda, políticas]
  C --> D[Painel]
  D --> E[Gera link e envia no WhatsApp]
  D --> F[Novo pedido]
  F --> G{Decisão}
  G -- confirmar dentro da tolerância --> H[Produção, pronto, concluído]
  G -- propor alteração --> I[Aguarda cliente]
  I -- aceita --> H
  I -- recusa ou expira --> J[Encerrado e vaga liberada]
  G -- recusar --> J
```

### 4.3 Super Admin
```mermaid
flowchart TD
  A[Login com segundo fator] --> B[Fila de aprovação]
  B --> C{Analisa}
  C -- aprovar --> D[Empresa ativa e plano]
  C -- rejeitar --> E[Rejeitada com motivo]
  D --> F[Métricas e auditoria]
  F --> G[Suspender, reativar ou encerrar]
```

### 4.4 Mapa de rotas e telas

| Área | Rota | Tela |
|---|---|---|
| Público | `/`, `/cadastro`, `/entrar`, `/recuperar-senha` | Site do produto e acesso |
| Público | `/c/{slug}`, `/privacidade`, `/termos` | Perfil da loja e documentos |
| Cliente | `/a/{token}` | Troca por sessão; erro de link |
| Cliente | `/atendimento`, `/atendimento/quando` | Boas-vindas; modalidade, data, faixa |
| Cliente | `/atendimento/montar/{etapa}` | formato/tamanho, massa, recheios, cobertura, decoração |
| Cliente | `/atendimento/revisao`, `/verificar` (subrota) | Resumo, aceite, OTP |
| Cliente | `/atendimento/pedido` | Protocolo, estado, proposta, cancelamento |
| Loja | `/painel`, `/painel/onboarding` | Visão do dia; configuração inicial |
| Loja | `/painel/pedidos[/{id}]`, `/painel/pedidos/novo` | Lista por estado, detalhe, pedido manual |
| Loja | `/painel/atendimentos`, `/painel/agenda`, `/painel/clientes` | Links; calendário e capacidade; clientes |
| Loja | `/painel/catalogo`, `/painel/precos` | Opções e compatibilidades; regras e simulador |
| Loja | `/painel/loja`, `/painel/equipe` | Identidade, Instagram, políticas; membros |
| Admin | `/admin/empresas[/{id}]`, `/admin/planos`, `/admin/metricas`, `/admin/auditoria` | Gestão da plataforma |

## 5. Máquinas de estado

### 5.1 Pedido
Rascunho pertence ao atendimento e não é pedido.
```mermaid
stateDiagram-v2
  [*] --> ENVIADO : cliente envia
  [*] --> CONFIRMADO : pedido manual
  ENVIADO --> CONFIRMADO : loja confirma dentro da tolerância
  ENVIADO --> AGUARDANDO_CLIENTE : loja propõe alteração
  ENVIADO --> RECUSADO : loja recusa
  ENVIADO --> EXPIRADO : pré-reserva vence
  ENVIADO --> CANCELADO : cliente desiste
  AGUARDANDO_CLIENTE --> CONFIRMADO : aceita, ou mantém a versão já confirmada
  AGUARDANDO_CLIENTE --> RECUSADO : cliente recusa proposta
  AGUARDANDO_CLIENTE --> EXPIRADO : sem resposta
  CONFIRMADO --> AGUARDANDO_CLIENTE : alteração pós-confirmação
  CONFIRMADO --> EM_PRODUCAO
  CONFIRMADO --> CANCELADO : com motivo
  EM_PRODUCAO --> PRONTO
  EM_PRODUCAO --> CANCELADO : com motivo
  PRONTO --> CONCLUIDO : retirado ou entregue
  PRONTO --> CANCELADO : não retirado
```
- **Capacidade:** ENVIADO pré-reserva; CONFIRMADO reserva; RECUSADO, EXPIRADO e CANCELADO liberam (em produção ou pronto, só se a loja quiser).
- **Proposta:** cria nova versão do snapshot e pré-reserva a nova data. Se o pedido já estava confirmado, recusa ou expiração da proposta **volta a CONFIRMADO** com a versão anterior intacta; RECUSADO e EXPIRADO valem só para pedido nunca confirmado.
- **Cancelamento:** cliente cancela sozinho só antes de confirmar; depois, solicita e a loja decide conforme a política do snapshot.
- Toda transição registra autor, data, motivo e valor. "Recebido" nunca é exibido como "confirmado".

### 5.2 Link de atendimento
```mermaid
stateDiagram-v2
  [*] --> ATIVO : gerado
  ATIVO --> EM_USO : aberto
  EM_USO --> UTILIZADO : pedido enviado
  ATIVO --> EXPIRADO : prazo
  EM_USO --> EXPIRADO : prazo
  ATIVO --> REVOGADO : loja revoga
  EM_USO --> REVOGADO : loja revoga
  UTILIZADO --> REVOGADO : loja revoga
  UTILIZADO --> EXPIRADO : N dias após o evento
```
Um link gera no máximo um pedido; depois serve só para acompanhamento, com nova verificação em outro dispositivo. Validade inicial de 7 dias [FICTÍCIO]. Antes da verificação não exibe dado pessoal. Telefone diferente do cadastrado bloqueia o envio até a loja corrigir (novo link). Verificação é atributo, não estado.

### 5.3 Empresa
```mermaid
stateDiagram-v2
  [*] --> PENDENTE : cadastro
  PENDENTE --> ATIVA : aprovada
  PENDENTE --> REJEITADA : rejeitada
  REJEITADA --> PENDENTE : reenvio
  ATIVA --> SUSPENSA : violação ou inadimplência
  SUSPENSA --> ATIVA : reativada
  ATIVA --> ENCERRADA
  SUSPENSA --> ENCERRADA
```
PENDENTE configura, mas não publica. SUSPENSA: sem links, envios ou perfil público; a loja ainda vê e conclui pedidos confirmados para não abandonar clientes. ENCERRADA: exportação e depois retenção/eliminação [VERIFICAR].

## 6. Disponibilidade e antecedência

**Obrigatório (sistema)**
1. Fuso por loja. Precedência: bloqueio > exceção da data > grade semanal.
2. Antecedência efetiva = maior entre a mínima da loja e as exigidas pelas opções escolhidas (não soma). Conta em horas corridas do momento do envio até o início da faixa; exibida em dias.
3. Disponibilidade na tela é indicativa; revalidação transacional no envio, na confirmação e em qualquer troca de data.
4. Opção que torna a data inviável aparece desabilitada com "exige X dias" e atalho para mudar a data; nunca mudar a data ou remover item em silêncio.
5. Validade da pré-reserva = menor entre o prazo da loja e o último instante em que a antecedência ainda permite produzir. Se não sobrar janela mínima de resposta, a data não é oferecida.
6. Reduzir capacidade ou bloquear data não cancela pedidos existentes; o painel alerta o conflito.
7. A loja pode forçar acima da capacidade ou abaixo da antecedência (pedido manual ou proposta), com aviso e registro.

**Configurável por loja**
- Antecedência mínima, horizonte máximo, horário de corte (opcional), faixas de retirada/entrega.
- Capacidade diária em **pontos**: cada pedido consome 1 por padrão; tamanho ou complexidade podem consumir mais. Limite por faixa é opcional.
- Feriados são bloqueios manuais (sugestão de datas nacionais é pós-MVP).
- Exemplo [FICTÍCIO]: 6 pontos/dia, mínimo 72 h, decoração elaborada exige 168 h e 2 pontos, pré-reserva 48 h.

## 7. Escopo e backlog

**MVP:** RF-01 a RF-27. **Pós-MVP:** entrada espontânea; WhatsApp oficial; cobrança automática de assinatura; pagamento/sinal online; domínio próprio e mini-site completo; frete por distância; cupons; múltiplos bolos e kits por pedido (DA-08); editor de arte SVG pela loja; 3D/foto realista; permissões granulares; CRM, avaliações, relatórios avançados; sincronização de calendário; app nativo; Redis até haver demanda.

| Épico (prioridade) | Depende | Critérios de aceite |
|---|---|---|
| **E0 Validação** (P0) | — | Protótipo clicável em 360 px testado com 5 confeiteiras e 5 clientes [PREMISSA]; 3 catálogos e tabelas de preço reais modelados sem exceção bloqueante; custo/entrega de SMS cotado; DA-01 a DA-04 decididas. |
| **E1 Fundação e tenant** (P0): RF-01, 02, 07 | E0 | CI verde; testes A x B negam acesso; `tenant_id` do navegador ignorado; atendente não altera preço. |
| **E2 Super Admin** (P0): RF-03, 04 | E1 | Transições de §5.3 cobertas; suspensa não gera link nem recebe envio; cada ação aparece na auditoria. |
| **E3 Catálogo e preço** (P0): RF-08 a 12 | E1 | Loja de teste monta catálogo sem desenvolvedor; combinação inválida é rejeitada no servidor; simulador = cotação do cliente; mudança cria nova versão. |
| **E4 Disponibilidade** (P0): RF-13, 14, 24 | E1, E3 (pontos e prazo por opção) | Casos de §6 testados incluindo fuso e virada de dia; N envios concorrentes para a última vaga geram exatamente 1 pré-reserva. |
| **E5 Link e verificação** (P0): RF-15, 20 | E1; provedor de SMS | Link expirado/revogado não revela dados; token não persiste em claro nem em log; limites de OTP testados; fallback manual auditado. |
| **E6 Configurador** (P0): RF-10, 16 a 18 | E3, E4, E5 | E2E mobile completo; prévia reflete formato, massa, recheio, cobertura e decoração; recarregar mantém rascunho; reduced-motion respeitado. |
| **E7 Pedido** (P0): RF-19, 21 a 23 | E4, E5, E6 | Todas as transições de §5.1 testadas e as inválidas rejeitadas; duplo clique gera um pedido; acima da tolerância não confirma sem aceite; snapshot não muda. |
| **E8 Avisos** (P1): RF-25 | E7 | Loja recebe e-mail por novo pedido; falha de envio não desfaz pedido; mensagem não contém alergia. |
| **E9 Loja e perfil** (P1): RF-05, 06, 26 | E1 | Onboarding bloqueia link até o mínimo; Instagram só aceita host válido, abre em nova aba e preserva rascunho. |
| **E10 Privacidade e prontidão** (P0 para lançar): RF-27 | E7 | Eliminação preserva histórico sem PII; restauração de backup testada; revisão de segurança e acessibilidade sem falha crítica; textos legais revisados [VERIFICAR]. |

Ordem sugerida: E0 → E1 → fatia vertical fina (E3+E4+E5+E6+E7 com um formato e um tamanho) → alargar catálogo → E2/E8/E9 → E10 → piloto. O renderizador SVG é prototipado já no E0 por ser o maior risco de experiência.

## 8. Métricas e hipóteses

**Norte:** pedidos confirmados por loja ativa por mês. **Funil:** link gerado → aberto → data escolhida → montagem completa → verificado → enviado → confirmado. **Guarda:** tempo até resposta da loja; % expirados; % acima da tolerância; falha de OTP; recusas por data/capacidade; custo de SMS por pedido. **Ativação:** loja publica e gera o 1º link em até 7 dias. Metas numéricas só após linha de base do piloto.

| Hipótese | Como validar (alvos [FICTÍCIO]) |
|---|---|
| H1 Cliente completa a montagem no celular sem ajuda | 8 de 10 no teste; mediana abaixo de 5 min |
| H2 A prévia reduz idas e vindas no WhatsApp | Contagem de mensagens por pedido antes/depois no piloto |
| H3 Regras configuráveis cobrem o preço real | Diferença estimado x confirmado dentro da tolerância na maioria dos pedidos |
| H4 Confeiteira configura o catálogo sozinha | 3 de 5 sem suporte; senão oferecer implantação assistida e modelos |
| H5 Há disposição de pagar assinatura | Compromisso pago no piloto, não só intenção |

## 9. Lacunas comerciais e decisões em aberto

**Lacunas:** preço e composição dos planos, trial e limites; quem paga o SMS; aquisição de lojas e implantação assistida; produção das fotos e artes SVG (custo recorrente e fator de venda); suporte e SLA; papéis LGPD (loja x plataforma), termos, retenção e responsabilidade por alergênicos [VERIFICAR]; regras de consumo para cancelamento, sinal e variação de preço [VERIFICAR]; disponibilidade da marca/domínio Crie do Seu Jeito [VERIFICAR]; documentos anteriores ainda usam "Cake Studio".

| ID | Pergunta | Opções | Recomendação | O que muda |
|---|---|---|---|---|
| DA-01 | Canal do OTP? | (a) SMS + manual; (b) só manual; (c) WhatsApp oficial já; (d) e-mail | (a) | Custo variável e teto no plano; (b) quebra o autoatendimento; (c) amplia escopo; (d) não verifica telefone |
| DA-02 | Entrada espontânea no MVP? | (a) só link da loja; (b) perfil público inicia pedido, ligável por loja | (a); reavaliar no piloto | (b) traz antiabuso, custo de OTP, pedidos frios e aquisição via bio |
| DA-03 | Quando a vaga é ocupada? | (a) pré-reserva no envio com expiração; (b) só na confirmação; (c) hold já na montagem | (a) | (b) permite várias solicitações para a mesma vaga; (c) trava agenda com abandono |
| DA-04 | Política de variação? | (a) tolerância % por loja; (b) preço fechado; (c) sempre pedir aceite | (a), aceitando 0% como preço fechado | Estados, textos legais e atrito na confirmação |
| DA-05 | Cobrança das lojas? | (a) manual fora da plataforma; (b) gateway recorrente no MVP | (a) até validar H5 | (b) adiciona integração, inadimplência automática e fiscal |
| DA-06 | Registrar sinal? | (a) não; (b) anotação; (c) confirmação exige sinal marcado | (b) | (c) cria estado "aguardando sinal" |
| DA-07 | Coletar alergias? | (a) campo opcional com consentimento; (b) só exibir alergênicos e tratar na conversa | (a), se o parecer permitir; senão (b) | Obrigações LGPD, retenção e responsabilidade |
| DA-08 | Um bolo por pedido? | (a) um bolo com andares limitados; (b) carrinho com vários itens e doces | (a) | (b) muda preço, capacidade, snapshot e navegação |
| DA-09 | Montar sem nenhum preço definido (itens "sob consulta")? | (a) permitir, total vira "a partir de"; (b) exigir preço em tudo | (a), sem confirmação automática: sempre pede aceite | Exibição de preço, P4 e confiança do cliente |

**Riscos principais:** catálogo e preço variam mais do que o modelo cobre; esforço de configuração derruba a ativação; arte SVG não representa o bolo real e gera expectativa errada (exibir "imagem ilustrativa"); SMS caro, instável ou fraudado; agenda desatualizada por pedidos fora da plataforma; loja que não responde e deixa pré-reservas expirarem.
