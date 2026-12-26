import { useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import Svg, { Circle, Text as SvgText } from "react-native-svg";

import { Colors } from "@/theme/colors";
import { useExpenses } from "@/context/expense-context";
import CategoryIcon from "@/components/category-icon";
import { useCurrency } from "@/context/currency-context";
type StatisticsType = "expense" | "income" | "budget";
type Currency = "USD" | "MMK";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// SOFT PASTEL CATEGORY COLORS

const CATEGORY_COLORS: Record<string, string> = {
  food: "#F47799",
  groceries: "#8CCDB5",
  travel: "#B9A0E5",
  transport: "#FFD078",
  bills: "#F2B5A5",
  utilities: "#A9B9E8",
  shopping: "#91C2EA",
  entertainment: "#C1A8DF",
  subscriptions: "#E9A5C4",
  salary: "#8CCDB5",
  freelance: "#91C2EA",
  business: "#B9A0E5",
  investment: "#A9C9B0",
  gift: "#F2B5A5",
  bonus: "#FFD078",
  rental: "#C1A8DF",
  other: "#E9A5C4",
};

function getCategoryColor(category: string) {
  return CATEGORY_COLORS[category.toLowerCase()] ?? Colors.primary;
}

// DATE PARSING

function parseDate(value: string): Date | null {
  if (!value) return null;

  // Supports YYYY-MM-DD

  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (iso) {
    const date = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));

    return Number.isNaN(date.getTime()) ? null : date;
  }

  // Supports DD MMM YYYY

  const old = value.match(/^(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})$/);

  if (old) {
    const month = MONTHS.findIndex(
      (item) => item.substring(0, 3).toLowerCase() === old[2].toLowerCase(),
    );

    if (month < 0) return null;

    return new Date(Number(old[3]), month, Number(old[1]));
  }

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

// CURRENCY FORMAT

function convertFromMMK(
  amount: number,
  currency: "USD" | "MMK",
  exchangeRate: number,
) {
  return currency === "USD" ? amount / exchangeRate : amount;
}

function formatCurrency(amount: number, currency: "USD" | "MMK") {
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: currency === "USD" ? 2 : 0,
  });

  return currency === "USD" ? `$${formatted}` : `Ks ${formatted}`;
}

// DONUT CHART

type ChartItem = {
  category: string;
  amount: number;
  color: string;
};

function DonutChart({
  data,
  total,
  currency,
}: {
  data: ChartItem[];
  total: number;
  currency: Currency;
}) {
  const { width } = useWindowDimensions();

  const size = Math.min(width - 90, 310);
  const center = size / 2;
  const radius = size * 0.36;
  const strokeWidth = size * 0.2;
  const circumference = 2 * Math.PI * radius;

  let accumulated = 0;

  const chartItems = data.map((item) => {
    const percentage = item.amount / total;
    const length = percentage * circumference;
    const midpoint = accumulated + length / 2;

    const result = {
      ...item,
      percentage,
      length,
      offset: accumulated,
      angle: -90 + (midpoint / circumference) * 360,
    };

    accumulated += length;

    return result;
  });

  return (
    <View
      style={[
        styles.chartContainer,
        {
          width: size,
          height: size,
        },
      ]}
    >
      <Svg width={size} height={size}>
        {/* Background ring */}

        <Circle
          cx={center}
          cy={center}
          r={radius}
          stroke="#F9EAF0"
          strokeWidth={strokeWidth}
          fill="none"
        />

        {/* Donut segments */}

        {chartItems.map((item) => (
          <Circle
            key={item.category}
            cx={center}
            cy={center}
            r={radius}
            stroke={item.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${Math.max(0, item.length - 2)} ${circumference}`}
            strokeDashoffset={-item.offset}
            strokeLinecap="butt"
            fill="none"
            rotation={-90}
            origin={`${center}, ${center}`}
          />
        ))}

        {/* Percentage labels */}

        {chartItems.map((item) => {
          const angle = (item.angle * Math.PI) / 180;
          const labelRadius = radius;

          const x = center + Math.cos(angle) * labelRadius;

          const y = center + Math.sin(angle) * labelRadius;

          return (
            <SvgText
              key={`percentage-${item.category}`}
              x={x}
              y={y + 5}
              fontSize="14"
              fontWeight="bold"
              fill="#FFFFFF"
              textAnchor="middle"
            >
              {`${Math.round(item.percentage * 100)}%`}
            </SvgText>
          );
        })}
      </Svg>

      {/* Center total */}

      <View style={styles.chartCenter}>
        <Text style={styles.chartCenterLabel}>
          Total {data.length > 0 ? "" : ""}
        </Text>

        <Text style={styles.chartTotal} numberOfLines={1} adjustsFontSizeToFit>
          {formatCurrency(total, currency)}
        </Text>
      </View>

      {/* Floating category icons */}

      {chartItems.map((item) => {
        const angle = (item.angle * Math.PI) / 180;

        const iconRadius = radius + strokeWidth * 0.48;

        const x = center + Math.cos(angle) * iconRadius;

        const y = center + Math.sin(angle) * iconRadius;

        const iconSize = 48;

        return (
          <View
            key={`icon-${item.category}`}
            style={[
              styles.chartFloatingIcon,
              {
                left: x - iconSize / 2,
                top: y - iconSize / 2,
                width: iconSize,
                height: iconSize,
                borderColor: item.color,
              },
            ]}
          >
            <CategoryIcon category={item.category} size={34} />
          </View>
        );
      })}
    </View>
  );
}

// MAIN STATISTICS SCREEN

export default function StatisticsScreen() {
  const { transactions } = useExpenses();
  const { currency, exchangeRate, isCurrencyLoaded } = useCurrency();
  const currentExchangeRate = Number(exchangeRate);
  const safeExchangeRate =
    Number.isFinite(currentExchangeRate) && currentExchangeRate > 0
      ? currentExchangeRate
      : 2100;

  const [activeType, setActiveType] = useState<StatisticsType>("expense");

  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const [showMonthPicker, setShowMonthPicker] = useState(false);

  const [pickerYear, setPickerYear] = useState(new Date().getFullYear());

  const isExpense = activeType === "expense";

  const typeLabel = isExpense ? "Expenses" : "Income";

  // MONTH FILTERING

  const monthlyTransactions = useMemo(() => {
    return transactions.filter((item) => {
      const date = parseDate(item.date);

      return (
        date !== null &&
        date.getMonth() === selectedMonth.getMonth() &&
        date.getFullYear() === selectedMonth.getFullYear()
      );
    });
  }, [transactions, selectedMonth]);

  // EXPENSE / INCOME FILTERING

  const filteredTransactions = monthlyTransactions.filter(
    (item) => item.type === activeType,
  );

  // CONVERT EACH TRANSACTION TO MMK BEFORE SUMMING.
  // New transactions store their own currency and exchange rate.
  // Older records without currency metadata are treated as MMK.
  const getAmountInMMK = (item: (typeof transactions)[number]) => {
    const saved = item as typeof item & {
      currency?: Currency;
      exchangeRate?: number | string;
    };
    const amount = Number(item.amount) || 0;

    if (saved.currency === "USD") {
      const transactionRate = Number(saved.exchangeRate);
      const rate =
        Number.isFinite(transactionRate) && transactionRate > 0
          ? transactionRate
          : safeExchangeRate;
      return amount * rate;
    }

    return amount;
  };

  // TOTAL AMOUNT (converted to the app's selected currency)
  const totalInMMK = filteredTransactions.reduce(
    (sum, item) => sum + getAmountInMMK(item),
    0,
  );
  const total = convertFromMMK(totalInMMK, currency, safeExchangeRate);

  // GROUP BY CATEGORY (also converted from MMK)
  const categoryTotalsInMMK = filteredTransactions.reduce<
    Record<string, number>
  >((result, item) => {
    const category = item.category || "Other";
    result[category] = (result[category] || 0) + getAmountInMMK(item);
    return result;
  }, {});

  const categoryData: ChartItem[] = Object.entries(categoryTotalsInMMK)
    .map(([category, amountInMMK]) => ({
      category,
      amount: convertFromMMK(amountInMMK, currency, safeExchangeRate),
      color: getCategoryColor(category),
    }))
    .sort((a, b) => b.amount - a.amount);

  // MONTH LABEL

  const isCurrentMonth =
    selectedMonth.getMonth() === new Date().getMonth() &&
    selectedMonth.getFullYear() === new Date().getFullYear();

  const monthLabel = isCurrentMonth
    ? "This Month"
    : `${MONTHS[selectedMonth.getMonth()]} ${selectedMonth.getFullYear()}`;

  // MONTH PICKER FUNCTIONS

  function openMonthPicker() {
    setPickerYear(selectedMonth.getFullYear());
    setShowMonthPicker(true);
  }

  function selectMonth(index: number) {
    setSelectedMonth(new Date(pickerYear, index, 1));
    setShowMonthPicker(false);
  }

  function goToCurrentMonth() {
    setSelectedMonth(new Date());
    setPickerYear(new Date().getFullYear());
    setShowMonthPicker(false);
  }

  // Wait until the saved currency preference has loaded.
  if (!isCurrencyLoaded) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  // SCREEN UI

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}

        <View style={styles.header}>
          <View style={styles.headerIcon}>
            <Ionicons name="stats-chart" size={27} color={Colors.primaryDark} />
          </View>

          <Text style={styles.title}>Statistics</Text>

          <Pressable style={styles.monthButton} onPress={openMonthPicker}>
            <Ionicons
              name="calendar-outline"
              size={23}
              color={Colors.primary}
            />

            <Text style={styles.monthButtonText}>{monthLabel}</Text>

            <Ionicons
              name="chevron-down"
              size={17}
              color={Colors.primaryDark}
            />
          </Pressable>
        </View>

        <Text style={styles.subtitle}>Analyze your financial activities.</Text>

        {/* EXPENSE / INCOME / BUDGET TABS */}

        <View style={styles.mainTabs}>
          {(["expense", "income", "budget"] as StatisticsType[]).map((type) => {
            const selected = activeType === type;

            return (
              <Pressable
                key={type}
                style={[styles.mainTab, selected && styles.mainTabActive]}
                onPress={() => setActiveType(type)}
              >
                <Text
                  style={[
                    styles.mainTabText,
                    selected && styles.mainTabTextActive,
                  ]}
                >
                  {type === "expense"
                    ? "Expenses"
                    : type === "income"
                      ? "Income"
                      : "Budget"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* BUDGET PLACEHOLDER */}

        {activeType === "budget" ? (
          <View style={styles.card}>
            <View style={styles.emptyState}>
              <Ionicons
                name="wallet-outline"
                size={55}
                color={Colors.primaryLight}
              />

              <Text style={styles.emptyTitle}>Budget Statistics</Text>

              <Text style={styles.emptyText}>
                Budget analysis will be available when budget data is connected.
              </Text>
            </View>
          </View>
        ) : (
          <>
            {/* BREAKDOWN CARD */}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {isExpense ? "Expense Breakdown" : "Income Breakdown"}
              </Text>

              {total > 0 ? (
                <>
                  {/* DONUT CHART */}

                  <DonutChart
                    data={categoryData}
                    total={total}
                    currency={currency}
                  />

                  {/* CATEGORY LIST */}

                  <View style={styles.categoryList}>
                    {categoryData.map((item) => {
                      const percentage = (item.amount / total) * 100;

                      return (
                        <View key={item.category} style={styles.categoryRow}>
                          <View
                            style={[
                              styles.legendDot,
                              {
                                backgroundColor: item.color,
                              },
                            ]}
                          />

                          <CategoryIcon category={item.category} size={44} />

                          <View style={styles.categoryInfo}>
                            <Text style={styles.categoryName} numberOfLines={1}>
                              {item.category}
                            </Text>
                          </View>

                          <Text style={styles.categoryPercentage}>
                            {Math.round(percentage)}%
                          </Text>

                          <Text style={styles.categoryAmount}>
                            {formatCurrency(item.amount, currency)}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </>
              ) : (
                <View style={styles.emptyState}>
                  <Ionicons
                    name="pie-chart-outline"
                    size={50}
                    color={Colors.primaryLight}
                  />

                  <Text style={styles.emptyTitle}>No {typeLabel} Yet</Text>

                  <Text style={styles.emptyText}>
                    No {typeLabel.toLowerCase()} recorded for{" "}
                    {MONTHS[selectedMonth.getMonth()]}{" "}
                    {selectedMonth.getFullYear()}.
                  </Text>
                </View>
              )}
            </View>

            {/* MONTHLY SUMMARY */}

            <View style={styles.summaryCard}>
              <View style={styles.summaryIcon}>
                <Ionicons
                  name="calendar-outline"
                  size={26}
                  color={Colors.primary}
                />
              </View>

              <View style={styles.summaryInfo}>
                <Text style={styles.summaryLabel}>
                  {isExpense ? "Monthly spending" : "Monthly income"}
                </Text>

                <Text style={styles.summaryMonth}>
                  {MONTHS[selectedMonth.getMonth()]}{" "}
                  {selectedMonth.getFullYear()}
                </Text>
              </View>

              <Text
                style={styles.summaryAmount}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {formatCurrency(total, currency)}
              </Text>
            </View>
          </>
        )}

        {/* FOOTER */}

        <Text style={styles.footer}>Made with 💗 for smarter spending</Text>
      </ScrollView>

      {/* MONTH SELECTOR MODAL */}

      <Modal
        visible={showMonthPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMonthPicker(false)}
      >
        <View style={styles.modalBackground}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setShowMonthPicker(false)}
          />

          <View style={styles.monthPicker}>
            <Text style={styles.monthPickerTitle}>Select Month</Text>

            {/* YEAR NAVIGATION */}

            <View style={styles.yearNavigation}>
              <Pressable
                onPress={() => setPickerYear((year) => year - 1)}
                style={styles.yearArrow}
              >
                <Ionicons
                  name="chevron-back"
                  size={24}
                  color={Colors.primary}
                />
              </Pressable>

              <Text style={styles.yearText}>{pickerYear}</Text>

              <Pressable
                onPress={() => setPickerYear((year) => year + 1)}
                style={styles.yearArrow}
              >
                <Ionicons
                  name="chevron-forward"
                  size={24}
                  color={Colors.primary}
                />
              </Pressable>
            </View>

            {/* MONTH GRID */}

            <View style={styles.monthGrid}>
              {MONTHS.map((month, index) => {
                const selected =
                  selectedMonth.getMonth() === index &&
                  selectedMonth.getFullYear() === pickerYear;

                return (
                  <Pressable
                    key={month}
                    onPress={() => selectMonth(index)}
                    style={[
                      styles.monthItem,
                      selected && styles.monthItemActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthItemText,
                        selected && styles.monthItemTextActive,
                      ]}
                    >
                      {month.substring(0, 3)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* CURRENT MONTH BUTTON */}

            <Pressable style={styles.todayButton} onPress={goToCurrentMonth}>
              <Text style={styles.todayButtonText}>Go to This Month</Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setShowMonthPicker(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  safeArea: {
    flex: 1,
    backgroundColor: "#FFF3F7",
  },

  content: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 30,
    gap: 18,
    width: "100%",
    maxWidth: 650,
    alignSelf: "center",
  },

  // HEADER

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },

  headerIcon: {
    width: 35,
    alignItems: "center",
  },

  title: {
    flex: 1,
    textAlign: "center",
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.text,
  },

  monthButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 11,
    borderRadius: 25,
    backgroundColor: Colors.surface,
    elevation: 2,
    shadowColor: Colors.primary,
    shadowOpacity: 0.12,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },

  monthButtonText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: "600",
  },

  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: -12,
  },

  // MAIN TABS

  mainTabs: {
    flexDirection: "row",
    backgroundColor: "#FCE4ED",
    borderRadius: 35,
    padding: 4,
  },

  mainTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 30,
  },

  mainTabActive: {
    backgroundColor: Colors.primary,
  },

  mainTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.text,
  },

  mainTabTextActive: {
    color: Colors.surface,
  },

  // BREAKDOWN CARD

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 25,
    padding: 18,
    gap: 20,
    borderWidth: 1,
    borderColor: "#FCE8EF",
    elevation: 2,
    shadowColor: Colors.primary,
    shadowOpacity: 0.09,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  cardTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
  },

  // DONUT CHART

  chartContainer: {
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },

  chartCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    width: "65%",
  },

  chartCenterLabel: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginBottom: 5,
  },

  chartTotal: {
    fontSize: 25,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
  },

  // CATEGORY LIST

  categoryList: {
    width: "100%",
  },

  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.surfaceLight,
  },

  legendDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
  },

  categoryInfo: {
    flex: 1,
    minWidth: 0,
  },

  categoryName: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "bold",
  },

  categoryPercentage: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: "600",
    width: 38,
    textAlign: "right",
  },

  categoryAmount: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: "bold",
    minWidth: 82,
    textAlign: "right",
  },

  // MONTHLY SUMMARY

  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surface,
    borderRadius: 21,
    padding: 15,
    gap: 12,
    elevation: 2,
    shadowColor: Colors.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },

  summaryIcon: {
    width: 50,
    height: 50,
    borderRadius: 17,
    backgroundColor: "#FCE4ED",
    alignItems: "center",
    justifyContent: "center",
  },

  summaryInfo: {
    flex: 1,
  },

  summaryLabel: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "600",
  },

  summaryMonth: {
    color: Colors.textSecondary,
    fontSize: 11,
    marginTop: 4,
  },

  summaryAmount: {
    color: Colors.primaryDark,
    fontSize: 16,
    fontWeight: "bold",
    flexShrink: 1,
  },

  // EMPTY STATE

  emptyState: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 15,
    gap: 12,
  },

  emptyTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "bold",
  },

  emptyText: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
  },

  // FOOTER

  footer: {
    color: Colors.textSecondary,
    fontSize: 11,
    textAlign: "center",
    marginTop: 5,
  },

  // MONTH PICKER MODAL

  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(40,15,27,0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },

  monthPicker: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: Colors.surface,
    borderRadius: 25,
    padding: 22,
  },

  monthPickerTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: Colors.text,
    textAlign: "center",
    marginBottom: 22,
  },

  yearNavigation: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
  },

  yearArrow: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "#FCE4ED",
    alignItems: "center",
    justifyContent: "center",
  },

  yearText: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: "bold",
  },

  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },

  monthItem: {
    width: "31%",
    paddingVertical: 15,
    borderRadius: 14,
    backgroundColor: "#FFF0F5",
    alignItems: "center",
    justifyContent: "center",
  },

  monthItemActive: {
    backgroundColor: Colors.primary,
  },

  monthItemText: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },

  monthItemTextActive: {
    color: Colors.surface,
  },

  todayButton: {
    backgroundColor: Colors.primary,
    borderRadius: 15,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 23,
  },

  todayButtonText: {
    color: Colors.surface,
    fontSize: 15,
    fontWeight: "bold",
  },

  cancelButton: {
    alignItems: "center",
    paddingVertical: 13,
    marginTop: 5,
  },

  cancelText: {
    color: Colors.primaryDark,
    fontSize: 14,
    fontWeight: "600",
  },

  chartFloatingIcon: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#A47788",
    shadowOpacity: 0.16,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },
});
