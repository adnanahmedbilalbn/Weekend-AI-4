import type { AIProvider, PitchFormData, RoastResponse } from '@/types/roast.types';

const API_BASE = '/api';

export async function fetchProviders(): Promise<Array<'claude' | 'gemini'>> {
  const res = await fetch(`${API_BASE}/roast/providers`);
  if (!res.ok) return [];
  const data = (await res.json()) as { providers: Array<'claude' | 'gemini'> };
  return data.providers;
}

export async function submitRoast(data: PitchFormData): Promise<RoastResponse> {
  const res = await fetch(`${API_BASE}/roast`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pitch: data.pitch.trim(),
      stage: data.stage,
      provider: data.provider,
    }),
  });

  const payload = (await res.json()) as RoastResponse | { error: string; details?: string };

  if (!res.ok) {
    const err = payload as { error: string; details?: string };
    throw new Error(err.details ?? err.error ?? 'Something went wrong');
  }

  return payload as RoastResponse;
}

export function buildShareText(score: number, quote: string): string {
  const trimmed = quote.length > 120 ? `${quote.slice(0, 117)}...` : quote;
  return `The AI gave my startup idea a ${score}/100. The VC said: "${trimmed}"`;
}

export function getProviderLabel(provider: AIProvider | 'claude' | 'gemini'): string {
  if (provider === 'claude') return 'Claude';
  if (provider === 'gemini') return 'Gemini';
  return 'Auto';
}
