import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@expense_tracker/expenses";
const TRANSACTIONS_KEY = "@expense_tracker/transactions";
export type Transaction = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  type: "expense" | "income";
};
export type Expense = Transaction;
type TransactionInput = Omit<Transaction, "id" | "type">;
type ExpenseContextType = {
  transactions: Transaction[];
  expenses: Transaction[];
  incomes: Transaction[];
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  addExpense: (input: TransactionInput) => Promise<void>;
  addIncome: (input: TransactionInput) => Promise<void>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
};
const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const current = useRef<Transaction[]>([]);
  const canWrite = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let active = true;
    async function loadTransactions() {
      try {
        const saved = await AsyncStorage.getItem(TRANSACTIONS_KEY);
        const legacy =
          saved === null ? await AsyncStorage.getItem(STORAGE_KEY) : null;
        const parsed: unknown = JSON.parse(saved ?? legacy ?? "[]");
        if (!Array.isArray(parsed)) throw new Error("Invalid transaction data");
        const normalized: Transaction[] = parsed.map((item) => {
          if (
            !item ||
            typeof item.id !== "string" ||
            typeof item.title !== "string" ||
            typeof item.category !== "string" ||
            typeof item.date !== "string" ||
            typeof item.amount !== "number" ||
            !Number.isFinite(item.amount) ||
            (item.type !== undefined &&
              item.type !== "income" &&
              item.type !== "expense")
          ) {
            throw new Error("Invalid or unsupported saved transaction");
          }
          return {
            ...item,
            type: item.type === "income" ? "income" : "expense",
          };
        });
        if (!active) return;
        if (saved === null)
          await AsyncStorage.setItem(
            TRANSACTIONS_KEY,
            JSON.stringify(normalized),
          );
        if (!active) return;
        current.current = normalized;
        setTransactions(normalized);
        canWrite.current = true;
      } catch (error) {
        console.error("Failed to load transactions; writes disabled:", error);
      } finally {
        if (active) setIsLoaded(true);
      }
    }
    void loadTransactions();
    return () => {
      active = false;
    };
  }, []);

  function commit(
    change: (previous: Transaction[]) => Transaction[],
  ): Promise<void> {
    const operation = queue.current.then(async () => {
      if (!canWrite.current)
        throw new Error(
          "Storage unavailable. Restart the app before trying again.",
        );
      const next = change(current.current);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(next));
      current.current = next;
      setTransactions(next);
    });
    queue.current = operation.catch(() => {});
    return operation;
  }
  function validate(input: TransactionInput) {
    if (
      !input.title.trim() ||
      !input.category.trim() ||
      !input.date.trim() ||
      !Number.isFinite(input.amount) ||
      input.amount <= 0
    )
      throw new Error("Invalid transaction details");
  }
  async function add(input: TransactionInput, type: Transaction["type"]) {
    validate(input);
    await commit((previous) => [
      { ...input, type, id: `${Date.now()}-${Math.random()}` },
      ...previous,
    ]);
  }
  async function updateTransaction(id: string, input: TransactionInput) {
    validate(input);
    await commit((previous) => {
      if (!previous.some((item) => item.id === id))
        throw new Error("Transaction not found");
      return previous.map((item) =>
        item.id === id
          ? {
              ...item,
              title: input.title,
              amount: input.amount,
              category: input.category,
              date: input.date,
            }
          : item,
      );
    });
  }
  async function deleteTransaction(id: string) {
    await commit((previous) => previous.filter((item) => item.id !== id));
  }
  const expenses = transactions.filter((item) => item.type === "expense");
  const incomes = transactions.filter((item) => item.type === "income");
  const totalIncome = incomes.reduce((sum, item) => sum + item.amount, 0);
  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
  if (!isLoaded) return null;
  return (
    <ExpenseContext.Provider
      value={{
        transactions,
        expenses,
        incomes,
        totalIncome,
        totalExpenses,
        balance: totalIncome - totalExpenses,
        addExpense: (input) => add(input, "expense"),
        addIncome: (input) => add(input, "income"),
        updateTransaction,
        deleteTransaction,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}
export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context)
    throw new Error("useExpenses must be used inside ExpenseProvider");
  return context;
}
