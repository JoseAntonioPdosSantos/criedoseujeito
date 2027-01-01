# Ecossistema: modelos de vitrine, Meu Espaço, presentes, Guia da Loja e código enviado pelo cliente

Dados sintéticos e WhatsApp simulado em todos os testes. Nada foi publicado. O quadro dos 97 requisitos está em
`docs/ecossistema/rastreabilidade.md` (48 implementados e testados, 44 implementados não validados, 3 bloqueados,
2 fora de escopo) e a revisão de segurança em `docs/ecossistema/revisao-de-seguranca.md`.

## O que entra, por fase

- **D1, vitrine** (0056): cinco modelos (Clássico, Atelier, Gallery, Essential, Studio), prévia do rascunho na gestão e
  entrada no montador que já existia. Loja existente continua em Clássico; loja nova nasce em Atelier.
- **D2, conta** (0057): Meu Espaço com pedidos de várias lojas, sessões e @ opcional, permanente. Sessão aberta por
  link só vê outras lojas depois de um código no WhatsApp.
- **D3, presentes** (0058, desligado): convite privado, autorização, gostos e alergias declaradas, cardápio filtrado
  que falha fechado, conferência pela loja. Convite e autorização valem até o cancelamento.
- **D4, Guia da Loja** (0059, desligado): orientações na gestão e curadoria com autor, revisor e publicador separados.
  Não há conteúdo publicado.
- **D5, código e número** (0060): o cliente prova o telefone enviando um código ao WhatsApp da plataforma e responde
  SIM; troca do número da conta, com o histórico acompanhando e junção só com confirmação. Sem o número da plataforma,
  continua o código enviado pela loja.

### Correções da validação final

- Links com aparência de botão ou dentro do texto saíam com cantos retos ou no azul do navegador (botão "Abrir o
  WhatsApp e enviar", "Ver a loja" e "Todos os pedidos" no Meu Espaço, links do Guia).
- `MC_FEATURE_GUIDE` não era repassada pelo `infra/compose.app.yml`: numa instância não havia como ligar o Guia.
- Nos fluxos de atendimento, o aviso atrasado de um diálogo fechado respondia à pergunta que o substituiu: o botão
  "Descartar alterações" deixava de funcionar. Anterior à branch; era a falha intermitente de `fluxos-atendimento`.
- Testes do cadastro de loja e da agenda seguiam antes de o servidor responder (falhas intermitentes).
- Novo teste de ponta a ponta: duas lojas, um cliente, da vitrine ao aceite e ao Meu Espaço.

## Banco de dados

| Migração | O que faz |
|---|---|
| 056 | Modelo padrão da vitrine por loja |
| 057 | @ da conta |
| 058 | Consentimentos, gostos, alergias, convites, autorizações, chaves de desligamento, marca de presente no pedido |
| 059 | Guia da Loja e curadoria |
| 060 | @ permanente; loja que abriu a sessão e confirmação |
| 061 | Convite e autorização sem prazo |
| 062 | WhatsApp da plataforma e prova de telefone |
| 063 | Troca do número da conta |

A atualização de um banco da `main` foi ensaiada (63 migrações, duas vezes, mesmas contagens e pedidos idênticos).

### Como voltar atrás

Não há migração de descida. A volta é **do programa, mantendo o banco**: `infra/publicar.sh` deixa as imagens
anteriores marcadas como `anterior`. Pela leitura do SQL, o programa da `main` funciona sobre o banco migrado, com
ressalvas. **Isto não foi ensaiado.**

- Vínculos juntados por troca de número ficam como linhas vazias que a `main` listaria como clientes.
- A exclusão de loja da `main` não apaga as tabelas do Guia nem `order_gift`; só há linhas se as chaves tiverem sido
  ligadas.
- Quem trocou de número continua com o número novo.

Restaurar a cópia feita pelo `publicar.sh` antes de migrar também desfaz tudo, mas perde o que entrou depois dela.

## Chaves de funcionalidade

Desligadas por padrão; desligadas, as rotas respondem `404`.

| Chave | Liga | Antes de ligar | Desligar na hora |
|---|---|---|---|
| `MC_FEATURE_GIFTS` | presentes e gostos | G1, G3, G4 | `ferramentas switch gifts off` |
| `MC_FEATURE_HEALTH` | alergias declaradas | G1, G4 | `ferramentas switch health off` |
| `MC_FEATURE_GUIDE` | Guia e curadoria | G5 | `ferramentas switch guide off` |

Modelos de vitrine, Meu Espaço, confirmação por código e troca de número **não têm chave**.

## Gates abertos

G1 (texto e base legal), G2 (retenção, histórico e exportação), G3 (presentes e risco de inferência), G4 (critérios de
alergênicos), G5 (curadores e conteúdo), G6 (modelos por plano; nenhum plano foi alterado), G7 (aprovação visual).
Nada aqui é parecer jurídico ou sanitário.

## Riscos de segurança abertos

- **A2, golpe do link com mensagem pronta (alto).** Quem convencer a vítima a enviar o código gerado por outra pessoa e
  a responder SIM entra na conta dela ou, na troca de número, absorve conta, pedidos e endereços. **Não parear o número
  da plataforma antes de decidir.**
- **A3, loja lê os códigos que o WhatsApp dela envia (alto).** Quem opera a loja pode entrar como o cliente e ver
  compras em outras lojas. A `main` já confiava nesse canal; a branch põe o histórico entre lojas atrás dele.

## Decisões pendentes do proprietário

1. A2 e A3: as alternativas estão na revisão de segurança.
2. Sessão por link vê e revoga consentimentos e autorizações (M1).
3. Com a função desligada, não dá para revogar o que já foi coletado, só excluir a conta (M2).
4. Procedimento quando algo muda num presente já confirmado; bloquear uma pessoa; acesso por @.
5. Até quando o código confirmado na vitrine vale para ver outras lojas.
6. Quem vê o Guia; se um administrador pode atribuir a si mesmo funções editoriais.
7. Troca de número: canal alternativo pela loja; loja ligada a um pedido; destino do @ da conta absorvida;
   consentimentos na junção; "Já tenho conta" no montador; se as lojas veem o número novo.

## Resultados

- `make web`: sem erro de tipos; arquivos gerados em dia.
- `make check`: passou (gofmt, vet e testes com detector de corrida; 37 pacotes com teste).
- `sh e2e/run.sh`: última execução completa, 19,8 min: 232 passaram, 2 falharam e 3 não rodaram (em série com uma
  das falhas). Os dois arquivos passaram rodados sozinhos em seguida (1 e 4 testes). Uma falha era do teste (a agenda
  recarregava antes de o servidor responder; corrigida). A outra não foi estabilizada (abaixo).

Falha conhecida, anterior à branch e não corrigida: `estudio.spec.mjs` às vezes acusa no axe
`scrollable-region-focusable` em `#pane-main > .stage`. `editor.spec.mjs:21` já falhou de forma intermitente, sem
causa estabelecida. `modelos-predefinidos.spec.mjs:30` ficou uma vez em "Calculando…" por mais de 5 s, com a máquina
carregada; não se repetiu, e não se sabe se é lentidão ou o preço que não chega.

## O que foi visto no navegador

Capturas de vitrine nos cinco modelos (390 e 1440 px), montador, Meu Espaço (320 a 1440 px), prova do número, presentes,
Guia, curadoria, aparência da loja, loja pausada, pedido de loja desativada e zoom de 200% emulado.

## O que não foi validado

- Número e aparelho reais, pareamento real da plataforma, navegador interno do WhatsApp e do Instagram.
- Leitor de tela, paisagem, desempenho (LCP, CLS, INP), aparelhos de pouca capacidade.
- Volta à versão anterior, restauração de backup, carga e concorrência de junção e de revogação.
- Instância publicada: nada foi implantado.
- Antigo e não tratado aqui: a barra da plataforma quebra "Menu" e "Preferências" a 320 px; `/{slug}/a` mostra a loja
  da sessão, qualquer que seja o endereço; a vitrine reconhece a sessão da própria loja pelo nome.
