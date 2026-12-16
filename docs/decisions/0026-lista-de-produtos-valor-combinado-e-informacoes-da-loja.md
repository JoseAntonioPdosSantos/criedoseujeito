# 0026 — Lista de produtos, valor combinado e informações da loja

Status: aceita (2026-12-16)

Contexto: ao cadastrar o Primeiro Pedaço CG (28 produtos com fotos reais) apareceram gargalos.

## Decisões

- **Nomes repetidos são recusados** ao salvar o rascunho: produto, grupo, etapa e opção com o mesmo nome (sem diferenciar caixa, acento, espaço ou pontuação). Nome só com pontuação, com quebra de linha ou com caractere nulo também. Categorias escritas de formas diferentes viram uma só (vale a primeira grafia).
- **Limites:** até 100 produtos por loja (era 30) e 120 fotos de produto (era 80). Galeria/portfólio fica fora do escopo por ora.
- **Valor combinado** (`priceOnRequest` no produto): o produto é publicado sem preço, a vitrine mostra "Valor combinado no pedido" e a estimativa traz a linha "Valor combinado com a confeiteira" (parcial). Não vale junto com preço base. Substitui o truque de preço base 0 com opção "sob consulta".
- **Informações da loja** (migração 023): `pickup`, `hours`, `payment` (até 300 letras cada), editadas no painel (Apresentação da loja) e mostradas no rodapé da vitrine.
- **Painel, lista de produtos:** foto da loja no lugar do desenho, busca por nome, filtro "só com pendências", **Duplicar** (cópia desligada, sem foto, nome novo) e **Conferir alergênicos** por produto: lista o que cada opção leva e só marca como revisado com a confirmação explícita de quem conferiu.
- `MC_SIGNUP_IP_LIMIT` (mínimo 10) eleva o limite de cadastros por endereço nos testes de navegador, como `MC_LOGIN_IP_LIMIT`.

## Fora do escopo
Etapas compartilhadas entre produtos (hoje "Duplicar" cobre a repetição) e galeria de fotos.
