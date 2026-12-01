"use client";

import { useActionState, useState } from "react";
import type { RecipeCategory, RecipeFormState } from "@/lib/types";
import { createRecipe } from "@/app/recipes/create/actions";

const initialState: RecipeFormState = {
  values: {
    authorName: "",
    name: "",
    description: "",
    categoryId: "",
    cookingTime: "",
  },
  errors: {},
};

export default function RecipeForm({
  categories,
}: {
  categories: RecipeCategory[];
}) {
  const [state, formAction, pending] = useActionState(
    createRecipe,
    initialState,
  );
  const [ingredients, setIngredients] = useState([""]);
  const [instructions, setInstructions] = useState([""]);

  function updateIngredient(index: number, value: string) {
    setIngredients((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    );
  }

  function updateInstruction(index: number, value: string) {
    setInstructions((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? value : item,
      ),
    );
  }

  return (
    <form action={formAction} className="space-y-8">
      {state.message ? (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {state.message}
        </p>
      ) : null}

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="authorName" className="font-semibold">
            Author name
          </label>
          <input
            id="authorName"
            name="authorName"
            required
            defaultValue={state.values.authorName}
            className="w-full rounded-lg border border-[#d8cfc2] px-4 py-3"
            aria-invalid={state.errors.authorName ? true : undefined}
            aria-describedby={
              state.errors.authorName ? "authorName-error" : undefined
            }
          />
          {state.errors.authorName ? (
            <p id="authorName-error" className="text-sm text-red-700">
              {state.errors.authorName}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="name" className="font-semibold">
            Recipe name
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={state.values.name}
            className="w-full rounded-lg border border-[#d8cfc2] px-4 py-3"
            aria-invalid={state.errors.name ? true : undefined}
            aria-describedby={state.errors.name ? "name-error" : undefined}
          />
          {state.errors.name ? (
            <p id="name-error" className="text-sm text-red-700">
              {state.errors.name}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="font-semibold">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          defaultValue={state.values.description}
          className="w-full resize-y rounded-lg border border-[#d8cfc2] px-4 py-3"
          aria-invalid={state.errors.description ? true : undefined}
          aria-describedby={
            state.errors.description ? "description-error" : undefined
          }
        />
        {state.errors.description ? (
          <p id="description-error" className="text-sm text-red-700">
            {state.errors.description}
          </p>
        ) : null}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="categoryId" className="font-semibold">
            Category
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={state.values.categoryId}
            className="w-full rounded-lg border border-[#d8cfc2] bg-white px-4 py-3"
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
            <p id="categoryId-error" className="text-sm text-red-700">
              {state.errors.categoryId}
            </p>
          ) : null}
          {categories.length === 0 ? (
            <p className="text-sm text-[#777168]">
              No categories are available. Apply migration 0002 to seed them.
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <label htmlFor="cookingTime" className="font-semibold">
            Cooking time (minutes)
          </label>
          <input
            id="cookingTime"
            name="cookingTime"
            type="number"
            required
            min="1"
            step="1"
            defaultValue={state.values.cookingTime}
            className="w-full rounded-lg border border-[#d8cfc2] px-4 py-3"
            aria-invalid={state.errors.cookingTime ? true : undefined}
            aria-describedby={
              state.errors.cookingTime ? "cookingTime-error" : undefined
            }
          />
          {state.errors.cookingTime ? (
            <p id="cookingTime-error" className="text-sm text-red-700">
              {state.errors.cookingTime}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset className="space-y-3">
        <legend className="font-semibold">Ingredients</legend>
        {ingredients.map((ingredient, index) => (
          <div key={index} className="flex gap-3">
            <input
              name="ingredients"
              value={ingredient}
              onChange={(event) =>
                updateIngredient(index, event.target.value)
              }
              className="min-w-0 flex-1 rounded-lg border border-[#d8cfc2] px-4 py-3"
              aria-label={`Ingredient ${index + 1}`}
              aria-invalid={state.errors.ingredients ? true : undefined}
              aria-describedby={
                state.errors.ingredients ? "ingredients-error" : undefined
              }
            />
            {ingredients.length > 1 ? (
              <button
                type="button"
                onClick={() =>
                  setIngredients((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="rounded-lg border border-[#d8cfc2] px-3"
              >
                Remove
              </button>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setIngredients((current) => [...current, ""])}
          className="text-sm font-semibold text-[#98432d]"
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
              onChange={(event) =>
                updateInstruction(index, event.target.value)
              }
              rows={2}
              className="min-w-0 flex-1 resize-y rounded-lg border border-[#d8cfc2] px-4 py-3"
              aria-label={`Instruction ${index + 1}`}
              aria-invalid={state.errors.instructions ? true : undefined}
              aria-describedby={
                state.errors.instructions ? "instructions-error" : undefined
              }
            />
            {instructions.length > 1 ? (
              <button
                type="button"
                onClick={() =>
                  setInstructions((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
                className="rounded-lg border border-[#d8cfc2] px-3"
              >
                Remove
              </button>
            ) : null}
          </div>
        ))}
        <button
          type="button"
          onClick={() => setInstructions((current) => [...current, ""])}
          className="text-sm font-semibold text-[#98432d]"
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

      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-[#bd593b] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Saving..." : "Save recipe"}
      </button>
    </form>
  );
}
