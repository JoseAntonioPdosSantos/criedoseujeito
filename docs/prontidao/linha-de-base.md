# Linha de base da rodada de prontidão

Rodada em 01/01/2027, na branch `feat/prontidao`, no commit `78566b6` (sobre a `main` em `0aea167`, PR #89), antes de
qualquer mudança de código. Banco de desenvolvimento descartável, dados sintéticos, Google Chrome 159.

| Comando | Resultado |
| --- | --- |
| `make web` | saiu com 0 |
| `set -a; . ./.env; set +a; make check` | saiu com 0; todos os pacotes `ok`, com `-race` |
| `sh e2e/run.sh` | saiu com 1: 235 passaram, 1 falhou, 1 pulado (17,7 min) |

## A falha

`specs/estudio.spec.mjs:39` ("the simulator fills the working area and shows each screen size"), em 1440x900: a borda
direita do aparelho simulado ficou em 1614 px, quando a área termina em 1429 px. É a intermitência já conhecida, de uma
tela que esta rodada não altera. Nenhum tempo de espera foi aumentado.
