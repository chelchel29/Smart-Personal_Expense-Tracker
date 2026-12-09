import { Stack } from "expo-router";
import { ExpenseProvider } from "@/context/expense-context";
import { ProfileProvider } from "@/context/profile-context";

export default function RootLayout() {
  return (
    <ExpenseProvider>
      <ProfileProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="add-expense" />
          <Stack.Screen name="add-income" />
          <Stack.Screen name="budgets" />
          <Stack.Screen name="calendar" />
          <Stack.Screen name="edit-profile" />
        </Stack>
      </ProfileProvider>
    </ExpenseProvider>
  );
}
