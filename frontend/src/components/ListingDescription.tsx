import { useState } from 'react';
import type { GeneratedListing } from '../types/valuation';
import type { ListingStatus } from '../hooks/useValuation';

interface Props {
  listing: GeneratedListing | null;
  listingStatus: ListingStatus;
  listingError: string | null;
  onGenerate: () => void;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      style={{
        background: copied ? '#DCFCE7' : '#F0EDE6',
        border: 'none',
        borderRadius: 6,
        padding: '3px 10px',
        fontSize: 11,
        fontWeight: 600,
        color: copied ? '#166534' : '#726F68',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        letterSpacing: '0.03em',
      }}
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}

export default function ListingDescription({ listing, listingStatus, listingError, onGenerate }: Props) {
  return (
    <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 20, gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1A1917', marginBottom: 4 }}>Listing Description</h2>
          <p style={{ fontSize: 13, color: '#A09890' }}>AI-generated copy ready to paste into any resale platform.</p>
        </div>
        {listingStatus !== 'done' && (
          <button
            onClick={onGenerate}
            disabled={listingStatus === 'generating'}
            className="btn-primary"
            style={{ flexShrink: 0, padding: '8px 18px' }}
          >
            {listingStatus === 'generating' ? (
              <>
                <span style={{
                  width: 12, height: 12, borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.35)',
                  borderTopColor: '#fff',
                  display: 'inline-block',
                  animation: 'spin 0.7s linear infinite',
                }} />
                Writing…
              </>
            ) : 'Generate'}
          </button>
        )}
      </div>

      {listingStatus === 'idle' && (
        <div style={{
          textAlign: 'center', padding: '32px 0',
          border: '1px dashed #D4D0C8', borderRadius: 12,
        }}>
          <p style={{ fontSize: 13, color: '#C5C2BA' }}>
            Click Generate to create a title, description, and hashtags.
          </p>
        </div>
      )}

      {listingStatus === 'generating' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[100, '75%', '90%', 32].map((w, i) => (
            <div key={i} className="skeleton" style={{ height: i === 3 ? 32 : 14, width: w, borderRadius: 6 }} />
          ))}
        </div>
      )}

      {listingStatus === 'error' && listingError && (
        <p style={{ fontSize: 13, color: '#DC2626', padding: '12px 0' }}>{listingError}</p>
      )}

      {listingStatus === 'done' && listing && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Title */}
          <div style={{ background: '#F8F7F4', borderRadius: 12, padding: '14px 16px', border: '1px solid #E5E2DA' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="section-label">Title</span>
              <CopyButton text={listing.title} />
            </div>
            <p style={{ fontSize: 14, fontWeight: 600, color: '#1A1917', lineHeight: 1.4 }}>{listing.title}</p>
          </div>

          {/* Description */}
          <div style={{ background: '#F8F7F4', borderRadius: 12, padding: '14px 16px', border: '1px solid #E5E2DA' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="section-label">Description</span>
              <CopyButton text={listing.description} />
            </div>
            <p style={{ fontSize: 13, color: '#3A3835', lineHeight: 1.65, whiteSpace: 'pre-line' }}>{listing.description}</p>
          </div>

          {/* Hashtags */}
          <div style={{ background: '#F8F7F4', borderRadius: 12, padding: '14px 16px', border: '1px solid #E5E2DA' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span className="section-label">Hashtags</span>
              <CopyButton text={listing.hashtags.map(h => `#${h}`).join(' ')} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {listing.hashtags.map((tag, i) => (
                <span key={i} className="pill pill-indigo">#{tag}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
