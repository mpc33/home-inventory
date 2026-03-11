import { useEffect, useRef } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Modal({ open, onClose, title, children }: Props) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={backdropRef}
      style={styles.backdrop}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div style={styles.sheet}>
        <div style={styles.handle} />
        <div style={styles.header}>
          <h2 style={styles.title}>{title}</h2>
          <button onClick={onClose} style={styles.closeBtn} aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div style={styles.body}>{children}</div>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  backdrop: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(44, 37, 32, 0.4)',
    backdropFilter: 'blur(4px)',
    zIndex: 200,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    animation: 'fadeIn 0.2s ease both',
  },
  sheet: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '90dvh',
    background: 'var(--color-bg)',
    borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
    display: 'flex',
    flexDirection: 'column' as const,
    overflow: 'hidden',
    animation: 'slideUp 0.35s var(--ease-out) both',
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    background: 'var(--color-border)',
    margin: '8px auto 4px',
    flexShrink: 0,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 'var(--space-md) var(--space-lg)',
    borderBottom: '1px solid var(--color-border-light)',
    flexShrink: 0,
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 22,
    fontWeight: 400,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 'var(--radius-full)',
    background: 'var(--color-surface)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-text-secondary)',
  },
  body: {
    padding: 'var(--space-lg)',
    paddingBottom: 'calc(var(--space-lg) + var(--safe-bottom) + 16px)',
    overflowY: 'auto' as const,
    WebkitOverflowScrolling: 'touch',
  },
};
