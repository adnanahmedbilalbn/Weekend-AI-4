import { motion } from 'framer-motion';
import { Copy, RefreshCw, Share2, Check } from 'lucide-react';
import { useState } from 'react';
import { CHARACTERS } from '@/constants/roast.constants';
import { buildShareText, getProviderLabel } from '@/services/roast.api';
import { Button } from '@/components/ui/Button';
import { CharacterCard } from '@/components/results/CharacterCard';
import { JudgeSection } from '@/components/results/JudgeSection';
import type { RoastResponse } from '@/types/roast.types';

interface ResultsViewProps {
  result: RoastResponse;
  onReset: () => void;
}

export function ResultsView({ result, onReset }: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const shareText = buildShareText(result.judge.viabilityScore, result.razor.fatalQuestion);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
        return;
      } catch {
        /* fall through to clipboard */
      }
    }

    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-10"
    >
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <p className="text-sm text-muted">
          Roasted by <span className="font-medium text-white">{getProviderLabel(result.provider)}</span>
        </p>
      </motion.div>

      <div className="grid gap-5 md:grid-cols-2">
        {CHARACTERS.map((char, i) => (
          <CharacterCard key={char.id} config={char} data={result[char.id]} index={i} />
        ))}
      </div>

      <JudgeSection judge={result.judge} />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
        className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
      >
        <Button variant="secondary" onClick={onReset} icon={<RefreshCw className="h-4 w-4" />}>
          Pitch a different idea
        </Button>
        <Button
          variant="secondary"
          onClick={handleShare}
          icon={copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Share2 className="h-4 w-4" />}
        >
          {copied ? 'Copied!' : 'Share my roast'}
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="mx-auto max-w-xl rounded-xl border border-white/5 bg-black/20 p-4 text-center text-xs text-muted"
      >
        <Copy className="mx-auto mb-2 h-4 w-4 opacity-50" />
        &ldquo;{shareText}&rdquo;
      </motion.div>
    </motion.div>
  );
}
