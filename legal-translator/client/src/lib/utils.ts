export const LEGAL_DISCLAIMER =
  'This tool provides general information only. It is not legal advice. Consult a qualified lawyer for legal matters.';

export function riskStyles(level: 'low' | 'medium' | 'high') {
  switch (level) {
    case 'low':
      return {
        dot: 'bg-risk-low',
        border: 'border-risk-low/30',
        bg: 'bg-risk-low-bg',
        text: 'text-risk-low',
        label: 'Routine',
      };
    case 'medium':
      return {
        dot: 'bg-risk-medium',
        border: 'border-risk-medium/40',
        bg: 'bg-risk-medium-bg',
        text: 'text-risk-medium',
        label: 'Review carefully',
      };
    case 'high':
      return {
        dot: 'bg-risk-high',
        border: 'border-risk-high/40',
        bg: 'bg-risk-high-bg',
        text: 'text-risk-high',
        label: 'Potentially risky',
      };
  }
}

export function countHighRisk(clauses: { riskLevel: string }[]): number {
  return clauses.filter((c) => c.riskLevel === 'high').length;
}
