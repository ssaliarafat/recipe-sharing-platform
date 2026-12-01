import { Suspense } from "react";
import RecipeCollection from "../components/RecipeCollection";
import { getPublishedRecipes, getRecipeCategories } from "@/lib/recipes";

export default function RecipeCollectionPage() {
  return (
    <section aria-labelledby="recipes-heading" className="space-y-8">
      <header className="mx-auto max-w-2xl text-center">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#bd593b]">
          Find your next favorite
        </p>
        <h1
          id="recipes-heading"
          className="text-4xl font-bold tracking-tight text-[#28251f] sm:text-5xl"
        >
          Explore recipes
        </h1>
        <p className="mt-4 leading-7 text-[#777168]">
          Browse recipes shared by the RecipeShare community.
        </p>
      </header>

      <Suspense
        fallback={
          <div
            aria-busy="true"
            className="rounded-2xl border border-[#eae3d9] bg-white/70 px-6 py-12 text-center text-[#777168]"
            role="status"
          >
            Loading recipes...
          </div>
        }
      >
        <PublishedRecipes />
      </Suspense>
    </section>
  );
}

async function PublishedRecipes() {
  const [publishedRecipes, categories] = await Promise.all([
    getPublishedRecipes(),
    getRecipeCategories(),
  ]);

  return <RecipeCollection recipes={publishedRecipes} categories={categories} />;
}
