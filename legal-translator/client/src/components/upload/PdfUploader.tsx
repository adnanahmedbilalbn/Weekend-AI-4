import { useCallback, useRef, useState } from 'react';
import { FileText, Upload, AlertCircle } from 'lucide-react';
import { ACCEPTED_TYPES, MAX_FILE_SIZE_MB } from '@/lib/pdf-extract';
import type { DocumentFlow } from '@/hooks/useDocumentFlow';

const EXAMPLES = ['Lease', 'Contract', 'Terms of Service', 'NDA', 'Employment contract'];

interface PdfUploaderProps {
  flow: DocumentFlow;
}

export function PdfUploader({ flow }: PdfUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const validateAndUpload = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      setLocalError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setLocalError('Please upload a PDF file.');
        return;
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setLocalError(`File must be under ${MAX_FILE_SIZE_MB} MB.`);
        return;
      }

      flow.processFile(file);
    },
    [flow],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      validateAndUpload(e.dataTransfer.files[0]);
    },
    [validateAndUpload],
  );

  const displayError = localError ?? flow.error;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 text-center">
        <h2 className="font-serif text-3xl font-semibold text-navy-900">
          Upload your legal document
        </h2>
        <p className="mt-2 text-slate-600">
          We&apos;ll extract the text, identify the document type, and explain each clause in
          plain English.
        </p>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`cursor-pointer rounded-xl border-2 border-dashed bg-white p-12 text-center transition-colors ${
          dragOver
            ? 'border-navy-700 bg-slate-50'
            : 'border-slate-300 hover:border-navy-700/50 hover:bg-slate-50/50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => validateAndUpload(e.target.files?.[0])}
        />

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-navy-900/5">
          <Upload className="h-7 w-7 text-navy-900" />
        </div>

        <p className="text-lg font-medium text-slate-800">
          Drag and drop your PDF here, or click to browse
        </p>
        <p className="mt-1 text-sm text-slate-500">PDF only · up to {MAX_FILE_SIZE_MB} MB</p>
      </div>

      {displayError && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {displayError}
        </div>
      )}

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
          <FileText className="h-4 w-4" />
          Supported document types
        </div>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((type) => (
            <span
              key={type}
              className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600"
            >
              {type}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
