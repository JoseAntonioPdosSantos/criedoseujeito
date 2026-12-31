# 0055 — Adequação no downgrade, Pix com comprovante, link de teste e comparação de planos

Data: 2026-12-31. Estado: aceita.

## Downgrade

- O pedido de um plano menor, feito pela própria loja, só é aceito quando ela cabe nele. A
  cotação devolve a lista do que ajustar (`todo`) e o pedido responde `NOT_FITTING`. A tela
  mostra a lista, com um botão para resolver cada item.
- **Cancelar a assinatura paga é sempre aceito.** O que passar do limite não é apagado, só
  deixa de crescer.
- Sem resposta do serviço de WhatsApp, um plano que reduz conexões espera.
- A conferência é feita no pedido. Uma loja que volte a crescer até o fim do período muda de
  plano assim mesmo, com o excedente preservado e sem poder ampliar.
- Corrige o 0054, que dizia que a regra do 0050 valia para o pedido da loja: valia só para a
  troca imediata feita pelo administrador.

## Pix com comprovante

- A plataforma informa a chave e o nome de quem recebe (Contratos → Regras comerciais). Sem
  chave, não há envio. O plano pago continua exigindo "contratar plano pago pelo painel".
- **O envio libera o acesso na hora** (decisão do proprietário: confiar na cliente). A
  cobrança continua em aberto até a plataforma decidir, em Contratos → Visão geral:
  confirmar; avisar um problema (a loja é informada e mantém o acesso); ou bloquear (limites
  do plano gratuito enquanto a cobrança estiver aberta). "Registrar pagamento" também confirma.
- Um segundo comprovante da mesma cobrança não soma prazo. Depois de um bloqueio, a loja não
  envia outro pelo painel.
- O arquivo (PDF, JPEG, PNG ou WebP, até 5 MB) fica no banco. Imagem é regravada; PDF é
  guardado como veio e só sai como download para o administrador. A loja não o lê de volta.
  Sai com a exclusão da loja (migração 054).

Riscos aceitos: um comprovante falso dá acesso até a conferência; a plataforma precisa olhar a
fila (não há prazo automático).

## Link de teste e pedido simulado

- O endereço `/<loja>#teste=<segredo>` mostra a vitrine ainda privada **só para olhar**: não
  envia código, não pede, não avalia nem reclama. Vale 1, 7 ou 30 dias; há um por loja; criar
  outro ou cancelar derruba o anterior. Só o resumo SHA-256 é guardado (migração 055).
- O segredo vai depois do `#`, é trocado por um cookie restrito àquela loja e sai da barra de
  endereço. Loja bloqueada, desativada ou em exclusão não abre.
- O pedido simulado já existia em "Ver como cliente": o pedido passa pelas mesmas regras e é
  desfeito, sem ocupar a agenda nem enviar mensagem.

## Planos

- "Meu plano" tem uma tabela de comparação, montada com as mesmas ofertas dos cartões.
- Com `choosePlanAtSignup` ligado, a loja adicional também passa pela escolha.

## O que continua fora

Provedor de pagamento; permissão e limite de WhatsApp por modalidade (espera a API oficial);
prazo automático para comprovante não conferido; configurador pelo link de teste.

## Retorno

As migrações 054 e 055 só criam tabelas; a versão anterior as ignora. Um acesso já liberado
por comprovante continua como está.
