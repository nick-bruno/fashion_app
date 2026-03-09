import type { ComparableItem } from '../types/valuation';

interface Props {
  item: ComparableItem;
}

const SOURCE_PILLS: Record<string, { label: string; cls: string }> = {
  ebay:            { label: 'eBay',   cls: 'pill-yellow' },
  google_shopping: { label: 'Google', cls: 'pill-blue'   },
};

export default function ComparableCard({ item }: Props) {
  const source = SOURCE_PILLS[item.source] ?? { label: item.source, cls: 'pill-gray' };

  return (
    <a
      href={item.url || undefined}
      target="_blank"
      rel="noopener noreferrer"
      className="comparable-card"
      style={{
        display: 'flex',
        gap: 12,
        borderRadius: 12,
        border: '1px solid #E5E2DA',
        padding: 12,
        textDecoration: 'none',
        background: '#FFFFFF',
      }}
    >
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={item.title}
          style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', flexShrink: 0, background: '#F0EDE6' }}
        />
      ) : (
        <div style={{
          width: 64, height: 64, borderRadius: 8, flexShrink: 0,
          background: '#F0EDE6',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="#C5C2BA" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3.75 18h16.5M3 3h18" />
          </svg>
        </div>
      )}

      <div style={{ minWidth: 0, flex: 1 }}>
        <p style={{
          fontSize: 13, fontWeight: 500, color: '#1A1917',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          marginBottom: 6,
        }}>
          {item.title}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#2563EB' }}>
            ${item.price.toFixed(2)}
          </span>
          {item.condition && (
            <span className="pill pill-gray" style={{ fontSize: 10 }}>{item.condition}</span>
          )}
          <span className={`pill ${source.cls}`} style={{ fontSize: 10, marginLeft: 'auto' }}>
            {source.label}
          </span>
        </div>
      </div>
    </a>
  );
}
