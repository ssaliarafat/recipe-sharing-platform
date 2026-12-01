"use client";

import { useState } from "react";
import RecipeCard from "@/app/components/RecipeCard";
import type { Recipe, RecipeCategory } from "@/lib/types";
import Link from "next/link";

export default function RecipeCollection({
  recipes,
  categories,
}: {
  recipes: Recipe[];
  categories: RecipeCategory[];
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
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
          className="w-full rounded-lg border border-[#d8cfc2] bg-white px-4 py-3"
        />
      </div>
      <div className="mx-auto max-w-xs space-y-2 text-center">
        <label htmlFor="recipe-category" className="block font-semibold">
          Filter by category
        </label>
        <select
          id="recipe-category"
          value={selectedCategoryId}
          onChange={(event) => setSelectedCategoryId(event.target.value)}
          className="w-full rounded-lg border border-[#d8cfc2] bg-white px-4 py-3"
        >
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {filteredRecipes.length === 0 ? (
        <div
          aria-labelledby="empty-recipes-heading"
          className="rounded-2xl border border-dashed border-[#d8b5a4] bg-white/70 px-6 py-12 text-center"
          role="status"
        >
          <h2
            id="empty-recipes-heading"
            className="text-xl font-semibold text-[#28251f]"
          >
            {searchQuery.trim()
              ? `No recipes found for "${searchQuery.trim()}"`
              : selectedCategory
                ? `No published recipes in ${selectedCategory.name} yet`
                : "No published recipes yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md leading-7 text-[#777168]">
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
