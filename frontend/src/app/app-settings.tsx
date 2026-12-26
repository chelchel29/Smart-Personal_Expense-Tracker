import { useEffect, useState } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { Colors } from "@/theme/colors";
import { useCurrency } from "@/context/currency-context";

// ========================================
// TYPES
// ========================================

type Currency = "USD" | "MMK";

// ========================================
// APP SETTINGS SCREEN
// ========================================

export default function AppSettingsScreen() {
  const router = useRouter();

  const {
    currency,
    setCurrency,
    exchangeRate,
    setExchangeRate,
    isCurrencyLoaded,
  } = useCurrency();

  const [exchangeRateDraft, setExchangeRateDraft] = useState("2100");

  // ========================================
  // SYNCHRONIZE EXCHANGE RATE
  // ========================================

  useEffect(() => {
    if (isCurrencyLoaded) {
      setExchangeRateDraft(String(exchangeRate));
    }
  }, [exchangeRate, isCurrencyLoaded]);

  // ========================================
  // SELECT CURRENCY
  // ========================================

  const selectCurrency = async (value: Currency) => {
    try {
      await setCurrency(value);
    } catch (error) {
      console.error("Failed to update currency:", error);

      Alert.alert("Update Failed", "Unable to save your currency preference.");
    }
  };

  // ========================================
  // SAVE EXCHANGE RATE
  // ========================================

  const saveExchangeRate = async () => {
    const rate = Number(exchangeRateDraft);

    if (
      exchangeRateDraft.trim() === "" ||
      !Number.isFinite(rate) ||
      rate <= 0
    ) {
      Alert.alert(
        "Invalid Exchange Rate",
        "Please enter a valid exchange rate greater than zero.",
      );
      return;
    }

    try {
      await setExchangeRate(rate);

      setExchangeRateDraft(String(rate));

      Alert.alert("Success", `1 USD = Ks ${rate.toLocaleString("en-US")}`);
    } catch (error) {
      console.error("Failed to save exchange rate:", error);

      Alert.alert(
        "Save Failed",
        "Unable to save the exchange rate. Please try again.",
      );
    }
  };

  // ========================================
  // LOADING SCREEN
  // ========================================

  if (!isCurrencyLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  // ========================================
  // SCREEN UI
  // ========================================

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}

      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={29} color={Colors.text} />
        </Pressable>

        <Text style={styles.headerTitle}>App Settings</Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* ================================== */}
      {/* CURRENCY SETTINGS */}
      {/* ================================== */}

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View style={styles.iconBox}>
            <Ionicons name="layers" size={27} color={Colors.primary} />
          </View>

          <View style={styles.sectionInfo}>
            <Text style={styles.sectionTitle}>Currency Settings</Text>

            <Text style={styles.sectionDescription}>
              Choose your preferred currency.
            </Text>
          </View>
        </View>

        {/* Currency Options */}

        <View style={styles.currencyOptions}>
          {/* USD */}

          <Pressable
            style={[
              styles.currencyOption,
              currency === "USD" && styles.selectedOption,
            ]}
            onPress={() => selectCurrency("USD")}
          >
            <Text style={styles.flag}>🇺🇸</Text>

            <Text style={styles.currencyText}>USD ( $ )</Text>

            <Ionicons
              name={currency === "USD" ? "radio-button-on" : "radio-button-off"}
              size={22}
              color={currency === "USD" ? Colors.primary : Colors.textSecondary}
            />
          </Pressable>

          {/* MMK */}

          <Pressable
            style={[
              styles.currencyOption,
              currency === "MMK" && styles.selectedOption,
            ]}
            onPress={() => selectCurrency("MMK")}
          >
            <Text style={styles.flag}>🇲🇲</Text>

            <Text style={styles.currencyText}>MMK ( Ks )</Text>

            <Ionicons
              name={currency === "MMK" ? "radio-button-on" : "radio-button-off"}
              size={22}
              color={currency === "MMK" ? Colors.primary : Colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* ================================== */}
      {/* EXCHANGE RATE SETTINGS */}
      {/* ================================== */}

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View style={styles.iconBox}>
            <Ionicons name="cash-outline" size={27} color={Colors.primary} />
          </View>

          <View style={styles.sectionInfo}>
            <Text style={styles.sectionTitle}>Exchange Rate</Text>

            <Text style={styles.sectionDescription}>
              Set your USD to MMK conversion rate.
            </Text>
          </View>
        </View>

        <View style={styles.exchangeRateBox}>
          <Text style={styles.exchangeRateLabel}>1 USD equals</Text>

          <View style={styles.exchangeRateInputRow}>
            <Text style={styles.kyatSymbol}>Ks</Text>

            <TextInput
              style={styles.exchangeRateInput}
              value={exchangeRateDraft}
              onChangeText={(value) => {
                setExchangeRateDraft(value.replace(/[^0-9.]/g, ""));
              }}
              keyboardType="decimal-pad"
              placeholder="Enter exchange rate"
              placeholderTextColor={Colors.placeholder}
            />

            <Text style={styles.mmkLabel}>MMK</Text>
          </View>

          <Text style={styles.exchangeRateHint}>
            Example: 1 USD = 2,100 MMK
          </Text>

          <Pressable style={styles.saveRateButton} onPress={saveExchangeRate}>
            <Text style={styles.saveRateButtonText}>Save Exchange Rate</Text>
          </Pressable>
        </View>
      </View>

      {/* ================================== */}
      {/* ABOUT APP */}
      {/* ================================== */}

      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <View style={styles.iconBox}>
            <Ionicons
              name="information-circle-outline"
              size={29}
              color={Colors.primary}
            />
          </View>

          <View style={styles.sectionInfo}>
            <Text style={styles.sectionTitle}>About App</Text>

            <Text style={styles.sectionDescription}>
              Application name and information.
            </Text>
          </View>
        </View>

        <View style={styles.aboutBox}>
          <View style={styles.walletIllustration}>
            <Ionicons name="wallet" size={55} color={Colors.primary} />
          </View>

          <View style={styles.aboutDivider} />

          <View style={styles.aboutInfo}>
            <Text style={styles.appName}>Smart Personal Expense Tracker</Text>

            <Text style={styles.aboutDescription}>
              Track your income, expenses, and budget all in one place.
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

// ========================================
// STYLES
// ========================================

const styles = StyleSheet.create({
  // Main Container

  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 60,
    paddingBottom: 35,
  },

  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background,
  },

  // Header

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 28,
  },

  backButton: {
    width: 40,
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: Colors.text,
  },

  headerSpacer: {
    width: 40,
  },

  // Common Card

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 15,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#B85B80",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 13,
  },

  iconBox: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: "#FCE5EF",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionInfo: {
    flex: 1,
    marginLeft: 12,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: Colors.text,
  },

  sectionDescription: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },

  // Currency Settings

  currencyOptions: {
    flexDirection: "row",
    gap: 10,
  },

  currencyOption: {
    flex: 1,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surfaceLight,
  },

  selectedOption: {
    borderColor: Colors.primary,
    backgroundColor: "#FCE5EF",
  },

  flag: {
    fontSize: 22,
  },

  currencyText: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.text,
  },

  // Exchange Rate

  exchangeRateBox: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 10,
  },

  exchangeRateLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },

  exchangeRateInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
  },

  kyatSymbol: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.text,
    marginRight: 10,
  },

  exchangeRateInput: {
    flex: 1,
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
    paddingVertical: 12,
  },

  mmkLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: "600",
  },

  exchangeRateHint: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  saveRateButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },

  saveRateButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },

  // About App

  aboutBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceLight,
    borderWidth: 1,
    borderColor: "#F4D5E2",
    borderRadius: 15,
    padding: 12,
    minHeight: 100,
  },

  walletIllustration: {
    width: 80,
    alignItems: "center",
    justifyContent: "center",
  },

  aboutDivider: {
    width: 1,
    height: 65,
    backgroundColor: Colors.border,
    marginHorizontal: 10,
  },

  aboutInfo: {
    flex: 1,
  },

  appName: {
    fontSize: 14,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 8,
  },

  aboutDescription: {
    fontSize: 12,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
});
