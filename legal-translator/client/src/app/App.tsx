import { DisclaimerBanner, AppHeader } from '@/components/layout/AppHeader';
import { PdfUploader } from '@/components/upload/PdfUploader';
import { AnalysisLoading } from '@/components/upload/AnalysisLoading';
import { ResultsView } from '@/components/results/ResultsView';
import { useDocumentFlow } from '@/hooks/useDocumentFlow';

export default function App() {
  const flow = useDocumentFlow();

  return (
    <div className="flex min-h-screen flex-col">
      <DisclaimerBanner />
      <AppHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {flow.view === 'upload' && <PdfUploader flow={flow} />}
        {flow.view === 'analyzing' && <AnalysisLoading />}
        {flow.view === 'results' && flow.analysis && flow.extracted && (
          <ResultsView
            analysis={flow.analysis}
            fullText={flow.extracted.text}
            fileName={flow.extracted.fileName}
            selectedClauseId={flow.selectedClauseId}
            onSelectClause={flow.setSelectedClauseId}
            onReset={flow.reset}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-xs text-slate-500">
        Plain English Legal Translator · For informational purposes only
      </footer>
    </div>
  );
}
