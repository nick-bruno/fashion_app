interface Props {
  message: string;
  onDismiss: () => void;
}

export default function ErrorBanner({ message, onDismiss }: Props) {
  return (
    <div style={{
      background: '#FFF1F0',
      border: '1px solid #FECACA',
      borderRadius: 14,
      padding: '14px 16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12,
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 8,
        background: '#FEE2E2',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <svg width="16" height="16" fill="#DC2626" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
      </div>
      <p style={{ fontSize: 14, color: '#991B1B', flex: 1, lineHeight: 1.5 }}>{message}</p>
      <button
        onClick={onDismiss}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#F87171', fontSize: 20, lineHeight: 1, padding: 2,
          transition: 'color 0.15s',
        }}
      >
        ×
      </button>
    </div>
  );
}
