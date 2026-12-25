export type ReceiptCategory =
  | "food"
  | "transport"
  | "shopping"
  | "utilities"
  | "other";

export interface ReceiptItem {
  name: string;
  price: number;
}

export interface Receipt {
  id: string;
  user_id: string;
  merchant: string;
  date: string;
  total: number;
  category: ReceiptCategory;
  items: ReceiptItem[];
  image_url: string | null;
  created_at: string;
}

export interface ScannedReceipt {
  merchant: string;
  date: string;
  total: number;
  items: ReceiptItem[];
  category: ReceiptCategory;
}

export interface CategorySpending {
  category: ReceiptCategory;
  total: number;
  count: number;
}

export interface DashboardSummary {
  monthTotal: number;
  topCategory: ReceiptCategory | null;
  receiptCount: number;
  categoryBreakdown: CategorySpending[];
  recentReceipts: Receipt[];
}

export const RECEIPT_CATEGORIES: ReceiptCategory[] = [
  "food",
  "transport",
  "shopping",
  "utilities",
  "other",
];

export const CATEGORY_LABELS: Record<ReceiptCategory, string> = {
  food: "Food",
  transport: "Transport",
  shopping: "Shopping",
  utilities: "Utilities",
  other: "Other",
};

export const CATEGORY_COLORS: Record<ReceiptCategory, string> = {
  food: "#2D6A4F",
  transport: "#1B365D",
  shopping: "#40916C",
  utilities: "#2A4A73",
  other: "#52796F",
};
