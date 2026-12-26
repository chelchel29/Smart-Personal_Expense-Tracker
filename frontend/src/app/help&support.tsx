import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  Alert,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { Colors } from "@/theme/colors";

const SUPPORT_EMAIL = "support@expensetracker.com";

export default function HelpSupportScreen() {
  const router = useRouter();

  const handleEmailSupport = async () => {
    try {
      await Linking.openURL(`mailto:${SUPPORT_EMAIL}`);
    } catch (error) {
      console.error("Failed to open email:", error);

      Alert.alert(
        "Unable to Open Email",
        "Please contact us at " + SUPPORT_EMAIL,
      );
    }
  };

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

        <Text style={styles.headerTitle}>Help & Support</Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Help Illustration */}
      <View style={styles.heroSection}>
        <View style={styles.illustrationContainer}>
          <Image
            source={require("../../assets/images/headphone.png")}
            style={styles.helpIllustration}
            resizeMode="contain"
          />
        </View>

        {/* Welcome Message */}
        <Text style={styles.heroTitle}>We're Here to Help!</Text>

        <View style={styles.titleUnderline} />

        <Text style={styles.heroDescription}>
          Have a question, need assistance, or found an issue?
          {"\n"}
          Feel free to reach out to us anytime.
        </Text>
      </View>

      {/* Email Support Card */}
      <Pressable
        style={styles.emailCard}
        onPress={handleEmailSupport}
        accessibilityRole="button"
        accessibilityLabel={`Send an email to ${SUPPORT_EMAIL}`}
      >
        <View style={styles.emailIconBox}>
          <Ionicons name="mail-outline" size={43} color={Colors.primary} />
        </View>

        <View style={styles.emailDivider} />

        <View style={styles.emailInfo}>
          <Text style={styles.emailLabel}>Email Support</Text>

          <Text style={styles.emailAddress}>{SUPPORT_EMAIL}</Text>

          <View style={styles.responseRow}>
            <Ionicons
              name="time-outline"
              size={17}
              color={Colors.textSecondary}
            />

            <Text style={styles.responseText}>
              Usually replies within 24 hours.
            </Text>
          </View>
        </View>
      </Pressable>

      {/* Bottom Decoration */}
      <View style={styles.bottomDecoration}>
        <Ionicons name="heart-outline" size={23} color={Colors.primaryLight} />

        <View style={styles.dottedLine} />

        <Ionicons name="paper-plane-outline" size={30} color={Colors.primary} />
      </View>

      <Text style={styles.bottomMessage}>
        Thank you for being part of our community!
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Main Container
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 72,
    paddingBottom: 35,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 25,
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

  // Hero Section
  heroSection: {
    alignItems: "center",
    marginBottom: 25,
  },

  // Illustration
  illustrationContainer: {
    width: 220,
    height: 155,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  helpIllustration: {
    width: 210,
    height: 150,
  },
  illustrationBackground: {
    width: 145,
    height: 145,
    borderRadius: 48,
    backgroundColor: "#FCE5EF",
    alignItems: "center",
    justifyContent: "center",
  },

  // Welcome Text
  heroTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    marginTop: 8,
  },

  titleUnderline: {
    width: 65,
    height: 4,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    marginTop: 10,
    marginBottom: 15,
  },

  heroDescription: {
    fontSize: 13,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 5,
  },

  // Email Support Card
  emailCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 15,
    minHeight: 112,
    elevation: 3,
    shadowColor: "#B85B80",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  emailIconBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: "#FCE5EF",
    alignItems: "center",
    justifyContent: "center",
  },

  emailDivider: {
    width: 1,
    height: 67,
    backgroundColor: Colors.border,
    marginHorizontal: 13,
  },

  emailInfo: {
    flex: 1,
  },

  emailLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 6,
  },

  emailAddress: {
    fontSize: 15,
    fontWeight: "bold",
    color: Colors.text,
    marginBottom: 9,
  },

  responseRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  responseText: {
    fontSize: 11,
    color: Colors.textSecondary,
    flexShrink: 1,
  },

  // Bottom Decoration
  bottomDecoration: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 55,
    gap: 12,
  },

  dottedLine: {
    width: 85,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: Colors.primaryLight,
  },

  bottomMessage: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: "center",
    marginTop: 14,
  },
});
