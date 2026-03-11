import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRooms } from '../hooks/useRooms';
import { useItems } from '../hooks/useItems';
import Modal from '../components/Modal';

const ROOM_ICONS = ['🛋️', '🍳', '🛏️', '🚿', '🔧', '💼', '🎮', '📚', '🧺', '🌿', '🚗', '🏋️', '🎨', '🍽️', '👶', '🐕'];
const ROOM_COLORS = ['#8B7355', '#C4763A', '#6B7B8D', '#5B8A8A', '#7A6B5D', '#5D6B7A', '#8B6B8A', '#6B8B5D', '#8A7B5B', '#5B7A8A'];

export default function RoomsPage() {
  const navigate = useNavigate();
  const { rooms, addRoom, updateRoom, removeRoom } = useRooms();
  const { items } = useItems();
  const [showAdd, setShowAdd] = useState(false);
  const [editingRoom, setEditingRoom] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🛋️');
  const [color, setColor] = useState('#8B7355');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) return;
    if (editingRoom) {
      await updateRoom(editingRoom, { name: name.trim(), icon, color });
    } else {
      await addRoom(name.trim(), icon, color);
    }
    closeModal();
  };

  const handleEdit = (roomId: string) => {
    const room = rooms.find((r) => r.id === roomId);
    if (!room) return;
    setName(room.name);
    setIcon(room.icon);
    setColor(room.color);
    setEditingRoom(roomId);
    setShowAdd(true);
  };

  const handleDelete = async (roomId: string) => {
    await removeRoom(roomId);
    setConfirmDelete(null);
  };

  const closeModal = () => {
    setShowAdd(false);
    setEditingRoom(null);
    setName('');
    setIcon('🛋️');
    setColor('#8B7355');
  };

  return (
    <div className="page-enter" style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>Rooms</h1>
        <button
          onClick={() => setShowAdd(true)}
          style={styles.addBtn}
          className="pressable"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Add Room</span>
        </button>
      </header>

      <div style={styles.list}>
        {rooms.map((room, i) => {
          const count = items.filter((it) => it.roomId === room.id).length;
          return (
            <div
              key={room.id}
              style={{
                ...styles.roomCard,
                animationDelay: `${i * 40}ms`,
              }}
            >
              <button
                onClick={() => navigate(`/rooms/${room.id}`)}
                style={styles.roomMain}
                className="pressable"
              >
                <div style={{ ...styles.roomIconBg, backgroundColor: room.color + '18' }}>
                  <span style={styles.roomIcon}>{room.icon}</span>
                </div>
                <div style={styles.roomInfo}>
                  <h3 style={styles.roomName}>{room.name}</h3>
                  <span style={styles.roomCount}>
                    {count} {count === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
              <div style={styles.roomActions}>
                <button
                  onClick={() => handleEdit(room.id)}
                  style={styles.actionBtn}
                  aria-label="Edit room"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                </button>
                <button
                  onClick={() => setConfirmDelete(room.id)}
                  style={{ ...styles.actionBtn, color: 'var(--color-danger)' }}
                  aria-label="Delete room"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ height: 'calc(var(--nav-height) + var(--safe-bottom) + 16px)' }} />

      {/* Add/Edit Modal */}
      <Modal
        open={showAdd}
        onClose={closeModal}
        title={editingRoom ? 'Edit Room' : 'New Room'}
      >
        <div style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Room Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Living Room"
              style={styles.input}
              autoFocus
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Icon</label>
            <div style={styles.iconGrid}>
              {ROOM_ICONS.map((ic) => (
                <button
                  key={ic}
                  onClick={() => setIcon(ic)}
                  style={{
                    ...styles.iconOption,
                    background: icon === ic ? 'var(--color-accent-light)' : 'transparent',
                    border: icon === ic ? '2px solid var(--color-accent)' : '2px solid var(--color-border)',
                  }}
                  type="button"
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Color</label>
            <div style={styles.colorGrid}>
              {ROOM_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  style={{
                    ...styles.colorOption,
                    backgroundColor: c,
                    border: color === c ? '3px solid var(--color-text)' : '3px solid transparent',
                    outline: color === c ? '2px solid var(--color-bg)' : 'none',
                  }}
                  type="button"
                  aria-label={c}
                />
              ))}
            </div>
          </div>

          <button
            onClick={handleSave}
            style={styles.saveBtn}
            className="pressable"
            disabled={!name.trim()}
          >
            {editingRoom ? 'Save Changes' : 'Add Room'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete Room?"
      >
        <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
          This will also delete all items in this room. This action cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button
            onClick={() => setConfirmDelete(null)}
            style={{ ...styles.saveBtn, background: 'var(--color-surface)', color: 'var(--color-text)', flex: 1 }}
            className="pressable"
          >
            Cancel
          </button>
          <button
            onClick={() => confirmDelete && handleDelete(confirmDelete)}
            style={{ ...styles.saveBtn, background: 'var(--color-danger)', flex: 1 }}
            className="pressable"
          >
            Delete
          </button>
        </div>
      </Modal>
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
    marginBottom: 'var(--space-lg)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 30,
    fontWeight: 400,
  },
  addBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-xs)',
    padding: '10px 16px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-full)',
    fontSize: 14,
    fontWeight: 600,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)',
  },
  roomCard: {
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border-light)',
    overflow: 'hidden',
    animation: 'fadeIn 0.3s var(--ease-out) both',
  },
  roomMain: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-md)',
    width: '100%',
    textAlign: 'left',
  },
  roomIconBg: {
    width: 48,
    height: 48,
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  roomIcon: {
    fontSize: 24,
  },
  roomInfo: {
    flex: 1,
    minWidth: 0,
  },
  roomName: {
    fontSize: 16,
    fontWeight: 600,
    color: 'var(--color-text)',
  },
  roomCount: {
    fontSize: 13,
    color: 'var(--color-text-muted)',
  },
  roomActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 'var(--space-xs)',
    padding: '0 var(--space-md) var(--space-sm)',
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--color-text-muted)',
    transition: 'background 0.15s',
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
    fontSize: 13,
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
  },
  iconGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(8, 1fr)',
    gap: 'var(--space-sm)',
  },
  iconOption: {
    width: '100%',
    aspectRatio: '1',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 20,
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  colorGrid: {
    display: 'flex',
    gap: 'var(--space-sm)',
    flexWrap: 'wrap',
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 'var(--radius-full)',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  saveBtn: {
    padding: '16px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 16,
    textAlign: 'center',
  },
};
