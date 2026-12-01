import { Suspense } from "react";
import RecipeForm from "@/app/components/RecipeForm";
import { getRecipeCategories } from "@/lib/recipes";

export default function CreateRecipePage() {
  return (
    <section
      aria-labelledby="create-recipe-heading"
      className="mx-auto max-w-3xl"
    >
      <header className="mb-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#bd593b]">
          Share something delicious
        </p>
        <h1
          id="create-recipe-heading"
          className="text-4xl font-bold tracking-tight text-[#28251f]"
        >
          Create a recipe
        </h1>
      </header>

      <Suspense
        fallback={
          <div
            aria-busy="true"
            role="status"
            className="rounded-2xl border border-[#eae3d9] bg-white p-6 text-[#777168]"
          >
            Loading recipe form...
          </div>
        }
      >
        <CreateRecipeForm />
      </Suspense>
    </section>
  );
}

async function CreateRecipeForm() {
  const categories = await getRecipeCategories();

  return (
    <div className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm sm:p-8">
      <RecipeForm categories={categories} />
    </div>
  );
}
