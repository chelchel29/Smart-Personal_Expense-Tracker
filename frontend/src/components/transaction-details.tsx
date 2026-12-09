import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Modal,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useExpenses, type Transaction } from "@/context/expense-context";

const C = {
  background: "#FFF5F9",
  primary: "#E87AA4",
  darkPink: "#CD5481",
  soft: "#FCE4ED",
  white: "#FFFFFF",
  text: "#5A1730",
  muted: "#A47788",
  border: "#E6C8D4",
  income: "#39A95A",
  expense: "#F45B75",
};
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
function money(amount: number) {
  return (
    "$" +
    Math.abs(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
function signed(amount: number) {
  return (amount < 0 ? "−" : amount > 0 ? "+" : "") + money(amount);
}
function net(item: Transaction) {
  return item.type === "income" ? item.amount : -item.amount;
}
function dateFromParts(y: number, m: number, d: number) {
  const result = new Date(y, m, d);
  return result.getFullYear() === y &&
    result.getMonth() === m &&
    result.getDate() === d
    ? result
    : null;
}
export function parseDate(raw: string): Date | null {
  const value = raw.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (iso) return dateFromParts(+iso[1], +iso[2] - 1, +iso[3]);
  const old = /^(\d{1,2})\s+([a-z]{3})\s+(\d{4})$/i.exec(value);
  if (old)
    return dateFromParts(
      +old[3],
      MONTHS.findIndex((m) => m.toLowerCase() === old[2].toLowerCase()),
      +old[1],
    );
  // Accept ISO timestamps if a future version saves a time.
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const result = new Date(value);
    return Number.isNaN(result.getTime()) ? null : result;
  }
  return null;
}
export function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export default function TransactionDetails({
  selected,
  onClose,
}: {
  selected: Transaction | null;
  onClose: () => void;
}) {
  const { updateTransaction, deleteTransaction } = useExpenses();
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editAmount, setEditAmount] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editDate, setEditDate] = useState("");
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  function closeDetails() {
    if (busyRef.current) return;
    setEditing(false);
    onClose();
  }
  function startEdit() {
    if (!selected) return;
    setEditTitle(selected.title);
    setEditAmount(String(selected.amount));
    setEditCategory(selected.category);
    const date = parseDate(selected.date);
    setEditDate(date ? dayKey(date) : selected.date);
    setEditing(true);
  }
  async function saveEdit() {
    if (!selected || busyRef.current) return;
    const amount = Number(editAmount);
    const date = parseDate(editDate);
    if (
      !editTitle.trim() ||
      !editCategory.trim() ||
      !/^\d+(\.\d{1,2})?$/.test(editAmount.trim()) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !date
    ) {
      Alert.alert(
        "Check your details",
        "Enter a title, category, positive amount (up to two decimal places), and a valid date.",
      );
      return;
    }
    busyRef.current = true;
    setBusy(true);
    try {
      const originalDate = parseDate(selected.date);
      await updateTransaction(selected.id, {
        title: editTitle.trim(),
        amount,
        category: editCategory.trim(),
        date:
          originalDate && dayKey(originalDate) === dayKey(date)
            ? selected.date
            : dayKey(date),
      });
      setEditing(false);
      onClose();
    } catch (error) {
      Alert.alert(
        "Save failed",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }
  function confirmDelete() {
    if (!selected || busyRef.current) return;
    const id = selected.id;
    Alert.alert(
      "Delete transaction?",
      `Delete ${selected.title || selected.category}? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (busyRef.current) return;
            busyRef.current = true;
            setBusy(true);
            try {
              await deleteTransaction(id);
              setEditing(false);
              onClose();
            } catch (error) {
              Alert.alert(
                "Delete failed",
                error instanceof Error ? error.message : "Please try again.",
              );
            } finally {
              busyRef.current = false;
              setBusy(false);
            }
          },
        },
      ],
    );
  }
  return (
    <Modal
      visible={selected !== null}
      transparent
      animationType="slide"
      onRequestClose={closeDetails}
    >
      <KeyboardAvoidingView
        style={s.overlay}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={closeDetails}
          accessibilityLabel="Close details"
        />
        <SafeAreaView
          edges={["bottom", "left", "right"]}
          style={[s.sheet, { maxHeight: "90%" }]}
        >
          <View style={s.handle} />
          <Text style={s.sheetTitle}>
            {editing ? "Edit transaction" : "Transaction details"}
          </Text>
          {selected &&
            (editing ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                style={{ flexGrow: 0 }}
              >
                <Text style={s.label}>Title</Text>
                <TextInput
                  editable={!busy}
                  style={s.editInput}
                  value={editTitle}
                  onChangeText={setEditTitle}
                  maxLength={100}
                />
                <Text style={s.label}>Amount ($)</Text>
                <TextInput
                  editable={!busy}
                  style={s.editInput}
                  value={editAmount}
                  onChangeText={setEditAmount}
                  keyboardType="decimal-pad"
                />
                <Text style={s.label}>Category</Text>
                <TextInput
                  editable={!busy}
                  style={s.editInput}
                  value={editCategory}
                  onChangeText={setEditCategory}
                  maxLength={60}
                />
                <Text style={s.label}>Date (YYYY-MM-DD)</Text>
                <TextInput
                  editable={!busy}
                  style={s.editInput}
                  value={editDate}
                  onChangeText={setEditDate}
                  placeholder="2026-12-07"
                  placeholderTextColor={C.muted}
                />
                <Text style={[s.small, { marginTop: 12 }]}>
                  Transaction type stays {selected.type}.
                </Text>
              </ScrollView>
            ) : (
              <>
                <Text
                  style={[
                    s.detailAmount,
                    {
                      color: selected.type === "income" ? C.income : C.expense,
                    },
                  ]}
                >
                  {signed(net(selected))}
                </Text>
                {[
                  ["Title", selected.title],
                  ["Type", selected.type === "income" ? "Income" : "Expense"],
                  ["Category", selected.category],
                  [
                    "Date",
                    parseDate(selected.date)?.toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    }) ?? selected.date,
                  ],
                ].map(([label, value]) => (
                  <View key={label} style={s.detailRow}>
                    <Text style={s.small}>{label}</Text>
                    <Text style={s.detailValue}>{value}</Text>
                  </View>
                ))}
              </>
            ))}
          {editing ? (
            <>
              <Pressable
                disabled={busy}
                style={[s.apply, busy && { opacity: 0.5 }]}
                onPress={saveEdit}
              >
                <Text style={s.applyText}>
                  {busy ? "Saving..." : "Save changes"}
                </Text>
              </Pressable>
              <Pressable
                disabled={busy}
                style={s.close}
                onPress={() => setEditing(false)}
              >
                <Text style={s.link}>Cancel</Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={s.actionRow}>
                <Pressable
                  disabled={busy}
                  style={s.editButton}
                  onPress={startEdit}
                >
                  <Ionicons name="create-outline" size={20} color={C.text} />
                  <Text style={s.applyText}>Edit</Text>
                </Pressable>
                <Pressable
                  disabled={busy}
                  style={s.deleteButton}
                  onPress={confirmDelete}
                >
                  <Ionicons name="trash-outline" size={20} color="#B42348" />
                  <Text style={s.deleteText}>
                    {busy ? "Deleting..." : "Delete"}
                  </Text>
                </Pressable>
              </View>
              <Pressable disabled={busy} style={s.close} onPress={closeDetails}>
                <Text style={s.link}>Done</Text>
              </Pressable>
            </>
          )}
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const s = StyleSheet.create({
  editInput: {
    minHeight: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: C.text,
  },
  actionRow: { flexDirection: "row", gap: 12, marginTop: 20 },
  editButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: C.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  deleteButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: C.soft,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  deleteText: { fontSize: 16, fontWeight: "700", color: "#B42348" },
  safe: { flex: 1, backgroundColor: C.background },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  title: { fontSize: 26, fontWeight: "700", color: C.text },
  filterIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    right: 7,
    top: 7,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.darkPink,
  },
  search: {
    minHeight: 44,
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: C.text,
    paddingVertical: 9,
  },
  filters: { flexDirection: "row", gap: 8, marginTop: 12 },
  chip: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: C.soft,
    paddingHorizontal: 4,
  },
  activeChip: { backgroundColor: C.primary },
  chipText: { fontSize: 14, color: C.text, fontWeight: "600" },
  activeText: { color: C.text },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 42,
    marginTop: 5,
    gap: 8,
  },
  inline: { flexDirection: "row", alignItems: "center", gap: 5 },
  small: { fontSize: 12, color: C.muted, flexShrink: 1 },
  list: { flex: 1 },
  listContent: { paddingBottom: 16 },
  dateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginTop: 13,
    marginBottom: 8,
  },
  dateTitle: { fontSize: 14, fontWeight: "700", color: C.text },
  daily: { fontSize: 13, fontWeight: "600", flexShrink: 1, textAlign: "right" },
  card: { backgroundColor: C.white, paddingHorizontal: 11 },
  cardTop: { borderTopLeftRadius: 17, borderTopRightRadius: 17 },
  cardBottom: { borderBottomLeftRadius: 17, borderBottomRightRadius: 17 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 64,
    paddingVertical: 10,
    gap: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.soft,
  },
  lastRow: { borderBottomWidth: 0 },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  rowDetails: { flex: 1, minWidth: 0, gap: 3 },
  rowTitle: { fontSize: 14, fontWeight: "700", color: C.text },
  amount: {
    fontSize: 14,
    fontWeight: "700",
    maxWidth: "40%",
    textAlign: "right",
  },
  empty: {
    marginTop: 18,
    padding: 24,
    backgroundColor: C.white,
    borderRadius: 18,
    alignItems: "center",
    gap: 9,
  },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: C.text },
  link: { fontSize: 14, fontWeight: "600", color: C.darkPink },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(40,15,27,0.35)",
  },
  sheet: {
    backgroundColor: C.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 3,
    backgroundColor: C.border,
    alignSelf: "center",
    marginBottom: 18,
  },
  sheetTitle: { fontSize: 21, fontWeight: "700", color: C.text },
  label: {
    fontSize: 15,
    fontWeight: "700",
    color: C.text,
    marginTop: 18,
    marginBottom: 10,
  },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  option: {
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.soft,
  },
  apply: {
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: C.primary,
    borderRadius: 15,
    marginTop: 20,
  },
  applyText: { fontSize: 16, fontWeight: "700", color: C.text },
  close: { minHeight: 44, justifyContent: "center", alignItems: "center" },
  detailAmount: { fontSize: 30, fontWeight: "700", marginVertical: 20 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  detailValue: {
    flex: 1,
    textAlign: "right",
    fontSize: 14,
    color: C.text,
    fontWeight: "600",
  },
});
