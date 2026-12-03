"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  createRegisteredUser,
  isValidEmail,
  isValidPassword,
  normalizeEmail,
} from "@/lib/users";
import type { RegistrationFormState } from "@/lib/types";

function readFormString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function registerUser(
  _previousState: RegistrationFormState,
  formData: FormData,
): Promise<RegistrationFormState> {
  if (await auth()) {
    redirect("/recipes");
  }

  const name = readFormString(formData, "name").trim();
  const email = normalizeEmail(readFormString(formData, "email"));
  const password = readFormString(formData, "password");
  const errors: Record<string, string> = {};

  if (!name || name.length > 100) {
    errors.name = "Enter a name between 1 and 100 characters.";
  }

  if (!isValidEmail(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!isValidPassword(password)) {
    errors.password =
      "Use at least 8 characters and no more than 72 UTF-8 bytes.";
  }

  const values = { name, email };

  if (Object.keys(errors).length > 0) {
    return { values, errors };
  }

  const created = await createRegisteredUser({ name, email, password });

  if (!created) {
    return {
      values,
      errors: { email: "An account with this email already exists." },
    };
  }

  redirect("/login?registered=1");
}
