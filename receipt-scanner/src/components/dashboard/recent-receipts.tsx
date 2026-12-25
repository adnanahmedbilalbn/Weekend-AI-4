import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CATEGORY_LABELS, type Receipt } from "@/types/receipt";

interface RecentReceiptsProps {
  receipts: Receipt[];
}

export function RecentReceipts({ receipts }: RecentReceiptsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Receipts</CardTitle>
      </CardHeader>
      <CardContent>
        {receipts.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No receipts yet. Upload your first receipt to get started.
          </p>
        ) : (
          <ul className="divide-y">
            {receipts.map((receipt) => (
              <li
                key={receipt.id}
                className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{receipt.merchant}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(receipt.date)} · {receipt.items.length} items
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge variant="muted">
                    {CATEGORY_LABELS[receipt.category]}
                  </Badge>
                  <span className="font-semibold tabular-nums">
                    {formatCurrency(receipt.total)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
