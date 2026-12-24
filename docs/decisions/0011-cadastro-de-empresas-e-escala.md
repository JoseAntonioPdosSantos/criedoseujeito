# 0011 — Cadastro de empresas e escala (100 mil empresas)

Status: aceita para a primeira etapa (cadastro, guia e administração mínima). A parte de escala é
direção e gatilhos: nada aqui foi medido ainda, e os números abaixo são hipóteses a validar.

## Pedido

Até aqui o sistema só conheceu a loja de teste "Primeiro Pedaço", criada por linha de comando. O
objetivo agora é abrir a plataforma a muitas empresas: milhares logo, e a arquitetura precisa suportar
**100 mil empresas** (e cerca de 1 milhão de clientes finais), mesmo que isso demore a chegar.
A empresa se cadastra sozinha por um link público e é guiada a começar; quem administra a plataforma também
pode cadastrar empresas por dentro. Gerenciar quem está ativo, quem está em débito e as vendas de cada
empresa fica para uma etapa seguinte.

## Decisão sobre o banco: um PostgreSQL, tenant_id e RLS

Mantemos **um banco PostgreSQL compartilhado**, com `tenant_id` em toda tabela de negócio e Row-Level
Security forçada (já é o modelo desde a decisão 0001). Não vamos a um banco ou a um schema por empresa.

| Abordagem | Com 100 mil empresas | Veredito |
| --- | --- | --- |
| Um banco por empresa | 100 mil bancos para migrar, fazer backup e monitorar; um pool de conexões por banco; custo fixo por empresa mesmo inativa | Inviável no custo e na operação |
| Um schema por empresa | Centenas de milhares de tabelas no catálogo do PostgreSQL; cada migração roda 100 mil vezes; planejador e `pg_dump` sofrem | Inviável |
| **Tabelas compartilhadas + `tenant_id` + RLS** | Uma migração, um backup, um pool; o custo cresce com os dados e não com o número de empresas | **Escolhida** |
| Agrupar empresas em "células" (cada uma um banco com milhares de empresas) | Cada célula é este mesmo modelo; limita o estrago de um vizinho barulhento e permite crescer sem trocar de tecnologia | **Degrau seguinte**, quando medirmos necessidade |

Para quem usa a plataforma não muda nada: o endereço e a latência são os mesmos nos dois modelos. O que muda
é o custo e o risco de um cliente grande atrapalhar os outros, tratados abaixo.

**Por que PostgreSQL basta.** A carga é transacional e pequena por empresa (uma confeitaria recebe dezenas ou
poucas centenas de pedidos por mês). Hipótese de volume, a validar: 100 mil empresas × 30 pedidos/mês são
3 milhões de pedidos por mês, cerca de 36 milhões por ano. Com um snapshot de alguns KB por pedido e a retenção
da decisão 0008 apagando dados pessoais, isso fica na casa de centenas de GB por ano, bem dentro do que um
PostgreSQL gerenciado e bem indexado aguenta. Os índices já começam por `tenant_id` (`customer_order`,
`catalog`, `audit_log`, `order_photo`…), então cada consulta toca só as linhas da empresa.

**Degraus de crescimento, só quando a medição pedir:**

1. Uma instância gerenciada (Cloud SQL, RDS ou equivalente) com backup contínuo, mais PgBouncer em modo
   transação. Isso é compatível com o modelo atual, porque o tenant é definido com `set_config(..., true)`, local
   à transação (`db.WithTenant`).
2. Réplica de leitura para relatórios e para a área de administração.
3. Particionar `customer_order` e `audit_log` por tempo (e, se preciso, por hash de `tenant_id`) e arquivar o
   que passou da retenção.
4. Células: um mapa `tenant → célula` e vários bancos. Funciona porque nada cruza empresas, e uma empresa
   muito grande pode ganhar um banco só dela.

Gatilhos para subir de degrau: p95 das consultas, conexões ocupadas, tamanho e *bloat* das tabelas de pedido,
tempo de migração. Hoje não há medição, então nenhum degrau foi tomado.

## O gargalo que não é o banco: o WhatsApp

O robô de atendimento usa `whatsmeow` (decisão 0003): cada loja conectada é uma sessão persistente em memória,
e **apenas uma instância da API** é dona dessas sessões. Com milhares de lojas conectadas isso exige mais de uma
máquina; com 100 mil, uma conexão por loja deixa de ser viável. O caminho é dividir as sessões entre
*workers* por tenant, ou mudar para a API oficial do WhatsApp nas lojas que pagarem por isso. Não há
medição de memória por sessão: medir antes de decidir. O cadastro de empresas não depende disso, porque conectar o
WhatsApp é um passo opcional do guia.

Outros pontos de custo: o hash de senha (Argon2id, 19 MiB por operação, no máximo 4 ao mesmo tempo) limita
cadastros e logins simultâneos por instância, o que é uma proteção, e as fotos de referência ficam em disco local
(decisão 0007) e precisarão de armazenamento de objetos antes de ter muitas lojas.

## Como uma empresa entra

Três portas, todas criam a mesma coisa: empresa ativa, dona (`OWNER`), perfil da loja.

| Porta | Quem usa | Como |
| --- | --- | --- |
| `/cadastro` | A própria empresa | Formulário público: nome da loja, e-mail, senha, aceite dos termos. Entra logada e vai para `/painel/comecar` |
| `/admin` | Quem administra a plataforma | Lista as empresas, cadastra uma (a senha provisória aparece uma vez), suspende e reativa |
| `criedoseujeito create-shop` / `create-admin` | Operação | Linha de comando, com acesso de dono do schema |

- **Origem registrada:** `tenant.signup_source` (`SELF`, `ADMIN`, `CLI`) e `tenant.owner_name`.
- **Endereço da loja:** sai do nome (`Doces da Ana` → `doces-da-ana`, depois `-2`, `-3`…). Endereços usados pela
  plataforma (`painel`, `admin`, `cadastro`, `api`…) são reservados.
- **Quem escreve no banco:** o papel da API continua **sem** permissão de inserir em `tenant`, `app_user` ou
  `membership`. O cadastro passa por `signup_shop(...)` e a mudança de situação por `admin_set_shop_status(...)`,
  funções `SECURITY DEFINER` que fazem só isso, em uma transação (migração 011). Um teste garante que o papel da API
  não insere direto.
- **Administração separada da loja:** `platform_admin` e `admin_session` são tabelas globais; o cookie é outro
  (`__Host-mc_admin`, `SameSite=Strict`) e a sessão é mais curta (12 h, 2 h parada). Uma sessão de loja não abre
  `/admin`, e um administrador sem loja não entra no painel. O administrador **não** lê dados de pedidos: eles
  continuam sob RLS, por empresa.
- **Suspender** fecha o painel na hora (a sessão é checada a cada requisição) e já bloqueava os links dos clientes
  (só empresa `ATIVA` os atende).
- **Contra abuso do cadastro público:** limite de 10 tentativas por hora por endereço e 300 por hora no total, e-mail
  já cadastrado nunca é reaproveitado, nada vem do navegador além dos textos digitados.

### O guia de primeiros passos

`GET /api/v1/shop/onboarding` informa o que a loja já tem (catálogo salvo, sem pendências, publicado, agenda,
link de cliente, WhatsApp) e a página `/painel/comecar` mostra os passos na ordem que funciona, marcando o
próximo: escolher o que vende, cadastrar itens, preços e alergênicos, definir agenda, publicar, gerar o link e fazer
um pedido de teste, e, opcional, conectar o WhatsApp. O guia só lê; nada é configurado por ele.

## Lacunas conhecidas para abrir ao público de verdade

- **Recuperar senha não existe.** Sem e-mail transacional a empresa que esquece a senha depende de um administrador.
  É a próxima peça, junto da **confirmação do e-mail** no cadastro.
- **Textos legais.** O cadastro mostra um resumo; os termos de uso e a política de privacidade completos precisam
  ser escritos e revisados por quem responde juridicamente pela plataforma.
- **Proteção extra contra robôs** (CAPTCHA ou similar) se o limite por endereço não bastar.
- A loja começa **ativa** no ato do cadastro (autoatendimento). Se for preciso aprovar antes, o estado `PENDENTE`
  já existe no banco.
- Perfil da loja (cidade, WhatsApp, Instagram) tem API, mas ainda não tem tela no painel, por isso não é um passo do
  guia.

## Próxima etapa (feita na [0012](0012-assinatura-pagamentos-e-vendas-da-plataforma.md))

Gestão comercial das empresas:

- **Plano e cobrança da plataforma** (mensalidade da empresa, distinta do pedido do cliente, que continua sem
  pagamento online): tabela de assinatura com situação (`EM_DIA`, `EM_ATRASO`, `CANCELADA`), vencimento e
  integração com um meio de cobrança.
- **"Em débito"** passa a ser um estado derivado da assinatura, com regra de carência antes de suspender.
- **Vendas por empresa:** os pedidos estão sob RLS e a administração não os lê. A visão de vendas deve vir de
  agregados diários por empresa (uma tabela alimentada por rotina, sem dados pessoais), para não varrer a tabela de
  pedidos e para manter o administrador fora dos dados dos clientes.
- Painel de métricas da plataforma (novas empresas por período, ativas, pedidos por dia).

## Termos e privacidade (2026-12-23)

`/termos` e `/privacidade` são páginas fixas servidas pelo programa do painel, em versão preliminar. Os
campos `[a preencher]` (quem opera, contato, encarregado, provedores, prazo de backup, foro) e a revisão
jurídica faltam antes do lançamento. O cadastro exige a caixa marcada, mas ainda não guarda a data nem a
versão aceita. Ao mudar prazos de retenção ou o que se coleta, atualizar a Política.
