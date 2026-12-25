import { motion } from 'framer-motion';
import { Flame, TrendingDown, Rocket, User } from 'lucide-react';
import type { CharacterConfig, RoastResponse } from '@/types/roast.types';
import { cn } from '@/lib/utils';

const ICONS = {
  TrendingDown,
  Flame,
  User,
  Rocket,
} as const;

interface CharacterCardProps {
  config: CharacterConfig;
  data: RoastResponse[CharacterConfig['id']];
  index: number;
}

function getOneThing(config: CharacterConfig, data: RoastResponse[CharacterConfig['id']]): string {
  switch (config.id) {
    case 'razor':
      return (data as RoastResponse['razor']).fatalQuestion;
    case 'devil':
      return (data as RoastResponse['devil']).biggestRisk;
    case 'customer':
      return (data as RoastResponse['customer']).dealbreaker;
    case 'believer':
      return (data as RoastResponse['believer']).bestCaseScenario;
  }
}

export function CharacterCard({ config, data, index }: CharacterCardProps) {
  const Icon = ICONS[config.icon as keyof typeof ICONS];
  const oneThing = getOneThing(config, data);
  const wouldIPay = config.id === 'customer' ? (data as RoastResponse['customer']).wouldIPay : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 32, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn(
        'group relative overflow-hidden rounded-2xl border bg-surface-card p-6 shadow-xl transition-shadow hover:shadow-2xl',
        config.border,
        config.glow,
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r', config.accent)} />

      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={cn('flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg', config.accent)}>
            <Icon className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold">{config.name}</h3>
            <p className="text-xs text-muted">{config.tagline}</p>
          </div>
        </div>
        {wouldIPay !== null && (
          <span
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-semibold',
              wouldIPay ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300',
            )}
          >
            {wouldIPay ? 'Would pay' : "Won't pay"}
          </span>
        )}
      </div>

      <p className="text-sm leading-relaxed text-white/85">{data.feedback}</p>

      <div className="mt-5 rounded-xl border border-white/5 bg-black/20 p-4">
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-muted">
          {config.oneThingLabel}
        </p>
        <p className="text-sm font-medium text-white">{oneThing}</p>
      </div>
    </motion.article>
  );
}
