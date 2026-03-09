import type { ValuationStatus } from '../hooks/useValuation';

interface Props {
  status: ValuationStatus;
}

function SkeletonBlock({ w = '100%', h = 16 }: { w?: string | number; h?: number }) {
  return (
    <div
      className="skeleton"
      style={{ width: w, height: h, borderRadius: 8, flexShrink: 0 }}
    />
  );
}

function SkeletonCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="card" style={{ marginBottom: 16 }}>
      {children}
    </div>
  );
}

export default function SkeletonResults({ status }: Props) {
  return (
    <div className="stagger">
      {/* AI Analysis skeleton */}
      <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
        <SkeletonBlock w={120} h={12} />
        <div style={{ marginTop: 20, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i}>
              <SkeletonBlock w={60} h={10} />
              <div style={{ marginTop: 6 }}>
                <SkeletonBlock w="80%" h={14} />
              </div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20 }}>
          <SkeletonBlock w={100} h={10} />
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
            <SkeletonBlock w={70} h={24} />
            <SkeletonBlock w={90} h={24} />
            <SkeletonBlock w={60} h={24} />
          </div>
        </div>
      </div>

      {/* Retail listing skeleton */}
      <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
        <SkeletonBlock w={110} h={12} />
        <div style={{ marginTop: 14 }}>
          <SkeletonBlock w="70%" h={14} />
          <div style={{ marginTop: 8 }}>
            <SkeletonBlock w="95%" h={11} />
          </div>
          <div style={{ marginTop: 4 }}>
            <SkeletonBlock w="60%" h={11} />
          </div>
        </div>
      </div>

      {/* Price gauge skeleton — only show after "searching" phase */}
      {status === 'searching' && (
        <>
          <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <SkeletonBlock w={130} h={14} />
              <SkeletonBlock w={90} h={22} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <SkeletonBlock w={40} h={10} />
                  <div style={{ marginTop: 6 }}>
                    <SkeletonBlock w={60} h={i === 1 ? 28 : 20} />
                  </div>
                </div>
              ))}
            </div>
            <SkeletonBlock w="100%" h={12} />
          </div>

          {/* Platform table skeleton */}
          <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
            <SkeletonBlock w={100} h={12} />
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <SkeletonBlock w={80} h={12} />
                  <SkeletonBlock w={40} h={12} />
                  <SkeletonBlock w={50} h={12} />
                  <SkeletonBlock w={60} h={12} />
                  <SkeletonBlock w="100%" h={12} />
                </div>
              ))}
            </div>
          </div>

          {/* Comparable cards skeleton */}
          <div className="card animate-fade-up" style={{ marginBottom: 16 }}>
            <SkeletonBlock w={160} h={14} />
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: 12, padding: 12, border: '1px solid #E5E2DA', borderRadius: 12 }}>
                  <SkeletonBlock w={64} h={64} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <SkeletonBlock w="90%" h={12} />
                    <SkeletonBlock w="60%" h={12} />
                    <SkeletonBlock w={80} h={20} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
