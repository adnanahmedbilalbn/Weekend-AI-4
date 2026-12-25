import { createClient } from "@supabase/supabase-js";
import type { Receipt, ScannedReceipt } from "@/types/receipt";
import type { ReceiptRepository } from "@/lib/receipts/receipt.service";
import { DEMO_USER_ID } from "@/lib/config";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error("Supabase is not configured");
  }

  return createClient(url, key);
}

export class SupabaseReceiptRepository implements ReceiptRepository {
  async findAll(limit = 100): Promise<Receipt[]> {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("receipts")
      .select("*")
      .order("date", { ascending: false })
      .limit(limit);

    if (error) throw new Error(error.message);
    return (data ?? []) as Receipt[];
  }

  async findRecent(limit: number): Promise<Receipt[]> {
    return this.findAll(limit);
  }

  async create(
    scanned: ScannedReceipt,
    imageUrl: string | null = null
  ): Promise<Receipt> {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("receipts")
      .insert({
        user_id: DEMO_USER_ID,
        merchant: scanned.merchant,
        date: scanned.date,
        total: scanned.total,
        category: scanned.category,
        items: scanned.items,
        image_url: imageUrl,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data as Receipt;
  }

  async uploadImage(
    file: Buffer,
    mimeType: string,
    fileName: string
  ): Promise<string> {
    const supabase = getAdminClient();
    const path = `${DEMO_USER_ID}/${Date.now()}-${fileName}`;

    const { error } = await supabase.storage
      .from("receipts")
      .upload(path, file, { contentType: mimeType });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage.from("receipts").getPublicUrl(path);
    return data.publicUrl;
  }
}

export const supabaseReceiptRepository = new SupabaseReceiptRepository();
