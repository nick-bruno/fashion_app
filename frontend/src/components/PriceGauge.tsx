import type { PriceValuation } from '../types/valuation';

interface Props {
  valuation: PriceValuation;
}

function fmt(n: number | null): string {
  if (n === null) return '--';
  return `$${n.toFixed(0)}`;
}

const CONFIDENCE_COLORS: Record<string, string> = {
  high: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-orange-100 text-orange-800',
  very_low: 'bg-red-100 text-red-800',
};

export default function PriceGauge({ valuation }: Props) {
  const { low_price, mid_price, high_price, confidence, confidence_reason, condition_adjustment_applied } = valuation;

  if (low_price === null && mid_price === null && high_price === null) {
    return (
      <div className="text-center py-6 text-gray-500">
        <p className="font-medium">No pricing data available</p>
        <p className="text-sm mt-1">{confidence_reason}</p>
      </div>
    );
  }

  const colorClass = CONFIDENCE_COLORS[confidence] ?? CONFIDENCE_COLORS.very_low;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">Estimated Value</h3>
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorClass}`}>
          {confidence.replace('_', ' ')} confidence
        </span>
      </div>

      {/* Price bar */}
      <div className="relative pt-2 pb-6">
        <div className="flex justify-between items-end mb-2">
          <div className="text-center">
            <p className="text-xs text-gray-500 uppercase">Low</p>
            <p className="text-lg font-semibold text-gray-700">{fmt(low_price)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 uppercase">Mid</p>
            <p className="text-2xl font-bold text-blue-600">{fmt(mid_price)}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-gray-500 uppercase">High</p>
            <p className="text-lg font-semibold text-gray-700">{fmt(high_price)}</p>
          </div>
        </div>
        <div className="h-3 rounded-full bg-gradient-to-r from-blue-200 via-blue-500 to-blue-200" />
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
        <p>{confidence_reason}</p>
        {condition_adjustment_applied !== 0 && (
          <p>
            Condition adjustment: {condition_adjustment_applied > 0 ? '+' : ''}
            {(condition_adjustment_applied * 100).toFixed(0)}%
          </p>
        )}
      </div>
    </div>
  );
}
