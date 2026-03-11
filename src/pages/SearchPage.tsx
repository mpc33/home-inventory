import { useState, useMemo } from 'react';
import { useItems } from '../hooks/useItems';
import { useRooms } from '../hooks/useRooms';
import { CATEGORIES } from '../types';
import ItemCard from '../components/ItemCard';

export default function SearchPage() {
  const { items } = useItems();
  const { rooms } = useRooms();
  const roomMap = new Map(rooms.map((r) => [r.id, r]));

  const [query, setQuery] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let result = items;

    if (query.trim()) {
      const q = query.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q)) ||
          item.category.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q)
      );
    }

    if (filterRoom) {
      result = result.filter((item) => item.roomId === filterRoom);
    }

    if (filterCategory) {
      result = result.filter((item) => item.category === filterCategory);
    }

    return result;
  }, [items, query, filterRoom, filterCategory]);

  const activeFilters = [filterRoom, filterCategory].filter(Boolean).length;

  return (
    <div className="page-enter" style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Search</h1>
        <span style={styles.count}>{items.length} items total</span>
      </header>

      {/* Search Input */}
      <div style={styles.searchWrapper}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={styles.searchIcon}>
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search items, tags, categories..."
          style={styles.searchInput}
          autoFocus
        />
        {query && (
          <button onClick={() => setQuery('')} style={styles.clearBtn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Filter Toggle */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        style={{
          ...styles.filterToggle,
          background: activeFilters > 0 ? 'var(--color-accent-light)' : 'var(--color-surface)',
          color: activeFilters > 0 ? 'var(--color-accent)' : 'var(--color-text-secondary)',
        }}
        className="pressable"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
        <span>Filters{activeFilters > 0 ? ` (${activeFilters})` : ''}</span>
      </button>

      {showFilters && (
        <div style={{ ...styles.filters, animation: 'fadeIn 0.2s var(--ease-out) both' }}>
          {/* Room Filter */}
          <div style={styles.filterSection}>
            <span style={styles.filterLabel}>Room</span>
            <div style={styles.filterChips}>
              <button
                onClick={() => setFilterRoom('')}
                style={{
                  ...styles.chip,
                  background: !filterRoom ? 'var(--color-accent)' : 'var(--color-surface)',
                  color: !filterRoom ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                }}
                className="pressable"
              >
                All
              </button>
              {rooms.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setFilterRoom(filterRoom === r.id ? '' : r.id)}
                  style={{
                    ...styles.chip,
                    background: filterRoom === r.id ? 'var(--color-accent)' : 'var(--color-surface)',
                    color: filterRoom === r.id ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                  }}
                  className="pressable"
                >
                  {r.icon} {r.name}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div style={styles.filterSection}>
            <span style={styles.filterLabel}>Category</span>
            <div style={styles.filterChips}>
              <button
                onClick={() => setFilterCategory('')}
                style={{
                  ...styles.chip,
                  background: !filterCategory ? 'var(--color-accent)' : 'var(--color-surface)',
                  color: !filterCategory ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                }}
                className="pressable"
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(filterCategory === cat ? '' : cat)}
                  style={{
                    ...styles.chip,
                    background: filterCategory === cat ? 'var(--color-accent)' : 'var(--color-surface)',
                    color: filterCategory === cat ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                  }}
                  className="pressable"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      <div style={styles.results}>
        {filtered.length > 0 ? (
          <>
            <p style={styles.resultCount}>
              {filtered.length} {filtered.length === 1 ? 'item' : 'items'}
              {query && ` matching "${query}"`}
            </p>
            <div style={styles.grid}>
              {filtered.map((item, i) => (
                <ItemCard key={item.id} item={item} room={roomMap.get(item.roomId)} index={i} />
              ))}
            </div>
          </>
        ) : (
          <div style={styles.empty}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p style={styles.emptyText}>
              {query || activeFilters > 0
                ? 'No items match your search'
                : 'No items yet. Start logging!'}
            </p>
          </div>
        )}
      </div>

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
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-lg)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 30,
    fontWeight: 400,
  },
  count: {
    fontSize: 14,
    color: 'var(--color-text-muted)',
  },
  searchWrapper: {
    position: 'relative',
    marginBottom: 'var(--space-md)',
  },
  searchIcon: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none',
  },
  searchInput: {
    width: '100%',
    padding: '14px 16px 14px 44px',
    borderRadius: 'var(--radius-lg)',
    border: '1.5px solid var(--color-border)',
    background: 'var(--color-bg-card)',
    fontSize: 16,
    color: 'var(--color-text)',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  clearBtn: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 28,
    height: 28,
    borderRadius: 'var(--radius-full)',
    background: 'var(--color-surface)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-text-muted)',
  },
  filterToggle: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '8px 16px',
    borderRadius: 'var(--radius-full)',
    fontSize: 13,
    fontWeight: 500,
    marginBottom: 'var(--space-md)',
  },
  filters: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border-light)',
    marginBottom: 'var(--space-lg)',
  },
  filterSection: {
    marginBottom: 'var(--space-md)',
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 'var(--space-sm)',
    display: 'block',
  },
  filterChips: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-xs)',
  },
  chip: {
    padding: '6px 12px',
    borderRadius: 'var(--radius-full)',
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  },
  results: {
    marginTop: 'var(--space-sm)',
  },
  resultCount: {
    fontSize: 14,
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-md)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-md)',
  },
  empty: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 'var(--space-2xl)',
    gap: 'var(--space-md)',
  },
  emptyText: {
    fontSize: 15,
    color: 'var(--color-text-muted)',
    textAlign: 'center',
  },
};
