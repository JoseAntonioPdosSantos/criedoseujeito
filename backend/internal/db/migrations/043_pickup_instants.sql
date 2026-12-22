-- A retirada como instantes (decisão 0039, parte 2). day e time_window continuam: são o dia e o período no
-- calendário da loja, que contam a capacidade. pickup_start e pickup_end dizem o momento, para mostrar no fuso de
-- cada pessoa. A pronta entrega só tem fim ("até 18:00"). Aditiva.
ALTER TABLE customer_order ADD COLUMN pickup_start timestamptz;
ALTER TABLE customer_order ADD COLUMN pickup_end timestamptz;
ALTER TABLE customer_order ADD COLUMN customer_timezone text NOT NULL DEFAULT '' CHECK (length(customer_timezone) <= 64);

-- Os pedidos já feitos estão no horário da loja. O dono do esquema também obedece ao RLS forçado: ele é solto só
-- para este preenchimento e volta a valer na mesma transação.
ALTER TABLE customer_order NO FORCE ROW LEVEL SECURITY;
UPDATE customer_order o SET
  pickup_start = CASE WHEN o.time_window ~ '^\d\d:\d\d-\d\d:\d\d$'
    THEN (o.day + substr(o.time_window, 1, 5)::time) AT TIME ZONE t.timezone END,
  pickup_end = CASE
    WHEN o.time_window ~ '^\d\d:\d\d-\d\d:\d\d$' THEN (o.day + substr(o.time_window, 7, 5)::time) AT TIME ZONE t.timezone
    WHEN o.time_window ~ '^até \d\d:\d\d$' THEN (o.day + right(o.time_window, 5)::time) AT TIME ZONE t.timezone END
FROM tenant t WHERE t.id = o.tenant_id;
ALTER TABLE customer_order FORCE ROW LEVEL SECURITY;

-- A dona escolhe o fuso da loja, que é o da agenda.
GRANT UPDATE (timezone) ON tenant TO mc_app;
