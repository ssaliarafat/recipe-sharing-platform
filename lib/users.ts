import "server-only";
import bcrypt from "bcryptjs";
import { getDatabase } from "@/lib/db";
import type { UserRole } from "@/lib/types";

const bcryptSaltRounds = 12;
const maximumPasswordBytes = 72;

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface StoredUser extends AuthenticatedUser {
  passwordHash: string;
}

function readRecord(value: unknown): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("The database returned an invalid user row.");
  }

  return value as Record<string, unknown>;
}

function readStoredUser(value: unknown): StoredUser {
  const row = readRecord(value);
  const role = row.role;

  if (role !== "USER" && role !== "ADMIN") {
    throw new Error("The database returned an invalid user role.");
  }

  const id = row.id;
  const name = row.name;
  const email = row.email;
  const passwordHash = row.passwordHash;

  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof passwordHash !== "string"
  ) {
    throw new Error("The database returned invalid user data.");
  }

  return { id, name, email, passwordHash, role };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

export function isValidPassword(password: string): boolean {
  const characterCount = Array.from(password).length;
  const byteCount = Buffer.byteLength(password, "utf8");

  return characterCount >= 8 && byteCount <= maximumPasswordBytes;
}

async function findUserByEmail(email: string): Promise<StoredUser | null> {
  const sql = getDatabase();
  const result: unknown = await sql`
    SELECT
      id::text AS id,
      name,
      email,
      password_hash AS "passwordHash",
      role
    FROM users
    WHERE LOWER(email) = ${normalizeEmail(email)}
    LIMIT 1
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid user result.");
  }

  const rows: unknown[] = result;

  if (rows.length === 0) {
    return null;
  }

  return readStoredUser(rows[0]);
}

export async function authenticateUser(
  email: string,
  password: string,
): Promise<AuthenticatedUser | null> {
  const normalizedEmail = normalizeEmail(email);

  if (!isValidEmail(normalizedEmail) || !isValidPassword(password)) {
    return null;
  }

  const user = await findUserByEmail(normalizedEmail);

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return null;
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function createRegisteredUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<boolean> {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);

  if (
    !name ||
    name.length > 100 ||
    !isValidEmail(email) ||
    !isValidPassword(input.password)
  ) {
    throw new Error("Invalid registration data.");
  }

  const passwordHash = await bcrypt.hash(input.password, bcryptSaltRounds);
  const sql = getDatabase();
  const result: unknown = await sql`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (${name}, ${email}, ${passwordHash}, 'USER')
    ON CONFLICT (LOWER(email)) DO NOTHING
    RETURNING id
  `;

  if (!Array.isArray(result)) {
    throw new Error("The database returned an invalid registration result.");
  }

  const rows: unknown[] = result;

  if (rows.length > 1) {
    throw new Error("The database returned an invalid registration result.");
  }

  return rows.length === 1;
}
