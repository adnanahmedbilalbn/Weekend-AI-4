import { z } from 'zod';
import type { DocumentAnalysis } from '../types/document.types.js';

const clauseSchema = z.object({
  id: z.string(),
  originalText: z.string(),
  plainEnglish: z.string(),
  riskLevel: z.enum(['low', 'medium', 'high']),
  riskReason: z.string().optional(),
  category: z.enum(['payment', 'termination', 'liability', 'data', 'IP', 'other']),
});

const analysisSchema = z.object({
  documentType: z.string(),
  topics: z.array(z.string()),
  clauses: z.array(clauseSchema),
});

function extractJson(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();

  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);

  return text.trim();
}

export function parseAnalysisJson(text: string, pageCount: number): DocumentAnalysis {
  const raw = JSON.parse(extractJson(text));
  const parsed = analysisSchema.parse(raw);

  const clauses = parsed.clauses.map((clause) => ({
    ...clause,
    riskReason:
      clause.riskLevel === 'low'
        ? undefined
        : clause.riskReason || 'Review this clause carefully before signing.',
  }));

  return {
    documentType: parsed.documentType,
    pageCount,
    topics: parsed.topics,
    clauses,
  };
}
