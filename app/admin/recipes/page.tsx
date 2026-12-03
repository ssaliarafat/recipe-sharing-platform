import Link from "next/link";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import PageHeading from "@/app/components/PageHeading";
import { deleteRecipeAction } from "@/app/admin/recipes/actions";
import { getAllRecipesForAdmin } from "@/lib/recipes";

type AdminRecipesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminRecipesPage({
  searchParams,
}: AdminRecipesPageProps) {
  const [recipes, params] = await Promise.all([
    getAllRecipesForAdmin(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="admin-recipes-heading" className="space-y-6">
      <PageHeading
        id="admin-recipes-heading"
        title="Manage recipes"
        description="Create, edit, publish, and delete recipes."
      />

      {params.created === "1" || params.updated === "1" ? (
        <FeedbackMessage tone="success">Recipe saved.</FeedbackMessage>
      ) : null}
      {params.deleted === "1" ? (
        <FeedbackMessage tone="success">Recipe deleted.</FeedbackMessage>
      ) : null}
      {params.error ? (
        <FeedbackMessage tone="error">
          The recipe could not be deleted or was no longer available.
        </FeedbackMessage>
      ) : null}

      {recipes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#d8b5a4] bg-white/70 px-6 py-12 text-center">
          No recipes have been created yet.
        </p>
      ) : (
        <div className="space-y-4">
          {recipes.map((recipe) => (
            <article
              key={recipe.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#eae3d9] bg-white p-5"
            >
              <div className="min-w-0 break-words">
                <p className="text-sm font-semibold uppercase text-accent-dark">
                  {recipe.status} · {recipe.category}
                </p>
                <h2 className="mt-1 text-xl font-bold">{recipe.name}</h2>
                <p className="mt-1 text-sm text-muted">
                  Submitted by {recipe.authorName}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/admin/recipes/${recipe.id}/edit`}
                  aria-label={`Edit ${recipe.name}`}
                  className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-accent-dark"
                >
                  Edit
                </Link>
                <form action={deleteRecipeAction}>
                  <input type="hidden" name="id" value={recipe.id} />
                  <button
                    type="submit"
                    aria-label={`Delete ${recipe.name}`}
                    className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-red-800"
                  >
                    Delete
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
