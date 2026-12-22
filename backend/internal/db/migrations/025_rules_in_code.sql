-- As regras de negócio saem do banco e vão para o código Go (decisão 0028). O banco guarda
-- dados, isolamento por loja (RLS), permissões e as travas de imutabilidade.
--
-- Quem escrevia por funções agora escreve direto, no papel mc_platform: sem login, que a API
-- assume (SET LOCAL ROLE) só nas operações da plataforma. O papel da loja (mc_app) continua
-- sem escrever em loja, usuário, cobrança, modelo nem molde.

DROP FUNCTION IF EXISTS signup_shop(text, text, text, text, text, text);
DROP FUNCTION admin_set_shop_status(uuid, text);
DROP FUNCTION admin_record_payment(uuid, bigint, integer, text, uuid);
DROP FUNCTION admin_save_template(text, text, text, text, integer, boolean, jsonb, integer, uuid);
DROP FUNCTION admin_save_default(text, jsonb);

-- O total por dia passa a ser somado pelo código do pedido.
DROP TRIGGER customer_order_daily ON customer_order;
DROP FUNCTION shop_daily_track();

GRANT SELECT, INSERT ON tenant, app_user, membership, store_profile, chat_menu TO mc_platform;
GRANT UPDATE (status) ON tenant TO mc_platform;
GRANT SELECT, INSERT ON subscription TO mc_platform;
GRANT SELECT, INSERT ON payment TO mc_platform;
GRANT SELECT, INSERT, UPDATE ON shop_daily TO mc_platform;
GRANT SELECT, INSERT, UPDATE ON product_template TO mc_platform;
GRANT SELECT, INSERT ON product_template_version TO mc_platform;
GRANT SELECT, INSERT, UPDATE ON platform_default TO mc_platform;
GRANT EXECUTE ON FUNCTION sp_today(), current_tenant_id() TO mc_platform;
