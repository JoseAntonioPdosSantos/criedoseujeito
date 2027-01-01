-- O monitor diário lê, no papel da plataforma, se foi desligado na hora (decisão 0069). Sem esta leitura a conferência
-- do dia falhava por permissão e o monitor nunca rodava. Só acrescenta.
GRANT SELECT ON platform_switch TO mc_platform;
