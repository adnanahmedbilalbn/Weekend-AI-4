import { isDemoMode } from "@/lib/config";
import { DEMO_RECEIPTS } from "@/lib/demo-data";
import type { ReceiptRepository } from "@/lib/receipts/receipt.service";
import { supabaseReceiptRepository } from "@/lib/receipts/supabase.repository";

export function getReceiptRepository(): ReceiptRepository {
  if (isDemoMode()) {
    throw new Error("Use client-side demo repository in demo mode");
  }
  return supabaseReceiptRepository;
}

export function getInitialDemoReceipts() {
  return DEMO_RECEIPTS;
}
