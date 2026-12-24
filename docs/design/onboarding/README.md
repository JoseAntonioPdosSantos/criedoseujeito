# Primeiros passos: evidências e conferência

Capturas geradas por `e2e/specs/primeiros-passos.spec.mjs` (`SHOTS_PASSOS=pasta sh e2e/run.sh primeiros-passos`), só
com dados fictícios. `conclusao-*` usa a resposta da jornada simulada no navegador (todas as etapas feitas); por isso
o cartão de publicação, que lê a resposta real, aparece como loja privada nelas.

## Conferência dos requisitos

| Requisito | Situação | Onde se vê |
|---|---|---|
| Cabeçalho, progresso e textos aprovados | Implementado e validado | `comecar.html`, `comecar.js`; capturas; teste da jornada |
| Identidade e segurança, estados e privacidade | Implementado e validado | `publicacao.js`; CPF cifrado conferido contra a política |
| CNPJ com situações diferentes | Implementado parcialmente: os textos cobrem ativa, outra e não consultada; só a lógica de publicação tem teste com situação irregular | `publicacao.js`, testes Go de publicação |
| Modelos de produtos | Implementado e validado | `confianca.spec.mjs`; a falha de carregamento não tem teste |
| Etapas 01 a 05 e integração opcional | Implementado e validado | capturas; `passos.spec.mjs`, `signup.spec.mjs` |
| Dependências com motivo | Implementado e validado | etapas 02, 04 e 05 "Bloqueada" |
| Conclusão só com condições reais | Implementado e validado com resposta simulada; não há teste que percorra as cinco etapas de verdade | teste da jornada |
| Mensagens de erro e sucesso | Implementado e validado | CPF inválido, falha de rede, sucesso, publicação |
| 360 a 1920 px, contraste | Implementado e validado | teste da jornada (rolagem e axe) |
| Teclado, leitor de tela, movimento reduzido | Implementado parcialmente: botões e campos nativos, textos de estado e `prefers-reduced-motion`; sem verificação manual com leitor de tela | |
| Alternância entre lojas | Implementado e validado pela regra existente (cada tela lê a loja da aba) | `empresas.spec.mjs` |
| Máscaras de CNPJ, CPF e celular | Implementado e validado | `campos.js`; teste do cadastro |
| Aviso de CNPJ que não sumia | Implementado e validado | teste do cadastro |
| Endereço previsto e conflitos | Implementado e validado | prévia consulta o que está em uso; teste Go e de navegador |
| Força da senha e novas regras | Implementado e validado | decisão 0045; testes Go e de navegador |
| Senha combinada com o id | Implementado e validado | decisão 0045; `password_test.go` |

## Ajustes de interpretação

- A conclusão aparece logo abaixo do progresso, e não no fim da página, para ser vista ao abrir.
- O pedido de senha terminava em "e não pode permitir."; foi entendido como não permitir sequências e repetições.
- A comparação visual com login e cadastro manteve a identidade do painel (mesma fonte, cores e componentes).
