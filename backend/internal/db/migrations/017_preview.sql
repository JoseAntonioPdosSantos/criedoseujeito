-- The shop's own link to see its page as a customer would: it shows the draft
-- menu and sends nothing.
ALTER TABLE customer_link ADD COLUMN preview boolean NOT NULL DEFAULT false;
