"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authorization";
import {
  approvePendingRecipeAsAdmin,
  deleteRecipeAsAdmin,
  updateRecipeAsAdmin,
} from "@/lib/recipes";
import type { RecipeStatus } from "@/lib/types";

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readFormStrings(formData: FormData, key: string): string[] {
  return formData
    .getAll(key)
    .map((value) => (typeof value === "string" ? value.trim() : ""));
}

function isRecipeStatus(value: string): value is RecipeStatus {
  return value === "pending" || value === "published";
}

async function requireAdminAccess(): Promise<void> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/recipes");
  }
}

export async function approveRecipeAction(formData: FormData): Promise<void> {
  await requireAdminAccess();
  const id = readFormString(formData, "id");

  if (!isUuid(id)) {
    redirect("/admin/submissions?error=invalid");
  }

  const approved = await approvePendingRecipeAsAdmin(id);
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/submissions");
  redirect(
    approved
      ? "/admin/submissions?reviewed=1"
      : "/admin/submissions?error=unavailable",
  );
}

export async function deleteRecipeAction(formData: FormData): Promise<void> {
  await requireAdminAccess();
  const id = readFormString(formData, "id");

  if (!isUuid(id)) {
    redirect("/admin/recipes?error=invalid");
  }

  const deleted = await deleteRecipeAsAdmin(id);
  revalidatePath("/recipes");
  revalidatePath(`/recipes/${id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/recipes");
  revalidatePath("/admin/submissions");
  redirect(
    deleted ? "/admin/recipes?deleted=1" : "/admin/recipes?error=unavailable",
  );
}

export async function updateRecipeAction(formData: FormData): Promise<void> {
  await requireAdminAccess();

  const id = readFormString(formData, "id");
  const authorName = readFormString(formData, "authorName");
  const name = readFormString(formData, "name");
  const description = readFormString(formData, "description");
  const categoryId = readFormString(formData, "categoryId");
  const cookingTimeText = readFormString(formData, "cookingTime");
  const ingredients = readFormStrings(formData, "ingredients");
  const instructions = readFormStrings(formData, "instructions");
  const statusValue = readFormString(formData, "status");

  if (!isUuid(id)) {
    redirect("/admin/recipes?error=invalid");
  }

  const redirectToEdit = (error: string) =>
    redirect(`/admin/recipes/${id}/edit?error=${error}`);

  if (!authorName || !name || !description || !isUuid(categoryId)) {
    redirectToEdit("invalid");
  }

  if (!/^\d+$/.test(cookingTimeText)) {
    redirectToEdit("invalid");
  }

  const cookingTime = Number(cookingTimeText);
  if (
    !Number.isSafeInteger(cookingTime) ||
    cookingTime <= 0 ||
    cookingTime > 2147483647
  ) {
    redirectToEdit("invalid");
  }

  if (
    ingredients.length === 0 ||
    ingredients.some((item) => !item) ||
    instructions.length === 0 ||
    instructions.some((item) => !item)
  ) {
    redirectToEdit("invalid");
  }

  if (!isRecipeStatus(statusValue)) {
    return redirectToEdit("invalid");
  }

  const updated = await updateRecipeAsAdmin(id, {
    authorName,
    name,
    description,
    categoryId,
    cookingTime,
    ingredients,
    instructions,
    status: statusValue,
  });

  if (!updated) {
    redirectToEdit("unavailable");
  }

  revalidatePath("/recipes");
  revalidatePath(`/recipes/${id}`);
  revalidatePath("/admin");
  revalidatePath("/admin/recipes");
  revalidatePath("/admin/submissions");
  redirect("/admin/recipes?updated=1");
}
