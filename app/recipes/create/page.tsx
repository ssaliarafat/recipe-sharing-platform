import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import LoadingStatus from "@/app/components/LoadingStatus";
import PageHeading from "@/app/components/PageHeading";
import RecipeForm from "@/app/components/RecipeForm";
import { getRecipeCategories } from "@/lib/recipes";
import { getCurrentUserFromDatabase } from "@/lib/authorization";

type CreateRecipePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function CreateRecipePage({
  searchParams,
}: CreateRecipePageProps) {
  return (
    <section
      aria-labelledby="create-recipe-heading"
      className="mx-auto max-w-3xl"
    >
      <PageHeading
        id="create-recipe-heading"
        eyebrow="Share something delicious"
        title="Create a recipe"
        className="mb-8"
      />

      <Suspense
        fallback={
          <LoadingStatus className="rounded-2xl border border-[#eae3d9] bg-white p-6 text-muted">
            Loading recipe form...
          </LoadingStatus>
        }
      >
        <CreateRecipeForm searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function CreateRecipeForm({ searchParams }: CreateRecipePageProps) {
  await connection();
  const user = await getCurrentUserFromDatabase();

  if (!user) {
    redirect("/login");
  }

  const [categories, params] = await Promise.all([
    getRecipeCategories(),
    searchParams,
  ]);

  return (
    <>
      {params.submitted === "pending" ? (
        <FeedbackMessage tone="info" className="mb-6">
          Your recipe was submitted for admin review and is not public yet.
        </FeedbackMessage>
      ) : null}
      <div className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm sm:p-8">
        <RecipeForm categories={categories} role={user.role} />
      </div>
    </>
  );
}
