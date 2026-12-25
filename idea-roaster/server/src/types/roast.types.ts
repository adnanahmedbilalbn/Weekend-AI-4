export const STAGES = ['Just an idea', 'Building MVP', 'Already launched'] as const;
export type Stage = (typeof STAGES)[number];

export type AIProvider = 'claude' | 'gemini' | 'auto';

export interface RoastRequest {
  pitch: string;
  stage: Stage;
  provider?: AIProvider;
}

export interface CharacterFeedback {
  feedback: string;
}

export interface RazorResponse extends CharacterFeedback {
  fatalQuestion: string;
}

export interface DevilResponse extends CharacterFeedback {
  biggestRisk: string;
}

export interface CustomerResponse extends CharacterFeedback {
  wouldIPay: boolean;
  dealbreaker: string;
}

export interface BelieverResponse extends CharacterFeedback {
  bestCaseScenario: string;
}

export interface ScoreBreakdown {
  market: number;
  problemSeverity: number;
  solutionClarity: number;
  competitiveMoat: number;
}

export interface JudgeResponse {
  viabilityScore: number;
  scoreBreakdown: ScoreBreakdown;
  mostImportantNextStep: string;
  pivots: string[];
}

export interface RoastResponse {
  razor: RazorResponse;
  devil: DevilResponse;
  customer: CustomerResponse;
  believer: BelieverResponse;
  judge: JudgeResponse;
  provider: 'claude' | 'gemini';
}

export interface ApiError {
  error: string;
  details?: string;
}
