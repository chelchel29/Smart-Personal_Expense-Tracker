import { apiRequest } from "@/services/api";
import type { CategoryIconName } from "@/constants/category-icons";

export type CategoryType = "expense" | "income";

export interface Category {
  id: number;
  user_id: number;
  name: string;
  type: "expense" | "income";
  icon: CategoryIconName;
  color: string;
  background: string;
  is_default: boolean;
  created_at: string;
}

export interface CategoryCreate {
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  background: string;
}

// Get categories belonging to the logged-in user
export async function getCategories(type?: CategoryType): Promise<Category[]> {
  const endpoint = type ? `/categories?type=${type}` : "/categories";

  return apiRequest<Category[]>(endpoint, {}, true);
}

// Create a custom category
export async function createCategory(data: CategoryCreate): Promise<Category> {
  return apiRequest<Category>(
    "/categories",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    true,
  );
}

// Update a category
export async function updateCategory(
  id: number,
  data: Omit<CategoryCreate, "type">,
): Promise<Category> {
  return apiRequest<Category>(
    `/categories/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    true,
  );
}

// Delete a category
export async function deleteCategory(id: number): Promise<{ message: string }> {
  return apiRequest(`/categories/${id}`, { method: "DELETE" }, true);
}
