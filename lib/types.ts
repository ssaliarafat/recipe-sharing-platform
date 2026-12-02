export type RecipeStatus = "pending" | "published";
export type UserRole = "USER" | "ADMIN";

export interface RecipeCategory {
  id: string;
  name: string;
  slug: string;
}

export interface RecipeFormState {
  values: {
    name: string;
    description: string;
    categoryId: string;
    cookingTime: string;
  };
  errors: Record<string, string>;
  message?: string;
}

export interface RegistrationFormState {
  values: {
    name: string;
    email: string;
  };
  errors: Record<string, string>;
  message?: string;
}

export interface Recipe {
  id: string;
  authorName: string;
  name: string;
  description: string;
  categoryId: string;
  category: string;
  ingredients: string[];
  instructions: string[];
  cookingTime: number;
  status: RecipeStatus;
  imageUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}
