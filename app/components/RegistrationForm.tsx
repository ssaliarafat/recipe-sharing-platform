"use client";

import { useActionState } from "react";
import { registerUser } from "@/app/register/actions";
import type { RegistrationFormState } from "@/lib/types";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import FormField from "@/app/components/FormField";
import SubmitButton from "@/app/components/SubmitButton";

const initialState: RegistrationFormState = {
  values: {
    name: "",
    email: "",
  },
  errors: {},
};

export default function RegistrationForm() {
  const [state, formAction, pending] = useActionState(
    registerUser,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.message ? (
        <FeedbackMessage tone="error">{state.message}</FeedbackMessage>
      ) : null}

      <FormField id="registration-name" label="Name">
        <input
          id="registration-name"
          name="name"
          autoComplete="name"
          required
          maxLength={100}
          defaultValue={state.values.name}
          aria-invalid={state.errors.name ? true : undefined}
          aria-describedby={
            state.errors.name ? "registration-name-error" : undefined
          }
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
        />
        {state.errors.name ? (
          <p
            id="registration-name-error"
            role="alert"
            className="text-sm text-red-800"
          >
            {state.errors.name}
          </p>
        ) : null}
      </FormField>

      <FormField id="registration-email" label="Email">
        <input
          id="registration-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          defaultValue={state.values.email}
          aria-invalid={state.errors.email ? true : undefined}
          aria-describedby={
            state.errors.email ? "registration-email-error" : undefined
          }
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
        />
        {state.errors.email ? (
          <p
            id="registration-email-error"
            role="alert"
            className="text-sm text-red-800"
          >
            {state.errors.email}
          </p>
        ) : null}
      </FormField>

      <FormField id="registration-password" label="Password">
        <input
          id="registration-password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          maxLength={72}
          aria-invalid={state.errors.password ? true : undefined}
          aria-describedby={
            state.errors.password ? "registration-password-error" : undefined
          }
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
        />
        {state.errors.password ? (
          <p
            id="registration-password-error"
            role="alert"
            className="text-sm text-red-800"
          >
            {state.errors.password}
          </p>
        ) : null}
      </FormField>

      <SubmitButton disabled={pending}>
        {pending ? "Creating account..." : "Create account"}
      </SubmitButton>
    </form>
  );
}
