-- Como a loja atende: retirada ou entrega, horários e pagamento. Texto curto
-- que a confeiteira escreve e a vitrine mostra.
ALTER TABLE store_profile
  ADD COLUMN pickup_note  text NOT NULL DEFAULT '' CHECK (length(pickup_note)  <= 300),
  ADD COLUMN hours_note   text NOT NULL DEFAULT '' CHECK (length(hours_note)   <= 300),
  ADD COLUMN payment_note text NOT NULL DEFAULT '' CHECK (length(payment_note) <= 300);
