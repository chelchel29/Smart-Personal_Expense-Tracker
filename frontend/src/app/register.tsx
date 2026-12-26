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
import { apiRequest } from "../services/api";

// Backend registration response
interface RegisterResponse {
  id: number;
  full_name: string;
  email: string;
  is_active: boolean;
}

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  async function handleRegister() {
    if (isLoading) return;

    // Check empty fields
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert("Missing Information", "Please complete all fields.");
      return;
    }

    // Validate name
    if (fullName.trim().length < 2 || fullName.trim().length > 100) {
      Alert.alert(
        "Invalid Name",
        "Full name must contain 2 to 100 characters.",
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
    if (password.length < 8) {
      Alert.alert(
        "Weak Password",
        "Password must contain at least 8 characters.",
      );
      return;
    }

    if (password.length > 128) {
      Alert.alert(
        "Invalid Password",
        "Password must not exceed 128 characters.",
      );
      return;
    }

    // Confirm password
    if (password !== confirmPassword) {
      Alert.alert(
        "Password Mismatch",
        "Passwords do not match. Please try again.",
      );
      return;
    }

    // Connect to FastAPI
    try {
      setIsLoading(true);

      const response = await apiRequest<RegisterResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: email.trim(),
          password: password,
        }),
      });

      // Registration successful
      setPassword("");
      setConfirmPassword("");

      Alert.alert(
        "Registration Successful",
        `Welcome, ${response.full_name}! Your account has been created successfully.`,
        [
          {
            text: "Login",
            onPress: () => router.replace("/login"),
          },
        ],
        { cancelable: false },
      );
    } catch (error) {
      Alert.alert(
        "Registration Failed",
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

          {/* Register Form */}
          <View style={styles.registerSection}>
            {/* Full Name */}
            <Text style={styles.label}>Full Name</Text>

            <View style={styles.inputContainer}>
              <Ionicons
                name="person-outline"
                size={21}
                color={Colors.primary}
              />

              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.placeholder}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoCorrect={false}
                editable={!isLoading}
                maxLength={100}
              />
            </View>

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
                placeholder="Create a password"
                placeholderTextColor={Colors.placeholder}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                textContentType="none"
                editable={!isLoading}
                maxLength={128}
              />

              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={10}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={21}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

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
                placeholder="Confirm your password"
                placeholderTextColor={Colors.placeholder}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                textContentType="none"
                editable={!isLoading}
                maxLength={128}
              />

              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                hitSlop={10}
              >
                <Ionicons
                  name={showConfirmPassword ? "eye-off-outline" : "eye-outline"}
                  size={21}
                  color={Colors.textSecondary}
                />
              </Pressable>
            </View>

            {/* Sign Up Button */}
            <Pressable
              style={({ pressed }) => [
                styles.registerButton,
                pressed && styles.pressed,
                isLoading && styles.disabledButton,
              ]}
              onPress={handleRegister}
              disabled={isLoading}
            >
              {isLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color={Colors.surface} />

                  <Text style={styles.registerButtonText}>
                    Creating Account...
                  </Text>
                </View>
              ) : (
                <Text style={styles.registerButtonText}>Create Account</Text>
              )}
            </Pressable>

            {/* Login Navigation */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account?</Text>

              <Pressable
                onPress={() => router.replace("/login")}
                disabled={isLoading}
              >
                <Text style={styles.loginLink}> Login</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 12,
    paddingBottom: 25,
    justifyContent: "center",
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 25,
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

  registerSection: {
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

  registerButton: {
    height: 54,
    backgroundColor: Colors.buttonStart,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    elevation: 3,
    shadowColor: Colors.primaryDark,
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },

  registerButtonText: {
    color: Colors.surface,
    fontSize: 17,
    fontWeight: "bold",
  },

  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.65,
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 27,
  },

  loginText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  loginLink: {
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: "bold",
  },

  pressed: {
    opacity: 0.75,
  },
});
