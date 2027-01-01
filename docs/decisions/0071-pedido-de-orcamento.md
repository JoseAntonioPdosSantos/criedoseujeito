# 0071 — Pedido de orçamento entre lojas

Situação: implementado e desligado (`MC_FEATURE_RFQ=on`; depende da busca da 0067 ligada e da loja listada).

## Decisão

- A pessoa (sessão completa) guarda rascunho e publica. Sem nome, contato, endereço nem saúde: o texto é barrado na
  entrada e a plataforma pode reter (`ferramentas rfq-hold`).
- Só a loja que aderiu e está listada vê, e só da sua cidade e do que faz. Uma proposta por loja.
- Limites: 3 abertos, 5 publicações por dia, 10 rascunhos, 8 propostas, 7 dias.
- Contato (nome e telefone) vai só à proposta aceita, com autorização marcada. Apagado se a loja recusar ou 30 dias
  depois da data pedida.
- Nenhum pedido, reserva, pagamento ou comissão. A encomenda é combinada e registrada pelo caminho de sempre.
- Assistente: `rfq_listar_oportunidades` e `rfq_preparar_proposta` (loja, com aprovação);
  `commerce_solicitar_orcamento` monta a prévia e o endereço para publicar na conta, sem guardar nada.

## Não feito

- `rfq_aceitar_proposta` por assistente (não há OAuth de cliente), imagem de referência, CMV e margem na prévia da
  proposta, aviso por mensagem de proposta nova, fila de moderação na plataforma, link no menu do painel.
