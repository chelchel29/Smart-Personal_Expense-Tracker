import { useMemo, useRef, useState } from "react";

import {
  View,
  Text,
  TextInput,
  Pressable,
  SectionList,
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
import { router } from "expo-router";
import { useCategories } from "@/hooks/use-categories";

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

type Filter = "All" | "Income" | "Expense";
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

function money(amount: number, currency: Transaction["currency"]) {
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  });

  return currency === "USD" ? `$${formatted}` : `Ks ${formatted}`;
}
function signed(amount: number, currency: Transaction["currency"]) {
  return (amount < 0 ? "−" : amount > 0 ? "+" : "") + money(amount, currency);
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
function parseDate(raw: string): Date | null {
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
function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function monthKey(date: Date) {
  return dayKey(date).slice(0, 7);
}
function monthLabel(key: string) {
  if (key === "All") return "All months";
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}
function dateLabel(date: Date | null) {
  if (!date) return "Date unavailable";
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dayKey(date) === dayKey(today)) return "Today";
  if (dayKey(date) === dayKey(yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
type Group = {
  key: string;
  date: Date | null;
  totals: Record<Transaction["currency"], number>;
  data: Transaction[];
};

export default function TransactionsScreen() {
  const { transactions, updateTransaction, deleteTransaction } = useExpenses();

  // Fetch categories from the backend
  const { categories: expenseCategories } = useCategories("expense");
  const { categories: incomeCategories } = useCategories("income");

  // Combine expense and income categories
  const allCategories = useMemo(
    () => [...expenseCategories, ...incomeCategories],
    [expenseCategories, incomeCategories],
  );

  const [filter, setFilter] = useState<Filter>("All");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [month, setMonth] = useState("All");
  const [filterOpen, setFilterOpen] = useState(false);
  const [draftCategory, setDraftCategory] = useState("All");
  const [draftMonth, setDraftMonth] = useState("All");
  const [selected, setSelected] = useState<Transaction | null>(null);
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
    setSelected(null);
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
      setSelected(null);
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
              setSelected(null);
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
  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(transactions.map((t) => t.category))).sort(),
    ],
    [transactions],
  );
  const months = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          transactions.flatMap((t) => {
            const d = parseDate(t.date);
            return d ? [monthKey(d)] : [];
          }),
        ),
      )
        .sort()
        .reverse(),
    ],
    [transactions],
  );
  const sections = useMemo(() => {
    const groups = new Map<string, Group>();
    const query = search.trim().toLowerCase();
    for (const item of transactions) {
      if (filter !== "All" && item.type !== filter.toLowerCase()) continue;
      if (category !== "All" && category !== item.category) continue;
      if (
        query &&
        !`${item.title} ${item.category}`.toLowerCase().includes(query)
      )
        continue;
      const d = parseDate(item.date);
      if (month !== "All" && (!d || monthKey(d) !== month)) continue;
      const key = d ? dayKey(d) : "unknown";
      let group = groups.get(key);
      if (!group) {
        group = {
          key,
          date: d,
          totals: { USD: 0, MMK: 0 },
          data: [],
        };
        groups.set(key, group);
      }
      group.data.push(item);
      group.totals[item.currency] += net(item);
    }
    return [...groups.values()].sort(
      (a, b) =>
        (b.date?.getTime() ?? -Infinity) - (a.date?.getTime() ?? -Infinity),
    );
  }, [transactions, filter, search, category, month]);
  function openFilters() {
    setDraftCategory(category);
    setDraftMonth(month);
    setFilterOpen(true);
  }
  function clearFilters() {
    setFilter("All");
    setSearch("");
    setCategory("All");
    setMonth("All");
  }

  function renderRow(item: Transaction, last: boolean) {
    const isIncome = item.type === "income";

    // Match category name AND type.
    // This is important because both income and expense
    // categories can have the name "Others".
    const categoryInfo = allCategories.find(
      (category) =>
        category.name === item.category && category.type === item.type,
    );

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${item.title || item.category}`}
        onPress={() => setSelected(item)}
        style={({ pressed }) => [
          s.row,
          last && s.lastRow,
          pressed && { opacity: 0.65 },
        ]}
      >
        {/* Backend category icon */}
        <View
          style={[
            s.categoryIcon,
            {
              backgroundColor: categoryInfo?.background ?? C.soft,
            },
          ]}
        >
          <Ionicons
            name={
              (categoryInfo?.icon ??
                "wallet-outline") as keyof typeof Ionicons.glyphMap
            }
            size={21}
            color={categoryInfo?.color ?? C.muted}
          />
        </View>

        <View style={s.rowDetails}>
          <Text style={s.rowTitle} numberOfLines={1}>
            {item.title || item.category}
          </Text>

          <Text style={s.small} numberOfLines={1}>
            {item.title && item.title !== item.category
              ? item.category
              : isIncome
                ? "Income"
                : "Expense"}
          </Text>
        </View>

        <Text
          style={[s.amount, { color: isIncome ? C.income : C.expense }]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {signed(net(item), item.currency)}
        </Text>

        <Ionicons name="chevron-forward" size={15} color={C.muted} />
      </Pressable>
    );
  }

  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      <View style={s.content}>
        <View style={s.header}>
          <Text style={s.title}>Transactions</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Filter transactions"
            style={s.filterIcon}
            onPress={openFilters}
          >
            <Ionicons name="options-outline" size={23} color={C.darkPink} />
            {(category !== "All" || month !== "All") && <View style={s.dot} />}
          </Pressable>
        </View>
        <View style={s.search}>
          <Ionicons name="search-outline" size={20} color={C.muted} />
          <TextInput
            style={s.input}
            placeholder="Search transactions..."
            placeholderTextColor={C.muted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
            autoCorrect={false}
          />
          {search !== "" && (
            <Pressable
              accessibilityLabel="Clear search"
              hitSlop={8}
              onPress={() => setSearch("")}
            >
              <Ionicons name="close-circle" size={20} color={C.muted} />
            </Pressable>
          )}
        </View>
        <View style={s.filters}>
          {(["All", "Income", "Expense"] as const).map((f) => (
            <Pressable
              key={f}
              accessibilityRole="button"
              accessibilityState={{ selected: filter === f }}
              onPress={() => setFilter(f)}
              style={[s.chip, filter === f && s.activeChip]}
            >
              <Text style={[s.chipText, filter === f && s.activeText]}>
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => router.push("/calendar")}
          accessibilityRole="button"
          accessibilityLabel="Open calendar"
          style={s.monthRow}
        >
          <Text style={s.small} numberOfLines={1}>
            {monthLabel(month)}
            {category !== "All" ? ` · ${category}` : ""}
          </Text>
          <View style={s.inline}>
            <Ionicons name="calendar-outline" size={17} color={C.muted} />
            <Ionicons name="chevron-down" size={14} color={C.muted} />
          </View>
        </Pressable>
        <SectionList
          style={s.list}
          sections={sections}
          keyExtractor={(item) => String(item.id)}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.listContent}
          renderSectionHeader={({ section }) => (
            <View style={s.dateHeader}>
              <Text style={s.dateTitle}>{dateLabel(section.date)}</Text>
              <Text style={[s.daily, { color: C.muted }]}>
                {[
                  section.totals.MMK !== 0
                    ? signed(section.totals.MMK, "MMK")
                    : null,
                  section.totals.USD !== 0
                    ? signed(section.totals.USD, "USD")
                    : null,
                ]
                  .filter(Boolean)
                  .join("  · ") || "Ks 0"}
              </Text>
            </View>
          )}
          renderItem={({ item, index, section }) => (
            <View
              style={[
                s.card,
                index === 0 && s.cardTop,
                index === section.data.length - 1 && s.cardBottom,
              ]}
            >
              {renderRow(item, index === section.data.length - 1)}
            </View>
          )}
          ListEmptyComponent={
            <View style={s.empty}>
              <Ionicons name="receipt-outline" size={38} color={C.primary} />
              <Text style={s.emptyTitle}>
                {transactions.length
                  ? "No matching transactions"
                  : "No transactions yet"}
              </Text>
              <Text style={s.small}>
                {transactions.length
                  ? "Try changing your filters."
                  : "Tap + to add your first transaction."}
              </Text>
              {transactions.length > 0 && (
                <Pressable onPress={clearFilters}>
                  <Text style={s.link}>Clear filters</Text>
                </Pressable>
              )}
            </View>
          }
        />
      </View>
      <Modal
        visible={filterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterOpen(false)}
      >
        <View style={s.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setFilterOpen(false)}
            accessibilityLabel="Close filters"
          />
          <SafeAreaView edges={["bottom", "left", "right"]} style={s.sheet}>
            <View style={s.handle} />
            <View style={s.header}>
              <Text style={s.sheetTitle}>Filters</Text>
              <Pressable
                onPress={() => {
                  setDraftCategory("All");
                  setDraftMonth("All");
                }}
              >
                <Text style={s.link}>Reset</Text>
              </Pressable>
            </View>
            <ScrollView
              style={{ maxHeight: 340 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={s.label}>Month</Text>
              <View style={s.options}>
                {months.map((m) => (
                  <Pressable
                    key={m}
                    style={[s.option, draftMonth === m && s.activeChip]}
                    onPress={() => setDraftMonth(m)}
                  >
                    <Text
                      style={[s.chipText, draftMonth === m && s.activeText]}
                    >
                      {monthLabel(m)}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={s.label}>Category</Text>
              <View style={s.options}>
                {categories.map((c) => (
                  <Pressable
                    key={c}
                    style={[s.option, draftCategory === c && s.activeChip]}
                    onPress={() => setDraftCategory(c)}
                  >
                    <Text
                      style={[s.chipText, draftCategory === c && s.activeText]}
                    >
                      {c === "All" ? "All categories" : c}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <Pressable
              style={s.apply}
              onPress={() => {
                setCategory(draftCategory);
                setMonth(draftMonth);
                setFilterOpen(false);
              }}
            >
              <Text style={s.applyText}>Apply filters</Text>
            </Pressable>
            <Pressable style={s.close} onPress={() => setFilterOpen(false)}>
              <Text style={s.link}>Cancel</Text>
            </Pressable>
          </SafeAreaView>
        </View>
      </Modal>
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
                  <Text style={s.label}>
                    Amount (
                    {selected.currency === "USD" ? "USD ($)" : "MMK (Ks)"})
                  </Text>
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
                    Transaction type and currency ({selected.currency}) stay
                    unchanged.
                  </Text>
                </ScrollView>
              ) : (
                <>
                  <Text
                    style={[
                      s.detailAmount,
                      {
                        color:
                          selected.type === "income" ? C.income : C.expense,
                      },
                    ]}
                  >
                    {signed(net(selected), selected.currency)}
                  </Text>
                  {[
                    ["Title", selected.title],
                    ["Type", selected.type === "income" ? "Income" : "Expense"],
                    ["Category", selected.category],
                    [
                      "Currency",
                      selected.currency === "USD" ? "USD ($)" : "MMK (Ks)",
                    ],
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
                <Pressable
                  disabled={busy}
                  style={s.close}
                  onPress={closeDetails}
                >
                  <Text style={s.link}>Done</Text>
                </Pressable>
              </>
            )}
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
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
