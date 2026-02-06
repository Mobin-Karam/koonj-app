import { api } from "./client";
import type { HubCategory } from "../types/api";

export async function listCategories() {
  const res = await api.get<{ categories: HubCategory[] }>("/hubs/categories");
  return res.data.categories;
}

export async function createCategory(input: {
  name: string;
  description?: string;
  icon?: string;
  order?: number;
}) {
  const res = await api.post<{ category: HubCategory }>("/hubs/categories", input);
  return res.data.category;
}

export async function updateCategory(
  categoryId: string,
  patch: Partial<{ name: string; description: string; icon: string; order: number }>
) {
  const res = await api.patch<{ category: HubCategory }>(`/hubs/categories/${categoryId}`, patch);
  return res.data.category;
}

export async function deleteCategory(categoryId: string) {
  const res = await api.delete<{ ok: true }>(`/hubs/categories/${categoryId}`);
  return res.data;
}
