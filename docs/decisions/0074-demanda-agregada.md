# 0074 — Demanda agregada da cidade

Situação: implementado e desligado (`MC_FEATURE_INTELLIGENCE=on`; as buscas dependem da busca da 0067).

## O que é contado

- Busca pública (página e API, primeira página): dia, cidade que já tem loja listada, categoria de um vocabulário
  fixo, faixa do orçamento e se houve resultado. Nenhum texto digitado, endereço ou pessoa.
- A mesma busca do mesmo endereço no dia conta uma vez (HMAC), com teto por endereço. Robôs por `User-Agent` e busca
  com restrição alimentar (dado de saúde) não contam.
- Encomendas confirmadas só das lojas listadas que aceitaram participar (`/painel/mercado`).

## O que é publicado

- Só meses fechados, compilados uma vez; os sinais são apagados. Repetir ou variar a consulta não muda a resposta.
- Célula com 30 ocorrências ou mais e 5 empresas independentes na cidade (lojas da mesma empresa contam uma vez); nas
  encomendas, as 5 precisam ter pedidos e nenhuma passar da metade.
- Sem totais. Valores arredondados para baixo em dezenas. "Sem oferta" só aparece se não sobrar, entre as buscas
  publicadas, um grupo menor que 30 que teve resultado.
- Ausência é "amostra insuficiente", nunca zero.

## Acesso

Dona, plano com a função (`intelligence`; não nomeada não restringe), exportação só com `export` no plano, limites de
consulta e de exportação. Assistentes: `intelligence_demanda_regional`, `intelligence_buscas_sem_oferta`,
`intelligence_tendencias`, as mesmas células.

## Limites conhecidos e não feito

- Os mínimos são proposta: calibrar com volume real e revisão de privacidade antes de ligar.
- Buscas de assistentes e do comércio não são contadas; robô que finge ser navegador conta (até o teto).
- Sem funil, atribuição, gráfico, visão de administração ou métrica de escassez. Sem venda de relatório.
