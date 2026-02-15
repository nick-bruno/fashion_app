import { useState } from 'react';
import { postValuation } from '../api/valuation';
import type { ValuationResponse } from '../types/valuation';

export type ValuationStatus = 'idle' | 'analyzing' | 'searching' | 'done' | 'error';

interface UseValuationReturn {
  result: ValuationResponse | null;
  status: ValuationStatus;
  error: string | null;
  submit: (image: File, category?: string, brand?: string, condition?: string) => Promise<void>;
  reset: () => void;
}

export function useValuation(): UseValuationReturn {
  const [result, setResult] = useState<ValuationResponse | null>(null);
  const [status, setStatus] = useState<ValuationStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const submit = async (image: File, category?: string, brand?: string, condition?: string) => {
    setError(null);
    setResult(null);
    setStatus('analyzing');

    try {
      // Simulate step progression — actual call is single request
      const timer = setTimeout(() => setStatus('searching'), 3000);
      const data = await postValuation(image, category, brand, condition);
      clearTimeout(timer);
      setResult(data);
      setStatus('done');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message :
        typeof err === 'object' && err !== null && 'response' in err
          ? ((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Request failed')
          : 'An unexpected error occurred';
      setError(message);
      setStatus('error');
    }
  };

  const reset = () => {
    setResult(null);
    setStatus('idle');
    setError(null);
  };

  return { result, status, error, submit, reset };
}
