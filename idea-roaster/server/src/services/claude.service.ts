import Anthropic from '@anthropic-ai/sdk';
import { ROAST_SYSTEM_PROMPT, buildRoastUserPrompt } from '../prompts/roast.prompt.js';
import { parseRoastJson } from '../utils/parse-roast.js';
import type { ParsedRoastResponse } from '../utils/parse-roast.js';

export async function roastWithClaude(pitch: string, stage: string): Promise<ParsedRoastResponse> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured');
  }

  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: ROAST_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildRoastUserPrompt(pitch, stage) }],
  });

  const textBlock = message.content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned an empty response');
  }

  return parseRoastJson(textBlock.text);
}
