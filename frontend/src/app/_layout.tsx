import { Stack } from "expo-router";

import { ExpenseProvider } from "@/context/expense-context";
import { ProfileProvider } from "@/context/profile-context";
import { CurrencyProvider } from "@/context/currency-context";

export const unstable_settings = {
  anchor: "index",
};

export default function RootLayout() {
  return (
    <ExpenseProvider>
      <ProfileProvider>
        <CurrencyProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="welcome" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="add-expense" />
            <Stack.Screen name="add-income" />
            <Stack.Screen name="budgets" />
            <Stack.Screen name="calendar" />
            <Stack.Screen name="edit-profile" />
            <Stack.Screen name="app-settings" />
          </Stack>
        </CurrencyProvider>
      </ProfileProvider>
    </ExpenseProvider>
  );
}
