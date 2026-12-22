-- Importação por agente externo (decisão 0037): de onde o agente tirou cada produto (o endereço do post, em geral).
-- É só texto de auditoria: o servidor nunca o busca. Aditiva.
ALTER TABLE import_item ADD COLUMN source text NOT NULL DEFAULT '' CHECK (char_length(source) <= 500);
