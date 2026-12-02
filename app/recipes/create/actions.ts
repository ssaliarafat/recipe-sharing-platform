"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authorization";
import { createRecipeForCurrentUser } from "@/lib/recipes";
import type { RecipeFormState } from "@/lib/types";

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createRecipe(
  _previousState: RecipeFormState,
  formData: FormData,
): Promise<RecipeFormState> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const name = readFormString(formData, "name");
  const description = readFormString(formData, "description");
  const categoryId = readFormString(formData, "categoryId");
  const cookingTimeText = readFormString(formData, "cookingTime");
  const ingredients = formData
    .getAll("ingredients")
    .map((value) => (typeof value === "string" ? value.trim() : ""));
  const instructions = formData
    .getAll("instructions")
    .map((value) => (typeof value === "string" ? value.trim() : ""));

  const errors: Record<string, string> = {};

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
    name,
    description,
    categoryId,
    cookingTime: cookingTimeText,
  };

  if (Object.keys(errors).length > 0) {
    return { values, errors };
  }

  let status: "pending" | "published";

  try {
    status = await createRecipeForCurrentUser({
      name,
      description,
      categoryId,
      cookingTime: Number(cookingTimeText),
      ingredients,
      instructions,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "The selected category is not available."
    ) {
      return {
        values,
        errors: { categoryId: error.message },
        message: error.message,
      };
    }

    throw error;
  }

  revalidatePath("/recipes");
  revalidatePath("/admin");

  if (status === "pending") {
    redirect("/recipes/create?submitted=pending");
  }

  redirect("/admin/recipes?created=1");
}
