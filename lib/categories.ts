import "server-only";
import { getDatabase } from "@/lib/db";
import { requireAdminUser } from "@/lib/authorization";

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

function validateCategory(name: string, slug: string): void {
  if (
    !name.trim() ||
    name.trim().length > 80 ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
  ) {
    throw new Error("Enter a category name and a valid URL slug.");
  }
}

export async function createCategoryAsAdmin(
  name: string,
  slug: string,
): Promise<boolean> {
  await requireAdminUser();
  const normalizedName = name.trim();
  const normalizedSlug = slug.trim().toLowerCase();
  validateCategory(normalizedName, normalizedSlug);

  const sql = getDatabase();
  const result: unknown = await sql`
    INSERT INTO categories (name, slug)
    VALUES (${normalizedName}, ${normalizedSlug})
    ON CONFLICT (slug) DO NOTHING
    RETURNING id
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid category result.");
  }

  return result.length === 1;
}

export async function updateCategoryAsAdmin(
  id: string,
  name: string,
  slug: string,
): Promise<boolean> {
  await requireAdminUser();
  const normalizedName = name.trim();
  const normalizedSlug = slug.trim().toLowerCase();
  validateCategory(normalizedName, normalizedSlug);

  if (!isUuid(id)) {
    return false;
  }

  const sql = getDatabase();
  const result: unknown = await sql`
    UPDATE categories AS category
    SET name = ${normalizedName}, slug = ${normalizedSlug}
    WHERE category.id = ${id}::uuid
      AND NOT EXISTS (
        SELECT 1
        FROM categories AS other
        WHERE other.slug = ${normalizedSlug}
          AND other.id <> category.id
      )
    RETURNING category.id
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid category result.");
  }

  return result.length === 1;
}

export async function deleteCategoryAsAdmin(id: string): Promise<boolean> {
  await requireAdminUser();

  if (!isUuid(id)) {
    return false;
  }

  const sql = getDatabase();
  const result: unknown = await sql`
    DELETE FROM categories AS category
    WHERE category.id = ${id}::uuid
      AND NOT EXISTS (
        SELECT 1
        FROM recipes
        WHERE recipes.category_id = category.id
      )
    RETURNING category.id
  `;

  if (!Array.isArray(result)) {
    throw new Error(
      "The database returned an invalid category deletion result.",
    );
  }

  return result.length === 1;
}
