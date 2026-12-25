export type RiskLevel = 'low' | 'medium' | 'high';
export type ClauseCategory = 'payment' | 'termination' | 'liability' | 'data' | 'IP' | 'other';

export interface Clause {
  id: string;
  originalText: string;
  plainEnglish: string;
  riskLevel: RiskLevel;
  riskReason?: string;
  category: ClauseCategory;
}

export interface DocumentAnalysis {
  documentType: string;
  pageCount: number;
  topics: string[];
  clauses: Clause[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ExtractedPdf {
  text: string;
  pageCount: number;
  fileName: string;
}

export const CATEGORY_LABELS: Record<ClauseCategory, string> = {
  payment: 'Payment',
  termination: 'Termination',
  liability: 'Liability',
  data: 'Data & Privacy',
  IP: 'Intellectual Property',
  other: 'General',
};

export const SUGGESTED_QUESTIONS = [
  'What are my exit options?',
  'Can they change the price?',
  'Who owns my work?',
];
