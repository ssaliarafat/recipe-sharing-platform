BEGIN;

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  slug TEXT NOT NULL UNIQUE CHECK (btrim(slug) <> '')
);

CREATE TABLE recipes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL CHECK (btrim(author_name) <> ''),
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  description TEXT NOT NULL CHECK (btrim(description) <> ''),
  category_id UUID NOT NULL REFERENCES categories (id),
  cooking_time_minutes INTEGER NOT NULL CHECK (cooking_time_minutes > 0),
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'published')),
  image_url TEXT CHECK (image_url IS NULL OR btrim(image_url) <> ''),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE recipe_ingredients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
  ingredient_text TEXT NOT NULL CHECK (btrim(ingredient_text) <> ''),
  position INTEGER NOT NULL CHECK (position > 0),
  UNIQUE (recipe_id, position)
);

CREATE TABLE recipe_instructions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id UUID NOT NULL REFERENCES recipes (id) ON DELETE CASCADE,
  instruction_text TEXT NOT NULL CHECK (btrim(instruction_text) <> ''),
  position INTEGER NOT NULL CHECK (position > 0),
  UNIQUE (recipe_id, position)
);

CREATE INDEX recipes_status_created_at_idx
  ON recipes (status, created_at DESC);

CREATE INDEX recipes_category_id_idx
  ON recipes (category_id);

CREATE FUNCTION set_recipe_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

CREATE TRIGGER recipes_set_updated_at
BEFORE UPDATE ON recipes
FOR EACH ROW
EXECUTE FUNCTION set_recipe_updated_at();

COMMIT;
