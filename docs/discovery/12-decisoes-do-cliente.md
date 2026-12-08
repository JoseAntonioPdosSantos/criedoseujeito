# Decisões do cliente e o que muda

2026-12-07. **Prevalece sobre 01–11, inclusive sobre R1–R23 de 07.** Primeira loja: **Primeiro Pedaço**.

## 1. Decisões

| # | Decisão |
|---|---|
| D1 | Monólito modular em Go (Node era a alternativa), PostgreSQL, isolamento entre lojas também no banco. |
| D2 | WhatsApp não oficial, com menu de atendimento configurável pela loja. |
| D3 | O link é pessoal, vinculado ao telefone do cliente, pedido e reenviado pelo WhatsApp (como no Vorgan). Sem código de confirmação. |
| D4 | Modelo de preço flexível: cada loja escolhe. |
| D5 | O MVP **tem** andares e foto de referência do cliente. |
| D6 | Ilustrações sem custo, geradas no navegador. |

Premissa minha: Next.js/React continua nas telas (Node entra só aí); o Go serve API e WhatsApp. Go foi escolhido porque o Vorgan já usa Go e `whatsmeow`.

## 2. Stack

| Antes | Agora |
|---|---|
| Spring Boot | Go, `net/http` |
| Spring Data / Hibernate | `pgx`, SQL explícito, sem gerador de código |
| Flyway | migrações SQL embutidas, com aplicador próprio (etapa 1) |
| Spring Session | sessões opacas em tabela própria |
| Spring Modulith / ArchUnit | pacotes `internal/` e teste de dependências |
| JUnit | `go test` com PostgreSQL real |

Valem os módulos de 08 §2, mais um: `chat` (conexão WhatsApp e menu). RLS com `set_config` por transação continua igual (08 §4).

## 3. WhatsApp e menu (módulo `chat`)

Aproveitado do Vorgan: pareamento por QR, resolução de número oculto (LID), variantes com e sem nono dígito, descarte de mensagens antigas após reconexão e a máquina de menus numerados (`internal/flow`).

- Uma sessão por loja; a loja conecta lendo o QR no painel.
- As tabelas do `whatsmeow` não têm `tenant_id`: ficam em schema separado, com papel de banco próprio, e cada loja é mapeada ao seu dispositivo.
- Menu editável: saudação, textos, opções, submenus e rodapé. Ações: enviar texto, **enviar link do pedido**, ver status, enviar Instagram, falar com a confeiteira.
- A loja começa com um modelo pronto.
- "Ver status" do pedido entra no menu na etapa 5, quando houver pedidos.
- O número também é usado por uma pessoa: ignorar grupos; pausar o robô quando a loja responder à mão; limitar respostas por contato.
- Enviar só a quem escreveu primeiro, e só mensagens do próprio pedido. Sem disparo em massa.
- Se o número não puder ser identificado, não gerar link.
- Uma única instância da API mantém as sessões.

**Risco aceito (D2):** a conexão não oficial viola os termos do WhatsApp [VERIFICAR redação atual]. O número da loja pode ser bloqueado e a integração pode parar numa mudança de protocolo. Plano B no MVP: gerar o link no painel e enviar à mão. A interface de envio fica isolada para permitir a API oficial depois.

## 4. Link do cliente

- Um link por (loja, telefone), reenviado enquanto válido. Vários pedidos pelo mesmo link; um rascunho ativo por vez.
- Expira por inatividade (30 dias [PREMISSA]) e pode ser revogado; no próximo pedido pelo WhatsApp sai um novo. Mantém a regra de expiração do projeto.
- Para reenviar o mesmo link, o token é guardado **cifrado**, além do hash de busca.
- Receber o link no WhatsApp é a verificação do telefone. Quem receber o link repassado age como o cliente: todo envio e mudança de status é avisado no WhatsApp do titular.

**Deixa de existir:** SMS e OTP, verificação manual, `otp_challenge`, `submission_intent`, sessões C0/C1 (há um só nível), "um pedido por link". Substitui R1–R3, R15, R17–R19, R21.

## 5. Preço (D4)

Por loja: **preço fechado** ou **variação por peso**, com percentual definido pela loja (o limite fixo de 20% sai). O cliente sempre vê piso e teto e aceita antes de enviar; acima do teto exige novo aceite. Os tipos de regra de 03 continuam.

## 6. Andares (D5)

- Até 3 andares [PREMISSA]; a loja define quais combinações de tamanho oferece.
- Massa e recheio por andar; a loja pode exigir sabor único.
- Peso, porções, prazo e pontos de capacidade somam por configuração de andares declarada pela loja.
- Alergênicos exibidos por andar e no conjunto.
- Modelo: `cake_size_tier` passa a ter várias linhas; seleções ganham `tier_position`; o preço base soma os andares.
- Substitui o limite de um andar em R8 e R11. Formatos seguem redondo e quadrado.

## 7. Foto de referência (D5)

- Até 3 fotos por pedido, JPEG, PNG ou WebP, com limite de tamanho [PREMISSA].
- Validar pelo conteúdo, recodificar sem metadados, armazenar privado com URL temporária, limitar uploads por link.
- Apagar após a retenção (junto dos dados pessoais); não entra no snapshot imutável.
- Aviso: a foto é inspiração; a confeiteira avalia e pode propor ajuste de valor. Com foto anexada, não há confirmação automática.
- Tabela nova: `order_reference_media`.

## 8. Ilustração (D6)

SVG gerado por código no navegador: sem ilustrador, biblioteca paga, serviço externo ou custo por uso. Protótipo: `docs/design/prototipo-bolo.html`.
Limite: é uma ilustração plana, não uma foto. Decoração muito elaborada ou temática não é desenhada; para isso há a foto de referência.
