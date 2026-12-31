# 0052 — Um painel de marca para os dois acessos

## Contexto

O acesso da loja e o da administração tinham painéis diferentes: um com o monograma no centro, outro com a
composição geométrica. O modelo aprovado pede o mesmo painel nos dois, mudando só a mensagem.

## Decisão

- Um componente em `packages/comum` (`painel-marca.js` e `painel-marca.css`):
  `<aside class="marca-painel" data-painel="establishment|administration">`. O ambiente escolhe apenas o texto e a
  chave que faz o símbolo montar uma vez por sessão.
- A composição geométrica saiu de `acesso-admin.css` sem mudar faces nem quadros. O símbolo é o mesmo
  `cs-monograma`, com o atributo `mark`, que recorta o desenho para servir de logotipo.
- Um par de botões (pausar e reiniciar) comanda as duas animações; o botão próprio do monograma não aparece aqui.
- As duas telas usam as mesmas colunas e o mesmo ponto de quebra (900 px). Abaixo dele, o formulário vem primeiro e
  o painel depois. Na administração isso substitui a faixa que ficava acima do formulário.
- Cadastro e recuperação de senha continuam com o painel anterior.

## Consequências

- As regras da composição valem só dentro do palco (`.stage`): o símbolo também tem elementos `.piece`, e um
  seletor mais largo mudava a animação dele. O teste `login-visual.spec.mjs` cobre isso.
- Quem mudar o painel muda os dois acessos.
