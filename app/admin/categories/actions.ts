"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/authorization";
import {
  createCategoryAsAdmin,
  deleteCategoryAsAdmin,
  updateCategoryAsAdmin,
} from "@/lib/categories";

const isUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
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

export async function createCategoryAction(formData: FormData): Promise<void> {
  await requireAdminAccess();
  const name = readFormString(formData, "name");
  const slug = readFormString(formData, "slug");

  if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) {
    redirect("/admin/categories?error=invalid");
  }

  const created = await createCategoryAsAdmin(name, slug);

  if (!created) {
    redirect("/admin/categories?error=duplicate");
  }

  revalidatePath("/recipes");
  revalidatePath("/admin/categories");
  redirect("/admin/categories?created=1");
}

export async function updateCategoryAction(formData: FormData): Promise<void> {
  await requireAdminAccess();
  const id = readFormString(formData, "id");
  const name = readFormString(formData, "name");
  const slug = readFormString(formData, "slug");

  if (!isUuid(id) || !name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) {
    redirect("/admin/categories?error=invalid");
  }

  const updated = await updateCategoryAsAdmin(id, name, slug);

  if (!updated) {
    redirect("/admin/categories?error=duplicate");
  }

  revalidatePath("/recipes");
  revalidatePath("/admin/categories");
  redirect("/admin/categories?updated=1");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdminAccess();
  const id = readFormString(formData, "id");

  if (!isUuid(id)) {
    redirect("/admin/categories?error=invalid");
  }

  const deleted = await deleteCategoryAsAdmin(id);

  if (!deleted) {
    redirect("/admin/categories?error=in-use");
  }

  revalidatePath("/recipes");
  revalidatePath("/admin/categories");
  redirect("/admin/categories?deleted=1");
}
