import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { auth, signOut } from "@/auth";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#eae3d9] bg-[#faf7f2]/95 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:flex-nowrap sm:gap-4 sm:px-8 sm:py-4 lg:px-12">
        <Link
          href="/"
          aria-label="RecipeShare home"
          className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-sm"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-lg text-white">
            R
          </span>

          <span className="text-xl font-bold tracking-tight text-[#28251f]">
            RecipeShare<span className="text-accent">.</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="w-full min-w-0 sm:w-auto">
          <ul className="flex flex-wrap items-center justify-start gap-1 sm:justify-end sm:gap-3 lg:gap-5">
            <li>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-[#514b43] transition-colors hover:text-accent-dark"
              >
                Home
              </Link>
            </li>

            <li>
              <Link
                href="/recipes"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-dark sm:px-5"
              >
                Explore recipes
                <span aria-hidden="true" className="ml-2">
                  →
                </span>
              </Link>
            </li>
            <li>
              <Link
                href="/recipes/create"
                className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-[#514b43] transition-colors hover:text-accent-dark"
              >
                Create recipe
              </Link>
            </li>
            <Suspense
              fallback={<li aria-hidden="true" className="h-10 w-16" />}
            >
              <SessionControls />
            </Suspense>
          </ul>
        </nav>
      </div>
    </header>
  );
}

async function SessionControls() {
  await connection();
  const session = await auth();

  if (!session?.user) {
    return (
      <>
        <li>
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-[#514b43] transition-colors hover:text-accent-dark"
          >
            Sign in
          </Link>
        </li>
        <li>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-[#514b43] transition-colors hover:text-accent-dark"
          >
            Register
          </Link>
        </li>
      </>
    );
  }

  return (
    <>
      {session.user.role === "ADMIN" ? (
        <li>
          <Link
            href="/admin"
            className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-semibold text-accent-dark"
          >
            Admin
          </Link>
        </li>
      ) : null}
      <li className="flex items-center gap-2">
        <span className="hidden text-sm font-medium text-[#514b43] sm:inline">
          {session.user.name ?? session.user.email}
        </span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="inline-flex min-h-11 items-center rounded-md px-3 py-2 text-sm font-medium text-[#514b43] transition-colors hover:text-accent-dark"
          >
            Sign out
          </button>
        </form>
      </li>
    </>
  );
}
