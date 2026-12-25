import { roastWithClaude } from './claude.service.js';
import { roastWithGemini } from './gemini.service.js';
import type { AIProvider, RoastResponse } from '../types/roast.types.js';
import type { ParsedRoastResponse } from '../utils/parse-roast.js';

function resolveProvider(requested: AIProvider = 'auto'): 'claude' | 'gemini' {
  const configured = (process.env.AI_PROVIDER as AIProvider) || 'auto';
  const preference = requested === 'auto' ? configured : requested;

  const hasClaude = Boolean(process.env.ANTHROPIC_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);

  if (preference === 'claude') {
    if (!hasClaude) throw new Error('Claude was requested but ANTHROPIC_API_KEY is missing');
    return 'claude';
  }

  if (preference === 'gemini') {
    if (!hasGemini) throw new Error('Gemini was requested but GEMINI_API_KEY is missing');
    return 'gemini';
  }

  if (hasClaude) return 'claude';
  if (hasGemini) return 'gemini';

  throw new Error('No AI provider configured. Add ANTHROPIC_API_KEY or GEMINI_API_KEY to server/.env');
}

async function callProvider(provider: 'claude' | 'gemini', pitch: string, stage: string): Promise<ParsedRoastResponse> {
  if (provider === 'claude') {
    return roastWithClaude(pitch, stage);
  }
  return roastWithGemini(pitch, stage);
}

export async function generateRoast(
  pitch: string,
  stage: string,
  provider: AIProvider = 'auto',
): Promise<RoastResponse> {
  const resolved = resolveProvider(provider);

  try {
    const result = await callProvider(resolved, pitch, stage);
    return { ...result, provider: resolved };
  } catch (primaryError) {
    const fallback = resolved === 'claude' ? 'gemini' : 'claude';
    const canFallback =
      (fallback === 'gemini' && process.env.GEMINI_API_KEY) ||
      (fallback === 'claude' && process.env.ANTHROPIC_API_KEY);

    if (provider !== 'auto' || !canFallback) {
      throw primaryError;
    }

    const result = await callProvider(fallback, pitch, stage);
    return { ...result, provider: fallback };
  }
}

export function getAvailableProviders(): Array<'claude' | 'gemini'> {
  const providers: Array<'claude' | 'gemini'> = [];
  if (process.env.ANTHROPIC_API_KEY) providers.push('claude');
  if (process.env.GEMINI_API_KEY) providers.push('gemini');
  return providers;
}
