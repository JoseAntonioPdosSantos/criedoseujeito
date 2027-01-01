-- Decision of the owner (0058): an invitation to give a present and the permission it turns into last until they
-- are cancelled. An invitation is still used once. The columns stay, empty, so that the version before this one
-- still runs over the database: it treats an empty limit as ended, and so serves nothing.

-- What had already ended by the old limit does not come back to life.
UPDATE gift_invite SET revoked_at = expires_at WHERE used_at IS NULL AND revoked_at IS NULL AND expires_at <= now();
UPDATE gift_grant SET revoked_at = expires_at WHERE revoked_at IS NULL AND expires_at <= now();

ALTER TABLE gift_invite ALTER COLUMN expires_at DROP NOT NULL;
ALTER TABLE gift_grant ALTER COLUMN expires_at DROP NOT NULL;

UPDATE gift_invite SET expires_at = NULL WHERE used_at IS NULL AND revoked_at IS NULL;
UPDATE gift_grant SET expires_at = NULL WHERE revoked_at IS NULL;
