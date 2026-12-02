"use server";

import { AuthError } from "next-auth";
import { auth, signIn } from "@/auth";
import { isValidEmail, isValidPassword, normalizeEmail } from "@/lib/users";
import { redirect } from "next/navigation";

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function loginUser(formData: FormData): Promise<void> {
  if (await auth()) {
    redirect("/recipes");
  }

  const email = normalizeEmail(readFormString(formData, "email"));
  const password = readFormString(formData, "password");

  if (!isValidEmail(email) || !isValidPassword(password)) {
    redirect("/login?error=credentials");
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/recipes",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=credentials");
    }

    throw error;
  }
}
