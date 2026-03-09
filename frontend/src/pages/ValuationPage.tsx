import { useState } from 'react';
import ImageUpload from '../components/ImageUpload';
import SkeletonResults from '../components/SkeletonResults';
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
    <div className="min-h-screen" style={{ backgroundColor: '#F5F4F0' }}>
      {/* Header */}
      <header style={{
        background: 'linear-gradient(160deg, #1A1917 0%, #2C2A28 60%, #3D3A36 100%)',
        padding: '48px 24px 40px',
      }}>
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
          <p className="section-label" style={{ color: '#A09890', marginBottom: 12 }}>
            AI-Powered Resale Intelligence
          </p>
          <h1
            className="font-display"
            style={{
              fontSize: 'clamp(2.4rem, 6vw, 3.6rem)',
              fontWeight: 600,
              color: '#F5F4F0',
              lineHeight: 1.1,
              letterSpacing: '-0.02em',
              marginBottom: 14,
            }}
          >
            Clothing Evaluator
          </h1>
          <p style={{ fontSize: 15, color: '#A09890', fontWeight: 400, lineHeight: 1.6 }}>
            Upload a photo to instantly value your clothing and discover where to sell it.
          </p>
        </div>
      </header>

      {/* Main content */}
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '32px 24px 64px' }}>

        {/* Upload card */}
        <div className="card animate-fade-up" style={{ marginBottom: 20 }}>
          <ImageUpload onImageSelect={setImageFile} disabled={isLoading} />

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <button
              onClick={handleSubmit}
              disabled={!imageFile || isLoading}
              className="btn-primary"
              style={{ flex: 1 }}
            >
              {isLoading ? (
                <>
                  <span style={{
                    width: 14, height: 14, borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.35)',
                    borderTopColor: '#fff',
                    display: 'inline-block',
                    animation: 'spin 0.7s linear infinite',
                  }} />
                  {status === 'analyzing' ? 'Analyzing image…' : 'Searching listings…'}
                </>
              ) : 'Evaluate Clothing'}
            </button>

            {(result || error) && (
              <button onClick={handleReset} className="btn-secondary">
                Start Over
              </button>
            )}
          </div>

          {isLoading && (
            <p style={{ fontSize: 12, color: '#A09890', textAlign: 'center', marginTop: 10 }}>
              {status === 'analyzing'
                ? 'Claude is analyzing your image…'
                : 'Searching eBay & Google Shopping…'}
            </p>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="animate-fade-in" style={{ marginBottom: 20 }}>
            <ErrorBanner message={error} onDismiss={reset} />
          </div>
        )}

        {/* Skeleton while loading */}
        {isLoading && <SkeletonResults status={status} />}

        {/* Results */}
        {result && !isLoading && (
          <ResultsPanel
            data={result}
            listing={listing}
            listingStatus={listingStatus}
            listingError={listingError}
            onGenerateListing={generateListing}
          />
        )}
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
