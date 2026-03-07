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
      className="text-xs text-blue-600 hover:text-blue-800 font-medium"
    >
      {copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

export default function ListingDescription({ listing, listingStatus, listingError, onGenerate }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Listing Description</h2>
          <p className="text-sm text-gray-500">AI-generated copy ready to paste into any resale platform.</p>
        </div>
        {listingStatus !== 'done' && (
          <button
            onClick={onGenerate}
            disabled={listingStatus === 'generating'}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {listingStatus === 'generating' ? 'Generating...' : 'Generate'}
          </button>
        )}
      </div>

      {listingStatus === 'idle' && (
        <p className="text-sm text-gray-400 text-center py-6">
          Click Generate to create a ready-to-post listing title, description, and hashtags.
        </p>
      )}

      {listingStatus === 'generating' && (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-gray-500">
          <svg className="animate-spin h-4 w-4 text-blue-600" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
          </svg>
          Writing your listing...
        </div>
      )}

      {listingStatus === 'error' && listingError && (
        <p className="text-sm text-red-600 py-4">{listingError}</p>
      )}

      {listingStatus === 'done' && listing && (
        <div className="space-y-4">
          {/* Title */}
          <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs uppercase text-gray-400 font-medium">Title</p>
              <CopyButton text={listing.title} />
            </div>
            <p className="text-gray-900 font-medium">{listing.title}</p>
          </div>

          {/* Description */}
          <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs uppercase text-gray-400 font-medium">Description</p>
              <CopyButton text={listing.description} />
            </div>
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-line">{listing.description}</p>
          </div>

          {/* Hashtags */}
          <div className="rounded-xl bg-gray-50 border border-gray-100 p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase text-gray-400 font-medium">Hashtags</p>
              <CopyButton text={listing.hashtags.map(h => `#${h}`).join(' ')} />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {listing.hashtags.map((tag, i) => (
                <span key={i} className="inline-block rounded-full bg-blue-100 text-blue-700 text-xs px-2.5 py-0.5">
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
