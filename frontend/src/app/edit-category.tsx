import { useEffect, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useLocalSearchParams } from "expo-router";

import { Colors } from "@/theme/colors";

import {
  getCategories,
  updateCategory,
  deleteCategory,
  type Category,
  type CategoryType,
} from "@/services/category-service";

// ========================================
// AVAILABLE CATEGORY ICONS
// ========================================

const ICON_OPTIONS: Array<keyof typeof Ionicons.glyphMap> = [
  "cart-outline",
  "car-outline",
  "home-outline",
  "heart-outline",
  "book-outline",
  "bag-handle-outline",
  "game-controller-outline",
  "cash-outline",
  "restaurant-outline",
  "ellipsis-horizontal",
];

// ========================================
// EDIT CATEGORY SCREEN
// ========================================

export default function EditCategoryScreen() {
  const { categoryId } = useLocalSearchParams<{
    categoryId: string;
  }>();

  // Category information
  const [category, setCategory] = useState<Category | null>(null);

  const [categoryName, setCategoryName] = useState("");

  const [categoryType, setCategoryType] = useState<CategoryType>("expense");

  const [selectedIcon, setSelectedIcon] =
    useState<keyof typeof Ionicons.glyphMap>("cart-outline");

  const [categoryColor, setCategoryColor] = useState<string>(Colors.primary);

  const [categoryBackground, setCategoryBackground] =
    useState<string>("#FCE4ED");

  const [isLoading, setIsLoading] = useState(true);

  const [isSaving, setIsSaving] = useState(false);

  // ========================================
  // LOAD CATEGORY
  // ========================================

  useEffect(() => {
    let isActive = true;

    async function loadCategory() {
      try {
        const allCategories = await getCategories();

        const selectedCategory = allCategories.find(
          (item) => item.id === Number(categoryId),
        );

        if (!selectedCategory) {
          Alert.alert(
            "Category Not Found",
            "This category could not be found.",
            [{ text: "OK", onPress: () => router.back() }],
          );
          return;
        }

        if (isActive) {
          setCategory(selectedCategory);
          setCategoryName(selectedCategory.name);
          setCategoryType(selectedCategory.type);
          setSelectedIcon(
            selectedCategory.icon as keyof typeof Ionicons.glyphMap,
          );
          setCategoryColor(selectedCategory.color);
          setCategoryBackground(selectedCategory.background);
        }
      } catch (error) {
        if (isActive) {
          Alert.alert(
            "Error",
            error instanceof Error ? error.message : "Failed to load category.",
            [{ text: "OK", onPress: () => router.back() }],
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      isActive = false;
    };
  }, [categoryId]);

  // ========================================
  // SAVE CATEGORY
  // ========================================

  async function handleSaveChanges() {
    if (!category) return;

    const name = categoryName.trim();

    if (!name) {
      Alert.alert("Missing Information", "Please enter a category name.");
      return;
    }

    if (isSaving) return;

    try {
      setIsSaving(true);

      await updateCategory(category.id, {
        name,
        icon: selectedIcon,
        color: categoryColor,
        background: categoryBackground,
      });

      Alert.alert("Success", "Category updated successfully.", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Update Failed",
        error instanceof Error
          ? error.message
          : "Unable to update category. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ========================================
  // DELETE CATEGORY
  // ========================================

  function handleDeleteCategory() {
    if (!category) return;

    if (category.is_default) {
      Alert.alert("Default Category", "Default categories cannot be deleted.");
      return;
    }

    Alert.alert(
      "Delete Category",
      `Are you sure you want to delete "${category.name}"?`,
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              setIsSaving(true);

              await deleteCategory(category.id);

              Alert.alert("Success", "Category deleted successfully.", [
                {
                  text: "OK",
                  onPress: () => router.back(),
                },
              ]);
            } catch (error) {
              Alert.alert(
                "Delete Failed",
                error instanceof Error
                  ? error.message
                  : "Unable to delete category.",
              );
            } finally {
              setIsSaving(false);
            }
          },
        },
      ],
    );
  }

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading category...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!category) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Category not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ========================================
  // SCREEN UI
  // ========================================

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
          disabled={isSaving}
        >
          <Ionicons name="arrow-back" size={26} color={Colors.text} />
        </Pressable>

        <Text style={styles.headerTitle}>Edit Category</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.mainCard}>
          {/* ================================== */}
          {/* CATEGORY ICON PREVIEW */}
          {/* ================================== */}

          <View style={styles.previewContainer}>
            <View
              style={[
                styles.iconPreview,
                { backgroundColor: categoryBackground },
              ]}
            >
              <Ionicons name={selectedIcon} size={38} color={categoryColor} />
            </View>

            <View style={styles.editIconBadge}>
              <Ionicons name="pencil" size={21} color={Colors.primaryDark} />
            </View>

            <Text style={styles.previewLabel}>Category Icon</Text>
          </View>

          {/* ================================== */}
          {/* CATEGORY NAME */}
          {/* ================================== */}

          <Text style={styles.sectionLabel}>Category Name</Text>

          <View style={styles.nameInputContainer}>
            <Ionicons name={selectedIcon} size={28} color={Colors.primary} />

            <TextInput
              style={styles.nameInput}
              value={categoryName}
              onChangeText={setCategoryName}
              placeholder="Enter category name"
              placeholderTextColor={Colors.placeholder}
              maxLength={100}
              autoCapitalize="words"
              editable={!isSaving}
            />
          </View>

          {/* ================================== */}
          {/* CATEGORY TYPE */}
          {/* ================================== */}

          <Text style={styles.sectionLabel}>Category Type</Text>

          <View style={styles.typeContainer}>
            <View
              style={[
                styles.typeButton,
                categoryType === "expense" && styles.activeTypeButton,
              ]}
            >
              {categoryType === "expense" && (
                <Ionicons name="checkmark" size={22} color={Colors.surface} />
              )}

              <Text
                style={[
                  styles.typeText,
                  categoryType === "expense" && styles.activeTypeText,
                ]}
              >
                Expense
              </Text>
            </View>

            <View
              style={[
                styles.typeButton,
                categoryType === "income" && styles.activeTypeButton,
              ]}
            >
              {categoryType === "income" && (
                <Ionicons name="checkmark" size={22} color={Colors.surface} />
              )}

              <Text
                style={[
                  styles.typeText,
                  categoryType === "income" && styles.activeTypeText,
                ]}
              >
                Income
              </Text>
            </View>
          </View>

          {/* ================================== */}
          {/* CHOOSE ICON */}
          {/* ================================== */}

          <Text style={styles.sectionLabel}>Choose Icon</Text>

          <View style={styles.iconGrid}>
            {ICON_OPTIONS.map((iconName) => {
              const selected = selectedIcon === iconName;

              return (
                <Pressable
                  key={iconName}
                  style={[
                    styles.iconOption,
                    selected && styles.selectedIconOption,
                  ]}
                  onPress={() => setSelectedIcon(iconName)}
                  disabled={isSaving}
                >
                  <Ionicons name={iconName} size={24} color={Colors.primary} />
                </Pressable>
              );
            })}
          </View>

          {/* ================================== */}
          {/* SAVE CHANGES */}
          {/* ================================== */}

          <Pressable
            style={[styles.saveButton, isSaving && styles.disabledButton]}
            onPress={handleSaveChanges}
            disabled={isSaving}
          >
            <Text style={styles.saveButtonText}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Text>
          </Pressable>

          {/* ================================== */}
          {/* DELETE CATEGORY */}
          {/* ================================== */}

          <Pressable
            style={styles.deleteButton}
            onPress={handleDeleteCategory}
            disabled={isSaving}
          >
            <Text style={styles.deleteButtonText}>Delete Category</Text>
          </Pressable>
        </View>
      </ScrollView>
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
    paddingHorizontal: 18,
    paddingVertical: 8,
    gap: 12,
  },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FCE4ED",
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: Colors.text,
  },

  // Scroll Content
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 25,
  },

  // Main White Card
  mainCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 15,
    elevation: 2,
    shadowColor: "#B85B80",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  // Category Icon Preview
  previewContainer: {
    alignItems: "center",
    marginBottom: 5,
  },

  iconPreview: {
    width: 75,
    height: 75,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  editIconBadge: {
    position: "absolute",
    top: 48,
    right: "34%",
    width: 29,
    height: 29,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },

  previewLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666666",
    marginTop: 7,
  },

  // Section Labels
  sectionLabel: {
    fontSize: 15,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 10,
    marginTop: 19,
  },

  // Category Name
  nameInputContainer: {
    height: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: 1.2,
    borderColor: "#F4D6E2",
    borderRadius: 13,
  },

  nameInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: Colors.text,
  },

  // Category Type
  typeContainer: {
    flexDirection: "row",
    gap: 9,
  },

  typeButton: {
    flex: 1,
    height: 41,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 25,
    borderWidth: 1.2,
    borderColor: "#F4D6E2",
  },

  activeTypeButton: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },

  typeText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.text,
  },

  activeTypeText: {
    color: Colors.surface,
  },

  // Choose Icon
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 7,
  },

  iconOption: {
    width: "18%",
    aspectRatio: 1,
    borderRadius: 11,
    backgroundColor: "#FCE8F0",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: "transparent",
  },

  selectedIconOption: {
    borderColor: Colors.primary,
    backgroundColor: "#FCE4ED",
  },

  // Save Changes
  saveButton: {
    height: 46,
    backgroundColor: Colors.buttonStart,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 19,
  },

  saveButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.surface,
  },

  disabledButton: {
    opacity: 0.6,
  },

  // Delete Category
  deleteButton: {
    height: 44,
    borderWidth: 1.3,
    borderColor: Colors.primary,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  deleteButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#E52D65",
  },

  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  loadingText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
