# Revisão de segurança da trilha MCP e módulos novos

Feita por quem não escreveu o código, sobre a branch `feat/prontidao`: o acesso por assistentes e os módulos novos
(`88d63e5..44a72ee`, decisões 0066 a 0075) e os planos configuráveis (`8e60cde..88d63e5`, decisão 0065), que não
tinham revisão. Conferido no código e em testes, não nos relatórios. É uma revisão interna: **não é teste de invasão,
não substitui revisão externa e não declara conformidade legal, sanitária ou de proteção de dados.**

## Resultado

Nenhuma falha crítica ou alta encontrada no que foi lido. Não foi encontrado caminho para ler ou mudar dados de outra
loja. Quatro achados de severidade média ou baixa, corrigidos com teste; os demais pontos são decisões do dono.

| # | Severidade | Achado | Correção | Teste |
|---|---|---|---|---|
| A1 | Média | A trilha do assistente guardava texto livre (assunto e mensagem de campanha, insumo, cidade), apesar de dizer o contrário | Só números, opções e campos de texto nomeados (datas, identificadores, palavras fixas) | `TestTrailKeepsNoFreeText` |
| A2 | Baixa | Mudança aprovada era executada mesmo que o plano tivesse perdido o recurso (campanhas) | O plano é reconferido na execução | `TestMCPCampaignIsOnlyADraft` |
| A3 | Baixa | Login de fornecedor respondia mais rápido para e-mail sem conta (enumeração pelo tempo) | Hash falso, como nos outros logins | sem teste de tempo |
| A4 | Baixa | O limite por login de fornecedor contava maiúsculas e espaços como endereços diferentes | Endereço normalizado antes de contar | `TestSupplierAttemptsIgnoreHowTheAddressIsWritten` |

## Modelo de ameaças

| Quem ataca | Alvo | Contenção conferida | O que resta |
|---|---|---|---|
| Aplicativo de assistente ou quem copia a credencial | dados e ações da loja | código + PKCE S256, endereço de volta exato, audiência, troca a cada uso, reuso encerra, só resumo guardado, vínculo, perfil, plano e bloqueios relidos a cada chamada | sem segundo fator; só clientes pré-registrados |
| Texto de cliente com instrução escondida | o assistente da dona | mudança só com prévia, aprovação na tela com senha, execução única e reconferida | o que a ferramenta responde passa ao aplicativo escolhido |
| Loja contra loja | pedidos, custos, cotações | loja vem da credencial, RLS forçada, papéis de banco separados | tabelas globais dependem do filtro na consulta |
| Público sem credencial (comércio e busca) | custo e disponibilidade | sem dado pessoal, só lojas que aderiram, limite por endereço, chave geral e por ferramenta | limite em memória, por instância; ver D1 e D2 |
| Fornecedor | loja e contato | vê a necessidade sem a loja; contato só após aceite com consentimento | sem recuperação de senha nem segundo fator |
| Desenvolvedor de integração | eventos e rede interna | revisão da plataforma, escopos aprovados, assinatura, sem redirecionamento, IP conferido na conexão, só destinos liberados | sem teste com resolvedor DNS hostil |
| Quem lê agregados | reidentificar lojas ou pessoas | meses fechados, mínimos (30 e 5 empresas), arredondamento, busca com restrição não conta | mínimos não calibrados; muitos endereços podem inflar contagens |
| Site de terceiros | CSRF, XSS, enquadramento | proteção de origem em todas as rotas, `html/template`, CSP restritiva nas telas novas de servidor | sem varredura dinâmica |

## Matriz de permissões (funções novas)

| Superfície | Dona | Atendimento | Produção | Cliente com conta | Fornecedor | Plataforma | Público |
|---|---|---|---|---|---|---|---|
| Assistente: leituras de gestão | sim | parte (sem financeiro, custos, clientes) | não conecta | não | não | desliga | não |
| Assistente: preparar e aprovar mudanças | sim | pedidos e pronta entrega | não | não | não | desliga | não |
| Conexões (`/oauth/conexoes`) | todas da loja | só as suas | não | não | não | bloqueia | não |
| Campanhas, orçamentos, insumos, demanda, integrações | sim | não | não | não | não | chaves e bloqueios | não |
| Cozinha protegida | sim | vê só o estado no pedido | sim | não | não | não | não |
| Espaço pessoal, orçamentos e festas da pessoa | não | não | não | os seus | não | chaves | não |
| Portal do fornecedor | não | não | não | não | o seu | cadastra e suspende | não |
| Comércio e busca | não | não | não | não | não | retira loja da busca | só leitura e cotação curta |
| Saída de campanha (`/encontre/sair/{código}`) | não | não | não | não | não | não | quem tem o código |

## Testes negativos que sustentam a matriz

`TestMCPIsOffByDefault`, `TestMCPDiscoveryAndRefusals`, `TestMCPAuthorizationChecksEverything`,
`TestMCPCredentialsExpireRotateAndAreRevoked`, `TestMCPPeopleEndConnections`, `TestMCPSwitchesPlanAndLimits`,
`TestMCPToolsReadOnlyTheirShop`, `TestMCPWritesAreOffByDefault`, `TestMCPChangeNeedsApprovalAndRunsOnce`,
`TestCommerceIsOffByDefault`, `TestCommerceToolsDoNotFollowOrders`, `TestSuppliesAreOffByDefault`,
`TestMCPProposalNeedsApproval`, mais os dos achados acima. Todos rodam em `make check`.

## Decisões do dono (não corrigidas)

| # | Ponto | Efeito | Sugestão |
|---|---|---|---|
| D1 | Comércio público: um endereço consegue ocupar as 200 cotações abertas de uma loja em poucos minutos | novos links de assistente daquela loja falham por até 30 min; pedidos pela loja seguem | limite por endereço e loja antes de ligar |
| D2 | `events_planejar`, comparar e montar presente abrem uma transação por loja consultada (até 200 por busca) | custo cresce com o número de lojas | medir carga antes de ligar; limite próprio ou índice de busca |
| D3 | `mcp-block shop` não vale para o comércio público (só `all` e `tool`, como documentado) | para tirar uma loja do comércio: `discover hold` | manter ou unificar |
| D4 | Atendimento vê "aguardando cozinha" num pedido | sabe que há um cuidado especial, não qual | aceitar ou esconder |
| D5 | Com `connect` desligado depois de usado, avisos continuam sendo enfileirados e não saem | fila cresce; sai tudo ao religar | expirar antigos |
| D6 | Aprovação de mudança usa só a senha | sem segundo fator para ações de dona | segundo fator antes de ligar escrita |
| D7 | Trilha do assistente sem prazo de expurgo; linhas anteriores à correção A1 podem ter texto | só em ambientes de teste | definir retenção |
| D8 | Vagas de fundadora ficam reservadas enquanto um pedido aguarda pagamento | oferta pode "esgotar" sem pagantes | vencimento da reserva |
| D9 | Proteção de alergia conflita com a decisão 0058 e não teve parecer | manter desligada | parecer jurídico e de especialista |

## Honestidade do registro

Amostra de 32 linhas `PASS` de [progress.csv](progress.csv) conferida contra código e testes, mais uma varredura de
todas (teste citado existe, commit existe, ferramenta é chamada em teste).

- 8 linhas `PASS` sem commit: preenchidas.
- `growth_resultados` prometia conversão, que não é medida, e não era chamada em teste: passou a `IN_PROGRESS`.
- `events_planejar` não recebe tema nem número de pessoas e não devolve cotações: passou a `IN_PROGRESS`.
- `supply_aderir_compra_coletiva` não era chamada pelo protocolo: teste acrescentado, segue `PASS`.
- `prepare_action` e `execute_action` são atendidas por ferramentas de nome próprio, não por uma genérica: seguem
  `PASS` com essa ressalva.
- `commerce_solicitar_orcamento` só confere os dados e devolve o endereço da conta; a "prévia" é fraca.
- Vocabulário ajustado ao validador do kit (`PARTIAL` virou `IN_PROGRESS`; a coluna `dono` virou `agente`).

Validador de cobertura, rodado sobre uma cópia: estrutura consistente (14 agentes, 148 requisitos, 64 ferramentas),
nenhum erro de registro; termina com código 1 porque há **71 pendências técnicas e 147 portões não liberados**, com e
sem `--release`. A trilha não está pronta para liberação.

## Lista antes de ligar qualquer chave

- [ ] Revisão externa e teste de invasão.
- [ ] Teste de carga das rotas públicas e do protocolo (D1, D2).
- [ ] Segundo fator para aprovar mudanças (D6).
- [ ] Prazo de retenção das trilhas (D7).
- [ ] Parecer jurídico sobre consentimentos, campanhas, fornecedores, agregados e saúde.
- [ ] Piloto com uma loja e um cliente de assistente de terceiros.
- [ ] `ferramentas reserved-addresses` sem conflito na base que vai receber as migrações.

## Não conferido

Cada linha de todas as telas e da documentação dos kits; `sdk/` além dos testes; imagens e proxy em produção;
dependências; aparelhos reais, Safari e leitor de tela.
