BEGIN;

ALTER TABLE recipes
  ADD COLUMN submitted_by_user_id UUID REFERENCES users (id);

CREATE INDEX recipes_submitted_by_user_id_idx
  ON recipes (submitted_by_user_id);

ALTER TABLE recipes
  DROP CONSTRAINT recipes_status_check;

UPDATE recipes
SET status = 'pending'
WHERE status = 'draft';

ALTER TABLE recipes
  ALTER COLUMN status SET DEFAULT 'pending';

ALTER TABLE recipes
  ADD CONSTRAINT recipes_status_check
  CHECK (status IN ('pending', 'published'));

COMMIT;
