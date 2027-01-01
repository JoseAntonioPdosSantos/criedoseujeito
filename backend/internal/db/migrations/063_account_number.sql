-- A person changes the number of their account (decision 0060): the links of the shops follow, so the history stays
-- theirs and whoever gets the old number inherits nothing.

-- A link that was joined into another one of the same shop stays as an empty row, which the shop does not list.
ALTER TABLE customer_link ADD COLUMN merged_into uuid;

-- The only reason the application moves an order or a picture from one link to another: the same person had two
-- links in a shop. The key of a submission goes along only so the two cannot collide.
GRANT UPDATE (link_id, idempotency_key) ON customer_order TO mc_app;
GRANT UPDATE (link_id) ON order_photo TO mc_app;

ALTER TABLE contact_challenge DROP CONSTRAINT contact_challenge_purpose_check;
ALTER TABLE contact_challenge ADD CONSTRAINT contact_challenge_purpose_check
  CHECK (purpose IN ('STAFF_PHONE', 'REVIEW', 'DELIVERY', 'NUMBER'));
