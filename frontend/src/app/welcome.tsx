import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { Colors } from "../theme/colors";

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.container}>
        {/* Logo and App Name */}
        <View style={styles.logoSection}>
          <Image
            source={require("../../assets/images/expense-logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.appName}>
            Smart Personal{"\n"}Expense Tracker
          </Text>

          <Text style={styles.tagline}>
            Track your income, expenses, and{"\n"}
            budget all in one place.
          </Text>
        </View>

        {/* Navigation Buttons */}
        <View style={styles.buttonSection}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/register")}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </Pressable>

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Already have an account?</Text>

            <Pressable onPress={() => router.push("/login")} hitSlop={8}>
              <Text style={styles.loginLink}> Login</Text>
            </Pressable>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>Made with 💗 for smarter spending</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  container: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 18,
    justifyContent: "space-between",
  },

  // Logo Section
  logoSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  logo: {
    width: 165,
    height: 150,
    marginBottom: 18,
  },

  appName: {
    fontSize: 27,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    lineHeight: 36,
  },

  tagline: {
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 23,
    marginTop: 15,
  },

  // Button Section
  buttonSection: {
    width: "100%",
    transform: [{ translateY: -20 }],
  },

  primaryButton: {
    height: 54,
    backgroundColor: Colors.buttonStart,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: Colors.primaryDark,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  primaryButtonText: {
    color: Colors.surface,
    fontSize: 16,
    fontWeight: "bold",
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 18,
  },

  loginText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },

  loginLink: {
    fontSize: 14,
    color: Colors.primaryDark,
    fontWeight: "bold",
  },

  // Footer
  footer: {
    textAlign: "center",
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 22,
    transform: [{ translateY: -17 }],
  },

  pressed: {
    opacity: 0.75,
  },
});
