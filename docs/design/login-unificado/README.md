# Acesso da loja e da administração com a mesma identidade

Decisão: [0052](../../decisions/0052-painel-de-marca-compartilhado.md). Teste: `e2e/specs/login-visual.spec.mjs`.
As imagens usam dados fictícios. Em cada uma, `before` é a tela anterior e `after` a atual.

- ![Computador](comparacao-computador.jpg)
- ![Celular](comparacao-celular.jpg)
- ![Quadros da animação: loja em cima, administração embaixo](animacao.jpg)

## O que foi conferido

| Verificação | Como |
|---|---|
| Painel idêntico nas duas telas em 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 430×932, 390×844 e 360×800 | posições e tamanhos comparados pelo teste |
| Sem rolagem lateral; símbolo, frases e botões sem sobreposição | teste, nas oito resoluções |
| Frases exatas | teste |
| Geometria igual à anterior | quadro congelado em 1,8 s, 3,6 s, 7,2 s e 16,7 s, antes e depois, em escala fixa: 0 pixel de diferença |
| Símbolo com o mesmo tempo (2,8 s, uma vez) | teste |
| Pausar, continuar, reiniciar; movimento reduzido | teste |
| Cadastro e recuperação de senha inalterados | teste |
| Login, erros por campo, recuperação de senha, sessão | `login.spec.mjs` e `admin-acesso.spec.mjs`, sem alteração |
| Sem erro de script, de CSP ou arquivo que falhe | teste |

## Divergências em relação ao modelo

- O modelo mostra três pontos no canto; não há carrossel no produto. Ficaram os controles que já existiam.
- O modelo termina a frase da administração com ponto. O texto segue a especificação escrita, sem ponto.
- O logotipo do modelo é uma ilustração; na tela é o monograma animado que já existia.

## Não conferido

- Vídeo: a gravação exigiria baixar o ffmpeg do Playwright. As animações estão registradas em quadros.
- Desempenho em aparelho fraco real e em outros navegadores além do Chrome.

## Resultado das execuções

- `make check`: passou; as cópias em `backend/internal/web/assets/` foram geradas por `make web`.
- Suíte completa de navegador: 187 passaram, 1 ignorado e 3 falharam. Duas eram testes de tema que procuravam o
  painel anterior; foram atualizados e passam. A terceira, de fluxos de atendimento, passou nas quatro repetições
  seguintes e foi tratada como intermitente. A suíte completa não foi repetida depois dos dois ajustes de teste.

## Cadastro

O `/cadastro` recebeu o mesmo painel, com os textos que já tinha.

- ![Cadastro, antes e depois](comparacao-cadastro.jpg)

No computador, símbolo, geometria e posição são iguais aos do login, conferidos pelo teste. A lista "Como começar"
fica embaixo; as frases e os botões sobem para dar lugar. O símbolo mantém os 4,8 s, e o botão único do monograma deu
lugar ao par pausar e reiniciar. A recuperação de senha não mudou.
