import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";

export type Currency = "USD" | "MMK";

type CurrencyContextType = {
  currency: Currency;
  setCurrency: (value: Currency) => Promise<void>;
  currencySymbol: string;
  exchangeRate: number;
  setExchangeRate: (value: number) => Promise<void>;
  isCurrencyLoaded: boolean;
};

const CurrencyContext = createContext<CurrencyContextType | undefined>(
  undefined,
);

const STORAGE_KEY = "app_settings";
const DEFAULT_EXCHANGE_RATE = 2100;

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("MMK");

  const [exchangeRate, setExchangeRateState] = useState<number>(
    DEFAULT_EXCHANGE_RATE,
  );

  const [isCurrencyLoaded, setIsCurrencyLoaded] = useState(false);

  // Load currency and exchange rate
  useEffect(() => {
    async function loadSettings() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);

        if (saved) {
          const settings = JSON.parse(saved);

          if (settings.currency === "USD" || settings.currency === "MMK") {
            setCurrencyState(settings.currency);
          }

          const savedRate = Number(settings.exchangeRate);

          if (Number.isFinite(savedRate) && savedRate > 0) {
            setExchangeRateState(savedRate);
          }
        }
      } catch (error) {
        console.error("Failed to load currency settings:", error);
      } finally {
        setIsCurrencyLoaded(true);
      }
    }

    void loadSettings();
  }, []);

  // Update and save default currency
  const setCurrency = async (value: Currency) => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const settings = saved ? JSON.parse(saved) : {};

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...settings,
          currency: value,
        }),
      );

      setCurrencyState(value);
    } catch (error) {
      console.error("Failed to save currency:", error);
      throw error;
    }
  };

  // Update and save exchange rate
  const setExchangeRate = async (value: number) => {
    if (!Number.isFinite(value) || value <= 0) {
      throw new Error("Invalid exchange rate");
    }

    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      const settings = saved ? JSON.parse(saved) : {};

      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...settings,
          exchangeRate: value,
        }),
      );

      setExchangeRateState(value);
    } catch (error) {
      console.error("Failed to save exchange rate:", error);
      throw error;
    }
  };

  const currencySymbol = currency === "USD" ? "$" : "Ks";

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        currencySymbol,
        exchangeRate,
        setExchangeRate,
        isCurrencyLoaded,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);

  if (!context) {
    throw new Error("useCurrency must be used inside CurrencyProvider");
  }

  return context;
}
