import { Scale } from 'lucide-react';
import { LEGAL_DISCLAIMER } from '@/lib/utils';

export function DisclaimerBanner() {
  return (
    <div
      role="note"
      className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-amber-900"
    >
      {LEGAL_DISCLAIMER}
    </div>
  );
}

export function AppHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
          <Scale className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h1 className="font-serif text-xl font-semibold text-navy-900 sm:text-2xl">
            Plain English Legal Translator
          </h1>
          <p className="text-sm text-slate-500">
            Understand contracts before you sign — clause by clause
          </p>
        </div>
      </div>
    </header>
  );
}
