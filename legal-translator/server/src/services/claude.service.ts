import Anthropic from '@anthropic-ai/sdk';
import {
  ANALYZE_SYSTEM_PROMPT,
  buildAnalyzeUserPrompt,
  buildChatSystemPrompt,
} from '../prompts/analyze.prompt.js';
import { parseAnalysisJson } from '../utils/parse-analysis.js';
import type { ChatMessage, DocumentAnalysis } from '../types/document.types.js';

function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured');
  }
  return new Anthropic({ apiKey });
}

function getTextContent(content: Anthropic.Message['content']): string {
  const textBlock = content.find((block) => block.type === 'text');
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned an empty response');
  }
  return textBlock.text;
}

export async function analyzeDocument(text: string, pageCount: number): Promise<DocumentAnalysis> {
  const client = getClient();
  const truncated = text.slice(0, 180000);

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 8192,
    system: ANALYZE_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildAnalyzeUserPrompt(truncated, pageCount) }],
  });

  return parseAnalysisJson(getTextContent(message.content), pageCount);
}

export async function chatAboutDocument(
  question: string,
  documentType: string,
  clauses: DocumentAnalysis['clauses'],
  fullText: string,
  history: ChatMessage[],
): Promise<string> {
  const client = getClient();
  const system = buildChatSystemPrompt(documentType, clauses, fullText);

  const messages: Anthropic.MessageParam[] = [
    ...history.map((msg) => ({
      role: msg.role as 'user' | 'assistant',
      content: msg.content,
    })),
    { role: 'user', content: question },
  ];

  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system,
    messages,
  });

  return getTextContent(message.content);
}
