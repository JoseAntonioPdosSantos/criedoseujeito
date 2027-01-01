# Prontidão: conta com e-mail e senha, contenção, direitos e ensaio de volta

Base: `main` em `0aea167` (PR #89). Dados sintéticos; WhatsApp e e-mail simulados. Nada foi publicado.
**Abrir ou integrar este PR não autoriza publicar**, e nada aqui declara conformidade legal ou sanitária.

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

## O que fica desligado

| Função | Estado |
|---|---|
| Presentes (`MC_FEATURE_GIFTS`) e saúde (`MC_FEATURE_HEALTH`) | desligados |
| Guia da Loja (`MC_FEATURE_GUIDE`) e monitor (`MC_FEATURE_GUIDE_MONITOR`) | desligados |
| Prova por mensagem à plataforma | inerte sem número pareado |
| Servidores MCP, CMV, Supply, RFQ | não construídos |

**Ligadas por padrão**, e continuam assim: `space`, `platform_proof`, `number_change`.

## Como testar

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

# Planos configuráveis e prova de 30 dias (0065)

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

- O custo tem erro conhecido (produto por cento multiplicado de novo). O relatório da loja deixa esses casos sem número;
  as telas de custos que já existiam continuam como estavam.
- Extras registrados sem cobrança. Sem pagamento online.
- Recusa por lotação só é contada a partir desta versão.

## Resultados desta parte

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0 |
| `set -a; . ./.env; set +a; make check` | saiu com 0, com `-race` |
| `sh e2e/run.sh` (completa) | 248 passaram, 1 pulado, nenhuma falha (14,5 min) |

Telas antes e depois em `docs/planos/`. Não testado: aparelho real, Safari e WebKit, leitor de tela e loja piloto.
