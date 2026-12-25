import { CATEGORY_LABELS, type Clause } from '@/types/document.types';
import { riskStyles } from '@/lib/utils';

interface ClauseListProps {
  clauses: Clause[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ClauseList({ clauses, selectedId, onSelect }: ClauseListProps) {
  return (
    <div className="flex flex-col">
      <h3 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
        Clauses ({clauses.length})
      </h3>
      <ul className="space-y-1.5 overflow-y-auto" role="listbox" aria-label="Document clauses">
        {clauses.map((clause) => {
          const styles = riskStyles(clause.riskLevel);
          const selected = clause.id === selectedId;

          return (
            <li key={clause.id}>
              <button
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => onSelect(clause.id)}
                className={`w-full rounded-lg border px-3 py-3 text-left transition-colors ${
                  selected
                    ? `${styles.border} ${styles.bg} ring-1 ring-navy-900/10`
                    : 'border-transparent bg-white hover:border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${styles.dot}`} />
                  <span className="text-sm font-medium text-slate-800">Clause {clause.id}</span>
                  <span className="ml-auto text-xs text-slate-400">
                    {CATEGORY_LABELS[clause.category]}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-500">{clause.plainEnglish}</p>
                <span className={`mt-1 inline-block text-xs font-medium ${styles.text}`}>
                  {styles.label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
