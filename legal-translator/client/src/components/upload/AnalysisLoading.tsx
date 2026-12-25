import { Loader2 } from 'lucide-react';

export function AnalysisLoading() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center">
      <Loader2 className="h-10 w-10 animate-spin text-navy-900" />
      <h2 className="mt-6 font-serif text-2xl font-semibold text-navy-900">
        Analyzing your document
      </h2>
      <p className="mt-2 text-slate-600">
        Splitting into clauses, detecting document type, and assessing risk levels…
      </p>
      <p className="mt-6 text-sm text-slate-400">This usually takes 15–45 seconds</p>
    </div>
  );
}
