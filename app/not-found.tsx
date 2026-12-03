import Link from "next/link";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import PageHeading from "@/app/components/PageHeading";

export default function NotFound() {
  return (
    <section
      aria-labelledby="not-found-heading"
      className="mx-auto max-w-2xl space-y-6"
    >
      <PageHeading
        id="not-found-heading"
        title="Page not found"
        description="The page or recipe you requested is unavailable."
      />
      <FeedbackMessage tone="info">
        A recipe may be unavailable because it was removed or is still awaiting
        review.
      </FeedbackMessage>
      <Link
        href="/recipes"
        className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 py-2.5 font-semibold text-white transition-colors hover:bg-accent-dark"
      >
        Browse published recipes
      </Link>
    </section>
  );
}
