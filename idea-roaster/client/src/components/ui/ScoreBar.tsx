import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface ScoreBarProps {
  label: string;
  value: number;
  max?: number;
  delay?: number;
}

export function ScoreBar({ label, value, max = 25, delay = 0 }: ScoreBarProps) {
  const pct = Math.min(100, Math.round((value / max) * 100));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums">
          {value}/{max}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'h-full rounded-full bg-gradient-to-r',
            pct >= 70 ? 'from-emerald-400 to-teal-400' : pct >= 45 ? 'from-amber-400 to-orange-400' : 'from-rose-400 to-red-500',
          )}
        />
      </div>
    </div>
  );
}
