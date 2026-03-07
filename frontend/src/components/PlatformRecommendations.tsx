import type { PlatformRecommendation } from '../types/valuation';

interface Props {
  recommendations: PlatformRecommendation[];
}

export default function PlatformRecommendations({ recommendations }: Props) {
  if (recommendations.length === 0) return null;

  const best = recommendations[0];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Where to Sell</h2>
      <p className="text-sm text-gray-500 mb-4">
        Estimated net proceeds based on the mid-price estimate, sorted by highest payout.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-gray-400 border-b border-gray-100">
              <th className="text-left pb-2 pr-4">Platform</th>
              <th className="text-right pb-2 pr-4">Fee</th>
              <th className="text-right pb-2 pr-4">Est. Fee</th>
              <th className="text-right pb-2 pr-4">You Keep</th>
              <th className="text-left pb-2">Best For</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {recommendations.map((rec) => (
              <tr key={rec.platform} className={rec.platform === best.platform ? 'bg-blue-50' : ''}>
                <td className="py-2.5 pr-4">
                  <div className="flex items-center gap-2">
                    <a
                      href={rec.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {rec.platform}
                    </a>
                    {rec.platform === best.platform && (
                      <span className="text-xs bg-blue-100 text-blue-700 rounded-full px-2 py-0.5 font-medium">
                        Best
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-2.5 pr-4 text-right text-gray-500">
                  {rec.fee_percent === 0 ? '0%' : `${rec.fee_percent}%`}
                </td>
                <td className="py-2.5 pr-4 text-right text-gray-500">
                  ${rec.estimated_fee.toFixed(2)}
                </td>
                <td className="py-2.5 pr-4 text-right font-semibold text-gray-900">
                  ${rec.net_proceeds.toFixed(2)}
                </td>
                <td className="py-2.5 text-gray-400 text-xs">{rec.best_for}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
