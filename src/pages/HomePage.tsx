import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRooms } from '../hooks/useRooms';
import { useItems } from '../hooks/useItems';
import * as db from '../db';
import ItemCard from '../components/ItemCard';

export default function HomePage() {
  const navigate = useNavigate();
  const { rooms } = useRooms();
  const { items } = useItems();
  const [stats, setStats] = useState<Awaited<ReturnType<typeof db.getStats>> | null>(null);

  const roomMap = new Map(rooms.map((r) => [r.id, r]));

  useEffect(() => {
    db.getStats().then(setStats);
  }, [items.length]);

  const recentItems = items.slice(0, 6);

  return (
    <div className="page-enter" style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Belongings</h1>
          <p style={styles.subtitle}>Your home inventory</p>
        </div>
      </header>

      {/* Stats Strip */}
      {stats && stats.totalItems > 0 && (
        <div style={styles.statsRow}>
          <div style={styles.stat}>
            <span style={styles.statNumber}>{stats.totalItems}</span>
            <span style={styles.statLabel}>Items</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.stat}>
            <span style={styles.statNumber}>{stats.totalRooms}</span>
            <span style={styles.statLabel}>Rooms</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.stat}>
            <span style={styles.statNumber}>{stats.totalPhotos}</span>
            <span style={styles.statLabel}>Photos</span>
          </div>
          {stats.totalValue > 0 && (
            <>
              <div style={styles.statDivider} />
              <div style={styles.stat}>
                <span style={styles.statNumber}>
                  ${stats.totalValue.toLocaleString()}
                </span>
                <span style={styles.statLabel}>Est. Value</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Quick Actions */}
      <div style={styles.quickActions}>
        <button
          onClick={() => navigate('/add')}
          style={styles.primaryAction}
          className="pressable"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
          </svg>
          <span>Log an Item</span>
        </button>
        <button
          onClick={() => navigate('/rooms')}
          style={styles.secondaryAction}
          className="pressable"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>Browse Rooms</span>
        </button>
      </div>

      {/* Rooms Horizontal Scroll */}
      {rooms.length > 0 && (
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Rooms</h2>
          <div style={styles.roomScroll}>
            {rooms.map((room) => {
              const count = items.filter((i) => i.roomId === room.id).length;
              return (
                <button
                  key={room.id}
                  onClick={() => navigate(`/rooms/${room.id}`)}
                  style={{
                    ...styles.roomChip,
                    borderColor: room.color + '40',
                    background: room.color + '10',
                  }}
                  className="pressable"
                >
                  <span style={styles.roomIcon}>{room.icon}</span>
                  <span style={styles.roomChipName}>{room.name}</span>
                  <span style={styles.roomChipCount}>{count}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Items */}
      {recentItems.length > 0 ? (
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Recently Added</h2>
            <button
              onClick={() => navigate('/search')}
              style={styles.viewAll}
            >
              View All
            </button>
          </div>
          <div style={styles.itemGrid}>
            {recentItems.map((item, i) => (
              <ItemCard key={item.id} item={item} room={roomMap.get(item.roomId)} index={i} />
            ))}
          </div>
        </section>
      ) : (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>🏠</div>
          <h3 style={styles.emptyTitle}>Start your inventory</h3>
          <p style={styles.emptyText}>
            Walk around your home and log your belongings. Take photos, organize by room, and keep track of everything you own.
          </p>
          <button
            onClick={() => navigate('/add')}
            style={styles.emptyButton}
            className="pressable"
          >
            Log your first item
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
    marginBottom: 'var(--space-lg)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 34,
    fontWeight: 400,
    lineHeight: 1.1,
    color: 'var(--color-text)',
    letterSpacing: '-0.01em',
  },
  subtitle: {
    fontSize: 15,
    color: 'var(--color-text-muted)',
    marginTop: 4,
  },
  statsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-md) var(--space-lg)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border-light)',
    marginBottom: 'var(--space-lg)',
    overflowX: 'auto',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: 'fit-content',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 700,
    color: 'var(--color-text)',
    fontVariantNumeric: 'tabular-nums',
  },
  statLabel: {
    fontSize: 12,
    color: 'var(--color-text-muted)',
    fontWeight: 500,
  },
  statDivider: {
    width: 1,
    height: 28,
    background: 'var(--color-border)',
    flexShrink: 0,
  },
  quickActions: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-xl)',
  },
  primaryAction: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-md)',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 14,
  },
  secondaryAction: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-md)',
    background: 'var(--color-surface)',
    color: 'var(--color-text)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 14,
    border: '1px solid var(--color-border)',
  },
  section: {
    marginBottom: 'var(--space-xl)',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-md)',
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 22,
    fontWeight: 400,
    marginBottom: 'var(--space-md)',
  },
  viewAll: {
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--color-accent)',
    marginBottom: 'var(--space-md)',
  },
  roomScroll: {
    display: 'flex',
    gap: 'var(--space-sm)',
    overflowX: 'auto',
    paddingBottom: 'var(--space-sm)',
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
  },
  roomChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    padding: '10px 16px',
    borderRadius: 'var(--radius-full)',
    border: '1px solid',
    whiteSpace: 'nowrap',
    flexShrink: 0,
    transition: 'transform 0.15s var(--ease-out)',
  },
  roomIcon: {
    fontSize: 18,
  },
  roomChipName: {
    fontSize: 14,
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  roomChipCount: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    background: 'var(--color-surface)',
    borderRadius: 'var(--radius-full)',
    padding: '1px 8px',
    minWidth: 20,
    textAlign: 'center',
  },
  itemGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-md)',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: 'var(--space-2xl) var(--space-lg)',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 'var(--space-md)',
  },
  emptyTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 24,
    fontWeight: 400,
    marginBottom: 'var(--space-sm)',
  },
  emptyText: {
    fontSize: 15,
    color: 'var(--color-text-secondary)',
    lineHeight: 1.6,
    maxWidth: 300,
    marginBottom: 'var(--space-lg)',
  },
  emptyButton: {
    padding: '14px 28px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-full)',
    fontWeight: 600,
    fontSize: 15,
  },
};
