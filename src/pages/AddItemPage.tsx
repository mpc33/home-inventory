import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRooms } from '../hooks/useRooms';
import { useItems } from '../hooks/useItems';
import { CATEGORIES } from '../types';
import PhotoCapture from '../components/PhotoCapture';

export default function AddItemPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedRoom = searchParams.get('room') || '';

  const { rooms } = useRooms();
  const { addItem } = useItems();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [roomId, setRoomId] = useState(preselectedRoom);
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [condition, setCondition] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [showOptional, setShowOptional] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !roomId) return;

    setSaving(true);
    try {
      await addItem(
        {
          name: name.trim(),
          description: description.trim(),
          roomId,
          category,
          tags: tags
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean),
          purchaseDate,
          estimatedValue: estimatedValue ? parseFloat(estimatedValue) : null,
          condition: condition as '' | 'excellent' | 'good' | 'fair' | 'poor',
          notes: notes.trim(),
        },
        photos
      );
      navigate(-1);
    } catch (err) {
      console.error('Failed to save item:', err);
      setSaving(false);
    }
  };

  return (
    <div className="page-enter" style={styles.page}>
      <header style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.backBtn} className="pressable">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          <span>Back</span>
        </button>
        <h1 style={styles.title}>Log Item</h1>
        <div style={{ width: 60 }} />
      </header>

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Photos - Front and center */}
        <div style={styles.field}>
          <label style={styles.label}>Photos</label>
          <PhotoCapture photos={photos} onPhotosChange={setPhotos} />
        </div>

        {/* Name */}
        <div style={styles.field}>
          <label style={styles.label}>Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="What is this item?"
            style={styles.input}
            required
            autoFocus
          />
        </div>

        {/* Room Selection */}
        <div style={styles.field}>
          <label style={styles.label}>Room *</label>
          <div style={styles.roomGrid}>
            {rooms.map((room) => (
              <button
                key={room.id}
                type="button"
                onClick={() => setRoomId(room.id)}
                style={{
                  ...styles.roomOption,
                  background: roomId === room.id ? room.color + '20' : 'var(--color-surface)',
                  borderColor: roomId === room.id ? room.color : 'transparent',
                }}
                className="pressable"
              >
                <span>{room.icon}</span>
                <span style={styles.roomOptionName}>{room.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div style={styles.field}>
          <label style={styles.label}>Category</label>
          <div style={styles.categoryScroll}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(category === cat ? '' : cat)}
                style={{
                  ...styles.categoryChip,
                  background: category === cat ? 'var(--color-accent)' : 'var(--color-surface)',
                  color: category === cat ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                }}
                className="pressable"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div style={styles.field}>
          <label style={styles.label}>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description (brand, model, etc.)"
            style={{ ...styles.input, ...styles.textarea }}
            rows={2}
          />
        </div>

        {/* Optional Fields Toggle */}
        <button
          type="button"
          onClick={() => setShowOptional(!showOptional)}
          style={styles.optionalToggle}
        >
          <span>{showOptional ? 'Hide' : 'Show'} additional details</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            style={{
              transform: showOptional ? 'rotate(180deg)' : 'none',
              transition: 'transform 0.2s',
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {showOptional && (
          <div style={{ ...styles.optionalFields, animation: 'fadeIn 0.3s var(--ease-out) both' }}>
            {/* Tags */}
            <div style={styles.field}>
              <label style={styles.label}>Tags</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Separate with commas"
                style={styles.input}
              />
            </div>

            {/* Condition */}
            <div style={styles.field}>
              <label style={styles.label}>Condition</label>
              <div style={styles.conditionRow}>
                {['excellent', 'good', 'fair', 'poor'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCondition(condition === c ? '' : c)}
                    style={{
                      ...styles.conditionBtn,
                      background: condition === c ? 'var(--color-accent)' : 'var(--color-surface)',
                      color: condition === c ? 'var(--color-text-inverse)' : 'var(--color-text-secondary)',
                    }}
                    className="pressable"
                  >
                    {c.charAt(0).toUpperCase() + c.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Value + Purchase Date row */}
            <div style={styles.row}>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label}>Est. Value ($)</label>
                <input
                  type="number"
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(e.target.value)}
                  placeholder="0"
                  style={styles.input}
                  min="0"
                  step="0.01"
                />
              </div>
              <div style={{ ...styles.field, flex: 1 }}>
                <label style={styles.label}>Purchase Date</label>
                <input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>

            {/* Notes */}
            <div style={styles.field}>
              <label style={styles.label}>Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Serial number, warranty info, etc."
                style={{ ...styles.input, ...styles.textarea }}
                rows={3}
              />
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={!name.trim() || !roomId || saving}
          style={{
            ...styles.submitBtn,
            opacity: !name.trim() || !roomId || saving ? 0.5 : 1,
          }}
          className="pressable"
        >
          {saving ? 'Saving...' : 'Save Item'}
        </button>
      </form>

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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 'var(--space-xl)',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 15,
    color: 'var(--color-accent)',
    fontWeight: 500,
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 24,
    fontWeight: 400,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-lg)',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)',
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--color-text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  input: {
    padding: '14px 16px',
    borderRadius: 'var(--radius-md)',
    border: '1.5px solid var(--color-border)',
    background: 'var(--color-bg-card)',
    fontSize: 16,
    color: 'var(--color-text)',
    outline: 'none',
    transition: 'border-color 0.2s',
    width: '100%',
  },
  textarea: {
    resize: 'vertical' as const,
    lineHeight: 1.5,
    minHeight: 60,
  },
  roomGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 'var(--space-sm)',
  },
  roomOption: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    padding: '12px 8px',
    borderRadius: 'var(--radius-md)',
    border: '2px solid transparent',
    transition: 'all 0.2s',
    fontSize: 22,
  },
  roomOptionName: {
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  categoryScroll: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-sm)',
  },
  categoryChip: {
    padding: '8px 14px',
    borderRadius: 'var(--radius-full)',
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: 'nowrap',
    transition: 'all 0.15s',
  },
  optionalToggle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
    padding: 'var(--space-md)',
    borderRadius: 'var(--radius-md)',
    background: 'var(--color-surface)',
    fontSize: 14,
    color: 'var(--color-text-secondary)',
    fontWeight: 500,
  },
  optionalFields: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-lg)',
  },
  conditionRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 'var(--space-sm)',
  },
  conditionBtn: {
    padding: '10px',
    borderRadius: 'var(--radius-md)',
    fontSize: 13,
    fontWeight: 500,
    transition: 'all 0.15s',
    textAlign: 'center',
  },
  row: {
    display: 'flex',
    gap: 'var(--space-md)',
  },
  submitBtn: {
    padding: '16px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 16,
    transition: 'opacity 0.2s',
    marginTop: 'var(--space-sm)',
  },
};
