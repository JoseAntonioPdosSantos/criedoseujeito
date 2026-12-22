-- Importação por agente externo (decisão 0037), entrega C: o tema que um agente propõe nasce como RASCUNHO da
-- biblioteca global e traz a origem, para a administração revisar. Aditiva: os temas que existem ficam com origem nula.
-- origin_tenant_id e origin_key_id não têm chave estrangeira de propósito: a loja ou a chave podem sair sem levar o tema.
ALTER TABLE theme_template
  ADD COLUMN origin text CHECK (origin IS NULL OR origin = 'import'),
  ADD COLUMN origin_tenant_id uuid,
  ADD COLUMN origin_key_id uuid,
  ADD CONSTRAINT theme_template_origin_whole CHECK ((origin IS NULL) = (origin_tenant_id IS NULL AND origin_key_id IS NULL));

-- Os limites de criação e a fila de revisão consultam só o que veio de importação.
CREATE INDEX theme_template_import ON theme_template (created_at DESC) WHERE origin = 'import';
