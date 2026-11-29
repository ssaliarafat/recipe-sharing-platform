import RecipeCard from "../components/RecipeCard";
import { demoRecipes } from "@/lib/recipes";

const publishedRecipes = demoRecipes.filter(
  (recipe) => recipe.status === "published",
);

export default function RecipeCollectionPage() {
  return (
    <section aria-labelledby="recipes-heading" className="space-y-8">
      <header className="max-w-2xl">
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

      {publishedRecipes.length === 0 ? (
        <div
          aria-labelledby="empty-recipes-heading"
          className="rounded-2xl border border-dashed border-[#d8b5a4] bg-white/70 px-6 py-12 text-center"
          role="status"
        >
          <h2
            id="empty-recipes-heading"
            className="text-xl font-semibold text-[#28251f]"
          >
            No published recipes yet
          </h2>
          <p className="mx-auto mt-2 max-w-md leading-7 text-[#777168]">
            There are no recipes to browse right now. Please check back soon.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {publishedRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              name={recipe.name}
              description={recipe.description}
              category={recipe.category}
            />
          ))}
        </div>
      )}
    </section>
  );
}
