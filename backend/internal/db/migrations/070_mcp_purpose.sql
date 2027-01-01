-- Finalidade de cada conexão de assistente (decisão 0067): o que a pessoa disse que o acesso serve, e que limita o
-- que ele pode. Só acrescenta; conexões de antes ficam com a gestão da loja, que não limita nada.
ALTER TABLE mcp_grant ADD COLUMN purpose text NOT NULL DEFAULT 'GESTAO' CHECK (purpose IN ('GESTAO', 'ATENDIMENTO', 'PRODUCAO'));
