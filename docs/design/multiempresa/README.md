# Multiempresa: protótipo e evidências

`prototipo/` é o protótipo do kit, usado como referência visual (abra `index.html`). Ele não é o código do produto e
os dados são inventados.

`antes/` são telas da `main` antes da mudança; `depois/`, as telas entregues, geradas por
`e2e/specs/empresas.spec.mjs` (`SHOTS_DEPOIS=pasta sh e2e/run.sh empresas`), só com contas fictícias.

## O que a entrega faz diferente do protótipo

- O seletor mostra a identidade da loja acima dele (marca da própria loja), não o logo da plataforma, como o painel
  já fazia.
- A busca no seletor aparece a partir de sete lojas.
- O grupo por empresa só ganha título quando há mais de uma empresa.
- Os itens da lista mostram unidade e cidade; o estado da loja fica em "Minhas empresas".
