import { loginUser } from "@/app/login/actions";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import FormField from "@/app/components/FormField";
import SubmitButton from "@/app/components/SubmitButton";

export default function LoginForm({
  hasError,
  registered,
}: {
  hasError: boolean;
  registered: boolean;
}) {
  return (
    <form action={loginUser} className="space-y-6">
      {registered ? (
        <FeedbackMessage tone="success">
          Account created. You can now sign in.
        </FeedbackMessage>
      ) : null}

      {hasError ? (
        <FeedbackMessage tone="error">
          Email or password is incorrect.
        </FeedbackMessage>
      ) : null}

      <FormField id="login-email" label="Email">
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
        />
      </FormField>

      <FormField id="login-password" label="Password">
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
        />
      </FormField>

      <SubmitButton>Sign in</SubmitButton>
    </form>
  );
}
