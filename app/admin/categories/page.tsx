import { connection } from "next/server";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/app/admin/categories/actions";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import FormField from "@/app/components/FormField";
import PageHeading from "@/app/components/PageHeading";
import { getRecipeCategories } from "@/lib/recipes";

type AdminCategoriesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminCategoriesPage({
  searchParams,
}: AdminCategoriesPageProps) {
  await connection();
  const [categories, params] = await Promise.all([
    getRecipeCategories(),
    searchParams,
  ]);

  return (
    <section aria-labelledby="categories-heading" className="space-y-6">
      <PageHeading
        id="categories-heading"
        title="Manage categories"
        description="Categories used by published and pending recipes."
      />

      {params.created === "1" ? (
        <FeedbackMessage tone="success">Category created.</FeedbackMessage>
      ) : null}
      {params.updated === "1" ? (
        <FeedbackMessage tone="success">Category updated.</FeedbackMessage>
      ) : null}
      {params.deleted === "1" ? (
        <FeedbackMessage tone="success">Category deleted.</FeedbackMessage>
      ) : null}
      {params.error ? (
        <FeedbackMessage tone="error">
          {params.error === "in-use"
            ? "Category could not be deleted; it may be assigned to a recipe or unavailable."
            : params.error === "duplicate"
              ? "That category slug already exists or the category is unavailable."
              : "Enter a valid category name and URL slug."}
        </FeedbackMessage>
      ) : null}

      <form
        action={createCategoryAction}
        className="grid gap-4 rounded-2xl border border-[#eae3d9] bg-white p-6 sm:grid-cols-3"
      >
        <FormField id="new-category-name" label="New category name">
          <input
            id="new-category-name"
            name="name"
            required
            maxLength={80}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
          />
        </FormField>
        <FormField id="new-category-slug" label="URL slug">
          <input
            id="new-category-slug"
            name="slug"
            required
            pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
          />
        </FormField>
        <button
          type="submit"
          className="min-h-11 self-end rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-accent-dark"
        >
          Add category
        </button>
      </form>

      {categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#d8b5a4] bg-white/70 px-6 py-12 text-center">
          No categories are available.
        </p>
      ) : (
        <div className="space-y-4">
          {categories.map((category) => (
            <article
              key={category.id}
              className="grid gap-4 rounded-2xl border border-[#eae3d9] bg-white p-5 sm:grid-cols-[1fr_auto]"
            >
              <form
                action={updateCategoryAction}
                className="grid gap-4 sm:grid-cols-2"
              >
                <input type="hidden" name="id" value={category.id} />
                <FormField
                  id={`category-${category.id}-name`}
                  label="Category name"
                >
                  <input
                    id={`category-${category.id}-name`}
                    name="name"
                    required
                    maxLength={80}
                    defaultValue={category.name}
                    className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
                  />
                </FormField>
                <FormField id={`category-${category.id}-slug`} label="URL slug">
                  <input
                    id={`category-${category.id}-slug`}
                    name="slug"
                    required
                    pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
                    defaultValue={category.slug}
                    className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
                  />
                </FormField>
                <button
                  type="submit"
                  aria-label={`Save category ${category.name}`}
                  className="min-h-11 justify-self-start rounded-full border border-control px-5 py-2.5 font-semibold transition-colors hover:bg-[#f4efe7]"
                >
                  Save category
                </button>
              </form>
              <form action={deleteCategoryAction} className="self-end">
                <input type="hidden" name="id" value={category.id} />
                <button
                  type="submit"
                  aria-label={`Delete category ${category.name}`}
                  className="inline-flex min-h-11 items-center rounded-full px-4 py-2 font-semibold text-red-800"
                >
                  Delete category
                </button>
              </form>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
