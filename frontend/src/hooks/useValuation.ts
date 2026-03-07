import { useState } from 'react';
import { postGenerateListing, postValuation } from '../api/valuation';
import type { GeneratedListing, ValuationResponse } from '../types/valuation';

export type ValuationStatus = 'idle' | 'analyzing' | 'searching' | 'done' | 'error';
export type ListingStatus = 'idle' | 'generating' | 'done' | 'error';

interface UseValuationReturn {
  result: ValuationResponse | null;
  status: ValuationStatus;
  error: string | null;
  listing: GeneratedListing | null;
  listingStatus: ListingStatus;
  listingError: string | null;
  submit: (image: File, category?: string, brand?: string, condition?: string) => Promise<void>;
  generateListing: () => Promise<void>;
  reset: () => void;
}

export function useValuation(): UseValuationReturn {
  const [result, setResult] = useState<ValuationResponse | null>(null);
  const [status, setStatus] = useState<ValuationStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [listing, setListing] = useState<GeneratedListing | null>(null);
  const [listingStatus, setListingStatus] = useState<ListingStatus>('idle');
  const [listingError, setListingError] = useState<string | null>(null);

  const submit = async (image: File, category?: string, brand?: string, condition?: string) => {
    setError(null);
    setResult(null);
    setListing(null);
    setListingStatus('idle');
    setStatus('analyzing');

    try {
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

  const generateListing = async () => {
    if (!result) return;
    setListingError(null);
    setListingStatus('generating');

    try {
      const data = await postGenerateListing({
        brand: result.user_inputs_reconciled.brand,
        category: result.user_inputs_reconciled.category,
        condition: result.user_inputs_reconciled.condition,
        color: result.analysis.color,
        material: result.analysis.material,
        notable_features: result.analysis.notable_features,
        mid_price: result.valuation.mid_price,
      });
      setListing(data);
      setListingStatus('done');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message :
        typeof err === 'object' && err !== null && 'response' in err
          ? ((err as { response?: { data?: { detail?: string } } }).response?.data?.detail ?? 'Request failed')
          : 'Failed to generate listing';
      setListingError(message);
      setListingStatus('error');
    }
  };

  const reset = () => {
    setResult(null);
    setStatus('idle');
    setError(null);
    setListing(null);
    setListingStatus('idle');
    setListingError(null);
  };

  return { result, status, error, listing, listingStatus, listingError, submit, generateListing, reset };
}
