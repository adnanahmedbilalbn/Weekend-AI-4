"use client";

import { CategoryChart } from "@/components/dashboard/category-chart";
import { RecentReceipts } from "@/components/dashboard/recent-receipts";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { Skeleton } from "@/components/ui/skeleton";
import { useReceipts } from "@/hooks/use-receipts";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";

export default function DashboardPage() {
  const { dashboardSummary, isLoading, isDemoMode } = useReceipts();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-[360px]" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-navy">
            Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            {isDemoMode
              ? "Viewing demo data — upload receipts or connect Supabase for persistence."
              : "Your spending overview for this month."}
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link href="/upload">
            <Camera className="h-4 w-4" />
            Scan Receipt
          </Link>
        </Button>
      </div>

      <SummaryCards summary={dashboardSummary} />

      <CategoryChart data={dashboardSummary.categoryBreakdown} />

      <RecentReceipts receipts={dashboardSummary.recentReceipts} />
    </div>
  );
}
