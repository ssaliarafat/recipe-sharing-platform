"use client";

import { useActionState, useState } from "react";
import type { RecipeCategory, RecipeFormState, UserRole } from "@/lib/types";
import { createRecipe } from "@/app/recipes/create/actions";
import FeedbackMessage from "@/app/components/FeedbackMessage";
import FormField from "@/app/components/FormField";
import SubmitButton from "@/app/components/SubmitButton";

const initialState: RecipeFormState = {
  values: {
    name: "",
    description: "",
    categoryId: "",
    cookingTime: "",
  },
  errors: {},
};

export default function RecipeForm({
  categories,
  role,
}: {
  categories: RecipeCategory[];
  role: UserRole;
}) {
  const [state, formAction, pending] = useActionState(
    createRecipe,
    initialState,
  );
  const [ingredients, setIngredients] = useState([""]);
  const [instructions, setInstructions] = useState([""]);

  function updateIngredient(index: number, value: string) {
    setIngredients((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  }

  function updateInstruction(index: number, value: string) {
    setInstructions((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    );
  }

  return (
    <form action={formAction} className="space-y-8">
      {state.message ? (
        <FeedbackMessage tone="error">{state.message}</FeedbackMessage>
      ) : null}

      <p className="text-sm leading-6 text-muted">
        {role === "ADMIN"
          ? "Recipes you create are published immediately."
          : "Your recipe will be reviewed by an admin before it is published."}
      </p>

      <FormField id="name" label="Recipe name">
        <input
          id="name"
          name="name"
          required
          defaultValue={state.values.name}
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
          aria-invalid={state.errors.name ? true : undefined}
          aria-describedby={state.errors.name ? "name-error" : undefined}
        />
        {state.errors.name ? (
          <p id="name-error" role="alert" className="text-sm text-red-700">
            {state.errors.name}
          </p>
        ) : null}
      </FormField>

      <FormField id="description" label="Description">
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          defaultValue={state.values.description}
          className="min-h-11 w-full resize-y rounded-lg border border-control bg-white px-4 py-3"
          aria-invalid={state.errors.description ? true : undefined}
          aria-describedby={
            state.errors.description ? "description-error" : undefined
          }
        />
        {state.errors.description ? (
          <p
            id="description-error"
            role="alert"
            className="text-sm text-red-700"
          >
            {state.errors.description}
          </p>
        ) : null}
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="categoryId" label="Category">
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={state.values.categoryId}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
            aria-invalid={state.errors.categoryId ? true : undefined}
            aria-describedby={
              state.errors.categoryId ? "categoryId-error" : undefined
            }
          >
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {state.errors.categoryId ? (
            <p
              id="categoryId-error"
              role="alert"
              className="text-sm text-red-700"
            >
              {state.errors.categoryId}
            </p>
          ) : null}
          {categories.length === 0 ? (
            <p className="text-sm text-muted">
              No categories are available. Apply migration 0002 to seed them.
            </p>
          ) : null}
        </FormField>

        <FormField id="cookingTime" label="Cooking time (minutes)">
          <input
            id="cookingTime"
            name="cookingTime"
            type="number"
            required
            min="1"
            step="1"
            defaultValue={state.values.cookingTime}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
            aria-invalid={state.errors.cookingTime ? true : undefined}
            aria-describedby={
              state.errors.cookingTime ? "cookingTime-error" : undefined
            }
          />
          {state.errors.cookingTime ? (
            <p
              id="cookingTime-error"
              role="alert"
              className="text-sm text-red-700"
            >
              {state.errors.cookingTime}
            </p>
          ) : null}
        </FormField>
      </div>

      <fieldset className="space-y-3">
        <legend className="font-semibold">Ingredients</legend>
        {ingredients.map((ingredient, index) => (
          <div key={index} className="flex gap-3">
            <input
              name="ingredients"
              value={ingredient}
              onChange={(event) => updateIngredient(index, event.target.value)}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-control bg-white px-4 py-3"
              aria-label={`Ingredient ${index + 1}`}
              aria-invalid={state.errors.ingredients ? true : undefined}
              aria-describedby={
                state.errors.ingredients ? "ingredients-error" : undefined
              }
            />
            {ingredients.length > 1 ? (
              <button
                type="button"
                aria-label={`Remove ingredient ${index + 1}`}
                onClick={() =>
                  setIngredients((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="min-h-11 rounded-lg border border-control px-3"
              >
                Remove
              </button>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setIngredients((current) => [...current, ""])}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-dark"
        >
          Add ingredient
        </button>
        {state.errors.ingredients ? (
          <p
            id="ingredients-error"
            role="alert"
            className="text-sm text-red-700"
          >
            {state.errors.ingredients}
          </p>
        ) : null}
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-semibold">Instructions</legend>
        {instructions.map((instruction, index) => (
          <div key={index} className="flex gap-3">
            <textarea
              name="instructions"
              value={instruction}
              onChange={(event) => updateInstruction(index, event.target.value)}
              rows={2}
              className="min-h-11 min-w-0 flex-1 resize-y rounded-lg border border-control bg-white px-4 py-3"
              aria-label={`Instruction ${index + 1}`}
              aria-invalid={state.errors.instructions ? true : undefined}
              aria-describedby={
                state.errors.instructions ? "instructions-error" : undefined
              }
            />
            {instructions.length > 1 ? (
              <button
                type="button"
                aria-label={`Remove instruction ${index + 1}`}
                onClick={() =>
                  setInstructions((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="min-h-11 rounded-lg border border-control px-3"
              >
                Remove
              </button>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setInstructions((current) => [...current, ""])}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent-dark"
        >
          Add instruction
        </button>
        {state.errors.instructions ? (
          <p
            id="instructions-error"
            role="alert"
            className="text-sm text-red-700"
          >
            {state.errors.instructions}
          </p>
        ) : null}
      </fieldset>

      <SubmitButton disabled={pending}>
        {pending ? "Saving..." : "Save recipe"}
      </SubmitButton>
    </form>
  );
}
