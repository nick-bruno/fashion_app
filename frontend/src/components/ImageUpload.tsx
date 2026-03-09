import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';

interface Props {
  onImageSelect: (file: File) => void;
  disabled?: boolean;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024;

export default function ImageUpload({ onImageSelect, disabled }: Props) {
  const [preview, setPreview] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File) => {
      if (!ACCEPTED_TYPES.includes(file.type) || file.size > MAX_SIZE) return;
      setPreview(URL.createObjectURL(file));
      onImageSelect(file);
    },
    [onImageSelect],
  );

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length === 0) return;
      handleFile(accepted[0]);
    },
    [handleFile],
  );

  useEffect(() => {
    if (disabled) return;
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) { e.preventDefault(); handleFile(file); }
          return;
        }
      }
    };
    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [disabled, handleFile]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxSize: MAX_SIZE,
    multiple: false,
    disabled,
  });

  return (
    <div
      {...getRootProps()}
      style={{
        border: `2px dashed ${isDragActive ? '#4F46E5' : '#D4D0C8'}`,
        borderRadius: 16,
        padding: preview ? 0 : '40px 24px',
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        backgroundColor: isDragActive ? '#F0EEFF' : 'transparent',
        transition: 'border-color 0.2s ease, background-color 0.2s ease',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <input {...getInputProps()} />

      {preview ? (
        <div style={{ position: 'relative' }}>
          <img
            src={preview}
            alt="Preview"
            style={{
              width: '100%',
              maxHeight: 300,
              objectFit: 'contain',
              borderRadius: 14,
              display: 'block',
            }}
          />
          <div style={{
            position: 'absolute',
            bottom: 12,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(26, 25, 23, 0.65)',
            backdropFilter: 'blur(8px)',
            color: '#F5F4F0',
            fontSize: 12,
            padding: '5px 14px',
            borderRadius: 999,
            whiteSpace: 'nowrap',
          }}>
            Click, drag, or paste to replace
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 52, height: 52,
            borderRadius: 14,
            background: 'linear-gradient(135deg, #EEF2FF 0%, #F0FDFB 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="#4F46E5" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-8m0 0l-3 3m3-3l3 3M6.75 20.25h10.5a2.25 2.25 0 002.25-2.25V6a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6v12a2.25 2.25 0 002.25 2.25z" />
            </svg>
          </div>
          <div>
            <p style={{ fontSize: 15, fontWeight: 500, color: '#1A1917', marginBottom: 4 }}>
              {isDragActive ? 'Drop your image here' : 'Drag & drop, click to browse, or paste'}
            </p>
            <p style={{ fontSize: 13, color: '#A09890' }}>JPEG, PNG, or WebP · up to 10MB</p>
          </div>
        </div>
      )}
    </div>
  );
}
