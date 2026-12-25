import { motion } from 'framer-motion';
import { ArrowRight, GitBranch, Scale } from 'lucide-react';
import { SCORE_LABELS } from '@/constants/roast.constants';
import { Card } from '@/components/ui/Card';
import { ScoreBar } from '@/components/ui/ScoreBar';
import { ScoreDial } from '@/components/ui/ScoreDial';
import type { JudgeResponse } from '@/types/roast.types';

interface JudgeSectionProps {
  judge: JudgeResponse;
}

export function JudgeSection({ judge }: JudgeSectionProps) {
  const breakdownEntries = Object.entries(judge.scoreBreakdown) as [keyof typeof SCORE_LABELS, number][];

  return (
    <Card delay={0.5} className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/20">
          <Scale className="h-5 w-5 text-white" />
        </div>
        <div>
          <h2 className="font-display text-xl font-bold">The Judge</h2>
          <p className="text-sm text-muted">Overall viability synthesis</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-center">
        <div className="flex justify-center">
          <ScoreDial score={judge.viabilityScore} />
        </div>
        <div className="space-y-4">
          {breakdownEntries.map(([key, value], i) => (
            <ScoreBar
              key={key}
              label={SCORE_LABELS[key] ?? key}
              value={value}
              delay={0.6 + i * 0.1}
            />
          ))}
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="mt-8 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5"
      >
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-300">
          <ArrowRight className="h-4 w-4" />
          Most important next step
        </div>
        <p className="text-sm leading-relaxed text-white/90">{judge.mostImportantNextStep}</p>
      </motion.div>

      <div className="mt-6">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted">
          <GitBranch className="h-4 w-4" />
          Pivot directions
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {judge.pivots.map((pivot, i) => (
            <motion.li
              key={pivot}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1 + i * 0.08 }}
              className="rounded-xl border border-white/5 bg-white/[0.02] p-4 text-sm text-white/80"
            >
              <span className="mr-2 font-display font-bold text-orange-400">{i + 1}.</span>
              {pivot}
            </motion.li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
