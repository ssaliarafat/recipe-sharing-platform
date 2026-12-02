import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import LoadingStatus from "@/app/components/LoadingStatus";
import PageHeading from "@/app/components/PageHeading";
import RegistrationForm from "@/app/components/RegistrationForm";

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingStatus>Loading registration...</LoadingStatus>}>
      <RegisterContent />
    </Suspense>
  );
}

async function RegisterContent() {
  await connection();

  if (await auth()) {
    redirect("/recipes");
  }

  return (
    <section
      aria-labelledby="register-heading"
      className="mx-auto max-w-lg space-y-8"
    >
      <PageHeading
        id="register-heading"
        eyebrow="Join RecipeShare"
        title="Create an account"
      />

      <div className="rounded-2xl border border-[#eae3d9] bg-white p-6 shadow-sm sm:p-8">
        <RegistrationForm />
      </div>
    </section>
  );
}
