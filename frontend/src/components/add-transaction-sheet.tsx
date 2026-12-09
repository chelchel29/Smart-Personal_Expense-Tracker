import { View, Text, Pressable, Modal, StyleSheet } from "react-native";

const COLORS = {
  primary: "#E87AA4",
  background: "#FFF5F9",
  text: "#5A1730",
  secondary: "#A47788",
  white: "#FFFFFF",
  border: "#E6C8D4",
};

type Props = {
  visible: boolean;
  subtitle?: string;
  onClose: () => void;
  onExpense: () => void;
  onIncome: () => void;
  onTransfer: () => void;
};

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

      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function AddTransactionSheet({
  visible,
  subtitle = "What would you like to do?",
  onClose,
  onExpense,
  onIncome,
  onTransfer,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalBackground}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <View style={styles.actionSheet}>
          <View style={styles.handle} />

          <Text style={styles.sheetTitle}>Add Transaction</Text>

          <Text style={styles.sheetSubtitle}>{subtitle}</Text>

          <ActionItem
            icon="↘"
            title="Add Expense"
            description="Record money you spend"
            color="#E87AA4"
            onPress={onExpense}
          />

          <ActionItem
            icon="↗"
            title="Add Income"
            description="Record money you receive"
            color="#27945A"
            onPress={onIncome}
          />

          <ActionItem
            icon="⇄"
            title="Transfer"
            description="Move money between accounts"
            color="#4388D8"
            onPress={onTransfer}
          />

          <Pressable style={styles.cancelButton} onPress={onClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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

  chevron: {
    fontSize: 25,
    color: COLORS.secondary,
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
