import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  type ReceiptCategory,
  type ScannedReceipt,
  RECEIPT_CATEGORIES,
} from "@/types/receipt";
import { getGeminiApiKey } from "@/lib/config";

const RECEIPT_SCAN_PROMPT =
  'Extract from this receipt: merchant name, date, total amount, individual items with prices, and category (food/transport/shopping/utilities/other). Return ONLY valid JSON with keys: merchant, date, total, items[], category.';

const VISION_MODEL = "gemini-1.5-flash";

function getClient(): GoogleGenerativeAI {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }
  return new GoogleGenerativeAI(apiKey);
}

function parseReceiptJson(text: string): ScannedReceipt {
  const cleaned = text
    .replace(/```json\n?/g, "")
    .replace(/```\n?/g, "")
    .trim();

  const parsed = JSON.parse(cleaned) as ScannedReceipt;

  if (!parsed.merchant || !parsed.date || parsed.total == null) {
    throw new Error("Incomplete receipt data from AI");
  }

  const category = RECEIPT_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : "other";

  return {
    merchant: String(parsed.merchant),
    date: String(parsed.date),
    total: Number(parsed.total),
    category,
    items: Array.isArray(parsed.items)
      ? parsed.items.map((item) => ({
          name: String(item.name),
          price: Number(item.price),
        }))
      : [],
  };
}

export async function scanReceiptImage(
  imageBase64: string,
  mimeType: string
): Promise<ScannedReceipt> {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({ model: VISION_MODEL });

  const result = await model.generateContent([
    RECEIPT_SCAN_PROMPT,
    {
      inlineData: {
        data: imageBase64,
        mimeType,
      },
    },
  ]);

  const text = result.response.text();
  if (!text) {
    throw new Error("Gemini returned an empty response");
  }

  return parseReceiptJson(text);
}

export function buildReceiptSummaryForChat(
  receipts: Array<{
    merchant: string;
    date: string;
    total: number;
    category: ReceiptCategory;
    items: Array<{ name: string; price: number }>;
  }>
): string {
  return receipts
    .map(
      (r) =>
        `- ${r.date} | ${r.merchant} | $${r.total.toFixed(2)} | ${r.category} | items: ${r.items.map((i) => `${i.name} ($${i.price})`).join(", ")}`
    )
    .join("\n");
}

const CHAT_MODEL = "gemini-1.5-flash";

export async function* streamChatResponse(
  userQuery: string,
  receiptsSummary: string
): AsyncGenerator<string> {
  const genAI = getClient();
  const model = genAI.getGenerativeModel({ model: CHAT_MODEL });

  const systemContext = `You are a personal finance assistant. Answer questions about the user's spending based on their receipt data. Be concise, accurate, and cite specific amounts and merchants when relevant. Format currency as USD.

Recent receipts (last 30):
${receiptsSummary || "No receipts available."}`;

  const result = await model.generateContentStream([
    { text: systemContext },
    { text: `User question: ${userQuery}` },
  ]);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) yield text;
  }
}
