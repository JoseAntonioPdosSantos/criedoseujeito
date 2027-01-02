# 0080 — Vitrine central de produtos e lojas

Situação: implementado e desligado. Nada disto está em serviço. Estende a [0067](0067-busca-entre-lojas-comercio-e-mudancas-por-assistente.md).

## Decisão

| O que | Como |
|---|---|
| Onde | A própria `/encontre`, sob `MC_FEATURE_DISCOVER=on`. Não há outro aplicativo, catálogo, índice ou ordenação |
| Produtos e lojas | `discover.Browse` é a visão da página sobre a mesma ordenação de `discover.Search` (usada pela API e pelas ferramentas). Na visão de produtos as lojas entram nessa ordem, um produto de cada por vez, na ordem do cardápio |
| Sem cidade | A página abre e busca em todas as cidades (até 200 lojas por busca, marcado como parcial acima disso). A API e as ferramentas continuam exigindo a cidade |
| Filtros | Texto, categoria, cidade, UF, bairro, data, retirada ou entrega, valor máximo, preço sob consulta, personalizável e alergênicos declarados a evitar. Só o que os dados sustentam |
| Categorias | As dos produtos que aparecem com os outros filtros, com a foto de um deles. Nunca uma categoria vazia |
| Script | A página funciona sem ele. O script recolhe os filtros no celular e usa os favoritos da conta |
| Favoritos | Os da [0068](0068-espaco-pessoal.md): conta com e-mail confirmado ([0063](0063-conta-com-email-e-senha.md)), autorização "Guardar meu espaço" e `MC_FEATURE_PERSONAL=on`. Sem a chave, o botão não existe. Buscar não pede conta |
| Ir para a loja | `/{loja}?produto={id}`: a vitrine da loja trata como um toque no produto. Com sessão, abre o configurador; sem sessão, segue a entrada que a loja já tem |
| Identificar-se em outra aba | A escolha (só o id do produto) ou a cotação (ids e quantidades) fica no `localStorage`, por loja, por 30 minutos, e é lida uma vez pela página do link |

## O que o desenho de referência tem e ficou de fora

| Item | Motivo |
|---|---|
| Ordenar por preço ou por nota | Há uma só ordenação, explicada na página. Outra seria uma segunda regra para o mesmo resultado |
| "Próximos 2 dias", "na próxima semana" | O dado é a data: o filtro pede o dia e consulta a agenda de cada loja |
| Faixas fixas de preço | O valor máximo é digitado; o preço publicado é o base ou por quilo |
| Localização do aparelho e distância | Não se lê a posição de quem busca. A API segue aceitando `lat` e `lon` |
| Diálogo de detalhe do produto | Os detalhes abrem no próprio cartão; não há página de produto nova |
| "Preparar uma surpresa" (presente e alergias) | Depende de funções desligadas e de portões sem aprovação; não se oferece proteção que não está ativa |
| Lista de favoritos na própria página | A lista é a de "Meu Espaço" |
| Categorias e fotos de demonstração | São os dados das lojas |

## Segurança e privacidade

- A leitura continua loja a loja, com RLS, no momento: sair da busca, ser retirada ou despublicar vale na busca seguinte,
  para produtos, lojas, categorias e favoritos.
- CSP da página: `default-src 'none'`, com estilo, script, imagem, fonte e conexão só do próprio endereço. Nada em linha.
- Nada do leitor é guardado. A contagem da [0074](0074-demanda-agregada.md) só acontece com cidade informada e nunca com
  filtro de alergênico.
- Sem comissão, posição paga, pagamento, carrinho entre lojas ou dado de saúde.

## Limites assumidos

- Sem cidade, a busca lê todas as lojas participantes, até 200, a cada acesso. Medir antes de ligar com muitas lojas; se
  preciso, criar uma projeção pública, sem mudar o contrato de `Search` e `Browse`.
- Tudo é lido e ordenado a cada página: o cursor é uma posição e pode repetir ou pular um item se uma loja entrar ou sair
  entre duas páginas.
- A escolha não passa para outro aparelho nem para o navegador interno de outro aplicativo.
- Num aparelho compartilhado, quem abrir um link da mesma loja em até 30 minutos vê o produto escolhido antes.
- Sem o WhatsApp da loja conectado, a vitrine não abre o pedido sozinha: a pessoa usa o botão da loja.

## Reversão

Desligar `MC_FEATURE_DISCOVER` tira a página. Não há migração.
