import { NextResponse } from "next/server";
import {
  buildReceiptSummaryForChat,
  streamChatResponse,
} from "@/lib/ai/gemini.service";
import { buildChatContext } from "@/lib/receipts/receipt.service";
import { isDemoMode } from "@/lib/config";
import { supabaseReceiptRepository } from "@/lib/receipts/supabase.repository";
import type { Receipt } from "@/types/receipt";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      query: string;
      receipts?: Receipt[];
    };

    if (!body.query?.trim()) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    let receipts: Receipt[];

    if (isDemoMode()) {
      receipts = body.receipts ? buildChatContext(body.receipts) : [];
    } else {
      const all = await supabaseReceiptRepository.findAll(100);
      receipts = buildChatContext(all);
    }

    const summary = buildReceiptSummaryForChat(receipts);

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        try {
          for await (const chunk of streamChatResponse(body.query, summary)) {
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (error) {
          const message =
            error instanceof Error ? error.message : "Chat failed";
          controller.enqueue(encoder.encode(`Error: ${message}`));
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Chat failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
