import { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useExpenses, type Transaction } from "@/context/expense-context";
import TransactionDetails, {
  parseDate,
  dayKey,
} from "@/components/transaction-details";
import AddTransactionSheet from "@/components/add-transaction-sheet";
import CategoryIcon from "@/components/category-icon";

const C = {
  background: "#FFF5F9",
  primary: "#E87AA4",
  selected: "#F4B6D0",
  white: "#FFFFFF",
  text: "#5A1730",
  muted: "#A47788",
  border: "#E6C8D4",
  income: "#27945A",
  expense: "#F45B75",
  soft: "#FCE4ED",
};
const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}
function compact(n: number) {
  return n.toLocaleString("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  });
}

export default function CalendarScreen() {
  const { transactions } = useExpenses();
  const insets = useSafeAreaInsets();
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState(() => dayKey(new Date()));
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const byDay = useMemo(() => {
    const result = new Map<
      string,
      { items: Transaction[]; income: number; expense: number }
    >();
    for (const item of transactions) {
      const date = parseDate(item.date);
      if (!date) continue;
      const key = dayKey(date);
      const group = result.get(key) ?? { items: [], income: 0, expense: 0 };
      group.items.push(item);
      if (item.type === "income") group.income += item.amount;
      if (item.type === "expense") group.expense += item.amount;
      result.set(key, group);
    }
    return result;
  }, [transactions]);
  const year = month.getFullYear(),
    m = month.getMonth();
  const offset = month.getDay(),
    count = new Date(year, m + 1, 0).getDate();
  const cells = Array.from(
    { length: Math.ceil((offset + count) / 7) * 7 },
    (_, i) => i - offset + 1,
  );
  const rows = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );
  const items = byDay.get(selectedDay)?.items ?? [];
  const label = parseDate(selectedDay)?.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  function move(delta: number) {
    const d = new Date(year, m + delta, 1);
    setMonth(d);
    setSelectedDay(dayKey(d));
  }
  function goToday() {
    const d = new Date();
    setMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDay(dayKey(d));
  }
  function add(path: "/add-expense" | "/add-income") {
    setAddOpen(false);
    router.push({ pathname: path, params: { date: selectedDay } } as Href);
  }
  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom", "left", "right"]}>
      <View style={s.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={s.iconButton}
          onPress={() =>
            router.canGoBack()
              ? router.back()
              : router.replace("/transactions" as Href)
          }
        >
          <Ionicons name="arrow-back" size={25} color={C.text} />
        </Pressable>
        <Text style={s.title}>Calendar</Text>
        <Pressable accessibilityRole="button" onPress={goToday} style={s.today}>
          <Text style={s.todayText}>Today</Text>
        </Pressable>
      </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.content}
      >
        <View style={s.monthHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            style={s.iconButton}
            onPress={() => move(-1)}
          >
            <Ionicons name="chevron-back" size={23} color={C.text} />
          </Pressable>
          <Text style={s.month}>
            {month.toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            style={s.iconButton}
            onPress={() => move(1)}
          >
            <Ionicons name="chevron-forward" size={23} color={C.text} />
          </Pressable>
        </View>
        <View style={s.week}>
          {weekdays.map((d) => (
            <Text key={d} style={s.weekday}>
              {d}
            </Text>
          ))}
        </View>
        {rows.map((week, i) => (
          <View key={i} style={s.week}>
            {week.map((d, j) => {
              if (d < 1 || d > count) return <View key={j} style={s.blank} />;
              const key = dayKey(new Date(year, m, d)),
                group = byDay.get(key),
                active = key === selectedDay;
              return (
                <Pressable
                  key={j}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`${key}, income ${money(group?.income ?? 0)}, expenses ${money(group?.expense ?? 0)}`}
                  onPress={() => setSelectedDay(key)}
                  style={[
                    s.cell,
                    active && s.active,
                    key === dayKey(new Date()) && s.todayCell,
                  ]}
                >
                  <Text style={s.day}>{d}</Text>
                  <View style={s.cellAmounts}>
                    {!!group?.income && (
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.65}
                        style={[s.cellAmount, { color: C.income }]}
                      >
                        +{compact(group.income)}
                      </Text>
                    )}
                    {!!group?.expense && (
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.65}
                        style={[s.cellAmount, { color: C.expense }]}
                      >
                        −{compact(group.expense)}
                      </Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={s.dayHeader}>
          <Text style={s.dayTitle}>{label}</Text>
          <Text style={s.muted}>
            {items.length} {items.length === 1 ? "transaction" : "transactions"}
          </Text>
        </View>
        {items.length === 0 ? (
          <View style={s.empty}>
            <Ionicons name="calendar-outline" size={30} color={C.muted} />
            <Text style={s.muted}>No transactions on this day</Text>
          </View>
        ) : (
          <View style={s.card}>
            {items.map((item, index) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => setSelected(item)}
                style={[
                  s.item,
                  index === items.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <CategoryIcon category={item.category} size={44} />
                <Text style={s.itemTitle} numberOfLines={1}>
                  {item.title || item.category}
                </Text>
                <Text
                  style={[
                    s.amount,
                    { color: item.type === "income" ? C.income : C.expense },
                  ]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {item.type === "income" ? "+" : "−"}
                  {money(item.amount)}
                </Text>
                <Ionicons name="chevron-forward" size={15} color={C.muted} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add transaction for selected date"
        style={[s.fab, { bottom: insets.bottom + 18 }]}
        onPress={() => setAddOpen(true)}
      >
        <Ionicons name="add" size={32} color={C.white} />
      </Pressable>

      <AddTransactionSheet
        visible={addOpen}
        subtitle={label}
        onClose={() => setAddOpen(false)}
        onExpense={() => add("/add-expense")}
        onIncome={() => add("/add-income")}
        onTransfer={() => {
          setAddOpen(false);
          Alert.alert(
            "Transfer",
            "Transfer functionality will be available soon.",
          );
        }}
      />

      <TransactionDetails
        key={selected?.id ?? "none"}
        selected={selected}
        onClose={() => setSelected(null)}
      />
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  title: { fontSize: 24, fontWeight: "700", color: C.text },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  today: { minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
  todayText: { fontSize: 14, fontWeight: "600", color: "#A83D68" },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 90,
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
    gap: 7,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  month: { fontSize: 18, fontWeight: "700", color: C.text },
  week: { flexDirection: "row", gap: 5 },
  weekday: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    color: C.muted,
    paddingVertical: 6,
  },
  blank: { flex: 1, minWidth: 0 },
  cell: {
    flex: 1,
    minWidth: 0,
    minHeight: 67,
    borderRadius: 9,
    backgroundColor: C.white,
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderWidth: 1,
    borderColor: "transparent",
  },
  active: { backgroundColor: C.selected },
  todayCell: { borderColor: C.primary },
  day: { fontSize: 15, fontWeight: "600", color: C.text },
  cellAmounts: { flex: 1, justifyContent: "flex-end", width: "100%", gap: 2 },
  cellAmount: { fontSize: 10, fontWeight: "600", textAlign: "center" },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 4,
    gap: 8,
  },
  dayTitle: { fontSize: 17, fontWeight: "700", color: C.text },
  muted: { fontSize: 12, color: C.muted },
  empty: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },
  card: { backgroundColor: C.white, borderRadius: 17, paddingHorizontal: 11 },
  item: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },

  itemTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    fontWeight: "600",
    color: C.text,
  },
  amount: { maxWidth: "42%", fontSize: 14, fontWeight: "700" },
  fab: {
    position: "absolute",
    right: 22,
    bottom: 18,
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: C.primary,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(40,15,27,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: C.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    padding: 20,
    paddingBottom: 36,
    gap: 12,
  },
  action: {
    backgroundColor: C.white,
    borderRadius: 14,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 15,
  },
  cancel: { minHeight: 44, alignItems: "center", justifyContent: "center" },
});
