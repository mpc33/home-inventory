import { useState, useEffect, useRef } from 'react';
import * as db from '../db';
import Modal from '../components/Modal';

export default function MorePage() {
  const [stats, setStats] = useState<Awaited<ReturnType<typeof db.getStats>> | null>(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ rooms: number; items: number; photos: number } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmImport, setConfirmImport] = useState(false);
  const pendingImportData = useRef<Parameters<typeof db.importAllData>[0] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reload = () => db.getStats().then(setStats);

  useEffect(() => {
    reload();
  }, []);

  const handleReset = async () => {
    await db.clearAllData();
    setConfirmReset(false);
    window.location.reload();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    setImportResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string);
        if (!data.rooms || !data.items || !data.photos) {
          setImportError('Invalid backup file. Missing rooms, items, or photos data.');
          return;
        }
        pendingImportData.current = data;
        setConfirmImport(true);
      } catch {
        setImportError('Could not read file. Make sure it\'s a valid JSON backup.');
      }
    };
    reader.readAsText(file);

    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleImportConfirm = async () => {
    if (!pendingImportData.current) return;
    setConfirmImport(false);
    setImporting(true);
    try {
      const result = await db.importAllData(pendingImportData.current);
      setImportResult(result);
      await reload();
    } catch {
      setImportError('Import failed. The backup file may be corrupted.');
    } finally {
      setImporting(false);
      pendingImportData.current = null;
    }
  };

  const handleExportJSON = async () => {
    setExporting(true);
    try {
      const data = await db.exportAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      downloadBlob(blob, `belongings-backup-${dateStamp()}.json`);
    } finally {
      setExporting(false);
    }
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const csv = await db.exportItemsCSV();
      const blob = new Blob([csv], { type: 'text/csv' });
      downloadBlob(blob, `belongings-items-${dateStamp()}.csv`);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="page-enter" style={styles.page}>
      <header style={styles.header}>
        <h1 style={styles.title}>More</h1>
      </header>

      {/* Stats Section */}
      {stats && stats.totalItems > 0 && (
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Overview</h2>
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>{stats.totalItems}</span>
              <span style={styles.statLabel}>Total Items</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>{stats.totalRooms}</span>
              <span style={styles.statLabel}>Rooms</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>{stats.totalPhotos}</span>
              <span style={styles.statLabel}>Photos</span>
            </div>
            <div style={styles.statCard}>
              <span style={styles.statNumber}>
                ${stats.totalValue.toLocaleString()}
              </span>
              <span style={styles.statLabel}>Est. Total Value</span>
            </div>
          </div>

          {/* By Room breakdown */}
          {stats.byRoom.length > 0 && (
            <div style={styles.breakdown}>
              <h3 style={styles.breakdownTitle}>By Room</h3>
              {stats.byRoom
                .sort((a, b) => b.count - a.count)
                .map((r) => (
                  <div key={r.roomId} style={styles.breakdownRow}>
                    <span style={styles.breakdownName}>{r.roomName}</span>
                    <div style={styles.bar}>
                      <div
                        style={{
                          ...styles.barFill,
                          width: `${(r.count / stats.totalItems) * 100}%`,
                        }}
                      />
                    </div>
                    <span style={styles.breakdownCount}>{r.count}</span>
                  </div>
                ))}
            </div>
          )}

          {/* By Category breakdown */}
          {stats.byCategory.length > 0 && (
            <div style={styles.breakdown}>
              <h3 style={styles.breakdownTitle}>By Category</h3>
              {stats.byCategory
                .sort((a, b) => b.count - a.count)
                .map((c) => (
                  <div key={c.category} style={styles.breakdownRow}>
                    <span style={styles.breakdownName}>{c.category}</span>
                    <div style={styles.bar}>
                      <div
                        style={{
                          ...styles.barFill,
                          width: `${(c.count / stats.totalItems) * 100}%`,
                        }}
                      />
                    </div>
                    <span style={styles.breakdownCount}>{c.count}</span>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}

      {/* Export Section */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Backup & Export</h2>
        <p style={styles.sectionDesc}>
          Your data is stored locally on this device. Export regularly to keep a backup.
        </p>

        <div style={styles.exportCards}>
          <button
            onClick={handleExportJSON}
            disabled={exporting}
            style={styles.exportCard}
            className="pressable"
          >
            <div style={styles.exportIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="18" x2="12" y2="12" />
                <polyline points="9 15 12 18 15 15" />
              </svg>
            </div>
            <div>
              <h3 style={styles.exportCardTitle}>Full Backup (JSON)</h3>
              <p style={styles.exportCardDesc}>
                All data including photos. Can be used to restore later.
              </p>
            </div>
          </button>

          <button
            onClick={handleExportCSV}
            disabled={exporting}
            style={styles.exportCard}
            className="pressable"
          >
            <div style={styles.exportIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="8" y1="13" x2="16" y2="13" />
                <line x1="8" y1="17" x2="16" y2="17" />
              </svg>
            </div>
            <div>
              <h3 style={styles.exportCardTitle}>Item List (CSV)</h3>
              <p style={styles.exportCardDesc}>
                Spreadsheet-friendly format. No photos.
              </p>
            </div>
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
            style={styles.exportCard}
            className="pressable"
          >
            <div style={{ ...styles.exportIcon, background: 'rgba(74, 157, 91, 0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="12" y1="12" x2="12" y2="18" />
                <polyline points="9 15 12 12 15 15" />
              </svg>
            </div>
            <div>
              <h3 style={styles.exportCardTitle}>
                {importing ? 'Importing...' : 'Restore Backup (JSON)'}
              </h3>
              <p style={styles.exportCardDesc}>
                Import a previously exported JSON backup. Replaces all current data.
              </p>
            </div>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            style={{ display: 'none' }}
          />
        </div>

        {importResult && (
          <div style={styles.importResult}>
            Restored {importResult.rooms} rooms, {importResult.items} items, and {importResult.photos} photos.
          </div>
        )}
        {importError && (
          <div style={styles.importError}>{importError}</div>
        )}
      </section>

      {/* Data Management */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Data</h2>
        <button
          onClick={() => setConfirmReset(true)}
          style={styles.resetBtn}
          className="pressable"
        >
          Reset All Data
        </button>
        <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 'var(--space-sm)' }}>
          Clears everything and re-creates default rooms. Cannot be undone.
        </p>
      </section>

      {/* About */}
      <section style={styles.section}>
        <div style={styles.about}>
          <span style={{ fontSize: 28 }}>🏠</span>
          <h3 style={styles.aboutTitle}>Belongings</h3>
          <p style={styles.aboutText}>
            A personal home inventory app. All your data stays on this device.
          </p>
        </div>
      </section>

      <div style={{ height: 'calc(var(--nav-height) + var(--safe-bottom) + 16px)' }} />

      {/* Import Confirmation */}
      <Modal open={confirmImport} onClose={() => setConfirmImport(false)} title="Restore Backup?">
        <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
          This will replace all current data (rooms, items, and photos) with the contents of the backup file. This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button
            onClick={() => { setConfirmImport(false); pendingImportData.current = null; }}
            style={{ flex: 1, padding: '16px', background: 'var(--color-surface)', color: 'var(--color-text)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 16, textAlign: 'center' }}
            className="pressable"
          >
            Cancel
          </button>
          <button
            onClick={handleImportConfirm}
            style={{ flex: 1, padding: '16px', background: 'var(--color-accent)', color: 'var(--color-text-inverse)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 16, textAlign: 'center' }}
            className="pressable"
          >
            Restore
          </button>
        </div>
      </Modal>

      {/* Reset Confirmation */}
      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset All Data?">
        <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', marginBottom: 'var(--space-md)' }}>
          This will permanently delete all items, rooms, and photos. Default rooms will be re-created. This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
          <button
            onClick={() => setConfirmReset(false)}
            style={{ flex: 1, padding: '16px', background: 'var(--color-surface)', color: 'var(--color-text)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 16, textAlign: 'center' }}
            className="pressable"
          >
            Cancel
          </button>
          <button
            onClick={handleReset}
            style={{ flex: 1, padding: '16px', background: 'var(--color-danger)', color: 'var(--color-text-inverse)', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: 16, textAlign: 'center' }}
            className="pressable"
          >
            Reset
          </button>
        </div>
      </Modal>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function dateStamp() {
  return new Date().toISOString().split('T')[0];
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    padding: 'var(--space-lg)',
    paddingTop: 'calc(var(--safe-top) + var(--space-lg))',
  },
  header: {
    marginBottom: 'var(--space-xl)',
  },
  title: {
    fontFamily: 'var(--font-display)',
    fontSize: 30,
    fontWeight: 400,
  },
  section: {
    marginBottom: 'var(--space-xl)',
  },
  sectionTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 22,
    fontWeight: 400,
    marginBottom: 'var(--space-sm)',
  },
  sectionDesc: {
    fontSize: 14,
    color: 'var(--color-text-secondary)',
    marginBottom: 'var(--space-md)',
    lineHeight: 1.5,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-md)',
  },
  statCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border-light)',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 700,
    color: 'var(--color-text)',
    fontVariantNumeric: 'tabular-nums',
  },
  statLabel: {
    fontSize: 12,
    color: 'var(--color-text-muted)',
    fontWeight: 500,
    marginTop: 2,
  },
  breakdown: {
    padding: 'var(--space-md)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border-light)',
    marginBottom: 'var(--space-sm)',
  },
  breakdownTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 'var(--space-md)',
  },
  breakdownRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-sm)',
    marginBottom: 'var(--space-sm)',
  },
  breakdownName: {
    fontSize: 14,
    color: 'var(--color-text)',
    width: 100,
    flexShrink: 0,
  },
  bar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    background: 'var(--color-surface)',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
    background: 'var(--color-accent)',
    transition: 'width 0.5s var(--ease-out)',
    minWidth: 4,
  },
  breakdownCount: {
    fontSize: 14,
    fontWeight: 600,
    color: 'var(--color-text-secondary)',
    width: 30,
    textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
  },
  exportCards: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-sm)',
  },
  exportCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--color-border-light)',
    textAlign: 'left',
    width: '100%',
  },
  exportIcon: {
    width: 48,
    height: 48,
    borderRadius: 'var(--radius-md)',
    background: 'var(--color-accent-light)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  exportCardTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: 'var(--color-text)',
    marginBottom: 2,
  },
  exportCardDesc: {
    fontSize: 13,
    color: 'var(--color-text-muted)',
    lineHeight: 1.4,
  },
  about: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    padding: 'var(--space-lg)',
    background: 'var(--color-bg-card)',
    borderRadius: 'var(--radius-lg)',
    border: '1px solid var(--color-border-light)',
  },
  aboutTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 20,
    fontWeight: 400,
    marginTop: 'var(--space-sm)',
  },
  aboutText: {
    fontSize: 14,
    color: 'var(--color-text-muted)',
    marginTop: 'var(--space-xs)',
  },
  importResult: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'rgba(74, 157, 91, 0.1)',
    color: 'var(--color-success)',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  importError: {
    marginTop: 'var(--space-md)',
    padding: 'var(--space-md)',
    background: 'var(--color-danger-light)',
    color: 'var(--color-danger)',
    borderRadius: 'var(--radius-md)',
    fontSize: 14,
    fontWeight: 500,
    lineHeight: 1.5,
  },
  resetBtn: {
    padding: '14px 20px',
    background: 'var(--color-danger-light)',
    color: 'var(--color-danger)',
    borderRadius: 'var(--radius-md)',
    fontWeight: 600,
    fontSize: 15,
    width: '100%',
    textAlign: 'center' as const,
  },
};
