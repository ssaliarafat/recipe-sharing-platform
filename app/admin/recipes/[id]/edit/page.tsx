import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import AdminRecipeForm from "@/app/components/AdminRecipeForm";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import LoadingStatus from "@/app/components/LoadingStatus";
import PageHeading from "@/app/components/PageHeading";
import { getRecipeCategories, getRecipeForAdmin } from "@/lib/recipes";

type EditRecipePageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function EditRecipePage({
  params,
  searchParams,
}: EditRecipePageProps) {
  return (
    <Suspense fallback={<LoadingStatus>Loading recipe...</LoadingStatus>}>
      <EditRecipeContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function EditRecipeContent({
  params,
  searchParams,
}: EditRecipePageProps) {
  await connection();
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const [recipe, categories] = await Promise.all([
    getRecipeForAdmin(id),
    getRecipeCategories(),
  ]);

  if (!recipe) {
    notFound();
  }

  return (
    <section aria-labelledby="edit-recipe-heading" className="space-y-6">
      <PageHeading
        id="edit-recipe-heading"
        eyebrow={`${recipe.status} · ${recipe.category}`}
        title="Edit recipe"
      />
      {query.error ? (
        <FeedbackMessage tone="error">
          The recipe was not saved. Check the fields and try again.
        </FeedbackMessage>
      ) : null}
      <div className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm sm:p-8">
        <AdminRecipeForm recipe={recipe} categories={categories} />
      </div>
    </section>
  );
}
