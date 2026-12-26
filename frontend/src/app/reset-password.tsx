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
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";

import { Colors } from "@/theme/colors";
import { apiRequest } from "@/services/api";

// ========================================
// API RESPONSE
// ========================================

interface ResetPasswordResponse {
  message?: string;
}

// ========================================
// RESET PASSWORD SCREEN
// ========================================

export default function ResetPasswordScreen() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ========================================
  // RESET PASSWORD
  // ========================================

  async function handleResetPassword() {
    const trimmedToken = token.trim();

    // Validate token
    if (!trimmedToken) {
      Alert.alert(
        "Missing Token",
        "Please enter the reset token sent to your email.",
      );
      return;
    }

    // Validate new password
    if (!newPassword.trim()) {
      Alert.alert("Missing Password", "Please enter your new password.");
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert(
        "Weak Password",
        "Your password must contain at least 8 characters.",
      );
      return;
    }

    // Validate confirm password
    if (!confirmPassword) {
      Alert.alert("Missing Confirmation", "Please confirm your new password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Your passwords do not match. Please try again.",
      );
      return;
    }

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      // Connect to FastAPI Reset Password API
      const response = await apiRequest<ResetPasswordResponse>(
        "/auth/reset-password",
        {
          method: "POST",
          body: JSON.stringify({
            token: trimmedToken,
            new_password: newPassword,
          }),
        },
        false,
      );

      Alert.alert(
        "Password Reset Successful",
        response.message || "Your password has been updated successfully.",
        [
          {
            text: "Go to Login",
            onPress: () => router.replace("/login"),
          },
        ],
      );

      setToken("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      console.error("Reset Password Error:", error);

      Alert.alert(
        "Reset Failed",
        error instanceof Error
          ? error.message
          : "Unable to reset your password. Please try again.",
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
          {/* Header */}

          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              onPress={() => router.replace("/login")}
              disabled={isSubmitting}
            >
              <Ionicons name="chevron-back" size={26} color={Colors.text} />
            </Pressable>

            <Text style={styles.headerTitle}>Reset Password</Text>

            <View style={styles.headerSpacer} />
          </View>

          {/* Password Illustration */}

          <View style={styles.heroSection}>
            <View style={styles.iconContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={55}
                color={Colors.primary}
              />

              <View style={styles.checkBubble}>
                <Ionicons name="checkmark" size={17} color={Colors.surface} />
              </View>
            </View>

            <Text style={styles.heroTitle}>Create New Password</Text>

            <Text style={styles.description}>
              Please enter your reset token and create
              {"\n"}a new password for your account.
            </Text>
          </View>

          {/* Reset Password Form */}

          <View style={styles.formSection}>
            {/* Reset Token */}

            <Text style={styles.label}>Reset Token</Text>

            <View style={styles.inputContainer}>
              <Ionicons name="key-outline" size={21} color={Colors.primary} />

              <TextInput
                style={styles.input}
                placeholder="Paste your email token"
                placeholderTextColor={Colors.placeholder}
                value={token}
                onChangeText={setToken}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
              />
            </View>

            {/* New Password */}

            <Text style={styles.label}>New Password</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={21}
                color={Colors.primary}
              />

              <TextInput
                style={styles.input}
                placeholder="Enter new password"
                placeholderTextColor={Colors.placeholder}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={8}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={21}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

            <Text style={styles.passwordHint}>
              Password must contain at least 8 characters.
            </Text>

            {/* Confirm Password */}

            <Text style={styles.label}>Confirm Password</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={21}
                color={Colors.primary}
              />

              <TextInput
                style={styles.input}
                placeholder="Confirm new password"
                placeholderTextColor={Colors.placeholder}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
              />

              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                hitSlop={8}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                  size={21}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* Reset Button */}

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

                  <Text style={styles.resetButtonText}>Resetting...</Text>
                </View>
              ) : (
                <Text style={styles.resetButtonText}>Reset Password</Text>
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
    paddingTop: 25,
    paddingBottom: 25,
  },

  // Header

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  backButton: {
    width: 40,
    justifyContent: "center",
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
  },

  headerSpacer: {
    width: 40,
  },

  // Hero Section

  heroSection: {
    alignItems: "center",
    marginBottom: 27,
  },

  iconContainer: {
    width: 105,
    height: 105,
    borderRadius: 32,
    backgroundColor: "#FCE5EF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    position: "relative",
  },

  checkBubble: {
    position: "absolute",
    right: -3,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
  },

  description: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 21,
    marginTop: 9,
  },

  // Form

  formSection: {
    width: "100%",
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.heading,
    marginBottom: 8,
    marginTop: 13,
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
    marginBottom: 10,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.inputText,
    height: "100%",
  },

  passwordHint: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginBottom: 5,
    marginTop: -2,
  },

  // Reset Button

  resetButton: {
    height: 54,
    backgroundColor: Colors.buttonStart,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 20,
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

  // Login

  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 22,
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
