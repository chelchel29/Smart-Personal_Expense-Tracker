import { Fragment, useEffect, useState } from "react";

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";

import { useExpenses } from "@/context/expense-context";
import { useProfile } from "@/context/profile-context";
import { useCurrency } from "@/context/currency-context";

import CategoryIcon from "@/components/category-icon";

import { apiRequest } from "@/services/api";
import { useCategories } from "@/hooks/use-categories";

// Colors
const P = {
  primary: "#E87AA4",
  primaryLight: "#F4B6D0",
  primaryDark: "#CD5481",
  background: "#FEE7F2",
  surface: "#FFFFFF",
  surfaceLight: "#FFF5F9",
  text: "#5A1730",
  secondary: "#A47788",
  border: "#E6C8D4",
  income: "#27945A",
  expense: "#E87AA4",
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

// Convert an MMK value into the selected display currency
function convertFromMMK(
  amount: number,
  currency: "USD" | "MMK",
  exchangeRate: number,
): number {
  if (currency === "USD") {
    return amount / exchangeRate;
  }

  return amount;
}

// Format dashboard currency
function formatCurrency(amount: number, currency: "USD" | "MMK"): string {
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  });

  return currency === "USD" ? `$${formatted}` : `Ks ${formatted}`;
}

// Format original transaction currency
function formatTransactionCurrency(
  amount: number,
  currency: "USD" | "MMK",
): string {
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  });

  return currency === "USD" ? `$${formatted}` : `Ks ${formatted}`;
}

// Parse transaction dates
function parseTransactionDate(value: string): Date | null {
  if (!value) return null;

  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

    return Number.isNaN(date.getTime()) ? null : date;
  }

  const old = value.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);

  if (old) {
    const month = MONTHS.findIndex(
      (item) => item.toLowerCase() === old[2].toLowerCase(),
    );

    if (month < 0) return null;

    const date = new Date(Number(old[3]), month, Number(old[1]));

    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

// Monthly Chart
function MonthlyChart({
  income,
  expenses,
  year,
  currency,
}: {
  income: number[];
  expenses: number[];
  year: number;
  currency: "USD" | "MMK";
}) {
  const { width } = useWindowDimensions();

  const chartWidth = Math.max(260, Math.min(width - 76, 520));
  const chartHeight = 190;

  const left = 38;
  const right = chartWidth - 10;
  const top = 12;
  const bottom = 145;

  const graphWidth = right - left;
  const graphHeight = bottom - top;

  const maxValue = Math.max(...income, ...expenses, 1);

  const scaleMax =
    currency === "USD"
      ? Math.ceil(maxValue / 10) * 10 || 10
      : Math.ceil(maxValue / 1000) * 1000 || 1000;

  const x = (i: number) => left + (graphWidth / 11) * i;

  const y = (value: number) => bottom - (value / scaleMax) * graphHeight;

  const incomePoints = income.map((v, i) => `${x(i)},${y(v)}`).join(" ");

  const expensePoints = expenses.map((v, i) => `${x(i)},${y(v)}`).join(" ");

  const hasData = income.some((v) => v > 0) || expenses.some((v) => v > 0);

  function formatAxisLabel(value: number) {
    const prefix = currency === "USD" ? "$" : "Ks ";

    if (value >= 1000000) {
      return `${prefix}${(value / 1000000).toFixed(1)}M`;
    }

    if (value >= 1000) {
      return `${prefix}${(value / 1000).toFixed(1)}k`;
    }

    return `${prefix}${Math.round(value)}`;
  }

  return (
    <View style={styles.chartWrap}>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: P.income }]} />
          <Text style={styles.legendText}>Income</Text>
        </View>

        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: P.expense }]} />
          <Text style={styles.legendText}>Expenses</Text>
        </View>
      </View>

      {!hasData ? (
        <View style={styles.chartEmpty}>
          <Text style={styles.emptyFlower}>🌸</Text>

          <Text style={styles.emptyText}>
            Add income or expenses to see your monthly activity.
          </Text>
        </View>
      ) : (
        <Svg
          width={chartWidth}
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        >
          {[0, 1, 2, 3].map((i) => {
            const gy = top + (graphHeight / 3) * i;
            const label = scaleMax * (1 - i / 3);

            return (
              <Fragment key={i}>
                <Line
                  x1={left}
                  y1={gy}
                  x2={right}
                  y2={gy}
                  stroke={P.border}
                  strokeWidth={0.8}
                  strokeDasharray="4,4"
                />

                <SvgText
                  x={left - 7}
                  y={gy + 3}
                  fontSize="8"
                  fill={P.secondary}
                  textAnchor="end"
                >
                  {formatAxisLabel(label)}
                </SvgText>
              </Fragment>
            );
          })}

          <Polyline
            points={incomePoints}
            fill="none"
            stroke={P.income}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          <Polyline
            points={expensePoints}
            fill="none"
            stroke={P.expense}
            strokeWidth={2.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {income.map((v, i) =>
            v > 0 ? (
              <Circle
                key={`i-${i}`}
                cx={x(i)}
                cy={y(v)}
                r={3.2}
                fill={P.income}
                stroke="#FFFFFF"
                strokeWidth={1.3}
              />
            ) : null,
          )}

          {expenses.map((v, i) =>
            v > 0 ? (
              <Circle
                key={`e-${i}`}
                cx={x(i)}
                cy={y(v)}
                r={3.2}
                fill={P.expense}
                stroke="#FFFFFF"
                strokeWidth={1.3}
              />
            ) : null,
          )}

          {MONTHS.map((month, i) => (
            <SvgText
              key={month}
              x={x(i)}
              y={169}
              fontSize="9"
              fill={P.secondary}
              textAnchor="middle"
            >
              {month}
            </SvgText>
          ))}
        </Svg>
      )}

      <Text style={styles.chartCaption}>Monthly overview · {year}</Text>
    </View>
  );
}

// Authenticated User Response
interface UserResponse {
  id: number;
  full_name: string;
  email: string;
}

// Dashboard Screen

export default function HomeScreen() {
  const { transactions, totalIncome, totalExpenses, balance } = useExpenses();

  const { profile } = useProfile();

  const { currency, exchangeRate, isCurrencyLoaded } = useCurrency();

  // Authenticated user information
  const [currentUser, setCurrentUser] = useState<UserResponse | null>(null);

  const [isUserLoading, setIsUserLoading] = useState(true);

  const { categories: expenseCategories } = useCategories("expense");

  const { categories: incomeCategories } = useCategories("income");

  const allCategories = [...expenseCategories, ...incomeCategories];

  // Fetch current authenticated user
  useEffect(() => {
    let isMounted = true;

    async function fetchCurrentUser() {
      try {
        const user = await apiRequest<UserResponse>(
          "/auth/me",
          {
            method: "GET",
          },
          true,
        );

        if (isMounted) {
          setCurrentUser(user);
        }
      } catch (error) {
        console.error("Failed to fetch authenticated user:", error);
      } finally {
        if (isMounted) {
          setIsUserLoading(false);
        }
      }
    }

    fetchCurrentUser();

    return () => {
      isMounted = false;
    };
  }, []);

  // Wait until currency settings are loaded
  if (!isCurrencyLoaded) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <Text style={styles.emptyFlower}>🌸</Text>
          <Text style={styles.emptyText}>Loading your dashboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  console.log("CURRENCY DEBUG:", {
    selectedCurrency: currency,
    exchangeRate,
    totalIncomeMMK: totalIncome,
    totalExpensesMMK: totalExpenses,
    balanceMMK: balance,

    transactions: transactions.map((item) => ({
      title: item.title,
      amount: item.amount,
      currency: item.currency,
      exchangeRate: item.exchangeRate,
      amountInMMK: item.amountInMMK,
    })),
  });

  // Convert all dashboard totals from MMK
  const displayIncome = convertFromMMK(totalIncome, currency, exchangeRate);

  const displayExpenses = convertFromMMK(totalExpenses, currency, exchangeRate);

  const displayBalance = convertFromMMK(balance, currency, exchangeRate);

  // Select graph year
  const currentYear = new Date().getFullYear();

  const transactionDates = transactions
    .map((t) => parseTransactionDate(t.date))
    .filter((d): d is Date => d !== null);

  const years = transactionDates.map((d) => d.getFullYear());

  const graphYear = years.includes(currentYear)
    ? currentYear
    : years.length
      ? Math.max(...years)
      : currentYear;

  // Monthly totals are first calculated in MMK
  const incomeByMonthMMK = Array(12).fill(0) as number[];
  const expensesByMonthMMK = Array(12).fill(0) as number[];

  transactions.forEach((transaction) => {
    const date = parseTransactionDate(transaction.date);

    if (!date || date.getFullYear() !== graphYear) {
      return;
    }

    if (transaction.type === "income") {
      incomeByMonthMMK[date.getMonth()] += transaction.amountInMMK;
    } else {
      expensesByMonthMMK[date.getMonth()] += transaction.amountInMMK;
    }
  });

  // Convert chart values into selected main currency
  const incomeByMonth = incomeByMonthMMK.map((amount) =>
    convertFromMMK(amount, currency, exchangeRate),
  );

  const expensesByMonth = expensesByMonthMMK.map((amount) =>
    convertFromMMK(amount, currency, exchangeRate),
  );

  const recent = transactions.slice(0, 5);

  const greeting =
    new Date().getHours() < 12
      ? "Good Morning"
      : new Date().getHours() < 18
        ? "Good Afternoon"
        : "Good Evening";

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.greeting}>{greeting} 👋</Text>

            <Text style={styles.subtitle}>
              {isUserLoading
                ? "Loading your account..."
                : currentUser
                  ? `Welcome back, ${currentUser.full_name}`
                  : "Here is your money overview"}
            </Text>
          </View>

          <Pressable
            style={styles.profileAvatar}
            onPress={() => router.push("/(tabs)/profile")}
          >
            {profile.profileImage ? (
              <Image
                source={{ uri: profile.profileImage }}
                style={styles.profileAvatarImage}
              />
            ) : (
              <Text style={styles.avatarEmoji}>👩🏻</Text>
            )}
          </Pressable>
        </View>

        {/* Total Balance */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>

          <Text
            style={styles.balanceValue}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCurrency(displayBalance, currency)}
          </Text>

          <Text style={styles.balanceHint}>
            Your income minus your expenses
          </Text>
        </View>

        {/* Income and Expenses */}
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#E8F5EC" }]}>
              <Text style={styles.incomeArrow}>↙</Text>
            </View>

            <Text style={styles.summaryLabel}>Income</Text>

            <Text
              style={[styles.summaryValue, { color: P.income }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatCurrency(displayIncome, currency)}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <View style={[styles.summaryIcon, { backgroundColor: "#FCE6F0" }]}>
              <Text style={styles.expenseArrow}>↗</Text>
            </View>

            <Text style={styles.summaryLabel}>Expenses</Text>

            <Text
              style={[styles.summaryValue, { color: P.expense }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {formatCurrency(displayExpenses, currency)}
            </Text>
          </View>
        </View>

        {/* Monthly Chart */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Income & Expenses</Text>

              <Text style={styles.sectionSubtitle}>Your monthly activity</Text>
            </View>

            <View style={styles.yearPill}>
              <Text style={styles.yearText}>{graphYear}</Text>
            </View>
          </View>

          <MonthlyChart
            income={incomeByMonth}
            expenses={expensesByMonth}
            year={graphYear}
            currency={currency}
          />
        </View>

        {/* Recent Transactions */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>

            <Pressable onPress={() => router.push("/transactions")}>
              <Text style={styles.seeAll}>See all →</Text>
            </Pressable>
          </View>

          <View style={styles.transactionsCard}>
            {recent.length === 0 ? (
              <View style={styles.emptyTransactions}>
                <Text style={styles.emptyFlower}>🌷</Text>

                <Text style={styles.emptyTitle}>No transactions yet</Text>

                <Text style={styles.emptyText}>
                  Your recent income and expenses will appear here.
                </Text>
              </View>
            ) : (
              recent.map((item, index) => {
                const isIncome = item.type === "income";

                const categoryInfo = allCategories.find(
                  (category) => category.name === item.category,
                );

                return (
                  <View
                    key={item.id}
                    style={[
                      styles.transactionRow,
                      index === recent.length - 1 && styles.lastRow,
                    ]}
                  >
                    {categoryInfo ? (
                      <CategoryIcon
                        icon={categoryInfo.icon}
                        color={categoryInfo.color}
                        background={categoryInfo.background}
                        size={43}
                      />
                    ) : (
                      <CategoryIcon
                        icon="wallet-outline"
                        color="#A47788"
                        background="#F5EAF0"
                        size={43}
                      />
                    )}

                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionTitle} numberOfLines={1}>
                        {item.title}
                      </Text>

                      <Text style={styles.transactionMeta}>
                        {item.category} · {item.date}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.transactionAmount,
                        isIncome && styles.incomeAmount,
                      ]}
                    >
                      {isIncome ? "+" : "−"}
                      {formatTransactionCurrency(item.amount, item.currency)}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>Made with 💗 for smarter spending</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// Styles
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: P.background,
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 20,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },

  headerCopy: {
    flex: 1,
  },

  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: P.text,
  },

  subtitle: {
    fontSize: 13,
    color: P.secondary,
    marginTop: 5,
  },

  balanceCard: {
    backgroundColor: P.primary,
    borderRadius: 23,
    padding: 22,
    gap: 9,
    elevation: 3,
    shadowColor: P.primaryDark,
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  profileAvatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: P.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  profileAvatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 29,
  },

  avatarEmoji: {
    fontSize: 30,
  },

  balanceLabel: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  balanceValue: {
    color: "#FFFFFF",
    fontSize: 34,
    fontWeight: "bold",
  },

  balanceHint: {
    color: "#FFFFFF",
    fontSize: 12,
    opacity: 0.9,
  },

  summaryRow: {
    flexDirection: "row",
    gap: 12,
  },

  summaryCard: {
    flex: 1,
    backgroundColor: P.surface,
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },

  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  incomeArrow: {
    color: P.income,
    fontSize: 21,
    fontWeight: "bold",
  },

  expenseArrow: {
    color: P.expense,
    fontSize: 21,
    fontWeight: "bold",
  },

  summaryLabel: {
    color: P.secondary,
    fontSize: 12,
    fontWeight: "600",
  },

  summaryValue: {
    fontSize: 17,
    fontWeight: "bold",
  },

  sectionBlock: {
    gap: 12,
  },

  sectionTitle: {
    color: P.text,
    fontSize: 18,
    fontWeight: "bold",
  },

  sectionSubtitle: {
    color: P.secondary,
    fontSize: 12,
    marginTop: 4,
  },

  card: {
    backgroundColor: P.surface,
    borderRadius: 21,
    padding: 17,
    gap: 10,
    elevation: 2,
    shadowColor: P.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  yearPill: {
    backgroundColor: P.surfaceLight,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 15,
  },

  yearText: {
    color: P.text,
    fontSize: 12,
    fontWeight: "bold",
  },

  chartWrap: {
    alignItems: "center",
    width: "100%",
    paddingTop: 5,
  },

  legend: {
    flexDirection: "row",
    gap: 22,
    marginBottom: 8,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  legendText: {
    color: P.secondary,
    fontSize: 11,
  },

  chartEmpty: {
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 16,
  },

  emptyFlower: {
    fontSize: 31,
    marginBottom: 8,
  },

  emptyText: {
    color: P.secondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },

  chartCaption: {
    color: P.secondary,
    fontSize: 11,
    marginTop: 1,
  },

  seeAll: {
    color: P.primaryDark,
    fontSize: 13,
    fontWeight: "bold",
  },

  transactionsCard: {
    backgroundColor: P.surface,
    borderRadius: 19,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },

  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: P.surfaceLight,
  },

  lastRow: {
    borderBottomWidth: 0,
  },

  transactionInfo: {
    flex: 1,
    gap: 4,
  },

  transactionTitle: {
    color: P.text,
    fontSize: 13,
    fontWeight: "bold",
  },

  transactionMeta: {
    color: P.secondary,
    fontSize: 10,
  },

  transactionAmount: {
    color: P.expense,
    fontSize: 12,
    fontWeight: "bold",
  },

  incomeAmount: {
    color: P.income,
  },

  emptyTransactions: {
    alignItems: "center",
    paddingVertical: 25,
    paddingHorizontal: 12,
  },

  emptyTitle: {
    color: P.text,
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 6,
  },

  footer: {
    color: P.secondary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 2,
  },
});
