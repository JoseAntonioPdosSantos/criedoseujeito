# 0044 — A dona corrige o nome e o endereço da loja

Data: 2026-12-24. Situação: aceita.

## Contexto

Um erro de digitação no cadastro ficava para sempre: o endereço (`/minha-loja`) não mudava e o nome de cadastro não
tinha campo no painel.

## Decisão

A dona muda os dois em **Minha empresa**.

- **Antes de a loja se comprometer, a mudança é livre** e o endereço antigo é liberado.
- A loja se compromete quando é **publicada**, quando um **link é gerado para um cliente** ou quando recebe o
  **primeiro pedido**. A prévia da própria loja não conta. A marca (`tenant.committed_at`) é gravada pelo banco e
  não se apaga.
- **Depois disso, uma mudança a cada 30 dias** (nome, endereço ou os dois juntos). A primeira é imediata.
- O endereço antigo de uma loja comprometida **redireciona** (307) para o novo, na página pública e no app do
  cliente, e fica **reservado**: ninguém mais o usa, nem em cadastro. A loja pode voltar a ele.
- O nome novo vai também para o tema quando o tema só repetia o antigo; um nome diferente escolhido lá permanece.
- Loja bloqueada não muda nome nem endereço.
- Só o responsável pela loja faz a mudança; atendimento e produção não.

## Consequências

- Links já enviados e QR codes impressos continuam funcionando.
- Uma página que estava aberta no momento da troca precisa ser recarregada.
- Lojas já publicadas ou com links antes desta mudança contam como comprometidas: podem corrigir já, e depois a
  cada 30 dias.
- Um endereço divulgado à mão antes de publicar não é rastreável; a página ainda não abria para clientes.
- O prazo de 30 dias é fixo no código (`tenant.ChangeInterval`).
