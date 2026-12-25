import { useCallback, useState } from 'react';
import { analyzeDocument } from '@/services/document.api';
import { extractTextFromPdf } from '@/lib/pdf-extract';
import type { DocumentAnalysis, ExtractedPdf } from '@/types/document.types';

export type AppView = 'upload' | 'analyzing' | 'results';

export function useDocumentFlow() {
  const [view, setView] = useState<AppView>('upload');
  const [error, setError] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<ExtractedPdf | null>(null);
  const [analysis, setAnalysis] = useState<DocumentAnalysis | null>(null);
  const [selectedClauseId, setSelectedClauseId] = useState<string | null>(null);

  const processFile = useCallback(async (file: File) => {
    setError(null);
    setView('analyzing');

    try {
      const pdf = await extractTextFromPdf(file);
      setExtracted(pdf);

      const result = await analyzeDocument(pdf.text, pdf.pageCount);
      setAnalysis(result);
      setSelectedClauseId(result.clauses[0]?.id ?? null);
      setView('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setView('upload');
    }
  }, []);

  const reset = useCallback(() => {
    setView('upload');
    setError(null);
    setExtracted(null);
    setAnalysis(null);
    setSelectedClauseId(null);
  }, []);

  return {
    view,
    error,
    extracted,
    analysis,
    selectedClauseId,
    setSelectedClauseId,
    processFile,
    reset,
  };
}

export type DocumentFlow = ReturnType<typeof useDocumentFlow>;
