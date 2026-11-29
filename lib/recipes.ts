import "server-only";
import { getDatabase } from "@/lib/db";
import type { Recipe, RecipeStatus } from "@/lib/types";

function readRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The database returned an invalid recipe row.");
  }

  return value as Record<string, unknown>;
}

function readString(row: Record<string, unknown>, field: string): string {
  const value = row[field];

  if (typeof value !== "string") {
    throw new Error(`The database returned an invalid recipe ${field}.`);
  }

  return value;
}

function readStringArray(
  row: Record<string, unknown>,
  field: string,
): string[] {
  const value = row[field];

  if (!Array.isArray(value)) {
    throw new Error(`The database returned an invalid recipe ${field}.`);
  }

  const items: unknown[] = value;
  const strings: string[] = [];

  for (const item of items) {
    if (typeof item !== "string") {
      throw new Error(`The database returned an invalid recipe ${field}.`);
    }

    strings.push(item);
  }

  return strings;
}

function readRecipeStatus(value: unknown): RecipeStatus {
  if (value === "draft" || value === "published") {
    return value;
  }

  throw new Error("The database returned an invalid recipe status.");
}

function readRecipeRow(value: unknown): Recipe {
  const row = readRecord(value);
  const cookingTime = row.cookingTime;
  const imageUrl = row.imageUrl;

  if (
    typeof cookingTime !== "number" ||
    !Number.isInteger(cookingTime) ||
    cookingTime <= 0
  ) {
    throw new Error("The database returned an invalid recipe cooking time.");
  }

  if (imageUrl !== null && typeof imageUrl !== "string") {
    throw new Error("The database returned an invalid recipe image URL.");
  }

  return {
    id: readString(row, "id"),
    authorName: readString(row, "authorName"),
    name: readString(row, "name"),
    description: readString(row, "description"),
    category: readString(row, "category"),
    ingredients: readStringArray(row, "ingredients"),
    instructions: readStringArray(row, "instructions"),
    cookingTime,
    status: readRecipeStatus(row.status),
    imageUrl,
    createdAt: readString(row, "createdAt"),
    updatedAt: readString(row, "updatedAt"),
  };
}

export async function getPublishedRecipes(): Promise<Recipe[]> {
  const sql = getDatabase();
  const result: unknown = await sql`
    SELECT
      recipe.id::text AS id,
      recipe.author_name AS "authorName",
      recipe.name,
      recipe.description,
      category.name AS category,
      ARRAY(
        SELECT ingredient.ingredient_text
        FROM recipe_ingredients AS ingredient
        WHERE ingredient.recipe_id = recipe.id
        ORDER BY ingredient.position
      ) AS ingredients,
      ARRAY(
        SELECT instruction.instruction_text
        FROM recipe_instructions AS instruction
        WHERE instruction.recipe_id = recipe.id
        ORDER BY instruction.position
      ) AS instructions,
      recipe.cooking_time_minutes AS "cookingTime",
      recipe.status,
      recipe.image_url AS "imageUrl",
      recipe.created_at::text AS "createdAt",
      recipe.updated_at::text AS "updatedAt"
    FROM recipes AS recipe
    INNER JOIN categories AS category ON category.id = recipe.category_id
    WHERE recipe.status = 'published'
    ORDER BY recipe.created_at DESC, recipe.id
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid recipe collection.");
  }

  const rows: unknown[] = result;
  return rows.map(readRecipeRow);
}
