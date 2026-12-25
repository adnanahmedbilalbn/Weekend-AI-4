import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/config";
import { supabaseReceiptRepository } from "@/lib/receipts/supabase.repository";
import type { Receipt } from "@/types/receipt";

export async function GET() {
  if (isDemoMode()) {
    return NextResponse.json(
      { error: "Use client-side demo data in demo mode" },
      { status: 400 }
    );
  }

  try {
    const receipts = await supabaseReceiptRepository.findAll();
    return NextResponse.json(receipts);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch receipts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (isDemoMode()) {
    return NextResponse.json(
      { error: "Use client-side storage in demo mode" },
      { status: 400 }
    );
  }

  try {
    const receipt = (await request.json()) as Receipt;
    const saved = await supabaseReceiptRepository.create(
      {
        merchant: receipt.merchant,
        date: receipt.date,
        total: receipt.total,
        category: receipt.category,
        items: receipt.items,
      },
      receipt.image_url
    );
    return NextResponse.json(saved);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save receipt";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
