import "server-only";
import { auth } from "@/auth";
import { getDatabase } from "@/lib/db";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { UserRole } from "@/lib/types";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth();
  const user = session?.user;

  if (!user?.id || !user.email) {
    return null;
  }

  return {
    id: user.id,
    name: user.name?.trim() || user.email,
    email: user.email,
    role: user.role,
  };
}

export const getCurrentUserFromDatabase = cache(
  async (): Promise<CurrentUser | null> => {
    const user = await getCurrentUser();

    if (
      !user ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        user.id,
      )
    ) {
      return null;
    }

    const sql = getDatabase();
    const result: unknown = await sql`
    SELECT role
    FROM users
    WHERE id = ${user.id}::uuid
  `;

    if (!Array.isArray(result)) {
      throw new Error("The database returned an invalid authorization result.");
    }

    if (result.length === 0) {
      return null;
    }

    const row: unknown = result[0];
    if (
      typeof row !== "object" ||
      row === null ||
      Array.isArray(row) ||
      !("role" in row) ||
      (row.role !== "USER" && row.role !== "ADMIN")
    ) {
      throw new Error("The database returned an invalid user role.");
    }

    return { ...user, role: row.role };
  },
);

export async function requireCurrentUser(): Promise<CurrentUser> {
  const user = await getCurrentUserFromDatabase();

  if (!user) {
    throw new Error("Authentication is required for this operation.");
  }

  return user;
}

export async function requireAdminUser(): Promise<CurrentUser> {
  const user = await requireCurrentUser();

  if (user.role !== "ADMIN") {
    throw new Error("Administrator access is required for this operation.");
  }

  return user;
}

export async function requireAdminPageAccess(): Promise<CurrentUser> {
  await connection();
  const user = await getCurrentUserFromDatabase();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "ADMIN") {
    redirect("/recipes");
  }

  return user;
}
