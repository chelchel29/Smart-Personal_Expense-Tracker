export type CategoryType = "expense" | "income";

export interface Category {
  id: number;
  user_id: number;
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  background: string;
  is_default: boolean;
  created_at: string;
}
