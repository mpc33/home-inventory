import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Item, Room, ItemPhoto } from '../types';
import { CATEGORIES } from '../types';
import * as db from '../db';
import { createPhotoURL, processPhoto } from '../utils/photo';
import { useRooms } from '../hooks/useRooms';
import { v4 as uuid } from 'uuid';
import { format } from 'date-fns';
import Modal from '../components/Modal';

export default function ItemDetailPage() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const { rooms } = useRooms();
  const [item, setItem] = useState<Item | null>(null);
  const [room, setRoom] = useState<Room | null>(null);
  const [photos, setPhotos] = useState<{ id: string; url: string }[]>([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Edit state
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editRoomId, setEditRoomId] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editCondition, setEditCondition] = useState('');
  const [editValue, setEditValue] = useState('');
  const [editPurchaseDate, setEditPurchaseDate] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadItem = useCallback(async () => {
    if (!itemId) return;
    const data = await db.getItem(itemId);
    if (!data) return;
    setItem(data);

    const rm = await db.getRoom(data.roomId);
    setRoom(rm ?? null);

    const photoData = await db.getPhotosByItem(itemId);
    setPhotos(
      photoData.map((p) => ({
        id: p.id,
        url: createPhotoURL(p.blob),
      }))
    );
  }, [itemId]);

  useEffect(() => {
    loadItem();
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadItem]);

  const startEdit = () => {
    if (!item) return;
    setEditName(item.name);
    setEditDescription(item.description);
    setEditRoomId(item.roomId);
    setEditCategory(item.category);
    setEditTags(item.tags.join(', '));
    setEditCondition(item.condition);
    setEditValue(item.estimatedValue?.toString() || '');
    setEditPurchaseDate(item.purchaseDate);
    setEditNotes(item.notes);
    setEditing(true);
  };

  const saveEdit = async () => {
    if (!item || !editName.trim()) return;
    setSaving(true);
    const updated: Item = {
      ...item,
      name: editName.trim(),
      description: editDescription.trim(),
      roomId: editRoomId,
      category: editCategory,
      tags: editTags.split(',').map((t) => t.trim()).filter(Boolean),
      condition: editCondition as Item['condition'],
      estimatedValue: editValue ? parseFloat(editValue) : null,
      purchaseDate: editPurchaseDate,
      notes: editNotes.trim(),
      updatedAt: new Date().toISOString(),
    };
    await db.saveItem(updated);
    setEditing(false);
    setSaving(false);
    await loadItem();
  };

  const handleDelete = async () => {
    if (!itemId) return;
    await db.deleteItem(itemId);
    navigate(-1);
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!item || !e.target.files) return;
    const file = e.target.files[0];
    const { blob, thumbnail } = await processPhoto(file);
    const photo: ItemPhoto = {
      id: uuid(),
      itemId: item.id,
      blob,
      thumbnail,
      createdAt: new Date().toISOString(),
    };
    await db.savePhoto(photo);
    await db.saveItem({
      ...item,
      photoIds: [...item.photoIds, photo.id],
      updatedAt: new Date().toISOString(),
    });
    await loadItem();
  };

  const handleRemovePhoto = async (photoId: string) => {
    if (!item) return;
    await db.deletePhoto(photoId);
    await db.saveItem({
      ...item,
      photoIds: item.photoIds.filter((id) => id !== photoId),
      updatedAt: new Date().toISOString(),
    });
    setActivePhoto(0);
    await loadItem();
  };

  if (!item) {
    return (
      <div style={{ padding: 'var(--space-lg)', paddingTop: 'calc(var(--safe-top) + var(--space-lg))' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Loading...</p>
      </div>
    );
  }

  return (
    <div className="page-enter" style={styles.page}>
      {/* Photo Gallery */}
      <div style={styles.gallery}>
        {photos.length > 0 ? (
          <>
            <img
              src={photos[activePhoto]?.url}
              alt={item.name}
              style={styles.mainPhoto}
            />
            {photos.length > 1 && (
              <div style={styles.dots}>
                {photos.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActivePhoto(i)}
                    style={{
                      ...styles.dot,
                      background: i === activePhoto ? 'white' : 'rgba(255,255,255,0.4)',
                    }}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div style={styles.noPhoto}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>No photos</span>
          </div>
        )}

        {/* Top nav overlay */}
        <div style={styles.topOverlay}>
          <button onClick={() => navigate(-1)} style={styles.overlayBtn} className="pressable">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
            <label style={styles.overlayBtn} className="pressable">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="M21 15l-5-5L5 21" />
              </svg>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleAddPhoto}
                style={{ display: 'none' }}
              />
            </label>
            <button onClick={startEdit} style={styles.overlayBtn} className="pressable">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
            </button>
          </div>
        </div>

        {/* Photo thumbnails strip */}
        {photos.length > 1 && (
          <div style={styles.thumbStrip}>
            {photos.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setActivePhoto(i)}
                style={{
                  ...styles.thumb,
                  border: i === activePhoto ? '2px solid var(--color-accent)' : '2px solid transparent',
                }}
              >
                <img src={p.url} alt="" style={styles.thumbImg} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Item Info */}
      <div style={styles.info}>
        <h1 style={styles.name}>{item.name}</h1>

        {room && (
          <button
            onClick={() => navigate(`/rooms/${room.id}`)}
            style={styles.roomBadge}
            className="pressable"
          >
            <span>{room.icon}</span>
            <span>{room.name}</span>
          </button>
        )}

        {item.description && (
          <p style={styles.description}>{item.description}</p>
        )}

        {/* Tags */}
        {item.tags.length > 0 && (
          <div style={styles.tagsRow}>
            {item.tags.map((tag) => (
              <span key={tag} style={styles.tag}>{tag}</span>
            ))}
          </div>
        )}

        {/* Details Grid */}
        <div style={styles.detailsGrid}>
          {item.category && (
            <div style={styles.detail}>
              <span style={styles.detailLabel}>Category</span>
              <span style={styles.detailValue}>{item.category}</span>
            </div>
          )}
          {item.condition && (
            <div style={styles.detail}>
              <span style={styles.detailLabel}>Condition</span>
              <span style={styles.detailValue}>
                {item.condition.charAt(0).toUpperCase() + item.condition.slice(1)}
              </span>
            </div>
          )}
          {item.estimatedValue !== null && (
            <div style={styles.detail}>
              <span style={styles.detailLabel}>Est. Value</span>
              <span style={styles.detailValue}>${item.estimatedValue.toLocaleString()}</span>
            </div>
          )}
          {item.purchaseDate && (
            <div style={styles.detail}>
              <span style={styles.detailLabel}>Purchased</span>
              <span style={styles.detailValue}>
                {format(new Date(item.purchaseDate), 'MMM d, yyyy')}
              </span>
            </div>
          )}
        </div>

        {item.notes && (
          <div style={styles.notesSection}>
            <span style={styles.detailLabel}>Notes</span>
            <p style={styles.notesText}>{item.notes}</p>
          </div>
        )}

        <div style={styles.meta}>
          <span>Added {format(new Date(item.createdAt), 'MMM d, yyyy')}</span>
          {item.updatedAt !== item.createdAt && (
            <span> · Updated {format(new Date(item.updatedAt), 'MMM d, yyyy')}</span>
          )}
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <button onClick={startEdit} style={styles.editBtn} className="pressable">
            Edit Item
          </button>
          <button
            onClick={() => setConfirmDelete(true)}
            style={styles.deleteBtn}
            className="pressable"
          >
            Delete
          </button>
        </div>

        {/* Remove photo button */}
        {photos.length > 0 && (
          <button
            onClick={() => handleRemovePhoto(photos[activePhoto].id)}
            style={styles.removePhotoBtn}
          >
            Remove current photo
          </button>
        )}
      </div>

      <div style={{ height: 'calc(var(--nav-height) + var(--safe-bottom) + 16px)' }} />

      {/* Edit Modal */}
      <Modal open={editing} onClose={() => setEditing(false)} title="Edit Item">
        <div style={editStyles.form}>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Name</label>
            <input value={editName} onChange={(e) => setEditName(e.target.value)} style={editStyles.input} />
          </div>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Description</label>
            <textarea value={editDescription} onChange={(e) => setEditDescription(e.target.value)} style={{ ...editStyles.input, minHeight: 60, resize: 'vertical' as const }} />
          </div>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Room</label>
            <select value={editRoomId} onChange={(e) => setEditRoomId(e.target.value)} style={editStyles.input}>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.icon} {r.name}</option>
              ))}
            </select>
          </div>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Category</label>
            <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} style={editStyles.input}>
              <option value="">None</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Tags (comma-separated)</label>
            <input value={editTags} onChange={(e) => setEditTags(e.target.value)} style={editStyles.input} />
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
            <div style={{ ...editStyles.field, flex: 1 }}>
              <label style={editStyles.label}>Condition</label>
              <select value={editCondition} onChange={(e) => setEditCondition(e.target.value)} style={editStyles.input}>
                <option value="">None</option>
                <option value="excellent">Excellent</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </div>
            <div style={{ ...editStyles.field, flex: 1 }}>
              <label style={editStyles.label}>Est. Value ($)</label>
              <input type="number" value={editValue} onChange={(e) => setEditValue(e.target.value)} style={editStyles.input} min="0" step="0.01" />
            </div>
          </div>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Purchase Date</label>
            <input type="date" value={editPurchaseDate} onChange={(e) => setEditPurchaseDate(e.target.value)} style={editStyles.input} />
          </div>
          <div style={editStyles.field}>
            <label style={editStyles.label}>Notes</label>
            <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} style={{ ...editStyles.input, minHeight: 80, resize: 'vertical' as const }} />
          </div>
          <button onClick={saveEdit} disabled={saving || !editName.trim()} style={editStyles.saveBtn} className="pressable">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete Item?">
        <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
          This will permanently delete "{item.name}" and its photos. This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button onClick={() => setConfirmDelete(false)} style={{ ...editStyles.saveBtn, background: 'var(--color-surface)', color: 'var(--color-text)', flex: 1 }} className="pressable">Cancel</button>
          <button onClick={handleDelete} style={{ ...editStyles.saveBtn, background: 'var(--color-danger)', flex: 1 }} className="pressable">Delete</button>
        </div>
      </Modal>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {},
  gallery: {
    position: 'relative',
    width: '100%',
    aspectRatio: '1',
    maxHeight: '50dvh',
    background: 'var(--color-surface)',
    overflow: 'hidden',
  },
  mainPhoto: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  noPhoto: {
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-sm)',
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    display: 'flex',
    justifyContent: 'space-between',
    padding: 'calc(var(--safe-top) + var(--space-md)) var(--space-md) var(--space-md)',
    background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 100%)',
  },
  overlayBtn: {
    width: 40,
    height: 40,
    borderRadius: 'var(--radius-full)',
    background: 'rgba(255,255,255,0.2)',
    backdropFilter: 'blur(8px)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  dots: {
    position: 'absolute',
    bottom: 12,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    transition: 'background 0.2s',
  },
  thumbStrip: {
    display: 'flex',
    gap: 'var(--space-sm)',
    padding: 'var(--space-sm) var(--space-md)',
    overflowX: 'auto',
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 'var(--radius-sm)',
    overflow: 'hidden',
    flexShrink: 0,
  },
  thumbImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  info: {
    padding: 'var(--space-lg)',
  },
  name: {
    fontFamily: 'var(--font-display)',
    fontSize: 28,
    fontWeight: 400,
    lineHeight: 1.2,
    marginBottom: 'var(--space-sm)',
  },
  roomBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 14px',
    background: 'var(--color-surface)',
    borderRadius: 'var(--radius-full)',
    fontSize: 14,
    fontWeight: 500,
    marginBottom: 'var(--space-md)',
  },
  description: {
    fontSize: 15,
    color: 'var(--color-text-secondary)',
    lineHeight: 1.6,
    marginBottom: 'var(--space-md)',
  },
  tagsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-lg)',
  },
  tag: {
    padding: '4px 12px',
    background: 'var(--color-accent-light)',
    color: 'var(--color-accent)',
    borderRadius: 'var(--radius-full)',
    fontSize: 13,
    fontWeight: 500,
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-md)',
  },
  detail: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  detailValue: {
    fontSize: 15,
    fontWeight: 500,
    color: 'var(--color-text)',
  },
  notesSection: {
    padding: 'var(--space-md)',
    background: 'var(--color-surface)',
    borderRadius: 'var(--radius-md)',
    marginBottom: 'var(--space-md)',
  },
  notesText: {
    fontSize: 14,
    color: 'var(--color-text-secondary)',
    lineHeight: 1.6,
    marginTop: 'var(--space-sm)',
    whiteSpace: 'pre-wrap',
  },
  meta: {
    fontSize: 13,
    color: 'var(--color-text-muted)',
    marginBottom: 'var(--space-lg)',
  },
  actions: {
    display: 'flex',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
  },
  editBtn: {
    flex: 1,
    padding: '14px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 15,
    textAlign: 'center',
  },
  deleteBtn: {
    padding: '14px 20px',
    background: 'var(--color-danger-light)',
    color: 'var(--color-danger)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 15,
  },
  removePhotoBtn: {
    fontSize: 13,
    color: 'var(--color-text-muted)',
    textDecoration: 'underline',
    textAlign: 'center',
    display: 'block',
    width: '100%',
    padding: 'var(--space-sm)',
  },
};

const editStyles: Record<string, React.CSSProperties> = {
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-md)',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-xs)',
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--color-text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  input: {
    padding: '12px 14px',
    borderRadius: 'var(--radius-md)',
    border: '1.5px solid var(--color-border)',
    background: 'var(--color-bg-card)',
    fontSize: 15,
    color: 'var(--color-text)',
    outline: 'none',
    width: '100%',
  },
  saveBtn: {
    padding: '16px',
    background: 'var(--color-accent)',
    color: 'var(--color-text-inverse)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 'var(--space-sm)',
  },
};
