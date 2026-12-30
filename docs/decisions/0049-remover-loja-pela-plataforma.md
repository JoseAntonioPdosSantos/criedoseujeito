# 0049 — A plataforma também remove uma loja

Data: 2026-12-30. Situação: aceita.

## Contexto

Só quem era dona podia excluir a loja (0047). Na administração existia apenas suspender, o que não resolve uma loja
criada por engano.

## Decisão

Um administrador com perfil `ADMIN` remove uma loja de duas formas:

| Forma | Efeito | Exigências |
|---|---|---|
| Com prazo | sai do ar na hora; apagada depois do prazo de desistência da política; pode cancelar | motivo, nome da loja, senha |
| Imediata | sai do ar na hora; apagada na próxima passada do worker (até 1 minuto); sem volta | o mesmo, mais empresa já suspensa e aceite da perda |

O que é apagado e o que fica é o mesmo da 0047, pelo mesmo worker e pelo mesmo papel `mc_eraser`: a API só registra o
pedido (`deletion_by_platform`). Vale para loja tirada do ar pela central. Quem é dona não cancela nem muda uma remoção
pedida pela plataforma. Fica na auditoria da loja e na da central, com o motivo.

## Limites

- A conta de acesso de quem era dona continua, então o e-mail segue cadastrado, e o "Cadastrar empresa" da administração o recusa.
  O endereço antigo continua reservado.
- Cópias de segurança anteriores mantêm os dados até expirarem.
