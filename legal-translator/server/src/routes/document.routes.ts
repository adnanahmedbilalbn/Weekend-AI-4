import { Router } from 'express';
import { z } from 'zod';
import { analyzeDocument, chatAboutDocument } from '../services/claude.service.js';

export const documentRouter = Router();

const analyzeSchema = z.object({
  text: z.string().min(50, 'Document text is too short'),
  pageCount: z.number().int().positive(),
});

const chatSchema = z.object({
  question: z.string().min(1),
  documentType: z.string(),
  clauses: z.array(
    z.object({
      id: z.string(),
      originalText: z.string(),
      plainEnglish: z.string(),
      riskLevel: z.enum(['low', 'medium', 'high']),
      riskReason: z.string().optional(),
      category: z.enum(['payment', 'termination', 'liability', 'data', 'IP', 'other']),
    }),
  ),
  fullText: z.string(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
      }),
    )
    .default([]),
});

documentRouter.post('/analyze', async (req, res) => {
  try {
    const body = analyzeSchema.parse(req.body);
    const analysis = await analyzeDocument(body.text, body.pageCount);
    res.json(analysis);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0]?.message ?? 'Invalid request' });
      return;
    }
    console.error('Analyze error:', error);
    const message = error instanceof Error ? error.message : 'Analysis failed';
    res.status(500).json({ error: message });
  }
});

documentRouter.post('/chat', async (req, res) => {
  try {
    const body = chatSchema.parse(req.body);
    const answer = await chatAboutDocument(
      body.question,
      body.documentType,
      body.clauses,
      body.fullText,
      body.history,
    );
    res.json({ answer });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0]?.message ?? 'Invalid request' });
      return;
    }
    console.error('Chat error:', error);
    const message = error instanceof Error ? error.message : 'Chat failed';
    res.status(500).json({ error: message });
  }
});
