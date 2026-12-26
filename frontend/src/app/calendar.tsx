import { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { router, type Href } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

import { useExpenses, type Transaction } from "@/context/expense-context";
import { useCurrency } from "@/context/currency-context";

import TransactionDetails, {
  parseDate,
  dayKey,
} from "@/components/transaction-details";

import AddTransactionSheet from "@/components/add-transaction-sheet";
import CategoryIcon from "@/components/category-icon";
import { useCategories } from "@/hooks/use-categories";

// ========================================
// COLORS
// ========================================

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

type Currency = Transaction["currency"];

// ========================================
// CURRENCY FORMATTING
// ========================================

// Format original transaction currency
function money(amount: number, currency: Currency): string {
  const formatted = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  });

  return currency === "USD" ? `$${formatted}` : `Ks ${formatted}`;
}

// Format signed transaction amounts
function signed(amount: number, currency: Currency): string {
  const sign = amount < 0 ? "−" : amount > 0 ? "+" : "";

  return sign + money(amount, currency);
}

// Convert MMK into the selected application currency
function convertFromMMK(
  amountInMMK: number,
  currency: Currency,
  exchangeRate: number,
): number {
  if (currency === "USD") {
    return amountInMMK / exchangeRate;
  }

  return amountInMMK;
}

// Format compact calendar amounts
function compactMoneyFromMMK(
  amountInMMK: number,
  currency: Currency,
  exchangeRate: number,
): string {
  const amount = convertFromMMK(amountInMMK, currency, exchangeRate);

  const formatted = amount.toLocaleString("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  return currency === "USD" ? `$${formatted}` : `Ks ${formatted}`;
}

// ========================================
// DAILY TRANSACTION GROUP
// ========================================

type DayGroup = {
  items: Transaction[];
  incomeMMK: number;
  expenseMMK: number;
  totals: Record<Currency, number>;
};

// ========================================
// CALENDAR SCREEN
// ========================================

export default function CalendarScreen() {
  const { transactions } = useExpenses();

  const { currency, exchangeRate, isCurrencyLoaded } = useCurrency();

  // Load saved category metadata so custom categories use their own icons/colors.
  const { categories: expenseCategories } = useCategories("expense");
  const { categories: incomeCategories } = useCategories("income");

  const insets = useSafeAreaInsets();

  const [month, setMonth] = useState(() => {
    const d = new Date();

    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const [selectedDay, setSelectedDay] = useState(() => dayKey(new Date()));

  const [selected, setSelected] = useState<Transaction | null>(null);

  const [addOpen, setAddOpen] = useState(false);

  // Prevent division by zero
  const safeExchangeRate =
    Number.isFinite(exchangeRate) && exchangeRate > 0 ? exchangeRate : 1;

  // ========================================
  // GROUP TRANSACTIONS BY DATE
  // ========================================

  const byDay = useMemo(() => {
    const result = new Map<string, DayGroup>();

    for (const item of transactions) {
      const date = parseDate(item.date);

      if (!date) continue;

      const key = dayKey(date);

      const group = result.get(key) ?? {
        items: [],
        incomeMMK: 0,
        expenseMMK: 0,
        totals: {
          USD: 0,
          MMK: 0,
        },
      };

      group.items.push(item);

      // Calculate calendar totals using MMK as the base
      if (item.type === "income") {
        group.incomeMMK += item.amountInMMK;
      } else {
        group.expenseMMK += item.amountInMMK;
      }

      // Keep daily totals separated by original currency
      group.totals[item.currency] +=
        item.type === "income" ? item.amount : -item.amount;

      result.set(key, group);
    }

    return result;
  }, [transactions]);

  // ========================================
  // MONTH CALCULATION
  // ========================================

  const year = month.getFullYear();
  const m = month.getMonth();

  const offset = month.getDay();

  const count = new Date(year, m + 1, 0).getDate();

  const cells = Array.from(
    {
      length: Math.ceil((offset + count) / 7) * 7,
    },
    (_, i) => i - offset + 1,
  );

  const rows = Array.from({ length: cells.length / 7 }, (_, i) =>
    cells.slice(i * 7, i * 7 + 7),
  );

  // ========================================
  // SELECTED DAY
  // ========================================

  const selectedGroup = byDay.get(selectedDay);

  const items = selectedGroup?.items ?? [];

  const selectedDate = parseDate(selectedDay);

  const label = selectedDate
    ? selectedDate.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : selectedDay;

  // Daily net totals, following Transaction History
  const dailyTotals = selectedGroup
    ? [
        selectedGroup.totals.MMK !== 0
          ? signed(selectedGroup.totals.MMK, "MMK")
          : null,

        selectedGroup.totals.USD !== 0
          ? signed(selectedGroup.totals.USD, "USD")
          : null,
      ]
        .filter(Boolean)
        .join(" · ") || "Ks 0"
    : "";

  // ========================================
  // MONTH NAVIGATION
  // ========================================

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

  // ========================================
  // ADD TRANSACTION
  // ========================================

  function add(path: "/add-expense" | "/add-income") {
    setAddOpen(false);

    router.push({
      pathname: path,
      params: {
        date: selectedDay,
      },
    } as Href);
  }

  // ========================================
  // TRANSACTION ROW
  // Same layout as Transaction History
  // ========================================

  function renderTransaction(item: Transaction, last: boolean) {
    const isIncome = item.type === "income";

    const signedAmount = isIncome ? item.amount : -item.amount;

    const categoryInfo = (isIncome ? incomeCategories : expenseCategories).find(
      (category) =>
        category.name.trim().toLowerCase() ===
        item.category.trim().toLowerCase(),
    );

    return (
      <Pressable
        key={item.id}
        accessibilityRole="button"
        accessibilityLabel={`View ${item.title || item.category}`}
        onPress={() => setSelected(item)}
        style={({ pressed }) => [
          s.item,
          last && s.lastItem,
          pressed && s.pressed,
        ]}
      >
        {/* Category Icon: use the saved icon/color for custom categories */}
        {categoryInfo ? (
          <View style={s.categoryIcon}>
            <Ionicons
              name={categoryInfo.icon as keyof typeof Ionicons.glyphMap}
              size={21}
              color={categoryInfo.color || C.muted}
            />
          </View>
        ) : (
          <CategoryIcon category={item.category} size={40} />
        )}

        {/* Transaction Information */}
        <View style={s.itemDetails}>
          <Text style={s.itemTitle} numberOfLines={1}>
            {item.title || item.category}
          </Text>

          <Text style={s.itemSubtitle} numberOfLines={1}>
            {item.title && item.title !== item.category
              ? item.category
              : isIncome
                ? "Income"
                : "Expense"}
          </Text>
        </View>

        {/* Original Transaction Currency */}
        <Text
          style={[
            s.amount,
            {
              color: isIncome ? C.income : C.expense,
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
        >
          {signed(signedAmount, item.currency)}
        </Text>

        <Ionicons name="chevron-forward" size={15} color={C.muted} />
      </Pressable>
    );
  }

  // ========================================
  // WAIT FOR CURRENCY SETTINGS
  // ========================================

  if (!isCurrencyLoaded) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.loading}>
          <ActivityIndicator size="large" color={C.primary} />

          <Text style={s.muted}>Loading calendar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <SafeAreaView style={s.safe} edges={["top", "bottom", "left", "right"]}>
      {/* Header */}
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
        {/* Month Navigation */}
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

        {/* Weekdays */}
        <View style={s.week}>
          {weekdays.map((d) => (
            <Text key={d} style={s.weekday}>
              {d}
            </Text>
          ))}
        </View>

        {/* Calendar Dates */}
        {rows.map((week, i) => (
          <View key={i} style={s.week}>
            {week.map((d, j) => {
              if (d < 1 || d > count) {
                return <View key={j} style={s.blank} />;
              }

              const key = dayKey(new Date(year, m, d));

              const group = byDay.get(key);

              const active = key === selectedDay;

              return (
                <Pressable
                  key={j}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: active,
                  }}
                  accessibilityLabel={`${key}, income ${
                    group
                      ? money(
                          convertFromMMK(
                            group.incomeMMK,
                            currency,
                            safeExchangeRate,
                          ),
                          currency,
                        )
                      : money(0, currency)
                  }, expenses ${
                    group
                      ? money(
                          convertFromMMK(
                            group.expenseMMK,
                            currency,
                            safeExchangeRate,
                          ),
                          currency,
                        )
                      : money(0, currency)
                  }`}
                  onPress={() => setSelectedDay(key)}
                  style={[
                    s.cell,
                    active && s.active,
                    key === dayKey(new Date()) && s.todayCell,
                  ]}
                >
                  <Text style={s.day}>{d}</Text>

                  <View style={s.cellAmounts}>
                    {!!group?.incomeMMK && (
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.55}
                        style={[s.cellAmount, { color: C.income }]}
                      >
                        +
                        {compactMoneyFromMMK(
                          group.incomeMMK,
                          currency,
                          safeExchangeRate,
                        )}
                      </Text>
                    )}

                    {!!group?.expenseMMK && (
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.55}
                        style={[s.cellAmount, { color: C.expense }]}
                      >
                        −
                        {compactMoneyFromMMK(
                          group.expenseMMK,
                          currency,
                          safeExchangeRate,
                        )}
                      </Text>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}

        {/* Selected Day Header */}
        <View style={s.dayHeader}>
          <View style={s.dayHeading}>
            <Text style={s.dayTitle}>{label}</Text>

            <Text style={s.muted}>
              {items.length}{" "}
              {items.length === 1 ? "transaction" : "transactions"}
            </Text>
          </View>

          {items.length > 0 && (
            <Text style={s.dailyTotals} numberOfLines={2}>
              {dailyTotals}
            </Text>
          )}
        </View>

        {/* Transaction List */}
        {items.length === 0 ? (
          <View style={s.empty}>
            <Ionicons name="calendar-outline" size={30} color={C.muted} />

            <Text style={s.muted}>No transactions on this day</Text>
          </View>
        ) : (
          <View style={s.card}>
            {items.map((item, index) =>
              renderTransaction(item, index === items.length - 1),
            )}
          </View>
        )}
      </ScrollView>

      {/* Add Transaction Button */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add transaction for selected date"
        style={[s.fab, { bottom: insets.bottom + 18 }]}
        onPress={() => setAddOpen(true)}
      >
        <Ionicons name="add" size={32} color={C.white} />
      </Pressable>

      {/* Add Transaction Sheet */}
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

      {/* Transaction Details */}
      <TransactionDetails
        key={selected?.id ?? "none"}
        selected={selected}
        onClose={() => setSelected(null)}
      />
    </SafeAreaView>
  );
}

// ========================================
// STYLES
// ========================================

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.background,
  },

  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: C.text,
  },

  iconButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  today: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 8,
  },

  todayText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#A83D68",
  },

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

  month: {
    fontSize: 18,
    fontWeight: "700",
    color: C.text,
  },

  week: {
    flexDirection: "row",
    gap: 5,
  },

  weekday: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    color: C.muted,
    paddingVertical: 6,
  },

  blank: {
    flex: 1,
    minWidth: 0,
  },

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

  active: {
    backgroundColor: C.selected,
  },

  todayCell: {
    borderColor: C.primary,
  },

  day: {
    fontSize: 15,
    fontWeight: "600",
    color: C.text,
  },

  cellAmounts: {
    flex: 1,
    justifyContent: "flex-end",
    width: "100%",
    gap: 2,
  },

  cellAmount: {
    fontSize: 10,
    fontWeight: "600",
    textAlign: "center",
  },

  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    marginBottom: 4,
    gap: 8,
  },

  dayHeading: {
    flex: 1,
    gap: 3,
  },

  dayTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: C.text,
  },

  dailyTotals: {
    maxWidth: "58%",
    textAlign: "right",
    fontSize: 11,
    fontWeight: "600",
    color: C.muted,
  },

  muted: {
    fontSize: 12,
    color: C.muted,
  },

  empty: {
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 24,
    alignItems: "center",
    gap: 10,
  },

  card: {
    backgroundColor: C.white,
    borderRadius: 17,
    paddingHorizontal: 11,
  },

  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.soft,
    alignItems: "center",
    justifyContent: "center",
  },

  item: {
    minHeight: 65,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },

  lastItem: {
    borderBottomWidth: 0,
  },

  itemDetails: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  itemTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: C.text,
  },

  itemSubtitle: {
    fontSize: 11,
    color: C.muted,
  },

  amount: {
    maxWidth: "42%",
    fontSize: 14,
    fontWeight: "700",
  },

  pressed: {
    opacity: 0.65,
  },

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
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
});
