"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Receipt, ScannedReceipt } from "@/types/receipt";
import {
  computeDashboardSummary,
  buildChatContext,
} from "@/lib/receipts/receipt.service";
import { DEMO_RECEIPTS, DEMO_STORAGE_KEY } from "@/lib/demo-data";

interface ReceiptContextValue {
  receipts: Receipt[];
  isLoading: boolean;
  isDemoMode: boolean;
  addReceipt: (scanned: ScannedReceipt, imageUrl?: string | null) => Receipt;
  refreshReceipts: () => Promise<void>;
  dashboardSummary: ReturnType<typeof computeDashboardSummary>;
  chatContext: Receipt[];
}

const ReceiptContext = createContext<ReceiptContextValue | null>(null);

function loadFromStorage(): Receipt[] {
  if (typeof window === "undefined") return DEMO_RECEIPTS;
  try {
    const stored = localStorage.getItem(DEMO_STORAGE_KEY);
    if (stored) return JSON.parse(stored) as Receipt[];
  } catch {
    // fall through
  }
  return DEMO_RECEIPTS;
}

function saveToStorage(receipts: Receipt[]) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(receipts));
}

interface ReceiptProviderProps {
  children: React.ReactNode;
  demoMode: boolean;
}

export function ReceiptProvider({ children, demoMode }: ReceiptProviderProps) {
  const [receipts, setReceipts] = useState<Receipt[]>(DEMO_RECEIPTS);
  const [isLoading, setIsLoading] = useState(true);

  const refreshReceipts = useCallback(async () => {
    if (demoMode) {
      setReceipts(loadFromStorage());
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/receipts");
      if (res.ok) {
        const data = (await res.json()) as Receipt[];
        setReceipts(data);
      }
    } finally {
      setIsLoading(false);
    }
  }, [demoMode]);

  useEffect(() => {
    refreshReceipts();
  }, [refreshReceipts]);

  const addReceipt = useCallback(
    (scanned: ScannedReceipt, imageUrl: string | null = null): Receipt => {
      const newReceipt: Receipt = {
        id: crypto.randomUUID(),
        user_id: "local-user",
        merchant: scanned.merchant,
        date: scanned.date,
        total: scanned.total,
        category: scanned.category,
        items: scanned.items,
        image_url: imageUrl,
        created_at: new Date().toISOString(),
      };

      if (demoMode) {
        setReceipts((prev) => {
          const updated = [newReceipt, ...prev];
          saveToStorage(updated);
          return updated;
        });
      } else {
        fetch("/api/receipts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newReceipt),
        }).then(() => refreshReceipts());
        setReceipts((prev) => [newReceipt, ...prev]);
      }

      return newReceipt;
    },
    [demoMode, refreshReceipts]
  );

  const dashboardSummary = useMemo(
    () => computeDashboardSummary(receipts),
    [receipts]
  );

  const chatContext = useMemo(() => buildChatContext(receipts), [receipts]);

  const value = useMemo(
    () => ({
      receipts,
      isLoading,
      isDemoMode: demoMode,
      addReceipt,
      refreshReceipts,
      dashboardSummary,
      chatContext,
    }),
    [
      receipts,
      isLoading,
      demoMode,
      addReceipt,
      refreshReceipts,
      dashboardSummary,
      chatContext,
    ]
  );

  return (
    <ReceiptContext.Provider value={value}>{children}</ReceiptContext.Provider>
  );
}

export function useReceipts() {
  const ctx = useContext(ReceiptContext);
  if (!ctx) {
    throw new Error("useReceipts must be used within ReceiptProvider");
  }
  return ctx;
}
