# 0067 — Busca entre lojas, comércio por assistente e mudanças aprovadas

Situação: implementado e desligado. Nada disto está em serviço.

## Decisão

| O que | Chave | Depende de |
|---|---|---|
| Adesão da loja e busca em `/encontre` e `/api/v1/public/discover` | `MC_FEATURE_DISCOVER=on` | — |
| Ferramentas públicas em `/mcp/commerce`, link e revisão da cotação | `MC_FEATURE_COMMERCE=on` | `DISCOVER` |
| Mudanças por assistente | `MC_FEATURE_MCP_WRITE=on` | `MCP` |
| Alertas por assistente | `MC_FEATURE_MCP_ALERTS=on` | `MCP` |

- Cada conexão de assistente tem uma finalidade (gestão, atendimento, produção) que limita os escopos.
- Aderir à busca é uma escolha separada de publicar a vitrine. Nada do cadastro é copiado: o índice guarda só um
  identificador público, a cidade e a UF, e cada resultado é lido da loja na hora. Sair, ser retirada ou ficar
  indisponível tem efeito na busca seguinte.
- Há uma só ordenação, usada pela página, pela API e pelas ferramentas, explicada a quem busca. Plano, custo e venda
  não entram nela.
- Uma mudança é preparada (prévia e versão do que ela depende), aprovada pela pessoa da conexão numa página do sistema
  com a senha, e executada uma vez. Vale 10 minutos.
- Cardápio e preço mudam só no rascunho. Pedido segue as regras do painel e nenhuma mensagem é enviada. Presente só é
  confirmado no painel. Estorno é sempre recusado: não há pagamento no sistema.
- A cotação guarda IDs e quantidades por 30 minutos, sem dado pessoal, não reserva nem cobra. A revisão recalcula
  preço e data. Texto livre é preenchido pela pessoa na loja.
- Acompanhar pedido não é oferecido: exige cliente com identidade verificada.

## Contratos para quem estender a busca (vitrine central)

Em `backend/internal/discover`: `Shop` e `Product` são a única visão pública de uma loja; `Search(ctx, pool, Query,
now)` é a única forma de listar lojas; `Open(ctx, pool, publicID, fn)` abre uma loja elegível em transação de leitura.
Favoritos, página central por produto e métricas devem usar estes três, com o identificador público `lj_...`.

## Limites assumidos

- A busca é por cidade. Entrega a partir de cidade vizinha não aparece.
- Cada busca lê até 200 lojas da cidade, uma a uma; acima disso o resultado é marcado como parcial. Medir antes de
  ligar numa cidade densa, e só então criar uma projeção.
- Não há papel de banco separado para a leitura pública: a separação é por RLS e pela forma das respostas.
- Tempo de resposta da loja não entra na ordenação: não é medido.
- Não há registro de buscas nem de buscas sem oferta.
- Os itens de uma cotação ficam na aba do navegador. Se a pessoa se identificar em outra aba (link recebido por
  mensagem), monta o pedido de novo.

## Endereços reservados

Lojas novas não podem usar `mcp`, `oauth` e `encontre`. Uma loja que já use um deles teria a página encoberta pela
rota, mesmo com a chave desligada. Antes de publicar esta versão, com as variáveis do ambiente carregadas:

```sh
ferramentas reserved-addresses   # sai com erro e lista as lojas, se houver
```

A mesma consulta em SQL, com um papel que leia `tenant`:

```sql
SELECT slug, display_name FROM tenant WHERE slug IN ('mcp', 'oauth', 'encontre')
UNION ALL
SELECT o.slug, t.display_name FROM tenant_old_slug o JOIN tenant t ON t.id = o.tenant_id
 WHERE o.slug IN ('mcp', 'oauth', 'encontre');
```
