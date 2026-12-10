# 0006 — Pedido e agenda, na forma mais simples que não vende a mesma vaga duas vezes

2026-12-08 · Aceita. Simplifica `discovery/08` §5 e `discovery/09` §5–8, que continuam como referência.

## Decisão

- A agenda é um documento por loja: pontos de produção por dia da semana, horários, datas
  fechadas, horizonte e prazo de resposta. **Sem agenda salva, a loja não recebe pedidos.**
- A ocupação de um dia é a soma dos pontos dos pedidos confirmados e dos enviados dentro do
  prazo. Não há contadores nem tabela de reservas; o prazo vencido libera a vaga sozinho.
- O envio trava o dia da loja (`pg_advisory_xact_lock`) antes de somar. A trava do link impede
  que um toque duplo gere dois pedidos, junto com a chave de idempotência.
- Não há cotação gravada: o servidor recalcula no envio e recusa se o valor ou a versão do
  catálogo forem outros dos que o cliente viu.
- O pedido guarda um retrato imutável (garantido por gatilho no banco) sem dados pessoais;
  nome, telefone, endereço, frase e observações ficam em tabela separada.
- Avisos pelo WhatsApp são tentados logo depois de gravar. Se não saírem, o pedido vale e o
  painel oferece enviar à mão.

## Premissas a confirmar com a confeiteira

- A vaga é contada **no dia da entrega**, não nos dias de preparo.
- Não há pedido para o mesmo dia.
- Os mesmos horários valem para todos os dias, para retirada e entrega.
- Até 3 pedidos aguardando resposta por link. **Desligado durante os testes**: sem limite por
  padrão; para ligar, defina `MC_MAX_WAITING=3` antes de iniciar o servidor (0 ou vazio = sem limite).
- Fuso de Brasília.

## Ficou para depois (fotos de referência: ver 0007)

Proposta de alteração com aceite, estados de produção, peso final, fila de
reenvio de avisos, retenção e eliminação de dados pessoais (feitas na decisão 0008).
