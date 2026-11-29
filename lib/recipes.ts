// Temporary in-memory demonstration data; these recipes are not persisted.
export const demoRecipes = [
  {
    id: "roasted-tomato-pasta",
    authorName: "RecipeShare Kitchen",
    name: "Roasted Tomato Pasta",
    description:
      "A simple pasta with sweet roasted tomatoes, garlic, and fresh basil.",
    category: "Dinner",
    ingredients: [
      "Pasta",
      "Cherry tomatoes",
      "Garlic",
      "Fresh basil",
      "Olive oil",
    ],
    instructions: [
      "Roast the tomatoes with garlic and olive oil.",
      "Cook the pasta until tender.",
      "Toss the pasta with the roasted tomatoes and fresh basil.",
    ],
    cookingTime: 35,
    status: "published" as const,
  },
  {
    id: "lemon-blueberry-pancakes",
    authorName: "RecipeShare Kitchen",
    name: "Lemon Blueberry Pancakes",
    description:
      "Fluffy pancakes with bright lemon and juicy blueberries for breakfast.",
    category: "Breakfast",
    ingredients: [
      "All-purpose flour",
      "Milk",
      "Egg",
      "Blueberries",
      "Lemon zest",
    ],
    instructions: [
      "Whisk the flour, milk, and egg into a smooth batter.",
      "Fold in the blueberries and lemon zest.",
      "Cook portions on a warm griddle until golden on both sides.",
    ],
    cookingTime: 25,
    status: "published" as const,
  },
  {
    id: "herbed-white-bean-soup",
    authorName: "RecipeShare Kitchen",
    name: "Herbed White Bean Soup",
    description:
      "A comforting white bean soup with herbs and seasonal vegetables.",
    category: "Soup",
    ingredients: ["White beans", "Carrot", "Celery", "Vegetable broth", "Thyme"],
    instructions: [
      "Soften the carrot and celery in a large pot.",
      "Add the white beans, broth, and thyme.",
      "Simmer until the vegetables are tender.",
    ],
    cookingTime: 40,
    status: "draft" as const,
  },
];
