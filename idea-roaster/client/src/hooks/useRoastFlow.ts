import { useCallback, useEffect, useState } from 'react';
import { fetchProviders, submitRoast } from '@/services/roast.api';
import type { AppView, PitchFormData, RoastResponse } from '@/types/roast.types';

const INITIAL_FORM: PitchFormData = {
  pitch: '',
  stage: 'Just an idea',
  provider: 'auto',
};

export function useRoastFlow() {
  const [view, setView] = useState<AppView>('pitch');
  const [form, setForm] = useState<PitchFormData>(INITIAL_FORM);
  const [result, setResult] = useState<RoastResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [availableProviders, setAvailableProviders] = useState<Array<'claude' | 'gemini'>>([]);

  useEffect(() => {
    fetchProviders().then(setAvailableProviders).catch(() => setAvailableProviders([]));
  }, []);

  const updateForm = useCallback(<K extends keyof PitchFormData>(key: K, value: PitchFormData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError(null);
  }, []);

  const roast = useCallback(async () => {
    if (form.pitch.trim().length < 20) {
      setError('Give us at least a few sentences — the roasters need material.');
      return;
    }

    setView('loading');
    setError(null);

    try {
      const response = await submitRoast(form);
      setResult(response);
      setView('results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Roast failed. Try again.');
      setView('pitch');
    }
  }, [form]);

  const reset = useCallback(() => {
    setView('pitch');
    setResult(null);
    setError(null);
    setForm(INITIAL_FORM);
  }, []);

  return {
    view,
    form,
    result,
    error,
    availableProviders,
    updateForm,
    roast,
    reset,
  };
}

export type UseRoastFlowReturn = ReturnType<typeof useRoastFlow>;
