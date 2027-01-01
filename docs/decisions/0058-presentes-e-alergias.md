# 0058 — Presentes, gostos privados e alergias do consumidor

## Situação

Implementado atrás de duas chaves **desligadas**. Não deve ser ligado para pessoas reais: os gates G1 (texto, base legal,
direitos, menores, controlador/operador), G3 (política de compartilhamento e risco de inferência) e G4 (critérios de
ingredientes e contato cruzado, por profissional responsável) **não aconteceram**. Nada aqui declara conformidade legal
nem segurança alimentar. O texto de consentimento na tela é rascunho (`rascunho-1`).

## Chaves

- `MC_FEATURE_GIFTS=on` e `MC_FEATURE_HEALTH=on`. Sem elas, as rotas novas respondem 404, as telas não mostram nem pedem
  nada e nada é coletado. Saúde sozinha serve só para "para mim".
- Desligamento imediato, sem reiniciar: `ferramentas switch gifts|health off` (tabela `platform_switch`, lida a cada
  pedido; se não puder ser lida, tudo desligado). `switch ... env` volta ao que o ambiente diz.
- Com uma chave desligada, a compra comum não muda. Uma escolha para alguém já aberta é recusada (409), nunca atendida
  como compra comum. Com saúde desligada e alergia declarada e autorizada, o presente não é servido.

## Decisões

- **Sem consulta por @** (G3): não há busca nem acesso por @. Só convite privado: 32 bytes aleatórios, guardado o
  SHA-256, uso único, até 5 abertos. Aceito, vira permissão, revogável pelas duas pontas. O convite vai no fragmento do
  endereço (`/conta#convite=`), que não chega ao servidor nem aos registros.
- **Quem faz o quê:** quem vai *receber* cria o convite (é ele autorizando alguém a presenteá-lo) e envia para quem
  quiser; quem aceita ganha a permissão. Enviar o presente é outra coisa: é o pedido normal, feito por quem foi
  autorizado.
- **Sem prazo (decisão do proprietário, migração 061):** o convite e a permissão valem até serem cancelados. O convite é
  cancelado por quem o criou; a permissão, por qualquer das duas pontas; retirar o consentimento encerra os dois. O risco
  assumido: **um convite não usado pode ser aceito meses ou anos depois por quem tiver o link** (ainda uma única vez), e
  uma permissão esquecida continua valendo. Mitigações que existem: a lista de convites em aberto e de autorizados, o
  limite de 5 abertos e a revogação. Não há lembrete nem revisão periódica. A migração não reabre o que já tinha vencido.
- Cada ponta vê da outra só o @ ou o primeiro nome. Quem aceita é avisado disso antes.
- **Quatro consentimentos**, um por finalidade, nenhum marcado: `GIFT`, `GIFT_TASTES` (exige `GIFT`), `HEALTH_SELF`,
  `HEALTH_GIFT` (exige `GIFT` e `HEALTH_SELF`). Fica a prova (finalidade, versão do aviso, datas), sem conteúdo, até a
  conta ser excluída. Retirar vale na hora e apaga o que dependia: gostos, alergias, convites, permissões.
- Ler ou gravar alergias, autorizar e convidar exigem sessão **com senha** (o link do WhatsApp pode ser repassado).
  Retirar e aceitar convite valem em qualquer sessão. Escolher "para mim" também exige senha.
- Alergias da lista do catálogo, cifradas (`MC_PASSWORD_PEPPER`, ligadas à conta), sem texto livre. "Outra, fora da lista"
  faz com que nada seja indicado. "Não informou" e "não declara alergias" são guardados de forma diferente.
- **Motor único e fail-closed** (`internal/gift.Filter`), aplicado no servidor a catálogo, preço, datas e envio:
  opção comestível precisa estar revisada pela loja; nenhuma opção (comestível ou não) pode ter o alergênico em `contains`
  ou `mayContain`; alergênico desconhecido reprova tudo; loja com observação de alergênicos escrita em texto livre não tem
  nada oferecido; produto sem ingrediente obrigatório comestível a escolher não é oferecido (a composição não é
  conhecida); etapa obrigatória esvaziada desativa o produto; regras que pediriam uma opção retirada desativam a que
  pede. Pronta entrega não é oferecida em escolha alguma para alguém ou com cuidados.
- Leite e lactose **não** são tratados como equivalentes: é critério de G4.
- Gostos (lista fixa) só reordenam o que passou no filtro.
- O contexto vai no cabeçalho `X-Choosing-For`, nunca no endereço. Exige o link da loja da mesma conta. Pedido com o
  mesmo corpo e chave, mas outro contexto, é outro pedido.
- Respostas neutras: `GIFT_UNAVAILABLE` para qualquer motivo de permissão; `GIFT_NO_OPTION` para qualquer recusa de
  opção; convite inexistente, vencido, usado, cancelado ou próprio dão o mesmo 404. O aviso é igual em todo presente.
  Nenhuma tela diz "seguro" nem promete ausência de contato cruzado.
- **Confirmação pela loja**: todo presente (com ou sem alergia, para que a marca não revele nada) fica em `order_gift` e
  só é confirmado com "Conferi a composição e o preparo". No aceite o servidor reavalia permissão, consentimentos,
  alergias e cardápio atuais (`GIFT_STALE`). Recusar é sempre possível. Pedidos "para mim" não são marcados, para não
  contar à loja que a pessoa tem uma restrição.
- A loja não recebe alergia, motivo nem quem é o presenteado.
- Migração 058, só acrescenta. Exclusão de conta apaga tudo em cascata; ao apagar os dados pessoais de um pedido (0008),
  `order_gift` perde a ligação com a permissão; convites e permissões encerrados são varridos; exclusão da loja inclui
  `order_gift`.

## Bloqueado, sem política inventada

- Texto jurídico, base legal, RIPD, menores e tutela, controlador/operador (G1).
- Prazo da prova de consentimento (G1). O convite e a permissão ficaram sem prazo por decisão do proprietário; G1/G3 ainda
  precisam avaliar se isso é compatível com a finalidade e a minimização.
- Acesso por @ (G3).
- Evidência de ingredientes com fonte, fornecedor, lote, validade e responsável; contato cruzado da cozinha; restrições e
  intolerâncias separadas de alergia (G4).
- Transmitir à loja qualquer dado de saúde (G1/G4).
- O que fazer quando a receita muda, ou a permissão é revogada, **depois** da confirmação: não há ação automática.
- Exportação dos dados do titular (G2).

## Modelo de ameaças

Ativos: alergias (dado sensível), gostos, relação entre quem presenteia e quem recebe, convites, pedidos.

| Ameaça | Antes da 058 | Depois | Risco que fica |
|---|---|---|---|
| Descobrir alergia de outra pessoa lendo API ou tela | não havia o dado | só o titular lê, com senha; nunca sai para comprador ou loja | - |
| Inferir a alergia comparando cardápios | não se aplica | nada diz o motivo; só quem foi convidado aceitando o convite; não há limite de consultas por permissão | **alto**: quem presenteia compara "para mim" e "para ela" e deduz. Avisado ao titular. G3 |
| Inferir gostos pela ordem das opções | não se aplica | consentimento próprio e aviso | existe |
| Enumerar pessoas por @, telefone ou convite | sem busca | sem busca; token de 256 bits; resposta única; 10 aceites/h por conta, 30 por IP | - |
| Convite ou link encaminhado | link da loja já podia ser repassado | uso único, cancelável, sem prazo; o dono vê quem aceitou e revoga; link não lê saúde nem convida | quem recebe o convite primeiro o usa, mesmo meses depois |
| Permissão esquecida | não se aplica | lista em Surpresas; revogável pelas duas pontas | **sem prazo**: continua valendo até alguém cancelar |
| IDOR em convite, permissão ou pedido | - | tudo filtrado pela conta da sessão; `order_gift` com RLS | tabelas da conta são globais, sem RLS: o isolamento é das consultas |
| Outra loja ver presente | - | RLS | - |
| Sessão da gestão ou administração acessar a conta | 401 | 401 | - |
| CSRF | `CrossOriginProtection` | idem, testado nas rotas novas | - |
| Contornar o filtro com id antigo ou manipulado | - | o servidor recalcula em preço, datas, envio e aceite | - |
| Revogação durante um envio | - | o dono é travado (`FOR SHARE`/`FOR UPDATE`) na mesma transação | não há teste concorrente |
| Aceitar após mudança de receita | loja decidia sozinha | reavaliação e conferência marcada | a marcação é um clique; não prova que a loja conferiu |
| Composição que o catálogo não descreve (massa base, utensílios, fornecedor) | igual | aviso fixo e conferência da loja | **alto**, depende de G4 |
| Alergia em registro, URL ou backup | - | corpo e cabeçalhos não são registrados; cifrada no banco | o backup guarda o texto cifrado; restaurar um backup antigo restaura permissões e dados já apagados |
| Perda ou troca do `MC_PASSWORD_PEPPER` | afeta senhas | alergias ficam ilegíveis e o pedido falha (não é servido sem filtro) | - |
| Suporte ou administrador da plataforma | - | não há tela nem rota | quem tem banco e segredo lê tudo |

## Matriz de permissões

| Ação | Anônimo | Só link | Conta com senha | Outra conta | Loja (dona/equipe) | Admin |
|---|---|---|---|---|---|---|
| Ver/gravar próprias alergias | não | não | sim | não | não | não |
| Autorizar, convidar | não | não | sim | - | não | não |
| Retirar, revogar, cancelar | não | sim | sim | só a própria ponta | não | não |
| Aceitar convite | não | sim | sim | não o próprio | não | não |
| Escolher para alguém | não | sim | sim | só com permissão dela | não | não |
| Escolher "para mim com cuidados" | não | não | sim | não | não | não |
| Saber que um pedido é presente, confirmar | não | - | - | não | só na própria loja | não |

## Antes de ligar (checklist)

- [ ] G1, G3 e G4 aprovados por quem responde por eles; textos substituídos e `NoticeVersion` trocada.
- [ ] Ausência de prazo do convite e da permissão avaliada por G1/G3 (decidida pelo proprietário).
- [ ] Revisão de segurança independente, incluindo o risco de inferência.
- [ ] Lojas do piloto com cardápio revisado opção por opção e procedimento de conferência combinado.
- [ ] Plano para pedido confirmado afetado por revogação ou mudança de receita.
- [ ] Caminho para o titular retirar dados de saúde com a função desligada (hoje só excluindo a conta).
- [ ] `ferramentas switch` ensaiado na instância.

## Testes negativos

`internal/gift/filter_test.go`, `internal/httpapi/gift_test.go` e `e2e/specs/presentes.spec.mjs`: chaves desligadas
(404, nada coletado, nada na tela); ator × rota sem sessão, com cookie de loja e de cliente da loja; outra origem; ids de
outra conta; permissão usada por outra conta, noutro link, sem a conta; @ e ids como contexto; convite próprio, falso,
cancelado e usado; limite de tentativas; leitura de alergia por outro e por link; cifra no banco; revogação pelas duas
pontas e chave de desligamento; migração 061 sem reabrir o vencido; opção recusada em preço, datas e envio; outra loja no aceite; aceite sem conferência,
com receita mudada e após revogação.

## Voltar atrás

Desligar as chaves. A migração só acrescenta: a versão anterior do código roda sobre ela.
