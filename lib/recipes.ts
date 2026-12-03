import "server-only";
import { getDatabase } from "@/lib/db";
import {
  requireAdminPageAccess,
  requireAdminUser,
  requireCurrentUser,
} from "@/lib/authorization";
import type { Recipe, RecipeCategory, RecipeStatus } from "@/lib/types";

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
  if (value === "pending" || value === "published") {
    return value;
  }

  throw new Error("The database returned an invalid recipe status.");
}

function readRecipeCategory(value: unknown): RecipeCategory {
  const row = readRecord(value);

  return {
    id: readString(row, "id"),
    name: readString(row, "name"),
    slug: readString(row, "slug"),
  };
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
    categoryId: readString(row, "categoryId"),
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
      category.id::text AS "categoryId",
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
export async function getPublishedRecipeById(
  id: string,
): Promise<Recipe | null> {
  const isValidUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  if (!isValidUUID) {
    return null;
  }

  const sql = getDatabase();

  const result: unknown = await sql`
    SELECT
      recipe.id::text AS id,
      recipe.author_name AS "authorName",
      recipe.name,
      recipe.description,
      category.id::text AS "categoryId",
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
    INNER JOIN categories AS category
      ON category.id = recipe.category_id
    WHERE recipe.id = ${id}::uuid
      AND recipe.status = 'published'
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid recipe.");
  }

  const rows: unknown[] = result;

  if (rows.length === 0) {
    return null;
  }

  return readRecipeRow(rows[0]);
}

export async function getRecipeCategories(): Promise<RecipeCategory[]> {
  const sql = getDatabase();
  const result: unknown = await sql`
    SELECT
      id::text AS id,
      name,
      slug
    FROM categories
    ORDER BY name
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned invalid recipe categories.");
  }

  return (result as unknown[]).map(readRecipeCategory);
}

function readRecipeRows(result: unknown, message: string): Recipe[] {
  if (!Array.isArray(result)) {
    throw new Error(message);
  }

  const rows: unknown[] = result;
  return rows.map(readRecipeRow);
}

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

function isRecipeStatus(value: unknown): value is RecipeStatus {
  return value === "pending" || value === "published";
}

function validateRecipeInput(input: {
  name: string;
  description: string;
  categoryId: string;
  cookingTime: number;
  ingredients: string[];
  instructions: string[];
}): void {
  if (!input.name.trim() || !input.description.trim()) {
    throw new Error("Recipe name and description are required.");
  }
  if (!isUuid(input.categoryId)) {
    throw new Error("The selected category is not available.");
  }
  if (!Number.isSafeInteger(input.cookingTime) || input.cookingTime <= 0) {
    throw new Error("Cooking time must be a positive whole number.");
  }
  if ("status" in input && !isRecipeStatus(input.status)) {
    throw new Error("Invalid recipe status.");
  }
  if (
    input.ingredients.length === 0 ||
    input.ingredients.some((item) => !item.trim()) ||
    input.instructions.length === 0 ||
    input.instructions.some((item) => !item.trim())
  ) {
    throw new Error("Recipes require ingredients and instructions.");
  }
}

export async function getAllRecipesForAdmin(): Promise<Recipe[]> {
  await requireAdminPageAccess();
  const sql = getDatabase();
  const result: unknown = await sql`
    SELECT
      recipe.id::text AS id,
      recipe.author_name AS "authorName",
      recipe.name,
      recipe.description,
      category.id::text AS "categoryId",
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
    ORDER BY recipe.created_at DESC, recipe.id
  `;

  return readRecipeRows(result, "The database returned invalid recipes.");
}

export async function getPendingRecipesForAdmin(): Promise<Recipe[]> {
  await requireAdminPageAccess();
  const sql = getDatabase();
  const result: unknown = await sql`
    SELECT
      recipe.id::text AS id,
      recipe.author_name AS "authorName",
      recipe.name,
      recipe.description,
      category.id::text AS "categoryId",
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
    WHERE recipe.status = 'pending'
    ORDER BY recipe.created_at, recipe.id
  `;

  return readRecipeRows(result, "The database returned invalid submissions.");
}

export async function getRecipeForAdmin(id: string): Promise<Recipe | null> {
  await requireAdminPageAccess();

  if (!isUuid(id)) {
    return null;
  }

  const sql = getDatabase();
  const result: unknown = await sql`
    SELECT
      recipe.id::text AS id,
      recipe.author_name AS "authorName",
      recipe.name,
      recipe.description,
      category.id::text AS "categoryId",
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
    WHERE recipe.id = ${id}::uuid
  `;
  const recipes = readRecipeRows(
    result,
    "The database returned an invalid recipe.",
  );
  return recipes[0] ?? null;
}

export async function createRecipeForCurrentUser(input: {
  name: string;
  description: string;
  categoryId: string;
  cookingTime: number;
  ingredients: string[];
  instructions: string[];
}): Promise<"pending" | "published"> {
  const user = await requireCurrentUser();
  validateRecipeInput(input);

  const sql = getDatabase();
  const categoryResult: unknown = await sql`
    SELECT id
    FROM categories
    WHERE id = ${input.categoryId}::uuid
  `;

  if (!Array.isArray(categoryResult) || categoryResult.length !== 1) {
    throw new Error("The selected category is not available.");
  }

  const authorName = user.name.trim() || user.email;
  const status = user.role === "ADMIN" ? "published" : "pending";

  await sql.transaction((txn) => [
    txn`
      WITH inserted_recipe AS (
        INSERT INTO recipes (
          author_name,
          name,
          description,
          category_id,
          cooking_time_minutes,
          status,
          submitted_by_user_id
        )
        VALUES (
          ${authorName},
          ${input.name},
          ${input.description},
          ${input.categoryId}::uuid,
          ${input.cookingTime},
          ${status},
          ${user.id}::uuid
        )
        RETURNING id
      ),
      inserted_ingredients AS (
        INSERT INTO recipe_ingredients (
          recipe_id,
          ingredient_text,
          position
        )
        SELECT
          recipe.id,
          ingredient.text,
          CAST(ingredient.position AS INTEGER)
        FROM inserted_recipe AS recipe
        CROSS JOIN UNNEST(${input.ingredients}::text[])
          WITH ORDINALITY AS ingredient(text, position)
        RETURNING id
      ),
      inserted_instructions AS (
        INSERT INTO recipe_instructions (
          recipe_id,
          instruction_text,
          position
        )
        SELECT
          recipe.id,
          instruction.text,
          CAST(instruction.position AS INTEGER)
        FROM inserted_recipe AS recipe
        CROSS JOIN UNNEST(${input.instructions}::text[])
          WITH ORDINALITY AS instruction(text, position)
        RETURNING id
      )
      SELECT id::text AS id
      FROM inserted_recipe
    `,
  ]);

  return status;
}

export async function updateRecipeAsAdmin(
  id: string,
  input: {
    authorName: string;
    name: string;
    description: string;
    categoryId: string;
    cookingTime: number;
    ingredients: string[];
    instructions: string[];
    status: RecipeStatus;
  },
): Promise<boolean> {
  await requireAdminUser();
  validateRecipeInput(input);

  if (!isUuid(id) || !input.authorName.trim()) {
    throw new Error("Invalid recipe data.");
  }

  const sql = getDatabase();
  const categoryResult: unknown = await sql`
    SELECT id
    FROM categories
    WHERE id = ${input.categoryId}::uuid
  `;

  if (!Array.isArray(categoryResult) || categoryResult.length !== 1) {
    throw new Error("The selected category is not available.");
  }

  const recipeResult: unknown = await sql`
    SELECT id
    FROM recipes
    WHERE id = ${id}::uuid
  `;

  if (!Array.isArray(recipeResult) || recipeResult.length !== 1) {
    return false;
  }

  await sql.transaction((txn) => [
    txn`
      UPDATE recipes
      SET
        author_name = ${input.authorName.trim()},
        name = ${input.name.trim()},
        description = ${input.description.trim()},
        category_id = ${input.categoryId}::uuid,
        cooking_time_minutes = ${input.cookingTime},
        status = ${input.status}
      WHERE id = ${id}::uuid
    `,
    txn`DELETE FROM recipe_ingredients WHERE recipe_id = ${id}::uuid`,
    txn`
      INSERT INTO recipe_ingredients (recipe_id, ingredient_text, position)
      SELECT
        ${id}::uuid,
        ingredient.text,
        CAST(ingredient.position AS INTEGER)
      FROM UNNEST(${input.ingredients}::text[])
        WITH ORDINALITY AS ingredient(text, position)
    `,
    txn`DELETE FROM recipe_instructions WHERE recipe_id = ${id}::uuid`,
    txn`
      INSERT INTO recipe_instructions (recipe_id, instruction_text, position)
      SELECT
        ${id}::uuid,
        instruction.text,
        CAST(instruction.position AS INTEGER)
      FROM UNNEST(${input.instructions}::text[])
        WITH ORDINALITY AS instruction(text, position)
    `,
  ]);

  return true;
}

export async function approvePendingRecipeAsAdmin(
  id: string,
): Promise<boolean> {
  await requireAdminUser();

  if (!isUuid(id)) {
    return false;
  }

  const sql = getDatabase();
  const result: unknown = await sql`
    UPDATE recipes
    SET status = 'published'
    WHERE id = ${id}::uuid
      AND status = 'pending'
    RETURNING id
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid approval result.");
  }

  return result.length === 1;
}

export async function deleteRecipeAsAdmin(id: string): Promise<boolean> {
  await requireAdminUser();

  if (!isUuid(id)) {
    return false;
  }

  const sql = getDatabase();
  const result: unknown = await sql`
    DELETE FROM recipes
    WHERE id = ${id}::uuid
    RETURNING id
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid deletion result.");
  }

  return result.length === 1;
}
