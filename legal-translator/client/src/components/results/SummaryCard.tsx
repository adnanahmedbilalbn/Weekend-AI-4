import { AlertTriangle, FileText } from 'lucide-react';
import { countHighRisk } from '@/lib/utils';
import type { DocumentAnalysis } from '@/types/document.types';

interface SummaryCardProps {
  analysis: DocumentAnalysis;
  fileName?: string;
}

export function SummaryCard({ analysis, fileName }: SummaryCardProps) {
  const highCount = countHighRisk(analysis.clauses);
  const topics = analysis.topics.join(', ');

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-navy-900/5">
          <FileText className="h-5 w-5 text-navy-900" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-xl font-semibold text-navy-900">
            This is a {analysis.documentType}
          </h2>
          <p className="mt-2 text-slate-600 leading-relaxed">
            It&apos;s {analysis.pageCount} page{analysis.pageCount !== 1 ? 's' : ''} covering{' '}
            <span className="font-medium text-slate-700">{topics}</span>. We found{' '}
            <span className="font-semibold text-slate-800">
              {analysis.clauses.length} clause{analysis.clauses.length !== 1 ? 's' : ''}
            </span>
            {highCount > 0 ? (
              <>
                , including{' '}
                <span className="font-semibold text-risk-high">
                  {highCount} high-risk clause{highCount !== 1 ? 's' : ''}
                </span>
              </>
            ) : (
              <> with no high-risk clauses flagged</>
            )}
            .
          </p>
          {fileName && (
            <p className="mt-2 truncate text-sm text-slate-400" title={fileName}>
              Source: {fileName}
            </p>
          )}
        </div>
      </div>

      {highCount > 0 && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-risk-high/20 bg-risk-high-bg px-4 py-3 text-sm text-risk-high">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Review the red-flagged clauses below before signing. Consider discussing them with a
          lawyer.
        </div>
      )}
    </div>
  );
}
