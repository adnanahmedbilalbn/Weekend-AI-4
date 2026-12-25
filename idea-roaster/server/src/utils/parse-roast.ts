import { z } from 'zod';

const scoreBreakdownSchema = z.object({
  market: z.number().min(0).max(25),
  problemSeverity: z.number().min(0).max(25),
  solutionClarity: z.number().min(0).max(25),
  competitiveMoat: z.number().min(0).max(25),
});

export const roastResponseSchema = z.object({
  razor: z.object({
    feedback: z.string().min(1),
    fatalQuestion: z.string().min(1),
  }),
  devil: z.object({
    feedback: z.string().min(1),
    biggestRisk: z.string().min(1),
  }),
  customer: z.object({
    feedback: z.string().min(1),
    wouldIPay: z.boolean(),
    dealbreaker: z.string().min(1),
  }),
  believer: z.object({
    feedback: z.string().min(1),
    bestCaseScenario: z.string().min(1),
  }),
  judge: z.object({
    viabilityScore: z.number().min(0).max(100),
    scoreBreakdown: scoreBreakdownSchema,
    mostImportantNextStep: z.string().min(1),
    pivots: z.array(z.string().min(1)).min(1).max(5),
  }),
});

export type ParsedRoastResponse = z.infer<typeof roastResponseSchema>;

export function parseRoastJson(raw: string): ParsedRoastResponse {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  const parsed = JSON.parse(cleaned);
  return roastResponseSchema.parse(parsed);
}
