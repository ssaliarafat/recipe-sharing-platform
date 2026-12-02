import { connection, NextResponse } from "next/server";
import { getRecipeCategories } from "@/lib/recipes";

export async function GET(): Promise<NextResponse> {
  await connection();

  try {
    const categories = await getRecipeCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Failed to retrieve recipe categories.", error);
    return NextResponse.json(
      { error: "Unable to load recipe categories." },
      { status: 500 },
    );
  }
}
