import Link from "next/link";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import PageHeading from "@/app/components/PageHeading";
import {
  approveRecipeAction,
  deleteRecipeAction,
} from "@/app/admin/recipes/actions";
import { getPendingRecipesForAdmin } from "@/lib/recipes";

type SubmissionsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminSubmissionsPage({
  searchParams,
}: SubmissionsPageProps) {
  const [recipes, params] = await Promise.all([
    getPendingRecipesForAdmin(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="submissions-heading" className="space-y-6">
      <PageHeading
        id="submissions-heading"
        title="Pending submissions"
        description="Recipes remain private until approved."
      />

      {params.reviewed === "1" ? (
        <FeedbackMessage tone="success">
          Recipe approved and published.
        </FeedbackMessage>
      ) : null}
      {params.error ? (
        <FeedbackMessage tone="error">
          That submission is no longer available. Refresh the list and try
          again.
        </FeedbackMessage>
      ) : null}

      {recipes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#d8b5a4] bg-white/70 px-6 py-12 text-center">
          There are no recipes waiting for review.
        </p>
      ) : (
        <div className="space-y-5">
          {recipes.map((recipe) => (
            <article
              key={recipe.id}
              className="break-words rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-semibold text-accent-dark">
                {recipe.category} · Submitted by {recipe.authorName}
              </p>
              <h2 className="mt-2 text-2xl font-bold">{recipe.name}</h2>
              <p className="mt-3 leading-7 text-muted">{recipe.description}</p>
              <p className="mt-2 text-sm">
                Cooking time: {recipe.cookingTime} minutes
              </p>

              <section className="mt-5">
                <h3 className="font-semibold">Ingredients</h3>
                <ul className="mt-2 list-disc space-y-1 pl-6">
                  {recipe.ingredients.map((ingredient, index) => (
                    <li key={`${recipe.id}-ingredient-${index}`}>
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-5">
                <h3 className="font-semibold">Instructions</h3>
                <ol className="mt-2 list-decimal space-y-1 pl-6">
                  {recipe.instructions.map((instruction, index) => (
                    <li key={`${recipe.id}-instruction-${index}`}>
                      {instruction}
                    </li>
                  ))}
                </ol>
              </section>

              <div className="mt-6 flex flex-wrap items-center gap-4">
                <form action={approveRecipeAction}>
                  <input type="hidden" name="id" value={recipe.id} />
                  <button
                    type="submit"
                    aria-label={`Approve and publish ${recipe.name}`}
                    className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-accent-dark"
                  >
                    Approve and publish
                  </button>
                </form>
                <Link
                  className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-accent-dark"
                  aria-label={`Edit ${recipe.name} before publishing`}
                  href={`/admin/recipes/${recipe.id}/edit`}
                >
                  Edit before publishing
                </Link>
                <form action={deleteRecipeAction}>
                  <input type="hidden" name="id" value={recipe.id} />
                  <button
                    type="submit"
                    aria-label={`Delete submission ${recipe.name}`}
                    className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-red-800"
                  >
                    Delete submission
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
