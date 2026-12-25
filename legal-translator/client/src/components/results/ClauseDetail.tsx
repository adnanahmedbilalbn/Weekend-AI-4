import { useState } from 'react';
import { ChevronDown, ChevronUp, AlertTriangle } from 'lucide-react';
import { CATEGORY_LABELS, type Clause } from '@/types/document.types';
import { riskStyles } from '@/lib/utils';

interface ClauseDetailProps {
  clause: Clause | null;
}

export function ClauseDetail({ clause }: ClauseDetailProps) {
  const [showOriginal, setShowOriginal] = useState(false);

  if (!clause) {
    return (
      <div className="flex h-full min-h-[320px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-slate-500">
        Select a clause from the list to view details
      </div>
    );
  }

  const styles = riskStyles(clause.riskLevel);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-6 py-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${styles.bg} ${styles.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
            {styles.label}
          </span>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
            {CATEGORY_LABELS[clause.category]}
          </span>
        </div>
        <h3 className="mt-3 font-serif text-2xl font-semibold text-navy-900">
          Clause {clause.id}
        </h3>
      </div>

      <div className="space-y-5 px-6 py-5">
        <section>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Plain English
          </h4>
          <p className="mt-2 text-base leading-relaxed text-slate-700">{clause.plainEnglish}</p>
        </section>

        {(clause.riskLevel === 'medium' || clause.riskLevel === 'high') && clause.riskReason && (
          <section className={`rounded-lg border px-4 py-3 ${styles.border} ${styles.bg}`}>
            <div className="flex items-start gap-2">
              <AlertTriangle className={`mt-0.5 h-4 w-4 shrink-0 ${styles.text}`} />
              <div>
                <h4 className={`text-sm font-semibold ${styles.text}`}>Why this matters</h4>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">{clause.riskReason}</p>
              </div>
            </div>
          </section>
        )}

        <section>
          <button
            type="button"
            onClick={() => setShowOriginal((v) => !v)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Original legal text
            {showOriginal ? (
              <ChevronUp className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            )}
          </button>
          {showOriginal && (
            <div className="mt-2 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="whitespace-pre-wrap font-serif text-sm leading-relaxed text-slate-600">
                {clause.originalText}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
