"use client";

import Link from "next/link";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import PageHeading from "@/app/components/PageHeading";

type AppErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AppError({ reset }: AppErrorProps) {
  return (
    <section
      aria-labelledby="app-error-heading"
      className="mx-auto max-w-2xl space-y-6"
    >
      <PageHeading id="app-error-heading" title="Something went wrong" />
      <FeedbackMessage tone="error">
        We couldn&apos;t complete that request. Please try again.
      </FeedbackMessage>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-accent-dark"
        >
          Try again
        </button>
        <Link
          href="/recipes"
          className="inline-flex min-h-11 items-center rounded-full px-5 py-2.5 font-semibold text-accent-dark hover:bg-[#f4efe7]"
        >
          Browse recipes
        </Link>
      </div>
    </section>
  );
}
