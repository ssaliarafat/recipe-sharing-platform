import type { Metadata } from "next";
import { cache, Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublishedRecipeById } from "@/lib/recipes";

type RecipeDetailPageProps = {
  params: Promise<{ id: string }>;
};

const getCachedPublishedRecipeById = cache(getPublishedRecipeById);

export async function generateMetadata({
  params,
}: RecipeDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const recipe = await getCachedPublishedRecipeById(id);

  if (!recipe) {
    notFound();
  }

  return {
    title: recipe.name,
    description: recipe.description,
  };
}

export default function RecipeDetailPage({ params }: RecipeDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="px-6 py-12 text-center" role="status">
          Loading recipe...
        </div>
      }
    >
      <RecipeDetails params={params} />
    </Suspense>
  );
}

async function RecipeDetails({ params }: RecipeDetailPageProps) {
  const { id } = await params;

  const recipe = await getCachedPublishedRecipeById(id);

  if (!recipe) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-3xl break-words px-1 py-6 sm:px-6 sm:py-12">
      <p className="mb-2 text-sm font-semibold text-accent-dark">
        {recipe.category}
      </p>

      <h1 className="mb-4 text-3xl font-bold leading-tight sm:text-4xl">
        {recipe.name}
      </h1>

      <p className="mb-6 leading-7 text-muted">{recipe.description}</p>

      <p className="mb-8 text-sm">
        By {recipe.authorName} · {recipe.cookingTime} minutes
      </p>

      <section className="mb-8">
        <h2 className="mb-4 text-2xl font-semibold">Ingredients</h2>

        <ul className="list-disc space-y-2 pl-6">
          {recipe.ingredients.map((ingredient, index) => (
            <li key={index}>{ingredient}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Instructions</h2>

        <ol className="list-decimal space-y-3 pl-6">
          {recipe.instructions.map((instruction, index) => (
            <li key={index}>{instruction}</li>
          ))}
        </ol>
      </section>
    </article>
  );
}
