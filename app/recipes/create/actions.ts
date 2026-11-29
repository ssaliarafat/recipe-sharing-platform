"use server";

import { redirect } from "next/navigation";
import { createPublishedRecipe } from "@/lib/recipes";
import type { RecipeFormState } from "@/lib/types";

export async function createRecipe(
  _previousState: RecipeFormState,
  formData: FormData,
): Promise<RecipeFormState> {
  const authorName = String(formData.get("authorName") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "").trim();
  const cookingTimeText = String(formData.get("cookingTime") ?? "").trim();
  const ingredients = formData
    .getAll("ingredients")
    .map((value) => String(value).trim());
  const instructions = formData
    .getAll("instructions")
    .map((value) => String(value).trim());

  const errors: Record<string, string> = {};

  if (!authorName) {
    errors.authorName = "Author name is required.";
  }
  if (!name) {
    errors.name = "Recipe name is required.";
  }
  if (!description) {
    errors.description = "Description is required.";
  }
  if (!categoryId) {
    errors.categoryId = "Category is required.";
  } else if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      categoryId,
    )
  ) {
    errors.categoryId = "Select a valid category.";
  }

  if (!/^\d+$/.test(cookingTimeText)) {
    errors.cookingTime =
      "Cooking time must be a positive whole number of minutes.";
  } else {
    const cookingTime = Number(cookingTimeText);
    if (
      !Number.isSafeInteger(cookingTime) ||
      cookingTime <= 0 ||
      cookingTime > 2147483647
    ) {
      errors.cookingTime =
        "Cooking time must be a positive whole number of minutes.";
    }
  }

  if (ingredients.length === 0 || ingredients.some((item) => !item)) {
    errors.ingredients = "At least one non-blank ingredient is required.";
  }
  if (instructions.length === 0 || instructions.some((item) => !item)) {
    errors.instructions = "At least one non-blank instruction is required.";
  }

  const values = {
    authorName,
    name,
    description,
    categoryId,
    cookingTime: cookingTimeText,
  };

  if (Object.keys(errors).length > 0) {
    return { values, errors };
  }

  try {
    await createPublishedRecipe({
      authorName,
      name,
      description,
      categoryId,
      cookingTime: Number(cookingTimeText),
      ingredients,
      instructions,
    });
  } catch (error) {
    const message =
      error instanceof Error &&
      error.message === "The selected category is not available."
        ? "The selected category is not available."
        : "The recipe could not be saved. Please try again.";

    return {
      values,
      errors: error instanceof Error &&
        error.message === "The selected category is not available."
        ? { categoryId: message }
        : {},
      message,
    };
  }

  redirect("/recipes");
}
