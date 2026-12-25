import type { CharacterConfig } from '@/types/roast.types';

export const STAGES = ['Just an idea', 'Building MVP', 'Already launched'] as const;
export type Stage = (typeof STAGES)[number];

export const PITCH_PROMPTS = [
  'What problem does it solve?',
  "Who's your customer?",
  'How do you make money?',
  "What's your unfair advantage?",
] as const;

export const CHARACTERS: CharacterConfig[] = [
  {
    id: 'razor',
    name: 'Razor',
    tagline: 'Skeptical VC',
    accent: 'from-rose-500 to-orange-500',
    glow: 'shadow-rose-500/20',
    border: 'border-rose-500/30',
    icon: 'TrendingDown',
    oneThingLabel: 'Fatal question',
  },
  {
    id: 'devil',
    name: 'Devil',
    tagline: "Devil's Advocate",
    accent: 'from-violet-500 to-purple-600',
    glow: 'shadow-violet-500/20',
    border: 'border-violet-500/30',
    icon: 'Flame',
    oneThingLabel: 'Biggest risk',
  },
  {
    id: 'customer',
    name: 'Customer',
    tagline: 'Target User',
    accent: 'from-cyan-500 to-blue-500',
    glow: 'shadow-cyan-500/20',
    border: 'border-cyan-500/30',
    icon: 'User',
    oneThingLabel: 'Dealbreaker',
  },
  {
    id: 'believer',
    name: 'Believer',
    tagline: 'Startup Cheerleader',
    accent: 'from-emerald-500 to-teal-500',
    glow: 'shadow-emerald-500/20',
    border: 'border-emerald-500/30',
    icon: 'Rocket',
    oneThingLabel: 'Best case',
  },
];

export const SCORE_LABELS: Record<string, string> = {
  market: 'Market',
  problemSeverity: 'Problem Severity',
  solutionClarity: 'Solution Clarity',
  competitiveMoat: 'Competitive Moat',
};

export const PROVIDER_LABELS: Record<string, string> = {
  claude: 'Claude',
  gemini: 'Gemini (Free tier friendly)',
  auto: 'Auto (best available)',
};
