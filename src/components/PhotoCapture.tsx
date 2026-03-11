import { useRef, useState } from 'react';
import { createPhotoURL } from '../utils/photo';

interface Props {
  photos: File[];
  onPhotosChange: (photos: File[]) => void;
  maxPhotos?: number;
}

export default function PhotoCapture({ photos, onPhotosChange, maxPhotos = 5 }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = maxPhotos - photos.length;
    const newFiles = files.slice(0, remaining);
    const newPreviews = newFiles.map((f) => createPhotoURL(f));

    setPreviews((prev) => [...prev, ...newPreviews]);
    onPhotosChange([...photos, ...newFiles]);

    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(previews[index]);
    setPreviews((prev) => prev.filter((_, i) => i !== index));
    onPhotosChange(photos.filter((_, i) => i !== index));
  };

  const canAdd = photos.length < maxPhotos;

  return (
    <div>
      <div style={styles.grid}>
        {previews.map((url, i) => (
          <div key={i} style={styles.photoWrapper}>
            <img src={url} alt={`Photo ${i + 1}`} style={styles.photo} />
            <button
              onClick={() => removePhoto(i)}
              style={styles.removeBtn}
              type="button"
              aria-label="Remove photo"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
            {i === 0 && <span style={styles.mainBadge}>Main</span>}
          </div>
        ))}

        {canAdd && (
          <button
            onClick={() => fileInputRef.current?.click()}
            style={styles.addBtn}
            type="button"
            className="pressable"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            <span style={styles.addText}>
              {photos.length === 0 ? 'Add Photo' : 'Add More'}
            </span>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleCapture}
        style={{ display: 'none' }}
        multiple
      />

      <p style={styles.hint}>
        {photos.length}/{maxPhotos} photos · Tap to use camera
      </p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-sm)',
  },
  photoWrapper: {
    position: 'relative',
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    aspectRatio: '1',
    animation: 'fadeInScale 0.3s var(--ease-out) both',
  },
  photo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 'var(--radius-full)',
    background: 'rgba(0,0,0,0.5)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(4px)',
  },
  mainBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    fontSize: 10,
    fontWeight: 600,
    color: 'white',
    background: 'rgba(0,0,0,0.45)',
    padding: '1px 6px',
    borderRadius: 'var(--radius-full)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    backdropFilter: 'blur(4px)',
  },
  addBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-xs)',
    aspectRatio: '1',
    borderRadius: 'var(--radius-md)',
    border: '2px dashed var(--color-border)',
    background: 'var(--color-surface)',
    cursor: 'pointer',
    transition: 'border-color 0.2s, background 0.2s',
  },
  addText: {
    fontSize: 12,
    color: 'var(--color-text-muted)',
    fontWeight: 500,
  },
  hint: {
    fontSize: 13,
    color: 'var(--color-text-muted)',
    marginTop: 'var(--space-sm)',
    textAlign: 'center',
  },
};
