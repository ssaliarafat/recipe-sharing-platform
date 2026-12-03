import { Suspense } from "react";
import RecipeCollection from "../components/RecipeCollection";
import LoadingStatus from "@/app/components/LoadingStatus";
import PageHeading from "@/app/components/PageHeading";
import { getPublishedRecipes } from "@/lib/recipes";

export default function RecipeCollectionPage() {
  return (
    <section aria-labelledby="recipes-heading" className="space-y-8">
      <PageHeading
        id="recipes-heading"
        eyebrow="Find your next favorite"
        title="Explore recipes"
        description="Browse recipes shared by the RecipeShare community."
        align="center"
        className="mx-auto max-w-2xl"
        titleClassName="sm:text-5xl"
        descriptionClassName="mt-4"
      />

      <Suspense
        fallback={
          <LoadingStatus className="rounded-2xl border border-[#eae3d9] bg-white/70 text-muted">
            Loading recipes...
          </LoadingStatus>
        }
      >
        <PublishedRecipes />
      </Suspense>
    </section>
  );
}

async function PublishedRecipes() {
  const publishedRecipes = await getPublishedRecipes();

  return <RecipeCollection recipes={publishedRecipes} />;
}
