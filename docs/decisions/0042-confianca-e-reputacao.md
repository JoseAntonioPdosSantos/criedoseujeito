# 0042 — Publicação, confiança e reputação

## Contexto

Qualquer pessoa criava uma loja e ela já aparecia ao público. Não havia como saber quem vendia, o que o cliente recebeu,
nem um lugar para reclamar.

## Decisão

- **Conta e publicação são coisas separadas.** A loja nova nasce privada e a dona pede a publicação. Lojas que já
  existiam continuam publicadas, sem verificação inventada. `MC_PUBLICATION_GATE=off` desliga a exigência.
- **Monólito modular**, sem serviço, fila ou banco novo. Os eventos são uma tabela gravada na mesma transação do fato,
  processada pelo programa `worker`.
- **Regras determinísticas**, sem IA: duas notas internas de 0 a 100 (confiança e risco), versionadas e explicadas. O
  padrão é o modo sombra: a nota é registrada e não segura nem tira ninguém do ar. Quem decide é uma pessoa.
- **Três tipos de avaliação que não se misturam:** de produto e de loja ligadas a uma encomenda, e externa (só da loja,
  sempre rotulada).
- **A palavra da loja e a do cliente ficam separadas.** A loja declara a entrega; só o cliente confirma, e só a
  confirmação por e-mail ou celular conta como evidência.
- **Contatos e CPF** são cifrados ou guardados como marca (HMAC). Códigos de 6 dígitos valem 10 minutos, 5 tentativas.
- **Provedores externos são opcionais.** Sem eles o sistema funciona e diz o que não conseguiu conferir; nunca simula.

## Alternativas descartadas

- Exigir documento ou selfie de todos: atrito alto e dado sensível sem necessidade.
- Bloquear por nota, CNPJ novo ou CNAE diferente: sinais fracos, muitos falsos positivos.
- Fotos nas avaliações: opcionais na especificação; ficaram para depois pelo custo de moderação.

Detalhes em [docs/trust-safety/architecture.md](../trust-safety/architecture.md).
