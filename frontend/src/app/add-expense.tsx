import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Colors } from "@/theme/colors";
import { useExpenses } from "@/context/expense-context";
import CategoryIcon from "@/components/category-icon";

const categories = [
  { name: "Shopping" },
  { name: "Food" },
  { name: "Phone" },
  { name: "Entertainment" },
  { name: "Education" },
  { name: "Beauty" },
  { name: "Sports" },
  { name: "Social" },
  { name: "Transportation" },
];

type Operator = "+" | "−" | "×" | "÷";

export default function AddExpenseScreen() {
  const [amount, setAmount] = useState("0");
  const [title, setTitle] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Food");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showCalculator, setShowCalculator] = useState(false);
  // Calculator states
  const [storedValue, setStoredValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [startNewNumber, setStartNewNumber] = useState(false);

  const { addExpense } = useExpenses();

  const dateText = [
    selectedDate.getFullYear(),
    String(selectedDate.getMonth() + 1).padStart(2, "0"),
    String(selectedDate.getDate()).padStart(2, "0"),
  ].join("-");

  // Calculator number input
  function handleNumber(value: string) {
    if (value === ".") {
      if (startNewNumber) {
        setAmount("0.");
        setStartNewNumber(false);
        return;
      }

      if (!amount.includes(".")) {
        setAmount(amount + ".");
      }
      return;
    }

    if (startNewNumber || amount === "0") {
      setAmount(value);
      setStartNewNumber(false);
      return;
    }

    if (amount.replace(".", "").length >= 10) return;

    setAmount(amount + value);
  }

  // Calculator operations
  function calculate(a: number, b: number, op: Operator) {
    switch (op) {
      case "+":
        return a + b;
      case "−":
        return a - b;
      case "×":
        return a * b;
      case "÷":
        return b === 0 ? null : a / b;
    }
  }

  function handleOperator(nextOperator: Operator) {
    const currentValue = Number(amount);

    if (!Number.isFinite(currentValue)) return;

    if (storedValue !== null && operator && !startNewNumber) {
      const result = calculate(storedValue, currentValue, operator);

      if (result === null) {
        Alert.alert("Invalid calculation", "Cannot divide by zero.");
        return;
      }

      setStoredValue(result);
      setAmount(String(Number(result.toFixed(2))));
    } else {
      setStoredValue(currentValue);
    }

    setOperator(nextOperator);
    setStartNewNumber(true);
  }

  // Backspace
  function handleBackspace() {
    if (startNewNumber) return;

    if (amount.length <= 1 || (amount.length === 2 && amount.startsWith("-"))) {
      setAmount("0");
    } else {
      setAmount(amount.slice(0, -1));
    }
  }

  // Clear calculator
  function handleClear() {
    setAmount("0");
    setStoredValue(null);
    setOperator(null);
    setStartNewNumber(false);
  }

  // Get today's date
  function handleToday() {
    setSelectedDate(new Date());
  }

  // Save expense
  async function handleSave() {
    let finalAmount = Number(amount);

    // Complete pending calculation before saving
    if (storedValue !== null && operator) {
      const result = calculate(storedValue, finalAmount, operator);

      if (result === null) {
        Alert.alert("Invalid calculation", "Cannot divide by zero.");
        return;
      }

      finalAmount = Number(result.toFixed(2));
    }

    if (!Number.isFinite(finalAmount) || finalAmount <= 0) {
      Alert.alert(
        "Invalid Amount",
        "Please enter an amount greater than zero.",
      );
      return;
    }

    try {
      await addExpense({
        title: title.trim() || selectedCategory,
        amount: finalAmount,
        category: selectedCategory,
        date: dateText,
      });

      router.back();
    } catch (error) {
      Alert.alert(
        "Save Failed",
        "Your expense could not be saved. Please try again.",
      );
    }
  }

  // Calculator button
  function renderKey(
    label: string,
    onPress: () => void,
    type: "number" | "operator" | "action" | "save" = "number",
  ) {
    return (
      <Pressable
        key={label}
        onPress={onPress}
        style={({ pressed }) => [
          styles.key,
          type === "operator" && styles.operatorKey,
          type === "action" && styles.actionKey,
          type === "save" && styles.actionSave,
          pressed && styles.keyPressed,
        ]}
      >
        <Text
          style={[
            styles.keyText,
            type === "operator" && styles.operatorText,
            type === "action" && styles.actionText,
          ]}
        >
          {label}
        </Text>
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>

        <Text style={styles.headerTitle}>Add Expense</Text>

        <View style={{ width: 55 }} />
      </View>

      {/* Category Section */}
      <ScrollView
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.categoryGrid}>
          {categories.map((category) => {
            const selected = selectedCategory === category.name;

            return (
              <Pressable
                key={category.name}
                onPress={() => {
                  setSelectedCategory(category.name);
                  setShowCalculator(true);
                }}
                style={[
                  styles.categoryCard,
                  selected && styles.selectedCategory,
                ]}
              >
                {selected && (
                  <View style={styles.checkBadge}>
                    <Text style={styles.checkText}>✓</Text>
                  </View>
                )}

                <CategoryIcon category={category.name} size={42} />

                <Text
                  style={styles.categoryName}
                  numberOfLines={2}
                  adjustsFontSizeToFit
                >
                  {category.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Calculator Section */}
      {showCalculator && (
        <View style={styles.calculator}>
          {/* Amount Display */}
          <View style={styles.amountDisplay}>
            <Text style={styles.amountSymbol}>$</Text>
            <Text
              style={styles.amountValue}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {amount}
            </Text>
            {operator && <Text style={styles.pendingOperator}>{operator}</Text>}
          </View>

          {/* Note Input */}
          <View style={styles.noteContainer}>
            <TextInput
              style={styles.noteInput}
              placeholder="Note: Enter a note..."
              placeholderTextColor={Colors.placeholder}
              value={title}
              onChangeText={setTitle}
              maxLength={60}
              returnKeyType="done"
            />
          </View>

          {/* Calculator Keys */}
          <View style={styles.keypad}>
            {renderKey("7", () => handleNumber("7"))}
            {renderKey("8", () => handleNumber("8"))}
            {renderKey("9", () => handleNumber("9"))}
            {renderKey("Today", handleToday, "action")}

            {renderKey("4", () => handleNumber("4"))}
            {renderKey("5", () => handleNumber("5"))}
            {renderKey("6", () => handleNumber("6"))}
            {renderKey("+", () => handleOperator("+"), "operator")}

            {renderKey("1", () => handleNumber("1"))}
            {renderKey("2", () => handleNumber("2"))}
            {renderKey("3", () => handleNumber("3"))}
            {renderKey("−", () => handleOperator("−"), "operator")}

            {renderKey(".", () => handleNumber("."))}
            {renderKey("0", () => handleNumber("0"))}
            {renderKey("⌫", handleBackspace, "action")}
            {renderKey("×", () => handleOperator("×"), "operator")}

            {renderKey("AC", handleClear, "action")}
            {renderKey("÷", () => handleOperator("÷"), "operator")}
            {renderKey("✓", handleSave, "save")}
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 14,
  },

  cancelText: {
    fontSize: 16,
    color: Colors.textSecondary,
    width: 55,
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: Colors.text,
  },

  categoryScroll: {
    flex: 1,
  },

  categoryContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 16,
  },

  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
  },

  categoryCard: {
    width: "23.8%",
    minHeight: 87,
    backgroundColor: "#FFF0F5",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    paddingHorizontal: 3,
    gap: 4,
  },

  selectedCategory: {
    borderColor: Colors.primary,
    backgroundColor: "#F8EAF0",
  },

  categoryName: {
    fontSize: 11,
    fontWeight: "600",
    color: Colors.text,
    textAlign: "center",
    width: "100%",
  },

  checkBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  checkText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },

  // Calculator
  calculator: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    gap: 10,
  },

  amountDisplay: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 8,
  },

  amountSymbol: {
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.text,
    marginRight: 7,
  },

  amountValue: {
    fontSize: 31,
    fontWeight: "bold",
    color: Colors.text,
    maxWidth: "75%",
  },

  pendingOperator: {
    fontSize: 22,
    color: Colors.primary,
    marginLeft: 10,
  },

  noteContainer: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 48,
    justifyContent: "center",
  },

  noteInput: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.inputText,
  },

  keypad: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 7,
  },

  key: {
    width: "23.5%",
    minHeight: 47,
    backgroundColor: Colors.surface,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#F3E8ED",
  },

  operatorKey: {
    backgroundColor: Colors.primaryLight,
  },

  actionKey: {
    backgroundColor: "#FCE4EE",
  },

  keyPressed: {
    opacity: 0.65,
    transform: [{ scale: 0.96 }],
  },

  keyText: {
    fontSize: 23,
    color: Colors.text,
    fontWeight: "500",
  },

  operatorText: {
    color: Colors.text,
    fontWeight: "bold",
  },

  actionText: {
    fontSize: 15,
    color: Colors.primaryDark,
    fontWeight: "bold",
  },

  save: {
    backgroundColor: Colors.primary,
  },

  actionSave: {
    backgroundColor: Colors.primary,
    width: "49%",
  },
});
