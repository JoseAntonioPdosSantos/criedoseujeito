-- Uma loja pode ter de zero a várias conexões de WhatsApp. Cada linha de chat_device passa a ser uma
-- conexão, com id próprio e um nome dado pela loja; a chave deixa de ser a loja. O número (phone) e
-- o aparelho (jid) continuam únicos: o mesmo número não atende duas lojas, nem duas vezes a mesma.
ALTER TABLE chat_device DROP CONSTRAINT chat_device_pkey;
ALTER TABLE chat_device ADD COLUMN id uuid NOT NULL DEFAULT gen_random_uuid();
ALTER TABLE chat_device ADD COLUMN label text NOT NULL DEFAULT '' CHECK (char_length(label) <= 40);
ALTER TABLE chat_device ADD COLUMN created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE chat_device ADD PRIMARY KEY (id);
CREATE INDEX chat_device_tenant ON chat_device (tenant_id, created_at);
