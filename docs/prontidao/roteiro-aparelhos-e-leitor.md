# Roteiro em aparelhos e leitor de tela (E-V2-15)

**Situação: BLOQUEADO_EXTERNO** para aparelho real, TalkBack, VoiceOver e leitor de computador. Não há aparelho nem
leitor neste ambiente; o motor WebKit não está instalado e não foi baixado.

## O que a automação cobre (`e2e/specs/aparelhos.spec.mjs`)

Chrome emulando Pixel 7, Galaxy S9+ e iPhone 13, em pé e deitado, com movimento reduzido: vitrine, montador e Meu
Espaço sem rolagem lateral e sem violação séria ou crítica do axe; no computador, montador e entrada só com o teclado,
com o foco visível. O iPhone emulado é Chrome com a tela e o agente do iPhone: **não é Safari**.

## Casos manuais

Aparelhos: um Android intermediário (TalkBack, Chrome), um iPhone (VoiceOver, Safari), um computador (NVDA com Firefox
ou Chrome; VoiceOver no Mac se houver). Em cada caso registrar aparelho, versão, commit, resultado e gravação.

| # | Passo | Esperado |
| --- | --- | --- |
| 1 | Vitrine: navegar por títulos e por botões | cada produto anunciado com nome e preço; busca anuncia quantos ficaram |
| 2 | Montador: escolher tamanho, sabores e data só com o leitor | cada opção diz nome, estado e preço; a prévia tem texto equivalente; o total é anunciado ao mudar |
| 3 | Avançar e voltar passos | o foco vai para o título do passo; nada fica preso |
| 4 | Enviar com um campo faltando | o erro é lido e o foco vai ao campo |
| 5 | Criar conta, entrar, "Esqueci a senha" | rótulos, requisitos e respostas lidos |
| 6 | Meu Espaço: pedidos, detalhe, sessões, privacidade | listas e estados lidos; confirmações antes de apagar |
| 7 | Girar a tela em cada passo | nada se perde nem fica coberto |
| 8 | Fonte do sistema no maior tamanho e zoom 200% | sem texto cortado nem rolagem lateral |
| 9 | Movimento reduzido do sistema | sem animação de entrada ou rotação |
| 10 | Teclado aberto sobre os campos | o campo e o botão continuam alcançáveis |
| 11 | Aparelho simples: abrir o montador | prévia aparece ou cai no desenho 2D, sem travar |
| 12 | Presente (se ligado): aceitar convite e conferir restrições | nenhum motivo de saúde exposto a quem presenteia |
