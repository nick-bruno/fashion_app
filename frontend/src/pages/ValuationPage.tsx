import { useState } from 'react';
import ImageUpload from '../components/ImageUpload';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import ResultsPanel from '../components/ResultsPanel';
import { useValuation } from '../hooks/useValuation';

export default function ValuationPage() {
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { result, status, error, listing, listingStatus, listingError, submit, generateListing, reset } = useValuation();

  const isLoading = status === 'analyzing' || status === 'searching';

  const handleSubmit = () => {
    if (!imageFile) return;
    submit(imageFile);
  };

  const handleReset = () => {
    setImageFile(null);
    reset();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Used Clothing Valuator</h1>
          <p className="mt-2 text-gray-500">Upload a photo to get an instant price estimate</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-6">
          <ImageUpload onImageSelect={setImageFile} disabled={isLoading} />

          <div className="flex gap-3">
            <button
              onClick={handleSubmit}
              disabled={!imageFile || isLoading}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? 'Valuating...' : 'Get Valuation'}
            </button>
            {(result || error) && (
              <button
                onClick={handleReset}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Start Over
              </button>
            )}
          </div>
        </div>

        {isLoading && <LoadingSpinner status={status} />}
        {error && <ErrorBanner message={error} onDismiss={reset} />}
        {result && (
          <ResultsPanel
            data={result}
            listing={listing}
            listingStatus={listingStatus}
            listingError={listingError}
            onGenerateListing={generateListing}
          />
        )}
      </div>
    </div>
  );
}
