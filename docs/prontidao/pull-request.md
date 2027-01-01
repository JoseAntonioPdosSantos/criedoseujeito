# Prontidão, planos configuráveis e acesso por assistentes

Base: `main` em `0aea167` (PR #89). Três partes, nesta ordem: prontidão (0060 a 0064), planos configuráveis (0065) e
acesso por assistentes com módulos novos (0066 a 0075). Dados sintéticos; WhatsApp, e-mail e campanhas simulados. Nada
foi publicado. **Abrir ou integrar este PR não autoriza publicar**, e nada aqui declara conformidade legal ou sanitária.

## O que muda sem ligar nenhuma chave

Estas mudanças valem assim que o programa for publicado:

- Conta do cliente por e-mail e senha, contenção, direitos sobre os dados e operação (parte 1).
- Planos configuráveis: telas do Admin e de Meu plano, relatório de 30 dias, janela do relatório de custos, simulação
  como função do plano, recusa por lotação contada (parte 2).
- Cardápio do cliente deixa de levar quem revisou os alergênicos e quando.
- Recuperar a senha do painel também confirma o e-mail e desconecta assistentes.
- Endereços `mcp`, `oauth`, `encontre`, `fornecedor` e `desenvolvedores` passam a ser do sistema.
- Cópia dos dados da pessoa ganha os campos novos (vazios enquanto as funções estão desligadas).
- Rotas novas que só informam o que está ligado (`/api/v1/shop/sections`, `/api/v1/account/features`).
- Trabalhos novos no `worker` (expurgos e fechamentos); sem função ligada não enviam nada.

## O que fica desligado

| Função | Chave (`MC_FEATURE_…=on` liga) |
|---|---|
| Presentes, saúde, Guia da Loja, monitor | `GIFTS`, `HEALTH`, `GUIDE`, `GUIDE_MONITOR` |
| Assistentes da loja: leitura, mudanças aprovadas, alertas | `MCP`, `MCP_WRITE`, `MCP_ALERTS` |
| Busca entre lojas e comércio por assistente | `DISCOVER`, `COMMERCE` |
| Espaço pessoal e cozinha protegida | `PERSONAL`, `PROTECT` |
| Campanhas (só simulador, com `MC_CAMPAIGN_DIR`), orçamentos, festas | `GROWTH`, `RFQ`, `EVENTS` |
| Insumos e compra coletiva | `SUPPLY`, `SUPPLY_GROUP` |
| Demanda da cidade | `INTELLIGENCE` |
| Desenvolvedores e avisos (só destinos de `MC_WEBHOOK_TEST_HOSTS`) | `CONNECT` |
| Prova por mensagem à plataforma | inerte sem número pareado |

**Ligadas por padrão**, e continuam assim: `space`, `platform_proof`, `number_change`.

---

# Parte 1: prontidão

## O que muda

- **Conta do cliente** (0063): e-mail e senha, e-mail confirmado por link, senha recuperada só pelo e-mail. Link ou
  código de loja sem login serve apenas aos pedidos em andamento daquela loja, sem endereço nem histórico. Pedidos e
  lojas continuam se ligando à conta pelo número. Vale também para sessões já abertas.
- **Contenção e abuso** (0061): limites no banco, trilha das ações sensíveis, chaves `space`, `platform_proof` e
  `number_change`, troca de número mais rígida.
- **Direitos e presentes** (0062): ver, copiar e revogar os próprios dados; bloqueio de pessoa; presente retido quando
  muda algo usado na conferência; segregação no Guia; monitor regulatório só com fixtures.
- **Operação**: `publicar.sh` mantém uma cópia do banco por publicação (e a de antes de uma publicação que falhou);
  ensaio de atualização, volta e restauração.
- **Revisão independente**: corrigidos o retorno para fora do site em `/conta?loja=` e a poda que podia apagar a única
  cópia boa.

## Banco

Migrações 064 a 067, só acrescentam. Quem já tinha senha fica com e-mail não confirmado e recebe o link no próximo
login.

## Antes de publicar

- Configurar `MC_SMTP_URL` e `MC_MAIL_FROM`: sem isso a conta não confirma e "Esqueci a senha" responde `503`.
- Decidir o R3 da revisão (`docs/prontidao/revisao-independente.md`). Recomendado: `MC_FEATURE_NUMBER_CHANGE=off` até
  haver número da plataforma ou envio oficial.

## Como testar a parte 1

```sh
make web
set -a; . ./.env; set +a; make check
sh e2e/run.sh
```

Manual, com e-mail em pasta (`MC_MAIL_DIR`): entrar por um link de loja, ver só os pedidos em andamento, criar a conta
com o código, confirmar pelo link do e-mail, ver as outras lojas, sair e recuperar a senha.

## Resultados

Em `27eecdf`, o último commit com código:

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0, sem diferença nos arquivos versionados |
| `set -a; . ./.env; set +a; make check` | saiu com 0; todos os pacotes com testes `ok`, com `-race` |
| `sh e2e/run.sh` (completa) | saiu com 0: 247 passaram, 1 pulado (14,5 min) |

## O que não foi testado

WhatsApp, número e aparelho reais; leitor de tela, Safari e WebKit; envio real de e-mail (entregabilidade, SPF, DKIM,
DMARC); volta pelas imagens Docker; carga de escrita e de muitos endereços; desempenho em campo; varredura dinâmica de
segurança; auditoria de dependências; ambiente 8091.

## Riscos que ficam

- **Número ainda sem dados pode ser ocupado** por quem tem uma loja, pela troca de número (R3). Sem decisão.
- A loja pode criar a conta antes do cliente (aceito, 0063).
- Golpe do "SIM" (A2): aberto, inerte sem número da plataforma.
- Quem presenteia pode deduzir uma alergia comparando o cardápio (função desligada).
- Sem segundo fator na conta do cliente; sem teto de tentativas de login por conta somando endereços.
- Cópia do banco sem cifra; fotos e logos sem cópia; sem plano de incidentes.
- Quem só tem link, sem conta, não exclui os dados sozinho.
- A instância 8091 roda a `main`, com os riscos anteriores a esta branch.

## Como voltar

Passo a passo em `docs/prontidao/rollback-e-restauracao.md`. Em resumo: fechar o proxy, guardar as cópias, encerrar as
sessões de cliente e voltar as imagens `anterior`, mantendo o banco. **Voltar o programa reabre o acesso antigo por link
e código a pedidos de outras lojas.** Para conter sem voltar: `ferramentas switch space|platform-proof|number-change
off`.

## Gates

E-G1 parcial (R3 e riscos aceitos), E-G2 parcial (sem aparelhos e canal reais), E-G3 bloqueado (jurídico, sanitário,
curadoria e visual), E-G4 depende da decisão do dono. Rastreio: `docs/prontidao/matriz-e-v2.csv` (20) e
`docs/prontidao/ledger-97.csv` (97: 44 validados, 47 parciais, 3 bloqueados, 2 fora de escopo, 1 não validado).

---

# Parte 2: planos configuráveis e prova de 30 dias (0065)

## O que muda

- Admin → Planos: limites, funções, ordem, destaque, histórico, oferta de fundadora (desligada), extras e conta por
  loja. Saem os modelos de plano que estavam escritos na tela.
- Três planos sugeridos cadastrados como **rascunho**. Nada publicado, nenhum plano existente tocado.
- Painel: Meu plano com o que cada plano resolve e o que acontece no teto; plano sempre visível no menu; relatório de
  30 dias da loja.
- Servidor: janela do relatório de custos, simulação como função do plano, recusa por lotação contada.

## Banco

Migração 068, só acrescenta.

## Antes de publicar um plano sugerido

Revisar preço e limites no admin, publicar e, se for o caso, escolher o plano gratuito nas regras comerciais.

## Limites conhecidos

- Os erros de custo conhecidos foram corrigidos depois desta parte (ver a parte dos custos, no fim). O custo guardado
  de pedidos antigos não é reescrito: o que o cálculo anterior fez por lote ou por tamanho continua sem número.
- Extras registrados sem cobrança. Sem pagamento online.
- Recusa por lotação só é contada a partir desta versão.

## Resultados desta parte

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0 |
| `set -a; . ./.env; set +a; make check` | saiu com 0, com `-race` |
| `sh e2e/run.sh` (completa) | 248 passaram, 1 pulado, nenhuma falha (14,5 min) |

Telas antes e depois em `docs/planos/`. Não testado: aparelho real, Safari e WebKit, leitor de tela e loja piloto.

---

# Parte 3: assistentes (MCP) e módulos novos (0066 a 0075)

## O que muda

- Acesso por assistentes com OAuth 2.1 e PKCE, leituras e, com outra chave, mudanças que a pessoa aprova com a senha.
- Busca entre lojas com adesão, comércio público com cotação curta revisada na loja.
- Espaço pessoal, revisão de restrição na cozinha, campanhas para quem aceitou, pedidos de orçamento, planos de festa.
- Insumos, fornecedores e compra coletiva; demanda agregada da cidade; desenvolvedores e avisos assinados.
- Como ligar e usar: [docs/mcp/README.md](../mcp/README.md). Revisão de segurança, matriz de permissões e decisões
  pendentes: [docs/mcp/auditoria.md](../mcp/auditoria.md).
- Não é o plano completo: [progress.csv](../mcp/progress.csv) tem 71 pendências técnicas.

## Como testar

```sh
make web
set -a; . ./.env; set +a; make check
make sdk
sh e2e/run.sh
```

Manual, só em ambiente de teste: ligar as chaves da função no `.env`, `make run` e seguir o README do MCP.

## Banco

Migrações 069 a 082. Criam tabelas, colunas e papéis de acesso e ampliam duas listas de valores aceitos
(`platform_switch` e finalidade de consentimento). Não apagam nem renomeiam o que o programa anterior usa.

## Antes de publicar

- `ferramentas reserved-addresses`: nenhuma loja pode estar, agora ou antes, num dos endereços reservados.
- Deixar todas as chaves da tabela acima vazias.
- Decidir D1 a D9 de `docs/mcp/auditoria.md` antes de ligar a função correspondente.

## Como voltar

Sem desfazer migração: voltar as imagens `anterior` (ver a parte 1). Para só desligar: `ferramentas mcp-block on all`
corta os assistentes na hora; `ferramentas switch <função> off` corta `personal`, `protect`, `growth`, `rfq`, `events`,
`supply`, `supply-group`, `intelligence` e `connect`; `MCP_WRITE`, `MCP_ALERTS`, `DISCOVER` e `COMMERCE` saem retirando a
variável e reiniciando. Depois de voltar o programa, dados das funções novas ficam no banco sem uso, e lojas excluídas
enquanto isso não apagam as tabelas novas.

## Riscos que ficam

- Sem revisão externa, teste de invasão nem teste de carga; nenhum cliente de assistente de terceiros testado.
- Aprovação de mudanças só com senha; limites das rotas públicas em memória, por instância.
- O que o assistente lê passa ao aplicativo escolhido pela pessoa.
- Textos de consentimento sem revisão jurídica; proteção de alergia sem parecer e em conflito com a 0058.
- Os planos (parte 2) não passam por chave: valem ao publicar.

## Resultados

No estado desta entrega (último commit com código: `fbfebac`), que vale para as três partes; as tabelas de resultado
acima são de rodadas anteriores.

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0, sem diferença nos arquivos versionados |
| `set -a; . ./.env; set +a; make check` | saiu com 0, com `-race` |
| `make sdk` | saiu com 0 (Go e TypeScript) |
| `sh e2e/run.sh` (completa) | saiu com 0: 257 passaram, 1 pulado (15,5 min) |

Não testado: aparelhos e canais reais, Safari e WebKit, leitor de tela, clientes de assistente de terceiros, carga,
varredura dinâmica, auditoria de dependências e o ambiente 8091.

---

# Parte 4: custos e rentabilidade (decisões 0076 a 0078)

## O que muda

- Sete defeitos de cálculo corrigidos. Exemplo: 100 salgados a R$ 0,50 mais a caixa de R$ 2,00 saíam R$ 5.200,00 e
  agora saem R$ 52,00.
- Custo desconhecido é nulo; base, embalagem e incidência da ficha precisam ser ditas.
- Confirmar pedido com item a calcular pede o valor combinado. Ajustes posteriores são acrescentados, só pela API.
- Impacto de preço, revisão, importação e exportação CSV, despesas fixas, metas de CMV, contribuição e margem,
  continuidade do fechamento.

## Banco

Migrações 083 e 084, só acrescentam.

## Atenção antes de publicar

Fichas antes completas podem voltar a pendentes. Ver `docs/economics/runbook.md`.

## Limites e decisões

`docs/economics/relatorio.md` e `docs/economics/rastreabilidade.csv` (30 validados, 14 parciais).

## Resultados desta parte

`make check` saiu com 0 (50 pacotes, com `-race`) e `sh e2e/run.sh` completa teve 258 aprovados, 1 pulado e nenhuma
falha. CI remoto não verificado. Nada publicado.
