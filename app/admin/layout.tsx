import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import LoadingStatus from "@/app/components/LoadingStatus";
import { requireAdminPageAccess } from "@/lib/authorization";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<LoadingStatus>Checking administrator access...</LoadingStatus>}
    >
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}

async function AdminContent({ children }: { children: ReactNode }) {
  await requireAdminPageAccess();

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-accent">
          RecipeShare
        </p>
        <nav aria-label="Administration" className="flex flex-wrap gap-4">
          <Link
            className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-accent-dark"
            href="/admin"
          >
            Dashboard
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-accent-dark"
            href="/admin/submissions"
          >
            Pending submissions
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-accent-dark"
            href="/admin/recipes"
          >
            All recipes
          </Link>
          <Link
            className="inline-flex min-h-11 items-center rounded-md px-3 font-semibold text-accent-dark"
            href="/admin/categories"
          >
            Categories
          </Link>
        </nav>
      </header>
      {children}
    </div>
  );
}
