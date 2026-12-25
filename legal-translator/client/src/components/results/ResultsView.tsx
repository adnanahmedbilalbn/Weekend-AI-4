import { RotateCcw } from 'lucide-react';
import { SummaryCard } from './SummaryCard';
import { ClauseList } from './ClauseList';
import { ClauseDetail } from './ClauseDetail';
import { ChatOverlay } from '@/components/chat/ChatOverlay';
import type { DocumentAnalysis } from '@/types/document.types';

interface ResultsViewProps {
  analysis: DocumentAnalysis;
  fullText: string;
  fileName?: string;
  selectedClauseId: string | null;
  onSelectClause: (id: string) => void;
  onReset: () => void;
}

export function ResultsView({
  analysis,
  fullText,
  fileName,
  selectedClauseId,
  onSelectClause,
  onReset,
}: ResultsViewProps) {
  const selectedClause = analysis.clauses.find((c) => c.id === selectedClauseId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SummaryCard analysis={analysis} fileName={fileName} />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" />
          Analyze another document
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(280px,360px)_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
          <ClauseList
            clauses={analysis.clauses}
            selectedId={selectedClauseId}
            onSelect={onSelectClause}
          />
        </aside>

        <main>
          <ClauseDetail clause={selectedClause} />
        </main>
      </div>

      <ChatOverlay
        documentType={analysis.documentType}
        clauses={analysis.clauses}
        fullText={fullText}
      />
    </div>
  );
}
