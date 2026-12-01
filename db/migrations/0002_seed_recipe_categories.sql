BEGIN;

INSERT INTO categories (name, slug)
VALUES
  ('Breakfast', 'breakfast'),
  ('Lunch', 'lunch'),
  ('Dinner', 'dinner'),
  ('Snacks', 'snacks'),
  ('Desserts', 'desserts'),
  ('Drinks', 'drinks'),
  ('Other', 'other')
ON CONFLICT (slug) DO NOTHING;

COMMIT;
