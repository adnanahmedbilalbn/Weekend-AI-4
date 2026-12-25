import { AnimatePresence } from 'framer-motion';
import { AppHeader } from '@/components/layout/AppHeader';
import { LoadingScreen } from '@/components/pitch/LoadingScreen';
import { PitchForm } from '@/components/pitch/PitchForm';
import { ResultsView } from '@/components/results/ResultsView';
import { useRoastFlow } from '@/hooks/useRoastFlow';

export default function App() {
  const flow = useRoastFlow();

  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -left-32 top-20 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <AppHeader />

        <AnimatePresence mode="wait">
          {flow.view === 'pitch' && <PitchForm key="pitch" flow={flow} />}
          {flow.view === 'loading' && <LoadingScreen key="loading" />}
          {flow.view === 'results' && flow.result && (
            <ResultsView key="results" result={flow.result} onReset={flow.reset} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
