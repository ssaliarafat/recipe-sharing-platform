import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import LoadingStatus from "@/app/components/LoadingStatus";
import LoginForm from "@/app/components/LoginForm";
import PageHeading from "@/app/components/PageHeading";

type LoginPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <Suspense fallback={<LoadingStatus>Loading sign in...</LoadingStatus>}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: LoginPageProps) {
  await connection();

  if (await auth()) {
    redirect("/recipes");
  }

  const params = await searchParams;

  return (
    <section
      aria-labelledby="login-heading"
      className="mx-auto max-w-lg space-y-8"
    >
      <PageHeading id="login-heading" eyebrow="Welcome back" title="Sign in" />

      <div className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm sm:p-8">
        <LoginForm
          hasError={params.error === "credentials"}
          registered={params.registered === "1"}
        />
      </div>
    </section>
  );
}
