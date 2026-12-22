-- How many orders of one customer may wait for the shop's answer at the same
-- time. Chosen by the shop for each customer; 0 means no limit.
ALTER TABLE customer_link ADD COLUMN max_waiting integer NOT NULL DEFAULT 0 CHECK (max_waiting BETWEEN 0 AND 50);
