import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { Colors } from "../../theme/colors";
import { useExpenses } from "../../context/expense-context";
import { useRouter } from "expo-router";
import { useProfile } from "@/context/profile-context";

type MenuItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  onPress: () => void;
  last?: boolean;
};

function MenuItem({ icon, title, onPress, last = false }: MenuItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.menuItem,
        !last && styles.menuBorder,
        pressed && styles.menuPressed,
      ]}
    >
      <Ionicons name={icon} size={25} color={Colors.primaryDark} />

      <Text style={styles.menuText}>{title}</Text>

      <Ionicons name="chevron-forward" size={19} color={Colors.textSecondary} />
    </Pressable>
  );
}

function formatCurrency(amount: number) {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function ProfileScreen() {
  const { balance, totalIncome, totalExpenses } = useExpenses();

  const [notifications, setNotifications] = useState(true);

  const { profile } = useProfile();

  console.log("PROFILE SCREEN DATA:", profile);

  const userName = profile.fullName;
  const userEmail = profile.email;

  const comingSoon = (feature: string) => {
    Alert.alert(feature, "This feature will be available in a future update.");
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Log Out",
        style: "destructive",
        onPress: () =>
          Alert.alert("Log Out", "Authentication is not connected yet."),
      },
    ]);
  };

  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}

        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Profile information */}

        <View style={styles.profileSection}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={65} color={Colors.primaryDark} />
            </View>

            <Pressable
              style={styles.editAvatarButton}
              onPress={() => comingSoon("Change Profile Picture")}
            >
              <Ionicons name="pencil" size={19} color={Colors.primaryDark} />
            </Pressable>
          </View>

          <Text style={styles.userName}>{userName}</Text>

          <Text style={styles.userEmail}>{userEmail}</Text>
        </View>

        {/* Financial summary */}

        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Ionicons
              name="wallet-outline"
              size={28}
              color={Colors.primaryDark}
            />

            <Text
              style={styles.summaryAmount}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatCurrency(balance)}
            </Text>

            <Text style={styles.summaryLabel}>Total Balance</Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <Ionicons name="arrow-down" size={29} color={Colors.income} />

            <Text
              style={styles.summaryAmount}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatCurrency(totalIncome)}
            </Text>

            <Text style={styles.summaryLabel}>Total Income</Text>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryItem}>
            <Ionicons name="arrow-up" size={29} color={Colors.expense} />

            <Text
              style={styles.summaryAmount}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatCurrency(totalExpenses)}
            </Text>

            <Text style={styles.summaryLabel}>Total Expenses</Text>
          </View>
        </View>

        {/* Profile menu */}

        <View style={styles.menuCard}>
          <MenuItem
            icon="person-outline"
            title="Edit Profile"
            onPress={() => router.push("/edit-profile")}
          />

          <View style={[styles.menuItem, styles.menuBorder]}>
            <Ionicons
              name="notifications-outline"
              size={25}
              color={Colors.primaryDark}
            />

            <Text style={styles.menuText}>Notifications</Text>

            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{
                false: Colors.border,
                true: Colors.primary,
              }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={Colors.border}
            />
          </View>

          <MenuItem
            icon="stats-chart-outline"
            title="Budget Settings"
            onPress={() => comingSoon("Budget Settings")}
          />

          <MenuItem
            icon="layers-outline"
            title="Categories"
            onPress={() => comingSoon("Categories")}
          />

          <MenuItem
            icon="settings-outline"
            title="App Settings"
            onPress={() => comingSoon("App Settings")}
          />

          <MenuItem
            icon="help-circle-outline"
            title="Help & Support"
            onPress={() => comingSoon("Help & Support")}
            last
          />
        </View>

        {/* Logout button */}

        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.menuPressed,
          ]}
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={27} color={Colors.expense} />

          <Text style={styles.logoutText}>Log Out</Text>
        </Pressable>

        {/* Footer */}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Smart Personal Expense Tracker</Text>

          <Text style={styles.versionText}>Version 1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF3F7",
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 30,
    gap: 16,
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
  },

  // Header

  header: {
    flexDirection: "row",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 25,
    fontWeight: "700",
    color: Colors.text,
  },

  // Profile section

  profileSection: {
    alignItems: "center",
    paddingTop: 4,
    paddingBottom: 3,
    position: "relative",
  },

  avatarWrapper: {
    position: "relative",
    marginBottom: 12,
  },

  avatar: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: Colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },

  editAvatarButton: {
    position: "absolute",
    bottom: 0,
    right: -3,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: Colors.primaryDark,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  userName: {
    fontSize: 23,
    fontWeight: "700",
    color: Colors.text,
    marginBottom: 4,
  },

  userEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // Financial summary

  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 23,
    paddingVertical: 18,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#FCE8EF",
    elevation: 2,
    shadowColor: Colors.primaryDark,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  summaryItem: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    gap: 7,
  },

  summaryAmount: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.text,
    width: "100%",
    textAlign: "center",
  },

  summaryLabel: {
    fontSize: 11,
    fontWeight: "500",
    color: Colors.textSecondary,
    textAlign: "center",
  },

  summaryDivider: {
    width: 1,
    height: 43,
    backgroundColor: Colors.border,
    alignSelf: "flex-end",
  },

  // Settings menu

  menuCard: {
    backgroundColor: Colors.surface,
    borderRadius: 23,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#FCE8EF",
    elevation: 2,
    shadowColor: Colors.primaryDark,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 57,
    gap: 15,
    paddingVertical: 10,
  },

  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "#F5E2EA",
  },

  menuText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: Colors.text,
  },

  menuPressed: {
    opacity: 0.65,
  },

  // Logout

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 23,
    paddingHorizontal: 17,
    paddingVertical: 17,
    gap: 15,
    borderWidth: 1,
    borderColor: "#FCE8EF",
    elevation: 2,
    shadowColor: Colors.primaryDark,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.07,
    shadowRadius: 8,
  },

  logoutText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.expense,
  },

  // Footer

  footer: {
    alignItems: "center",
    gap: 4,
    paddingVertical: 5,
  },

  footerText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },

  versionText: {
    fontSize: 10,
    color: Colors.placeholder,
  },
});
