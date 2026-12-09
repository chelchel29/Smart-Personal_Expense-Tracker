import { Fragment } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Svg, { Circle, Line, Polyline, Text as SvgText } from "react-native-svg";

import { useExpenses } from "@/context/expense-context";
import CategoryIcon from "@/components/category-icon";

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

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function MonthlyChart({
  income,
  expenses,
  year,
}: {
  income: number[];
  expenses: number[];
  year: number;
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
  const maxValue = Math.max(...income, ...expenses, 100);
  const scaleMax = Math.ceil(maxValue / 100) * 100 || 100;
  const x = (i: number) => left + (graphWidth / 11) * i;
  const y = (value: number) => bottom - (value / scaleMax) * graphHeight;
  const incomePoints = income.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const expensePoints = expenses.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  const hasData = income.some((v) => v > 0) || expenses.some((v) => v > 0);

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
                  fontSize="9"
                  fill={P.secondary}
                  textAnchor="end"
                >
                  {label >= 1000
                    ? `${(label / 1000).toFixed(0)}k`
                    : Math.round(label).toString()}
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

export default function HomeScreen() {
  const { transactions, totalIncome, totalExpenses, balance } = useExpenses();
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
  const incomeByMonth = Array(12).fill(0) as number[];
  const expensesByMonth = Array(12).fill(0) as number[];

  transactions.forEach((transaction) => {
    const date = parseTransactionDate(transaction.date);
    if (!date || date.getFullYear() !== graphYear) return;
    if (transaction.type === "income")
      incomeByMonth[date.getMonth()] += transaction.amount;
    else expensesByMonth[date.getMonth()] += transaction.amount;
  });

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
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.subtitle}>Here is your money overview</Text>
          </View>
          <Pressable
            style={styles.avatar}
            onPress={() => router.push("/profile")}
          >
            <Text style={styles.avatarText}>👩🏻</Text>
          </Pressable>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text
            style={styles.balanceValue}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCurrency(balance)}
          </Text>
          <Text style={styles.balanceHint}>
            Your income minus your expenses
          </Text>
        </View>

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
              {formatCurrency(totalIncome)}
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
              {formatCurrency(totalExpenses)}
            </Text>
          </View>
        </View>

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
          />
        </View>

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
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.transactionRow,
                      index === recent.length - 1 && styles.lastRow,
                    ]}
                  >
                    <CategoryIcon category={item.category} size={43} />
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
                      {formatCurrency(item.amount)}
                    </Text>
                  </View>
                );
              })
            )}
          </View>
        </View>
        <Text style={styles.footer}>Made with 💗 for smarter spending</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: P.background },
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 20,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  headerCopy: { flex: 1 },
  greeting: { fontSize: 24, fontWeight: "bold", color: P.text },
  subtitle: { fontSize: 13, color: P.secondary, marginTop: 5 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: P.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  avatarText: { fontSize: 25 },
  balanceCard: {
    backgroundColor: P.primary,
    borderRadius: 23,
    padding: 22,
    gap: 9,
    elevation: 3,
    shadowColor: P.primaryDark,
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  balanceLabel: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  balanceValue: { color: "#FFFFFF", fontSize: 34, fontWeight: "bold" },
  balanceHint: { color: "#FFFFFF", fontSize: 12, opacity: 0.9 },
  summaryRow: { flexDirection: "row", gap: 12 },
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
  incomeArrow: { color: P.income, fontSize: 21, fontWeight: "bold" },
  expenseArrow: { color: P.expense, fontSize: 21, fontWeight: "bold" },
  summaryLabel: { color: P.secondary, fontSize: 12, fontWeight: "600" },
  summaryValue: { fontSize: 17, fontWeight: "bold" },
  sectionBlock: { gap: 12 },
  sectionTitle: { color: P.text, fontSize: 18, fontWeight: "bold" },
  sectionSubtitle: { color: P.secondary, fontSize: 12, marginTop: 4 },
  actionsRow: { flexDirection: "row", gap: 12 },
  actionButton: {
    flex: 1,
    backgroundColor: P.surface,
    borderRadius: 17,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  actionPlus: { color: P.primary, fontSize: 23, fontWeight: "bold" },
  actionLabel: { color: P.text, fontSize: 13, fontWeight: "bold" },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  card: {
    backgroundColor: P.surface,
    borderRadius: 21,
    padding: 17,
    gap: 10,
    elevation: 2,
    shadowColor: P.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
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
  yearText: { color: P.text, fontSize: 12, fontWeight: "bold" },
  chartWrap: { alignItems: "center", width: "100%", paddingTop: 5 },
  legend: { flexDirection: "row", gap: 22, marginBottom: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: P.secondary, fontSize: 11 },
  chartEmpty: {
    alignItems: "center",
    paddingVertical: 22,
    paddingHorizontal: 16,
  },
  emptyFlower: { fontSize: 31, marginBottom: 8 },
  emptyText: {
    color: P.secondary,
    fontSize: 12,
    textAlign: "center",
    lineHeight: 18,
  },
  chartCaption: { color: P.secondary, fontSize: 11, marginTop: 1 },
  seeAll: { color: P.primaryDark, fontSize: 13, fontWeight: "bold" },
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
  lastRow: { borderBottomWidth: 0 },

  transactionInfo: { flex: 1, gap: 4 },
  transactionTitle: { color: P.text, fontSize: 13, fontWeight: "bold" },
  transactionMeta: { color: P.secondary, fontSize: 10 },
  transactionAmount: { color: P.expense, fontSize: 12, fontWeight: "bold" },
  incomeAmount: { color: P.income },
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
