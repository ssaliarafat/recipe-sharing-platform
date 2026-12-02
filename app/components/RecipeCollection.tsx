"use client";

import { useEffect, useState } from "react";
import RecipeCard from "@/app/components/RecipeCard";
import type { Recipe, RecipeCategory } from "@/lib/types";
import Link from "next/link";

function isRecipeCategory(value: unknown): value is RecipeCategory {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return (
    "id" in value &&
    typeof value.id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "slug" in value &&
    typeof value.slug === "string"
  );
}

function readCategories(value: unknown): RecipeCategory[] | null {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) ||
    !("categories" in value) ||
    !Array.isArray(value.categories)
  ) {
    return null;
  }

  const categoryValues: unknown[] = value.categories;
  const categories: RecipeCategory[] = [];

  for (const category of categoryValues) {
    if (!isRecipeCategory(category)) {
      return null;
    }

    categories.push(category);
  }

  return categories;
}

function readErrorMessage(value: unknown): string | null {
  if (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }

  return null;
}

export default function RecipeCollection({ recipes }: { recipes: Recipe[] }) {
  const [categories, setCategories] = useState<RecipeCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      setCategoriesLoading(true);
      setCategoriesError(null);

      try {
        const response = await fetch("/api/categories", {
          signal: controller.signal,
        });
        const payload: unknown = await response.json();

        if (!response.ok) {
          throw new Error(
            readErrorMessage(payload) ?? "Unable to load recipe categories.",
          );
        }

        const loadedCategories = readCategories(payload);
        if (!loadedCategories) {
          throw new Error("The category response was invalid.");
        }

        setCategories(loadedCategories);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setCategoriesError(
          error instanceof Error
            ? error.message
            : "Unable to load recipe categories.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, [retryCount]);

  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId,
  );
  const filteredRecipes = recipes.filter((recipe) => {
    const matchesCategory =
      !selectedCategory || recipe.categoryId === selectedCategory.id;

    const matchesSearch = recipe.name
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });
  return (
    <div className="space-y-6">
      <div className="mx-auto max-w-md space-y-2 text-center">
        <label htmlFor="recipe-search" className="block font-semibold">
          Search recipes by name
        </label>
        <input
          id="recipe-search"
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="e.g. Matooke"
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3 placeholder:text-muted"
        />
      </div>
      <div className="mx-auto max-w-xs space-y-2 text-center">
        <label htmlFor="recipe-category" className="block font-semibold">
          Filter by category
        </label>
        <select
          id="recipe-category"
          value={selectedCategoryId}
          disabled={categoriesLoading || categoriesError !== null}
          onChange={(event) => setSelectedCategoryId(event.target.value)}
          className="min-h-11 w-full rounded-lg border border-control bg-white px-4 py-3"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {categoriesLoading ? (
          <p role="status" className="text-sm text-muted">
            Loading categories...
          </p>
        ) : null}
        {categoriesError ? (
          <div className="space-y-2" role="alert">
            <p className="text-sm text-red-700">{categoriesError}</p>
            <button
              type="button"
              onClick={() => setRetryCount((current) => current + 1)}
              className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-accent-dark underline"
            >
              Retry loading categories
            </button>
          </div>
        ) : null}
      </div>

      {filteredRecipes.length === 0 ? (
        <div
          aria-labelledby="empty-recipes-heading"
          className="rounded-2xl border border-dashed border-[#d8b5a4] bg-white/70 px-6 py-12 text-center"
          role="status"
        >
          <h2
            id="empty-recipes-heading"
            className="break-words text-xl font-semibold text-[#28251f]"
          >
            {searchQuery.trim()
              ? `No recipes found for "${searchQuery.trim()}"`
              : selectedCategory
                ? `No published recipes in ${selectedCategory.name} yet`
                : "No published recipes yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md leading-7 text-muted">
            {searchQuery.trim()
              ? "Try another recipe name or clear your search."
              : selectedCategory
                ? "There are no recipes to browse in this category right now. Choose another category or All Categories."
                : "There are no recipes to browse right now. Please check back soon."}
          </p>
        </div>
      ) : (
        <>
          {selectedCategory ? (
            <h2 className="text-center text-2xl font-semibold text-[#28251f]">
              {selectedCategory.name}
            </h2>
          ) : null}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRecipes.map((recipe) => (
              <Link
                key={recipe.id}
                href={`/recipes/${recipe.id}`}
                className="block h-full"
              >
                <RecipeCard
                  name={recipe.name}
                  description={recipe.description}
                  category={recipe.category}
                />
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
