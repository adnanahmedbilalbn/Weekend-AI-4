import { Router } from 'express';
import { z } from 'zod';
import { STAGES } from '../types/roast.types.js';
import { generateRoast, getAvailableProviders } from '../services/roast.service.js';

const roastRequestSchema = z.object({
  pitch: z.string().min(20, 'Pitch must be at least 20 characters').max(5000),
  stage: z.enum(STAGES),
  provider: z.enum(['claude', 'gemini', 'auto']).optional(),
});

export const roastRouter = Router();

roastRouter.get('/providers', (_req, res) => {
  res.json({ providers: getAvailableProviders() });
});

roastRouter.post('/', async (req, res) => {
  try {
    const body = roastRequestSchema.parse(req.body);
    const result = await generateRoast(body.pitch, body.stage, body.provider);
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid request', details: error.errors[0]?.message });
      return;
    }

    const message = error instanceof Error ? error.message : 'Failed to generate roast';
    console.error('[roast]', message);
    res.status(500).json({ error: message });
  }
});
