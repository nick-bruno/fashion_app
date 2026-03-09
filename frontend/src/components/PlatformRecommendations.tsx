import type { PlatformRecommendation } from '../types/valuation';

interface Props {
  recommendations: PlatformRecommendation[];
}

export default function PlatformRecommendations({ recommendations }: Props) {
  if (recommendations.length === 0) return null;
  const best = recommendations[0];

  return (
    <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 17, fontWeight: 600, color: '#1A1917', marginBottom: 4 }}>Where to Sell</h2>
        <p style={{ fontSize: 13, color: '#A09890' }}>
          Net proceeds from mid-price after platform fees, highest first.
        </p>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              {['Platform', 'Fee', 'Est. Fee', 'You Keep', 'Best For'].map((h, i) => (
                <th
                  key={h}
                  className="section-label"
                  style={{
                    textAlign: i === 0 || i === 4 ? 'left' : 'right',
                    paddingBottom: 10,
                    paddingRight: i < 4 ? 16 : 0,
                    borderBottom: '1px solid #E5E2DA',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recommendations.map((rec) => {
              const isBest = rec.platform === best.platform;
              return (
                <tr
                  key={rec.platform}
                  style={{
                    background: isBest ? '#F0F4FF' : 'transparent',
                    borderBottom: '1px solid #F0EDE6',
                  }}
                >
                  <td style={{ padding: '10px 16px 10px 0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <a
                        href={rec.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontWeight: 600, color: '#2563EB', textDecoration: 'none' }}
                        onMouseEnter={e => (e.currentTarget.style.textDecoration = 'underline')}
                        onMouseLeave={e => (e.currentTarget.style.textDecoration = 'none')}
                      >
                        {rec.platform}
                      </a>
                      {isBest && <span className="pill pill-indigo">Best</span>}
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: 16, color: '#726F68' }}>
                    {rec.fee_percent === 0 ? '0%' : `${rec.fee_percent}%`}
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: 16, color: '#726F68' }}>
                    ${rec.estimated_fee.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right', paddingRight: 16, fontWeight: 700, color: '#1A1917', fontSize: 14 }}>
                    ${rec.net_proceeds.toFixed(2)}
                  </td>
                  <td style={{ color: '#A09890', fontSize: 12 }}>{rec.best_for}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
