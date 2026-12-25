import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, TrendingDown, Rocket, User } from 'lucide-react';
import { CHARACTERS } from '@/constants/roast.constants';

const ICONS = {
  TrendingDown,
  Flame,
  User,
  Rocket,
} as const;

const LOADING_LINES = [
  'Razor is checking your TAM...',
  'Devil is finding failure modes...',
  'Customer is deciding if they\'d pay...',
  'Believer is hunting the 100x angle...',
  'Judge is calculating your fate...',
];

export function LoadingScreen() {
  const [lineIndex, setLineIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setLineIndex((i) => (i + 1) % LOADING_LINES.length), 2200);
    return () => clearInterval(id);
  }, []);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-[60vh] flex-col items-center justify-center gap-10"
    >
      <div className="relative">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full bg-gradient-to-r from-orange-500/20 via-rose-500/20 to-violet-500/20 blur-2xl"
        />
        <div className="relative grid grid-cols-2 gap-3">
          {CHARACTERS.map((char, i) => {
            const Icon = ICONS[char.icon as keyof typeof ICONS];
            return (
              <motion.div
                key={char.id}
                animate={{ scale: [1, 1.08, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                className={`flex h-16 w-16 items-center justify-center rounded-2xl border bg-gradient-to-br ${char.accent} ${char.border} shadow-lg ${char.glow}`}
              >
                <Icon className="h-7 w-7 text-white" />
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="text-center">
        <h2 className="font-display text-2xl font-semibold">Roasting your idea...</h2>
        <motion.p
          key={LOADING_LINES[0]}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-2 text-muted"
        >
          {LOADING_LINES[lineIndex]}
        </motion.p>
      </div>
    </motion.div>
  );
}
