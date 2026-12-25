import type { ChatMessage, DocumentAnalysis } from '@/types/document.types';

export async function analyzeDocument(text: string, pageCount: number): Promise<DocumentAnalysis> {
  const res = await fetch('/api/document/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, pageCount }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to analyze document');
  }
  return data as DocumentAnalysis;
}

export async function askDocumentQuestion(params: {
  question: string;
  documentType: string;
  clauses: DocumentAnalysis['clauses'];
  fullText: string;
  history: ChatMessage[];
}): Promise<string> {
  const res = await fetch('/api/document/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? 'Failed to get an answer');
  }
  return data.answer as string;
}
