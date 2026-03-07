import type { GeneratedListing, ValuationResponse } from '../types/valuation';
import type { ListingStatus } from '../hooks/useValuation';
import PriceGauge from './PriceGauge';
import ComparableCard from './ComparableCard';
import PlatformRecommendations from './PlatformRecommendations';
import ListingDescription from './ListingDescription';

interface Props {
  data: ValuationResponse;
  listing: GeneratedListing | null;
  listingStatus: ListingStatus;
  listingError: string | null;
  onGenerateListing: () => void;
}

const CONDITION_LABELS: Record<string, string> = {
  new: 'New',
  excellent: 'Excellent',
  very_good: 'Very Good',
  good: 'Good',
  fair: 'Fair',
  acceptable: 'Acceptable',
};

const SOURCE_NOTE_LABELS: Record<string, string> = {
  confirmed_by_ai: 'Confirmed by AI',
  corrected_by_ai: 'Corrected by AI',
  ai_detected: 'Detected by AI',
  user_provided: 'User provided',
};

export default function ResultsPanel({ data, listing, listingStatus, listingError, onGenerateListing }: Props) {
  const { analysis, user_inputs_reconciled, valuation, comparables, platform_recommendations } = data;

  return (
    <div className="space-y-6">
      {/* AI Analysis */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Analysis</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <Detail label="Category" value={user_inputs_reconciled.category} note={user_inputs_reconciled.source_notes.category} />
          <Detail label="Brand" value={user_inputs_reconciled.brand} note={user_inputs_reconciled.source_notes.brand} confidence={analysis.brand_confidence} />
          <Detail label="Condition" value={CONDITION_LABELS[user_inputs_reconciled.condition] ?? user_inputs_reconciled.condition} note={user_inputs_reconciled.source_notes.condition} />
          <Detail label="Color" value={analysis.color} />
          <Detail label="Material" value={analysis.material} />
          {analysis.notable_features.length > 0 && (
            <div className="col-span-2 sm:col-span-3">
              <p className="text-gray-500 text-xs uppercase mb-1">Notable Features</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.notable_features.map((f, i) => (
                  <span key={i} className="inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-700">
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Retail Listing */}
      {data.retail_link && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Retail Listing</h2>
          {data.retail_link.url ? (
            <div className="space-y-2">
              <a
                href={data.retail_link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline font-medium text-sm"
              >
                {data.retail_link.title ?? 'View official listing'}
              </a>
              {data.retail_link.snippet && (
                <p className="text-sm text-gray-500">{data.retail_link.snippet}</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-gray-400 italic">{data.retail_link.reason}</p>
          )}
        </div>
      )}

      {/* Price Gauge */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <PriceGauge valuation={valuation} />
      </div>

      {/* Platform Recommendations */}
      <PlatformRecommendations recommendations={platform_recommendations} />

      {/* Comparables split by price tier */}
      {comparables.length > 0 && (() => {
        const low = valuation.low_price;
        const high = valuation.high_price;

        const belowEstimate = comparables.filter(c => low != null && c.price < low);
        const withinEstimate = comparables.filter(c =>
          (low == null || c.price >= low) && (high == null || c.price <= high)
        );
        const aboveEstimate = comparables.filter(c => high != null && c.price > high);

        const MAX_PER_TIER = 10;
        const tiers: { label: string; items: typeof comparables; color: string }[] = [
          { label: 'Below Estimate', items: belowEstimate.slice(0, MAX_PER_TIER), color: 'text-green-600' },
          { label: 'Within Estimate', items: withinEstimate.slice(0, MAX_PER_TIER), color: 'text-blue-600' },
          { label: 'Above Estimate', items: aboveEstimate.slice(0, MAX_PER_TIER), color: 'text-orange-600' },
        ];
        const totalShown = tiers.reduce((sum, t) => sum + t.items.length, 0);

        return (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Comparable Listings ({totalShown})
            </h2>
            <div className="space-y-5">
              {tiers.map(tier => tier.items.length > 0 && (
                <div key={tier.label}>
                  <h3 className={`text-sm font-semibold ${tier.color} mb-2`}>
                    {tier.label} ({tier.items.length})
                  </h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {tier.items.map((item, i) => (
                      <ComparableCard key={i} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
      {/* Listing Description Generator */}
      <ListingDescription
        listing={listing}
        listingStatus={listingStatus}
        listingError={listingError}
        onGenerate={onGenerateListing}
      />
    </div>
  );
}

function Detail({ label, value, note, confidence }: {
  label: string;
  value: string;
  note?: string;
  confidence?: number;
}) {
  return (
    <div>
      <p className="text-gray-500 text-xs uppercase mb-0.5">{label}</p>
      <p className="font-medium text-gray-900 capitalize">{value}</p>
      {note && (
        <p className="text-xs text-gray-400">{SOURCE_NOTE_LABELS[note] ?? note}</p>
      )}
      {confidence !== undefined && (
        <p className="text-xs text-gray-400">{(confidence * 100).toFixed(0)}% confident</p>
      )}
    </div>
  );
}
