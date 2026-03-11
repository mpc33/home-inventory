import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Item, Room } from '../types';
import { getPhoto } from '../db';
import { createPhotoURL } from '../utils/photo';

interface Props {
  item: Item;
  room?: Room;
  index?: number;
}

export default function ItemCard({ item, room, index = 0 }: Props) {
  const navigate = useNavigate();
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (item.photoIds.length > 0) {
      getPhoto(item.photoIds[0]).then((photo) => {
        if (!cancelled && photo) {
          setThumbUrl(createPhotoURL(photo.thumbnail));
        }
      });
    }
    return () => {
      cancelled = true;
      if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item.photoIds[0]]);

  return (
    <button
      onClick={() => navigate(`/item/${item.id}`)}
      style={{
        ...styles.card,
        animationDelay: `${index * 50}ms`,
      }}
      className="pressable"
    >
      <div style={styles.imageWrapper}>
        {thumbUrl ? (
          <img src={thumbUrl} alt={item.name} style={styles.image} />
        ) : (
          <div style={styles.noImage}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </div>
        )}
      </div>

      <div style={styles.info}>
        <h3 style={styles.name}>{item.name}</h3>
        {room && (
          <div style={styles.roomTag}>
            <span>{room.icon}</span>
            <span style={styles.roomName}>{room.name}</span>
          </div>
        )}
        {item.category && (
          <span style={styles.category}>{item.category}</span>
        )}
      </div>
    </button>
  );
}

const styles: Record<string, React.CSSProperties> = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    boxShadow: 'var(--shadow-card)',
    border: '1px solid var(--color-border-light)',
    textAlign: 'left',
    width: '100%',
    animation: 'fadeIn 0.4s var(--ease-out) both',
    transition: 'box-shadow 0.2s',
  },
  imageWrapper: {
    aspectRatio: '1',
    overflow: 'hidden',
    backgroundColor: 'var(--color-surface)',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noImage: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--color-surface)',
  },
  info: {
    padding: 'var(--space-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)',
  },
  name: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--color-text)',
    lineHeight: 1.3,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  roomTag: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 13,
  },
  roomName: {
    color: 'var(--color-text-secondary)',
  },
  category: {
    fontSize: 12,
    color: 'var(--color-text-muted)',
    fontWeight: 500,
  },
};
