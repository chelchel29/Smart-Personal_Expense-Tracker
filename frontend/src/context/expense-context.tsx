import {
  createContext,
  useContext,
  useEffect,
  useCallback,
  useState,
  type ReactNode,
} from "react";

import { apiRequest, getAccessToken } from "@/services/api";

// ========================================
// TYPES
// ========================================

export type Currency = "USD" | "MMK";

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  currency: Currency;
  exchangeRate: number;
  amountInMMK: number;
  category: string;
  date: string;
  type: "expense" | "income";
};

export type Expense = Transaction;

export type TransactionInput = {
  title: string;
  amount: number;
  category: string;
  date: string;
  currency?: Currency;
  exchangeRate?: number;
};

// Backend response type
type ApiTransaction = {
  id: number;
  user_id: number;
  title: string;
  amount: string;
  currency: Currency;
  exchange_rate: string;
  amount_in_mmk: string;
  category: string;
  date: string;
  type: "expense" | "income";
  created_at: string;
};

type ExpenseContextType = {
  transactions: Transaction[];
  expenses: Transaction[];
  incomes: Transaction[];

  totalIncome: number;
  totalExpenses: number;
  balance: number;

  isLoading: boolean;
  isLoaded: boolean;
  error: string | null;

  refreshTransactions: () => Promise<void>;

  addExpense: (input: TransactionInput) => Promise<void>;
  addIncome: (input: TransactionInput) => Promise<void>;

  updateTransaction: (id: string, input: TransactionInput) => Promise<void>;

  deleteTransaction: (id: string) => Promise<void>;
};

// ========================================
// CONTEXT
// ========================================

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

// ========================================
// PROVIDER
// ========================================

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ========================================
  // CONVERT BACKEND RESPONSE
  // ========================================

  function mapTransaction(item: ApiTransaction): Transaction {
    return {
      id: String(item.id),
      title: item.title,
      amount: Number(item.amount),
      currency: item.currency,
      exchangeRate: Number(item.exchange_rate),
      amountInMMK: Number(item.amount_in_mmk),
      category: item.category,
      date: item.date,
      type: item.type,
    };
  }

  // ========================================
  // REFRESH TRANSACTIONS FROM POSTGRESQL
  // ========================================

  const refreshTransactions = useCallback(async function () {
    setTransactions([]);
    setIsLoading(true);
    setError(null);

    try {
      const token = await getAccessToken();

      // No logged-in user
      if (!token) {
        setTransactions([]);
        return;
      }

      const response = await apiRequest<ApiTransaction[]>(
        "/transactions",
        {
          method: "GET",
        },
        true,
      );

      const formattedTransactions = response.map(mapTransaction);

      setTransactions(formattedTransactions);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to load transactions.";

      setError(message);

      throw err;
    } finally {
      setIsLoading(false);
      setIsLoaded(true);
    }
  }, []);

  // ========================================
  // LOAD TRANSACTIONS WHEN APP STARTS
  // ========================================

  useEffect(() => {
    refreshTransactions().catch((err) => {
      console.error("Transaction loading failed:", err);
    });
  }, [refreshTransactions]);

  // ========================================
  // VALIDATE TRANSACTION
  // ========================================

  function validate(input: TransactionInput) {
    if (
      !input.title.trim() ||
      !input.category.trim() ||
      !input.date.trim() ||
      !Number.isFinite(input.amount) ||
      input.amount <= 0
    ) {
      throw new Error("Please enter valid transaction details.");
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
      throw new Error("Please use a valid date format (YYYY-MM-DD).");
    }

    if (
      input.currency !== undefined &&
      input.currency !== "USD" &&
      input.currency !== "MMK"
    ) {
      throw new Error("Invalid transaction currency.");
    }

    if (
      input.exchangeRate !== undefined &&
      (!Number.isFinite(input.exchangeRate) || input.exchangeRate <= 0)
    ) {
      throw new Error("Invalid exchange rate.");
    }
  }

  // ========================================
  // PREPARE TRANSACTION
  // ========================================

  function prepareTransaction(input: TransactionInput, existing?: Transaction) {
    const currency = input.currency ?? existing?.currency ?? "MMK";

    const exchangeRate =
      currency === "MMK" ? 1 : (input.exchangeRate ?? existing?.exchangeRate);

    if (
      exchangeRate === undefined ||
      !Number.isFinite(exchangeRate) ||
      exchangeRate <= 0
    ) {
      throw new Error("Please provide a valid USD to MMK exchange rate.");
    }

    return {
      title: input.title.trim(),
      amount: input.amount,
      currency,
      exchangeRate,

      amountInMMK:
        currency === "MMK"
          ? Math.round(input.amount)
          : Math.round(input.amount * exchangeRate),

      category: input.category.trim(),
      date: input.date.trim(),
    };
  }

  // ========================================
  // CREATE INCOME OR EXPENSE
  // ========================================

  async function add(input: TransactionInput, type: Transaction["type"]) {
    validate(input);

    const prepared = prepareTransaction(input);

    const payload = {
      title: prepared.title,
      amount: prepared.amount,
      currency: prepared.currency,
      exchange_rate: prepared.exchangeRate,
      category: prepared.category,
      date: prepared.date,
      type,
    };

    try {
      const response = await apiRequest<ApiTransaction>(
        "/transactions",
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
        true,
      );

      const newTransaction = mapTransaction(response);

      setTransactions((previous) => [newTransaction, ...previous]);

      setError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save transaction.";

      setError(message);

      throw err;
    }
  }

  // ========================================
  // ADD EXPENSE
  // ========================================

  async function addExpense(input: TransactionInput) {
    await add(input, "expense");
  }

  // ========================================
  // ADD INCOME
  // ========================================

  async function addIncome(input: TransactionInput) {
    await add(input, "income");
  }

  // ========================================
  // UPDATE TRANSACTION
  // ========================================

  async function updateTransaction(id: string, input: TransactionInput) {
    validate(input);

    const transactionId = Number(id);

    if (!Number.isSafeInteger(transactionId) || transactionId <= 0) {
      throw new Error("Invalid transaction ID.");
    }

    const existing = transactions.find((item) => item.id === id);

    if (!existing) {
      throw new Error("Transaction not found.");
    }

    const prepared = prepareTransaction(input, existing);

    const payload = {
      title: prepared.title,
      amount: prepared.amount,
      currency: prepared.currency,
      exchange_rate: prepared.exchangeRate,
      category: prepared.category,
      date: prepared.date,
      type: existing.type,
    };

    try {
      const response = await apiRequest<ApiTransaction>(
        `/transactions/${transactionId}`,
        {
          method: "PUT",
          body: JSON.stringify(payload),
        },
        true,
      );

      const updatedTransaction = mapTransaction(response);

      setTransactions((previous) =>
        previous.map((item) => (item.id === id ? updatedTransaction : item)),
      );

      setError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update transaction.";

      setError(message);

      throw err;
    }
  }

  // ========================================
  // DELETE TRANSACTION
  // ========================================

  async function deleteTransaction(id: string) {
    const transactionId = Number(id);

    if (!Number.isSafeInteger(transactionId) || transactionId <= 0) {
      throw new Error("Invalid transaction ID.");
    }

    try {
      await apiRequest<{ message: string }>(
        `/transactions/${transactionId}`,
        {
          method: "DELETE",
        },
        true,
      );

      setTransactions((previous) => previous.filter((item) => item.id !== id));

      setError(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete transaction.";

      setError(message);

      throw err;
    }
  }

  // ========================================
  // SEPARATE INCOME AND EXPENSES
  // ========================================

  const expenses = transactions.filter((item) => item.type === "expense");

  const incomes = transactions.filter((item) => item.type === "income");

  // ========================================
  // CALCULATE FINANCIAL TOTALS IN MMK
  // ========================================

  const totalIncome = incomes.reduce((sum, item) => sum + item.amountInMMK, 0);

  const totalExpenses = expenses.reduce(
    (sum, item) => sum + item.amountInMMK,
    0,
  );

  const balance = totalIncome - totalExpenses;

  // ========================================
  // PROVIDER
  // ========================================

  return (
    <ExpenseContext.Provider
      value={{
        transactions,
        expenses,
        incomes,

        totalIncome,
        totalExpenses,
        balance,

        isLoading,
        isLoaded,
        error,

        refreshTransactions,

        addExpense,
        addIncome,
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

// ========================================
// CUSTOM HOOK
// ========================================

export function useExpenses() {
  const context = useContext(ExpenseContext);

  if (!context) {
    throw new Error("useExpenses must be used inside ExpenseProvider");
  }

  return context;
}
