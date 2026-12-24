# Relatório de testes

Data: 2026-12-24. Máquina local.

| O quê | Comando | Resultado |
|---|---|---|
| Linha de base (`main` `819d31d`) | `make check` / `make e2e` | saída 0 / 150 aprovados, 1 pulado |
| Go, com detector de corrida | `make check` | saída 0; 328 aprovados, 0 pulados |
| Navegador, suíte completa | `sh e2e/run.sh` | 153 aprovados, 1 pulado |
| Navegador, fluxos novos (inclui o caso de nomes longos, acrescentado depois da suíte completa) | `sh e2e/run.sh empresas` | 6 aprovados |
| Telas geradas | `make web` | em dia (conferido por teste) |
| Versão anterior sobre o banco migrado | testes de API da `main` com a migração 047 | aprovados |

## Falhas que apareceram durante o trabalho

- Nome acessível do seletor não continha o texto visível (axe). Corrigido.
- Dono de loja suspensa passou a conseguir entrar. Corrigido.
- Transferência falhava por falta de permissão na migração. Corrigido.
- Uma execução da suíte completa teve 1 falha no editor visual (botão "Salvar rascunho" desabilitado até o tempo
  esgotar), com os testes Go rodando ao mesmo tempo. Três repetições isoladas e a suíte completa seguinte passaram.
  A causa provável é a carga da máquina; não foi provada.

## O que não foi verificado

- Envio de e-mail por um servidor SMTP real (os testes gravam as mensagens em pasta).
- WhatsApp real no desligamento após transferência (dublê nos testes).
- Migração sobre uma cópia de um banco em uso; o teste usa um banco antigo montado, sem pedidos nem fotos. A
  migração não escreve nessas tabelas.
- Zoom de 200% e leitor de tela à mão; a largura de 320 px cobre o refluxo.
- Teste de carga. A lista de lojas consulta a cidade loja a loja, e o resumo consulta pedidos loja a loja (limite
  de 100), o que cresce com o número de lojas.
