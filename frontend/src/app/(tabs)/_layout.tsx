import { useState } from "react";
import { Tabs, useRouter, usePathname, type Href } from "expo-router";

import { View, Text, Pressable, Modal, StyleSheet, Alert } from "react-native";

import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import AddTransactionSheet from "@/components/add-transaction-sheet";

const COLORS = {
  primary: "#E87AA4",
  background: "#FFF5F9",
  text: "#5A1730",
  secondary: "#A47788",
  white: "#FFFFFF",
  border: "#E6C8D4",
};

function CustomFooter() {
  const [menuVisible, setMenuVisible] = useState(false);

  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const tabs = [
    {
      path: "/",
      label: "Home",
      icon: "home-outline",
    },
    {
      path: "/statistics",
      label: "Statistics",
      icon: "pie-chart-outline",
    },
    {
      path: "/transactions",
      label: "Transactions",
      icon: "receipt-outline",
    },
    {
      path: "/profile",
      label: "Profile",
      icon: "person-outline",
    },
  ] as const;

  function navigateTo(path: Href) {
    router.navigate(path);
  }

  function openAction(path: Href) {
    setMenuVisible(false);

    // Wait for the popup to close before opening the form.
    setTimeout(() => {
      router.push(path);
    }, 300);
  }

  function openTransfer() {
    setMenuVisible(false);
    Alert.alert("Transfer", "Transfer functionality will be available soon.");
  }

  return (
    <>
      <View
        style={[
          styles.safeArea,
          {
            paddingBottom: Math.max(insets.bottom - 12, 0),
          },
        ]}
      >
        <View style={styles.footer}>
          {tabs.slice(0, 2).map((tab) => {
            const focused =
              tab.path === "/"
                ? pathname === "/"
                : pathname.startsWith(tab.path);

            return (
              <Pressable
                key={tab.path}
                style={styles.tab}
                onPress={() => navigateTo(tab.path as Href)}
              >
                <Ionicons
                  name={tab.icon}
                  size={24}
                  color={focused ? COLORS.primary : COLORS.secondary}
                />

                <Text style={[styles.tabLabel, focused && styles.activeText]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            style={styles.addButton}
            onPress={() => setMenuVisible(true)}
          >
            <Ionicons name="add" size={32} color="#FFFFFF" />
          </Pressable>

          {tabs.slice(2).map((tab) => {
            const focused =
              pathname.startsWith(tab.path) ||
              (tab.path === "/profile" && pathname.startsWith("/categories"));

            return (
              <Pressable
                key={tab.path}
                style={styles.tab}
                onPress={() => navigateTo(tab.path as Href)}
              >
                <Ionicons
                  name={tab.icon}
                  size={24}
                  color={focused ? COLORS.primary : COLORS.secondary}
                />

                <Text style={[styles.tabLabel, focused && styles.activeText]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <AddTransactionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        onExpense={() => openAction("/add-expense")}
        onIncome={() => openAction("/add-income")}
        onTransfer={openTransfer}
      />
    </>
  );
}

type ActionItemProps = {
  icon: string;
  title: string;
  description: string;
  color: string;
  onPress: () => void;
};

function ActionItem({
  icon,
  title,
  description,
  color,
  onPress,
}: ActionItemProps) {
  return (
    <Pressable
      style={({ pressed }) => [styles.actionItem, pressed && { opacity: 0.6 }]}
      onPress={onPress}
    >
      <View style={[styles.actionIcon, { backgroundColor: color + "20" }]}>
        <Text style={[styles.actionIconText, { color }]}>{icon}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionDescription}>{description}</Text>
      </View>

      <Ionicons name="chevron-forward" size={20} color={COLORS.secondary} />
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: {
          backgroundColor: COLORS.background,
        },
      }}
      tabBar={() => <CustomFooter />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="statistics" />
      <Tabs.Screen name="transactions" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="categories" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#FFFFFF",
  },

  footer: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 3,
    borderTopWidth: 1,
    borderTopColor: "#F8E5ED",
    shadowColor: "#A47788",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 4,
  },

  tab: {
    flex: 1,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },

  tabLabel: {
    fontSize: 9,
    color: COLORS.secondary,
    fontWeight: "500",
  },

  activeText: {
    color: COLORS.primary,
    fontWeight: "bold",
  },

  addButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 3,
    marginTop: -12,
    borderWidth: 3,
    borderColor: "#FFF5F9",
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(40,15,27,0.35)",
    justifyContent: "flex-end",
  },

  actionSheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    paddingBottom: 35,
  },

  handle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: 22,
  },

  sheetTitle: {
    fontSize: 23,
    fontWeight: "bold",
    color: COLORS.text,
  },

  sheetSubtitle: {
    fontSize: 14,
    color: COLORS.secondary,
    marginTop: 6,
    marginBottom: 20,
  },

  actionItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: 17,
    padding: 15,
    marginBottom: 12,
    gap: 14,
  },

  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  actionIconText: {
    fontSize: 27,
    fontWeight: "bold",
  },

  actionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.text,
  },

  actionDescription: {
    fontSize: 13,
    color: COLORS.secondary,
    marginTop: 4,
  },

  cancelButton: {
    alignItems: "center",
    padding: 14,
    marginTop: 5,
  },

  cancelText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: "bold",
  },
});
