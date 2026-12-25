export const ANALYZE_SYSTEM_PROMPT = `You are a legal document analyst helping non-lawyers understand contracts they are about to sign.
Your job is to explain documents in plain English and flag clauses that deserve careful attention.
You do NOT provide legal advice — only educational summaries.
Always respond with valid JSON only, no markdown fences or extra text.`;

export function buildAnalyzeUserPrompt(text: string, pageCount: number): string {
  return `Analyze this legal document. Split it into logical clauses/sections.

Document metadata: approximately ${pageCount} page(s).

For each section return an object with:
- id: short identifier (e.g. "1", "2.1", "Section 3")
- originalText: the verbatim clause text (trimmed but complete)
- plainEnglish: 2-3 sentences explaining it simply for the person signing
- riskLevel: "low" | "medium" | "high" (from the signee's perspective)
- riskReason: required if medium or high — what could go wrong for the signee
- category: "payment" | "termination" | "liability" | "data" | "IP" | "other"

Focus on what the person SIGNING is agreeing to. Include all meaningful clauses — typically 8-25 sections depending on document length.

Also detect the document type (lease, contract, Terms of Service, NDA, employment contract, etc.) and list 3-6 topic keywords.

Return JSON in this exact shape:
{
  "documentType": "string",
  "topics": ["string"],
  "clauses": [ { ... } ]
}

DOCUMENT TEXT:
${text}`;
}

export function buildChatSystemPrompt(
  documentType: string,
  clauses: { id: string; originalText: string; plainEnglish: string; riskLevel: string }[],
  fullText: string,
): string {
  const clauseSummary = clauses
    .map((c) => `[${c.id}] (${c.riskLevel}) ${c.plainEnglish}`)
    .join('\n');

  return `You are a helpful assistant explaining a ${documentType} to someone who is considering signing it.
You have access to the analyzed clauses and full document text below.
Answer questions in plain English from the signee's perspective.
Be concise (2-4 sentences unless more detail is needed).
If unsure, say so and recommend consulting a lawyer.
Do NOT provide legal advice — only educational explanations.

ANALYZED CLAUSES:
${clauseSummary}

FULL DOCUMENT TEXT (reference as needed):
${fullText.slice(0, 120000)}`;
}
