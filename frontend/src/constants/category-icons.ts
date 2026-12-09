import type { ComponentProps } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";

export type CategoryIconName = ComponentProps<typeof Ionicons>["name"];

export const CATEGORY_ICONS: Record<
  string,
  {
    icon: CategoryIconName;
    color: string;
    background: string;
  }
> = {
  // Expense categories
  Food: {
    icon: "restaurant-outline",
    color: "#E87AA4",
    background: "#FCE4ED",
  },
  Groceries: {
    icon: "cart-outline",
    color: "#D69A45",
    background: "#FFF1D9",
  },
  Travel: {
    icon: "airplane-outline",
    color: "#4388D8",
    background: "#E6F0FD",
  },
  Transport: {
    icon: "bus-outline",
    color: "#4388D8",
    background: "#E6F0FD",
  },
  Transportation: {
    icon: "car-outline",
    color: "#4388D8",
    background: "#E6F0FD",
  },
  Bills: {
    icon: "receipt-outline",
    color: "#9275C7",
    background: "#F0EAFE",
  },
  Utilities: {
    icon: "flash-outline",
    color: "#D69A45",
    background: "#FFF1D9",
  },
  Shopping: {
    icon: "bag-handle-outline",
    color: "#E87AA4",
    background: "#FCE4ED",
  },
  Entertainment: {
    icon: "game-controller-outline",
    color: "#9275C7",
    background: "#F0EAFE",
  },
  Subscriptions: {
    icon: "calendar-outline",
    color: "#4388D8",
    background: "#E6F0FD",
  },
  Education: {
    icon: "school-outline",
    color: "#4388D8",
    background: "#E6F0FD",
  },
  Phone: {
    icon: "phone-portrait-outline",
    color: "#9275C7",
    background: "#F0EAFE",
  },
  Beauty: {
    icon: "brush-outline",
    color: "#E87AA4",
    background: "#FCE4ED",
  },
  Sports: {
    icon: "fitness-outline",
    color: "#27945A",
    background: "#E8F5EC",
  },
  Social: {
    icon: "people-outline",
    color: "#9275C7",
    background: "#F0EAFE",
  },

  // Income categories
  Salary: {
    icon: "briefcase-outline",
    color: "#27945A",
    background: "#E8F5EC",
  },
  Freelance: {
    icon: "laptop-outline",
    color: "#27945A",
    background: "#E8F5EC",
  },
  Business: {
    icon: "business-outline",
    color: "#27945A",
    background: "#E8F5EC",
  },
  Investment: {
    icon: "trending-up-outline",
    color: "#27945A",
    background: "#E8F5EC",
  },
  Gift: {
    icon: "gift-outline",
    color: "#E87AA4",
    background: "#FCE4ED",
  },
  Bonus: {
    icon: "trophy-outline",
    color: "#D69A45",
    background: "#FFF1D9",
  },
  Rental: {
    icon: "home-outline",
    color: "#4388D8",
    background: "#E6F0FD",
  },
  Other: {
    icon: "wallet-outline",
    color: "#A47788",
    background: "#F5EAF0",
  },
};

export function getCategoryIcon(category: string) {
  return CATEGORY_ICONS[category] ?? CATEGORY_ICONS.Other;
}
