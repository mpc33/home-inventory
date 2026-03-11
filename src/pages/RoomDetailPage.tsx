import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Room } from '../types';
import { getRoom } from '../db';
import { useItems } from '../hooks/useItems';
import ItemCard from '../components/ItemCard';

export default function RoomDetailPage() {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [room, setRoom] = useState<Room | null>(null);
  const { items, loading } = useItems(roomId);

  useEffect(() => {
    if (roomId) {
      getRoom(roomId).then((r) => setRoom(r ?? null));
    }
  }, [roomId]);

  if (!room) {
    return (
      <div style={{ padding: 'var(--space-lg)', paddingTop: 'calc(var(--safe-top) + var(--space-lg))' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div className="page-enter" style={styles.page}>
      <header style={styles.header}>
        <button onClick={() => navigate('/rooms')} style={styles.backBtn} className="pressable">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div style={styles.headerCenter}>
          <span style={{ fontSize: 28 }}>{room.icon}</span>
          <h1 style={styles.title}>{room.name}</h1>
          <span style={styles.count}>
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </span>
        </div>
        <button
          onClick={() => navigate(`/add?room=${room.id}`)}
          style={styles.addBtn}
          className="pressable"
          aria-label="Add item to room"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </header>

      {loading ? (
        <div style={styles.loading}>
          <p style={{ color: 'var(--color-text-muted)' }}>Loading items...</p>
        </div>
      ) : items.length > 0 ? (
        <div style={styles.grid}>
          {items.map((item, i) => (
            <ItemCard key={item.id} item={item} room={room} index={i} />
          ))}
        </div>
      ) : (
        <div style={styles.empty}>
          <p style={styles.emptyText}>No items in this room yet</p>
          <button
            onClick={() => navigate(`/add?room=${room.id}`)}
            style={styles.emptyBtn}
            className="pressable"
          >
            Add First Item
          </button>
        </div>
      )}

      <div style={{ height: 'calc(var(--nav-height) + var(--safe-bottom) + 16px)' }} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 'var(--space-lg)',
    paddingTop: 'calc(var(--safe-top) + var(--space-lg))',
  },
  header: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-xl)',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 'var(--radius-full)',
    background: 'var(--color-surface)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    textAlign: 'center',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 24,
    fontWeight: 400,
    marginTop: 'var(--space-xs)',
  },
  count: {
    fontSize: 14,
    color: 'var(--color-text-muted)',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 'var(--radius-full)',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-md)',
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    padding: 'var(--space-2xl)',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 'var(--space-2xl)',
  },
  emptyText: {
    fontSize: 15,
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-md)',
  },
  emptyBtn: {
    padding: '12px 24px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-full)',
    fontWeight: 600,
    fontSize: 14,
  },
};
