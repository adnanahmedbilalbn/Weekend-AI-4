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
