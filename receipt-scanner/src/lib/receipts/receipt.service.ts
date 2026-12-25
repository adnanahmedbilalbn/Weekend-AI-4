import type { Receipt, ScannedReceipt, DashboardSummary } from "@/types/receipt";
import { getMonthStart } from "@/lib/utils";

export interface ReceiptRepository {
  findAll(limit?: number): Promise<Receipt[]>;
  findRecent(limit: number): Promise<Receipt[]>;
  create(
    data: ScannedReceipt,
    imageUrl?: string | null
  ): Promise<Receipt>;
}

export function computeDashboardSummary(receipts: Receipt[]): DashboardSummary {
  const monthStart = getMonthStart();
  const thisMonth = receipts.filter((r) => r.date >= monthStart);

  const categoryMap = new Map<string, { total: number; count: number }>();

  for (const receipt of thisMonth) {
    const existing = categoryMap.get(receipt.category) ?? {
      total: 0,
      count: 0,
    };
    categoryMap.set(receipt.category, {
      total: existing.total + receipt.total,
      count: existing.count + 1,
    });
  }

  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, data]) => ({
      category: category as Receipt["category"],
      total: data.total,
      count: data.count,
    }))
    .sort((a, b) => b.total - a.total);

  const topCategory = categoryBreakdown[0]?.category ?? null;
  const monthTotal = thisMonth.reduce((sum, r) => sum + r.total, 0);

  return {
    monthTotal,
    topCategory,
    receiptCount: thisMonth.length,
    categoryBreakdown,
    recentReceipts: receipts.slice(0, 10),
  };
}

export function buildChatContext(receipts: Receipt[]): Receipt[] {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const cutoff = thirtyDaysAgo.toISOString().split("T")[0];

  return receipts
    .filter((r) => r.date >= cutoff)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 30);
}
