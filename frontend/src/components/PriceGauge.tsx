import type { PriceValuation } from '../types/valuation';

interface Props {
  valuation: PriceValuation;
}

function fmt(n: number | null): string {
  if (n === null) return '--';
  return `$${n.toFixed(0)}`;
}

const CONFIDENCE_PILLS: Record<string, { label: string; cls: string }> = {
  high:     { label: 'High Confidence',     cls: 'pill-green'  },
  medium:   { label: 'Medium Confidence',   cls: 'pill-yellow' },
  low:      { label: 'Low Confidence',      cls: 'pill-orange' },
  very_low: { label: 'Very Low Confidence', cls: 'pill-red'    },
};

export default function PriceGauge({ valuation }: Props) {
  const { low_price, mid_price, high_price, confidence, confidence_reason, condition_adjustment_applied } = valuation;
  const conf = CONFIDENCE_PILLS[confidence] ?? CONFIDENCE_PILLS.very_low;

  if (low_price === null && mid_price === null && high_price === null) {
    return (
      <div style={{ textAlign: 'center', padding: '24px 0', color: '#726F68' }}>
        <p style={{ fontWeight: 500 }}>No pricing data available</p>
        <p style={{ fontSize: 13, marginTop: 4 }}>{confidence_reason}</p>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1A1917' }}>Estimated Value</h2>
        <span className={`pill ${conf.cls}`}>{conf.label}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16 }}>
        {[
          { label: 'Low',  value: fmt(low_price),  size: 22, color: '#726F68', bold: false },
          { label: 'Mid',  value: fmt(mid_price),  size: 40, color: '#2563EB', bold: true  },
          { label: 'High', value: fmt(high_price), size: 22, color: '#726F68', bold: false },
        ].map(({ label, value, size, color, bold }) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <p className="section-label" style={{ marginBottom: 8 }}>{label}</p>
            <p style={{ fontSize: size, fontWeight: bold ? 700 : 500, color, lineHeight: 1, letterSpacing: bold ? '-0.02em' : undefined }}>
              {value}
            </p>
          </div>
        ))}
      </div>

      <div style={{
        height: 8, borderRadius: 999, marginBottom: 16,
        background: 'linear-gradient(90deg, #BFDBFE 0%, #3B82F6 45%, #6366F1 100%)',
        opacity: 0.8,
      }} />

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
        <p style={{ fontSize: 12, color: '#A09890' }}>{confidence_reason}</p>
        {condition_adjustment_applied !== 0 && (
          <p style={{ fontSize: 12, color: '#A09890' }}>
            Condition adjustment:{' '}
            <span style={{ color: condition_adjustment_applied > 0 ? '#059669' : '#DC2626', fontWeight: 600 }}>
              {condition_adjustment_applied > 0 ? '+' : ''}{(condition_adjustment_applied * 100).toFixed(0)}%
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
