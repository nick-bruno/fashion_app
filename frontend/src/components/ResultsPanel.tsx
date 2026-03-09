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
  new: 'New', excellent: 'Excellent', very_good: 'Very Good',
  good: 'Good', fair: 'Fair', acceptable: 'Acceptable',
};

const CONDITION_PILLS: Record<string, string> = {
  new: 'pill-green', excellent: 'pill-green', very_good: 'pill-blue',
  good: 'pill-blue', fair: 'pill-yellow', acceptable: 'pill-orange',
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
    <div className="stagger" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* ── AI Analysis ── */}
      <div className="card animate-fade-up">
        <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1A1917', marginBottom: 20 }}>AI Analysis</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px 16px' }}>
          <Detail label="Category" value={user_inputs_reconciled.category} note={user_inputs_reconciled.source_notes.category} />
          <Detail
            label="Brand"
            value={user_inputs_reconciled.brand}
            note={user_inputs_reconciled.source_notes.brand}
            confidence={analysis.brand_confidence}
          />
          <div>
            <p className="section-label" style={{ marginBottom: 6 }}>Condition</p>
            <span className={`pill ${CONDITION_PILLS[user_inputs_reconciled.condition] ?? 'pill-gray'}`}>
              {CONDITION_LABELS[user_inputs_reconciled.condition] ?? user_inputs_reconciled.condition}
            </span>
            <p style={{ fontSize: 11, color: '#A09890', marginTop: 4 }}>
              {SOURCE_NOTE_LABELS[user_inputs_reconciled.source_notes.condition] ?? user_inputs_reconciled.source_notes.condition}
            </p>
          </div>
          <Detail label="Color" value={analysis.color} />
          <Detail label="Material" value={analysis.material} />

          {analysis.notable_features.length > 0 && (
            <div style={{ gridColumn: '1 / -1' }}>
              <p className="section-label" style={{ marginBottom: 8 }}>Notable Features</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {analysis.notable_features.map((f, i) => (
                  <span key={i} className="pill pill-gray">{f}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Retail Listing ── */}
      {data.retail_link && (
        <div className="card animate-fade-up">
          <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1A1917', marginBottom: 14 }}>Retail Listing</h2>
          {data.retail_link.url ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <a
                href={data.retail_link.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: 14, fontWeight: 600, color: '#2563EB',
                  textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6,
                }}
                onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
              >
                {data.retail_link.title ?? 'View official listing'}
                <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                </svg>
              </a>
              {data.retail_link.snippet && (
                <p style={{ fontSize: 13, color: '#726F68', lineHeight: 1.5 }}>{data.retail_link.snippet}</p>
              )}
            </div>
          ) : (
            <p style={{ fontSize: 13, color: '#A09890', fontStyle: 'italic' }}>{data.retail_link.reason}</p>
          )}
        </div>
      )}

      {/* ── Price Gauge ── */}
      <div className="card animate-fade-up">
        <PriceGauge valuation={valuation} />
      </div>

      {/* ── Platform Recommendations ── */}
      <PlatformRecommendations recommendations={platform_recommendations} />

      {/* ── Comparable Listings ── */}
      {comparables.length > 0 && (() => {
        const low = valuation.low_price;
        const high = valuation.high_price;
        const MAX_PER_TIER = 10;

        const tiers: { label: string; items: typeof comparables; pillCls: string; labelColor: string }[] = [
          {
            label: 'Below Estimate',
            items: comparables.filter(c => low != null && c.price < low).slice(0, MAX_PER_TIER),
            pillCls: 'pill-green',
            labelColor: '#166534',
          },
          {
            label: 'Within Estimate',
            items: comparables.filter(c => (low == null || c.price >= low) && (high == null || c.price <= high)).slice(0, MAX_PER_TIER),
            pillCls: 'pill-blue',
            labelColor: '#1E40AF',
          },
          {
            label: 'Above Estimate',
            items: comparables.filter(c => high != null && c.price > high).slice(0, MAX_PER_TIER),
            pillCls: 'pill-orange',
            labelColor: '#9A3412',
          },
        ];

        const totalShown = tiers.reduce((s, t) => s + t.items.length, 0);

        return (
          <div className="card animate-fade-up">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1A1917' }}>Comparable Listings</h2>
              <span className="pill pill-gray">{totalShown} shown</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {tiers.map(tier => tier.items.length > 0 && (
                <div key={tier.label}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span className={`pill ${tier.pillCls}`}>{tier.label}</span>
                    <span style={{ fontSize: 12, color: '#A09890' }}>{tier.items.length} listing{tier.items.length !== 1 ? 's' : ''}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 280, overflowY: 'auto' }}>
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

      {/* ── Listing Description ── */}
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
  label: string; value: string; note?: string; confidence?: number;
}) {
  return (
    <div>
      <p className="section-label" style={{ marginBottom: 6 }}>{label}</p>
      <p style={{ fontSize: 14, fontWeight: 500, color: '#1A1917', textTransform: 'capitalize' }}>{value}</p>
      {note && <p style={{ fontSize: 11, color: '#A09890', marginTop: 2 }}>{SOURCE_NOTE_LABELS[note] ?? note}</p>}
      {confidence !== undefined && (
        <p style={{ fontSize: 11, color: '#A09890', marginTop: 2 }}>{(confidence * 100).toFixed(0)}% confident</p>
      )}
    </div>
  );
}
