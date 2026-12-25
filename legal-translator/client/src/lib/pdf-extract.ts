import * as pdfjsLib from 'pdfjs-dist';
import type { ExtractedPdf } from '@/types/document.types';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export async function extractTextFromPdf(file: File): Promise<ExtractedPdf> {
  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
    pages.push(pageText);
  }

  const text = pages.join('\n\n').trim();
  if (text.length < 50) {
    throw new Error(
      'Could not extract enough text from this PDF. It may be scanned or image-only.',
    );
  }

  return {
    text,
    pageCount: pdf.numPages,
    fileName: file.name,
  };
}

export const ACCEPTED_TYPES = ['application/pdf'];
export const MAX_FILE_SIZE_MB = 15;
