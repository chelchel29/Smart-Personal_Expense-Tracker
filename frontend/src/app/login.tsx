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
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";

import { Colors } from "../theme/colors";
import { apiRequest, saveAccessToken } from "../services/api";
import { useExpenses } from "@/context/expense-context";
import { useProfile } from "@/context/profile-context";

// Login API response type
interface LoginResponse {
  access_token: string;
  token_type: string;
}

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { refreshTransactions } = useExpenses();
  const { refreshProfile } = useProfile();

  // Handle Login
  async function handleLogin() {
    if (isLoading) return;

    // Check empty fields
    if (!email.trim() || !password) {
      Alert.alert(
        "Missing Information",
        "Please enter your email and password.",
      );
      return;
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return;
    }

    // Validate password
    if (password.length < 6) {
      Alert.alert(
        "Invalid Password",
        "Password must contain at least 6 characters.",
      );
      return;
    }

    try {
      setIsLoading(true);

      // Send login request to FastAPI
      const response = await apiRequest<LoginResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password: password,
        }),
      });

      // Check access token
      if (!response.access_token) {
        throw new Error("Access token was not received.");
      }

      // Save JWT token securely
      await saveAccessToken(response.access_token);
      await refreshTransactions();
      await refreshProfile();

      // Load authenticated user's profile
      try {
        await refreshProfile();
      } catch (error) {
        console.warn("Profile refresh failed:", error);
      }

      // Load the logged-in user's transactions
      try {
        await refreshTransactions();
      } catch (error) {
        console.warn("Failed to refresh transactions:", error);
      }

      // Navigate to Dashboard
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert(
        "Login Failed",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }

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

          {/* Login Form */}
          <View style={styles.loginSection}>
            {/* Email */}
            <Text style={styles.label}>Email Address</Text>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={21} color={Colors.primary} />

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={Colors.placeholder}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
            </View>

            {/* Password */}
            <Text style={styles.label}>Password</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="lock-closed-outline"
                size={21}
                color={Colors.primary}
              />

              <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={Colors.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
                disabled={isLoading}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={21}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* Forgot Password */}
            <Pressable
              style={styles.forgotButton}
              onPress={() => router.push("/forgot-password")}
              disabled={isLoading}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </Pressable>

            {/* Login Button */}
            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                pressed && styles.pressed,
                isLoading && { opacity: 0.65 },
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={Colors.surface} />

                  <Text style={styles.loginButtonText}>Logging in...</Text>
                </View>
              ) : (
                <Text style={styles.loginButtonText}>Login</Text>
              )}
            </Pressable>

            {/* Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />

              <Text style={styles.orText}>OR</Text>

              <View style={styles.divider} />
            </View>

            {/* Sign Up */}
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account?</Text>

              <Pressable
                onPress={() => router.push("/register")}
                disabled={isLoading}
              >
                <Text style={styles.signupLink}> Sign Up</Text>
              </Pressable>
            </View>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>Made with 💗 for smarter spending</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Styles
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
    justifyContent: "center",
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 38,
  },

  logoImage: {
    width: 125,
    height: 115,
    marginBottom: 12,
  },

  appName: {
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    lineHeight: 32,
  },

  loginSection: {
    width: "100%",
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
    marginBottom: 17,
  },

  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.inputText,
    height: "100%",
  },

  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -4,
    marginBottom: 22,
  },

  forgotText: {
    color: Colors.primaryDark,
    fontSize: 13,
    fontWeight: "600",
  },

  loginButton: {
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

  loginButtonText: {
    color: Colors.surface,
    fontSize: 17,
    fontWeight: "bold",
  },

  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginVertical: 22,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },

  orText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 27,
  },

  signupText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  signupLink: {
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: "bold",
  },

  footer: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 30,
  },

  pressed: {
    opacity: 0.75,
  },
});
