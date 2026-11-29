import "server-only";
import { neon } from "@neondatabase/serverless";

export function getDatabase() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("The DATABASE_URL environment variable is required.");
  }

  return neon(databaseUrl);
}
