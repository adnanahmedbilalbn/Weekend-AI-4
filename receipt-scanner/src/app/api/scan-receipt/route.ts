import { NextResponse } from "next/server";
import { scanReceiptImage } from "@/lib/ai/gemini.service";
import { isDemoMode } from "@/lib/config";
import { supabaseReceiptRepository } from "@/lib/receipts/supabase.repository";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("image") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const mimeType = file.type || "image/jpeg";

    const scanned = await scanReceiptImage(base64, mimeType);

    let imageUrl: string | null = null;
    let savedReceipt = null;

    if (!isDemoMode()) {
      imageUrl = await supabaseReceiptRepository.uploadImage(
        buffer,
        mimeType,
        file.name
      );
      savedReceipt = await supabaseReceiptRepository.create(scanned, imageUrl);
    }

    return NextResponse.json({
      scanned,
      imageUrl,
      receipt: savedReceipt,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to scan receipt";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
