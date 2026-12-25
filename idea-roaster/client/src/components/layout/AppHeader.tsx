import { motion } from 'framer-motion';
import { Flame, Sparkles } from 'lucide-react';

export function AppHeader() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="mb-10 text-center"
    >
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-muted">
        <Sparkles className="h-3.5 w-3.5 text-amber-400" />
        AI Business Idea Roaster
      </div>
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
        Get your startup idea{' '}
        <span className="text-gradient inline-flex items-center gap-2">
          roasted
          <Flame className="h-8 w-8 text-orange-400 sm:h-10 sm:w-10" />
        </span>
      </h1>
      <p className="mx-auto mt-4 max-w-2xl text-base text-muted sm:text-lg">
        Four brutally honest AI personas + a judge score your pitch. No fluff. No generic advice.
      </p>
    </motion.header>
  );
}
