import { useCallback, useState } from "react";

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";

import { Colors } from "@/theme/colors";

import {
  getCategories,
  createCategory,
  type Category,
  type CategoryType,
} from "@/services/category-service";

// ========================================
// CATEGORY SCREEN
// ========================================

export default function CategoriesScreen() {
  const [activeTab, setActiveTab] = useState<CategoryType>("expense");

  const [expenseCategories, setExpenseCategories] = useState<Category[]>([]);

  const [incomeCategories, setIncomeCategories] = useState<Category[]>([]);

  const [modalVisible, setModalVisible] = useState(false);

  const [categoryName, setCategoryName] = useState("");

  const [isSaving, setIsSaving] = useState(false);

  // Current category list
  const categories =
    activeTab === "expense" ? expenseCategories : incomeCategories;

  // ========================================
  // LOAD CATEGORIES FROM BACKEND
  // ========================================

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadCategories() {
        try {
          const [expenses, incomes] = await Promise.all([
            getCategories("expense"),
            getCategories("income"),
          ]);

          if (isActive) {
            setExpenseCategories(expenses);
            setIncomeCategories(incomes);
          }
        } catch (error) {
          if (isActive) {
            Alert.alert(
              "Error",
              error instanceof Error
                ? error.message
                : "Failed to load categories. Please try again.",
            );
          }
        }
      }

      loadCategories();

      return () => {
        isActive = false;
      };
    }, []),
  );

  // ========================================
  // GET CATEGORY ICON
  // ========================================

  function getCategoryIcon(
    categoryName: string,
  ): keyof typeof Ionicons.glyphMap {
    const name = categoryName.toLowerCase().trim();

    if (
      name.includes("drink") ||
      name.includes("coffee") ||
      name.includes("tea")
    ) {
      return "cafe-outline";
    }

    if (name.includes("food")) {
      return "restaurant-outline";
    }

    if (name.includes("grocer")) {
      return "cart-outline";
    }

    if (name.includes("transport") || name.includes("taxi")) {
      return "car-outline";
    }

    if (name.includes("travel")) {
      return "airplane-outline";
    }

    if (name.includes("shopping")) {
      return "bag-handle-outline";
    }

    if (name.includes("education")) {
      return "school-outline";
    }

    if (name.includes("health")) {
      return "heart-outline";
    }

    if (name.includes("entertainment")) {
      return "game-controller-outline";
    }

    if (name.includes("house") || name.includes("housing")) {
      return "home-outline";
    }

    if (name.includes("salary")) {
      return "briefcase-outline";
    }

    if (name.includes("freelance")) {
      return "laptop-outline";
    }

    if (name.includes("business")) {
      return "business-outline";
    }

    if (name.includes("investment")) {
      return "trending-up-outline";
    }

    if (name.includes("gift")) {
      return "gift-outline";
    }

    if (name.includes("bonus")) {
      return "trophy-outline";
    }

    if (name.includes("rental")) {
      return "home-outline";
    }

    if (name.includes("bill") || name.includes("utilit")) {
      return "receipt-outline";
    }

    if (name.includes("subscription")) {
      return "calendar-outline";
    }

    if (name.includes("phone")) {
      return "phone-portrait-outline";
    }

    if (name.includes("beauty")) {
      return "brush-outline";
    }

    if (name.includes("sport")) {
      return "fitness-outline";
    }

    if (name.includes("social")) {
      return "people-outline";
    }

    if (name.includes("other")) {
      return "wallet-outline";
    }

    return "pricetag-outline";
  }

  // ========================================
  // ADD CATEGORY
  // ========================================

  async function handleAddCategory() {
    const name = categoryName.trim();

    if (!name) {
      Alert.alert("Missing Information", "Please enter a category name.");
      return;
    }

    // Check duplicate category names
    const exists = categories.some(
      (item) => item.name.toLowerCase() === name.toLowerCase(),
    );

    if (exists) {
      Alert.alert("Category Exists", "This category already exists.");
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      // Save category to backend database
      const newCategory = await createCategory({
        name,
        type: activeTab,
        icon: getCategoryIcon(name),
        color: Colors.primary,
        background: "#FCE4ED",
      });

      // Update the correct category list
      if (activeTab === "expense") {
        setExpenseCategories((previous) => [...previous, newCategory]);
      } else {
        setIncomeCategories((previous) => [...previous, newCategory]);
      }

      setCategoryName("");
      setModalVisible(false);

      Alert.alert("Success", "Category added successfully.");
    } catch (error) {
      Alert.alert(
        "Unable to Add Category",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ========================================
  // CLOSE MODAL
  // ========================================

  function closeModal() {
    if (isSaving) return;

    setModalVisible(false);
    setCategoryName("");
  }

  // ========================================
  // CATEGORY LIST ITEM
  // ========================================

  function renderCategory(item: Category, index: number) {
    return (
      <Pressable
        key={item.id}
        style={[
          styles.categoryRow,
          index === categories.length - 1 && styles.lastCategoryRow,
        ]}
        onPress={() =>
          router.push({
            pathname: "/edit-category",
            params: {
              categoryId: String(item.id),
            },
          })
        }
      >
        {/* Category Icon */}
        <View
          style={[styles.iconBackground, { backgroundColor: item.background }]}
        >
          <Ionicons name={item.icon} size={22} color={item.color} />
        </View>

        {/* Category Name */}
        <Text style={styles.categoryName}>{item.name}</Text>

        {/* Arrow */}
        <Ionicons
          name="chevron-forward"
          size={20}
          color={Colors.textSecondary}
        />
      </Pressable>
    );
  }

  // ========================================
  // SCREEN UI
  // ========================================

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.replace("/(tabs)/profile")}>
          <Ionicons name="arrow-back" size={24} />
        </Pressable>

        <Text style={styles.headerTitle}>Categories</Text>

        <View style={styles.headerSpace} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Expense and Income Tabs */}
        <View style={styles.tabContainer}>
          <Pressable
            onPress={() => setActiveTab("expense")}
            style={[styles.tab, activeTab === "expense" && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "expense" && styles.activeTabText,
              ]}
            >
              Expense
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab("income")}
            style={[styles.tab, activeTab === "income" && styles.activeTab]}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "income" && styles.activeTabText,
              ]}
            >
              Income
            </Text>
          </Pressable>
        </View>

        {/* Category Card */}
        <View style={styles.categoryCard}>
          {/* Category Heading */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {activeTab === "expense"
                ? "Expense Categories"
                : "Income Categories"}
            </Text>

            <Text style={styles.categoryCount}>
              {categories.length} categories
            </Text>
          </View>

          {/* Category List */}
          <View style={styles.categoryList}>
            {categories.map((item, index) => renderCategory(item, index))}
          </View>

          {/* Add Category Button */}
          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.pressed,
            ]}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add" size={27} color={Colors.surface} />

            <Text style={styles.addButtonText}>Add Category</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* ================================== */}
      {/* ADD CATEGORY MODAL */}
      {/* ================================== */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeModal} />

          <View style={styles.modalCard}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Category</Text>

              <Pressable onPress={closeModal} disabled={isSaving}>
                <Ionicons
                  name="close-circle-outline"
                  size={27}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

            <Text style={styles.modalSubtitle}>
              Create a new {activeTab === "expense" ? "expense" : "income"}{" "}
              category.
            </Text>

            {/* Category Name */}
            <Text style={styles.inputLabel}>Category Name</Text>

            <TextInput
              style={styles.input}
              placeholder="Enter category name"
              placeholderTextColor={Colors.placeholder}
              value={categoryName}
              onChangeText={setCategoryName}
              maxLength={100}
              autoCapitalize="words"
              editable={!isSaving}
            />

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <Pressable
                style={styles.cancelButton}
                onPress={closeModal}
                disabled={isSaving}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={[styles.saveButton, isSaving && { opacity: 0.6 }]}
                onPress={handleAddCategory}
                disabled={isSaving}
              >
                <Text style={styles.saveText}>
                  {isSaving ? "Saving..." : "Add Category"}
                </Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// ========================================
// STYLES
// ========================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 10,
  },

  backButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: Colors.surfaceLight,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    flex: 1,
    fontSize: 23,
    fontWeight: "bold",
    color: Colors.text,
    marginLeft: 12,
  },

  headerSpace: {
    width: 10,
  },

  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 25,
  },

  // Tabs
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#F8DDE9",
    borderRadius: 30,
    padding: 3,
    marginBottom: 18,
  },

  tab: {
    flex: 1,
    height: 46,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },

  activeTab: {
    backgroundColor: Colors.primary,
  },

  tabText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.text,
  },

  activeTabText: {
    color: Colors.surface,
  },

  // Category Card
  categoryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingTop: 15,
    paddingBottom: 16,
    elevation: 2,
    shadowColor: Colors.text,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 12,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.text,
  },

  categoryCount: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  categoryList: {
    marginBottom: 16,
  },

  // Category Row
  categoryRow: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3E5EB",
    gap: 12,
  },

  lastCategoryRow: {
    borderBottomWidth: 0,
  },

  iconBackground: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: Colors.surfaceLight,
    alignItems: "center",
    justifyContent: "center",
  },

  categoryName: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },

  // Add Button
  addButton: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.buttonStart,
    borderRadius: 13,
    marginTop: 6,
  },

  addButtonText: {
    fontSize: 15,
    fontWeight: "bold",
    color: Colors.surface,
  },

  pressed: {
    opacity: 0.75,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(50, 20, 35, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },

  modalCard: {
    width: "100%",
    backgroundColor: Colors.surface,
    borderRadius: 22,
    padding: 22,
    elevation: 6,
  },

  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
  },

  modalSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 22,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.heading,
    marginBottom: 8,
  },

  input: {
    height: 52,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: Colors.inputText,
    backgroundColor: Colors.surfaceLight,
  },

  modalButtons: {
    flexDirection: "row",
    gap: 12,
    marginTop: 25,
  },

  cancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.surfaceLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },

  cancelText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontWeight: "600",
  },

  saveButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  saveText: {
    color: Colors.surface,
    fontSize: 14,
    fontWeight: "bold",
  },
});
