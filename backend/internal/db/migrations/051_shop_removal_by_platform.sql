-- The platform may remove a shop too (decision 0049). The same deletion of 0047 happens; this says who asked, so that
-- the owner cannot give it up and a shop taken down does not escape it.
ALTER TABLE tenant ADD COLUMN deletion_by_platform boolean NOT NULL DEFAULT false;
GRANT UPDATE (deletion_by_platform) ON tenant TO mc_app;
