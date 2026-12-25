import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { CATEGORY_LABELS } from "@/types/receipt";
import type { DashboardSummary } from "@/types/receipt";
import { DollarSign, Receipt, TrendingUp } from "lucide-react";

interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const cards = [
    {
      label: "This Month",
      value: formatCurrency(summary.monthTotal),
      icon: DollarSign,
      accent: "text-navy",
      bg: "bg-navy/5",
    },
    {
      label: "Top Category",
      value: summary.topCategory
        ? CATEGORY_LABELS[summary.topCategory]
        : "—",
      icon: TrendingUp,
      accent: "text-forest",
      bg: "bg-forest/5",
    },
    {
      label: "Receipts",
      value: String(summary.receiptCount),
      icon: Receipt,
      accent: "text-navy",
      bg: "bg-navy/5",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="flex items-center gap-4 p-6">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${card.bg}`}
            >
              <card.icon className={`h-5 w-5 ${card.accent}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{card.label}</p>
              <p className="text-2xl font-semibold tracking-tight">
                {card.value}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
