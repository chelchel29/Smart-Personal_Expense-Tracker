import { useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";

import { Colors } from "../theme/colors";
import { apiRequest } from "@/services/api";

// ========================================
// API RESPONSE
// ========================================

interface ForgotPasswordResponse {
  message?: string;
}

// ========================================
// FORGOT PASSWORD SCREEN
// ========================================

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ========================================
  // SEND PASSWORD RESET LINK
  // ========================================

  async function handleResetPassword() {
    const trimmedEmail = email.trim();

    // Validate empty email
    if (!trimmedEmail) {
      Alert.alert("Missing Email", "Please enter your email address.");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    // Prevent duplicate requests
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      // Connect to Forgot Password API
      const response = await apiRequest<ForgotPasswordResponse>(
        "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({
            email: trimmedEmail,
          }),
        },
        false,
      );

      // Success message
      Alert.alert(
        "Reset Link Sent",
        "Please check your email and copy the reset token.",
        [
          {
            text: "Continue",
            onPress: () => {
              setEmail("");
              router.push("/reset-password");
            },
          },
        ],
      );
    } catch (error) {
      console.error("Forgot Password Error:", error);

      Alert.alert(
        "Request Failed",
        error instanceof Error
          ? error.message
          : "Unable to send password reset instructions. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  // ========================================
  // SCREEN UI
  // ========================================

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* App Logo */}

          <View style={styles.logoContainer}>
            <Image
              source={require("../../assets/images/expense-logo.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />

            <Text style={styles.appName}>
              Smart Personal{"\n"}Expense Tracker
            </Text>
          </View>

          {/* Forgot Password Form */}

          <View style={styles.formSection}>
            <Text style={styles.heading}>Forgot Password?</Text>

            {/* Email */}

            <Text style={styles.label}>Email Address</Text>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={21} color={Colors.primary} />

              <TextInput
                style={styles.input}
                placeholder="Enter your email address"
                placeholderTextColor={Colors.placeholder}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
                returnKeyType="done"
                onSubmitEditing={handleResetPassword}
              />
            </View>

            {/* Send Reset Link */}

            <Pressable
              style={({ pressed }) => [
                styles.resetButton,
                pressed && !isSubmitting && styles.pressed,
                isSubmitting && styles.disabledButton,
              ]}
              onPress={handleResetPassword}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <View style={styles.loadingContent}>
                  <ActivityIndicator size="small" color={Colors.surface} />

                  <Text style={styles.resetButtonText}>Sending...</Text>
                </View>
              ) : (
                <Text style={styles.resetButtonText}>Send Reset Link</Text>
              )}
            </Pressable>

            {/* Back to Login */}

            <Pressable
              style={styles.loginButton}
              onPress={() => router.replace("/login")}
              disabled={isSubmitting}
            >
              <Ionicons
                name="arrow-back"
                size={17}
                color={Colors.primaryDark}
              />

              <Text style={styles.loginText}>Back to Login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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

  container: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 55,
    paddingBottom: 25,
    justifyContent: "flex-start",
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 35,
  },

  logoImage: {
    width: 125,
    height: 110,
    marginBottom: 12,
  },

  appName: {
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    lineHeight: 32,
  },

  formSection: {
    width: "100%",
  },

  heading: {
    fontSize: 27,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 28,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.heading,
    marginBottom: 8,
  },

  inputContainer: {
    height: 55,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    gap: 12,
    marginBottom: 25,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.inputText,
    height: "100%",
  },

  resetButton: {
    height: 54,
    backgroundColor: Colors.buttonStart,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: Colors.primaryDark,
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  resetButtonText: {
    color: Colors.surface,
    fontSize: 17,
    fontWeight: "bold",
  },

  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  disabledButton: {
    opacity: 0.7,
  },

  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 28,
    padding: 12,
  },

  loginText: {
    fontSize: 14,
    color: Colors.primaryDark,
    fontWeight: "bold",
  },

  pressed: {
    opacity: 0.75,
  },
});
