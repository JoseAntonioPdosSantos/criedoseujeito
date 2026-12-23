# 0040 — A loja só é criada depois de confirmar o e-mail

Estado: **implementada e desligada**. Data: 2026-12-23.

Por decisão do produto, a confirmação fica para o futuro: o cadastro abre a loja na hora. Para ligar, use
`MC_SIGNUP_CONFIRM_EMAIL=on` junto com o SMTP. A validação do nome e do e-mail vale sempre.

## Decisão

- O cadastro público não cria nada: guarda o pedido (`signup_pending`, só com hashes) e envia um código de 6 números ao
  e-mail. A loja nasce quando o código volta, junto com a senha do pedido.
- O código vale 15 minutos e 5 tentativas; outro só depois de 1 minuto.
- O nome da loja começa por letra ou número, tem uma letra e pelo menos duas letras ou números. O e-mail precisa de um
  domínio com terminação.
- O envio é por SMTP com TLS (`MC_SMTP_URL`, `MC_MAIL_FROM`). **Com a confirmação ligada e sem isso, o cadastro público fica indisponível.** Em
  desenvolvimento e testes, `MC_MAIL_DIR` grava cada mensagem num arquivo.

Lojas criadas pela administração ou pela linha de comando não passam por essa confirmação.

Rollback da 044:

```sql
DROP TABLE signup_pending;
DELETE FROM schema_migration WHERE name = 'migrations/044_signup_pending.sql';
```
