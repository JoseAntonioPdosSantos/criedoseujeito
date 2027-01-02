# 0052 — Um painel de marca para os acessos e o cadastro

## Contexto

O acesso da loja e o da administração tinham painéis diferentes: um com o monograma no centro, outro com a
composição geométrica. O modelo aprovado pede o mesmo painel nos dois, mudando só a mensagem.

## Decisão

- Um componente em `packages/comum` (`painel-marca.js` e `painel-marca.css`):
  `<aside class="marca-painel" data-painel="establishment|administration">`. O ambiente escolhe apenas o texto e a
  chave que faz o símbolo montar uma vez por sessão.
- A composição geométrica saiu de `acesso-admin.css` sem mudar faces nem quadros. O símbolo é o mesmo
  `cs-monograma`, com o atributo `mark`, que recorta o desenho para servir de logotipo.
- Não há botões de animação, aqui nem no monograma sozinho: símbolo e escultura montam uma vez e param. A escultura
  leva 5,7 s, com o último movimento antes dos 5 s, o limite em que a WCAG 2.2.2 passaria a pedir um botão de pausa.
  Antes havia um par pausar/reiniciar, e a escultura continuava flutuando.
- As duas telas usam as mesmas colunas e o mesmo ponto de quebra (900 px). Abaixo dele, o formulário vem primeiro e
  o painel depois. Na administração isso substitui a faixa que ficava acima do formulário.
- O cadastro (`data-painel="signup"`) usa o mesmo painel, com as frases dele e a lista "Como começar" embaixo, que
  continua escrita na página. O símbolo mantém os 4,8 s e toca a cada visita. Como o formulário é mais longo que a
  tela, no computador o painel acompanha a rolagem.
- A recuperação de senha continua com o painel anterior.

## Consequências

- As regras da composição valem só dentro do palco (`.stage`): o símbolo também tem elementos `.piece`, e um
  seletor mais largo mudava a animação dele. O teste `login-visual.spec.mjs` cobre isso.
- Quem mudar o painel muda os dois acessos e o cadastro.
