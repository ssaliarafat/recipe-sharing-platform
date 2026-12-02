"use client";

import { useState } from "react";
import type { Recipe, RecipeCategory, RecipeStatus } from "@/lib/types";
import { updateRecipeAction } from "@/app/admin/recipes/actions";
import FormField from "@/app/components/FormField";
import SubmitButton from "@/app/components/SubmitButton";

export default function AdminRecipeForm({
  recipe,
  categories,
}: {
  recipe: Recipe;
  categories: RecipeCategory[];
}) {
  const [ingredients, setIngredients] = useState(recipe.ingredients);
  const [instructions, setInstructions] = useState(recipe.instructions);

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
    <form action={updateRecipeAction} className="space-y-7">
      <input type="hidden" name="id" value={recipe.id} />

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="authorName" label="Author name">
          <input
            id="authorName"
            name="authorName"
            required
            maxLength={100}
            defaultValue={recipe.authorName}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
          />
        </FormField>

        <FormField id="name" label="Recipe name">
          <input
            id="name"
            name="name"
            required
            defaultValue={recipe.name}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
          />
        </FormField>
      </div>

      <FormField id="description" label="Description">
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          defaultValue={recipe.description}
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
        />
      </FormField>

      <div className="grid gap-6 sm:grid-cols-2">
        <FormField id="categoryId" label="Category">
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={recipe.categoryId}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="cookingTime" label="Cooking time (minutes)">
          <input
            id="cookingTime"
            name="cookingTime"
            type="number"
            min="1"
            step="1"
            required
            defaultValue={recipe.cookingTime}
            className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
          />
        </FormField>
      </div>

      <FormField id="status" label="Publication status">
        <select
          id="status"
          name="status"
          defaultValue={recipe.status}
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 font-normal"
        >
          {(["pending", "published"] satisfies RecipeStatus[]).map(
            (status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ),
          )}
        </select>
      </FormField>

      <fieldset className="space-y-3">
        <legend className="font-semibold">Ingredients</legend>
        {ingredients.map((ingredient, index) => (
          <div key={index} className="flex gap-3">
            <input
              name="ingredients"
              value={ingredient}
              onChange={(event) => updateIngredient(index, event.target.value)}
              aria-label={`Ingredient ${index + 1}`}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-control bg-white px-4 py-3"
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
      </fieldset>

      <fieldset className="space-y-3">
        <legend className="font-semibold">Instructions</legend>
        {instructions.map((instruction, index) => (
          <div key={index} className="flex gap-3">
            <textarea
              name="instructions"
              value={instruction}
              onChange={(event) => updateInstruction(index, event.target.value)}
              aria-label={`Instruction ${index + 1}`}
              rows={2}
              className="min-h-11 min-w-0 flex-1 resize-y rounded-lg border border-control bg-white px-4 py-3"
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
      </fieldset>

      <SubmitButton>Save recipe</SubmitButton>
    </form>
  );
}
