import { motion } from 'framer-motion';
import { Flame, Zap } from 'lucide-react';
import { PITCH_PROMPTS, PROVIDER_LABELS, STAGES } from '@/constants/roast.constants';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { UseRoastFlowReturn } from '@/hooks/useRoastFlow';
import type { AIProvider } from '@/types/roast.types';

interface PitchFormProps {
  flow: UseRoastFlowReturn;
}

const PROVIDER_OPTIONS: AIProvider[] = ['auto', 'gemini', 'claude'];

export function PitchForm({ flow }: PitchFormProps) {
  const { form, error, availableProviders, updateForm, roast } = flow;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="mx-auto max-w-3xl">
        <label htmlFor="pitch" className="mb-3 block font-display text-lg font-semibold">
          Pitch your business idea
        </label>
        <textarea
          id="pitch"
          rows={7}
          value={form.pitch}
          onChange={(e) => updateForm('pitch', e.target.value)}
          placeholder="Describe your startup idea in detail. What are you building and why does the world need it?"
          className="w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-white placeholder:text-white/30 outline-none transition focus:border-orange-500/50 focus:ring-2 focus:ring-orange-500/20"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {PITCH_PROMPTS.map((prompt, i) => (
            <motion.span
              key={prompt}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-1.5 text-xs text-muted"
            >
              {prompt}
            </motion.span>
          ))}
        </div>

        <div className="mt-8">
          <p className="mb-3 font-display text-sm font-semibold uppercase tracking-wider text-muted">
            What stage are you at?
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => updateForm('stage', stage)}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all ${
                  form.stage === stage
                    ? 'border-orange-500/50 bg-orange-500/10 text-white shadow-lg shadow-orange-500/10'
                    : 'border-white/10 bg-white/[0.02] text-muted hover:border-white/20 hover:text-white'
                }`}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>

        {availableProviders.length > 0 && (
          <div className="mt-8">
            <p className="mb-3 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wider text-muted">
              <Zap className="h-4 w-4 text-amber-400" />
              AI Provider
            </p>
            <div className="flex flex-wrap gap-2">
              {PROVIDER_OPTIONS.filter(
                (p) => p === 'auto' || availableProviders.includes(p as 'claude' | 'gemini'),
              ).map((provider) => (
                <button
                  key={provider}
                  type="button"
                  onClick={() => updateForm('provider', provider)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                    form.provider === provider
                      ? 'border-violet-500/50 bg-violet-500/10 text-white'
                      : 'border-white/10 text-muted hover:text-white'
                  }`}
                >
                  {PROVIDER_LABELS[provider]}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </motion.p>
        )}

        <div className="mt-8 flex justify-center">
          <Button
            onClick={roast}
            disabled={form.pitch.trim().length < 20}
            className="min-w-[220px] px-8 py-4 text-base"
            icon={<Flame className="h-5 w-5" />}
          >
            Roast Me 🔥
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
