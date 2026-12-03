import Link from "next/link";
import PageHeading from "@/app/components/PageHeading";
import { getPendingRecipesForAdmin } from "@/lib/recipes";

export default async function AdminDashboardPage() {
  const pendingRecipes = await getPendingRecipesForAdmin();

  return (
    <section aria-labelledby="admin-heading" className="space-y-6">
      <PageHeading
        id="admin-heading"
        title="Admin dashboard"
        description="Review submissions and manage recipes and categories."
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Link
          href="/admin/submissions"
          className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">Pending submissions</h2>
          <p className="mt-2 text-muted">
            {pendingRecipes.length} recipe
            {pendingRecipes.length === 1 ? "" : "s"} awaiting review
          </p>
        </Link>
        <Link
          href="/admin/recipes"
          className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold">Manage recipes</h2>
          <p className="mt-2 text-muted">
            Edit, publish, and remove any recipe.
          </p>
        </Link>
      </div>
    </section>
  );
}
