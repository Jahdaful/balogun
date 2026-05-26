import React, { useState } from 'react';
import { useThreats } from '../hooks/useThreats.jsx';

export default function Incidents() {
  const { threats, loading, acknowledge } = useThreats();
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const severities = ['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
  const filtered = filter === 'ALL' ? threats : threats.filter(t => t.severity === filter);

  return (
    <div style={styles.root} className="animate-fade-in">
      <div style={styles.header}>
        <div>
          <h2 style={styles.pageTitle}>INCIDENT REPORTS</h2>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>FULL THREAT HISTORY â€” CLICK ROW FOR DETAILS</p>
        </div>
        <div style={styles.filters}>
          {severities.map(s => (
            <button key={s} style={{ ...styles.filterBtn, ...(filter === s ? styles.filterActive : {}) }} onClick={() => setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>

      <div style={styles.layout}>
        <div style={styles.list}>
          {loading ? (
            <div style={styles.empty}>LOADING...</div>
          ) : filtered.length === 0 ? (
            <div style={styles.empty}>NO INCIDENTS â€” SYSTEM CLEAR</div>
          ) : filtered.map(t => (
            <div key={t.id}
              onClick={() => setSelected(t)}
              style={{
                ...styles.row,
                background: selected?.id === t.id ? 'var(--accent-dim)' : undefined,
                borderLeft: selected?.id === t.id ? '2px solid var(--accent)' : '2px solid transparent',
                opacity: t.acknowledged ? 0.5 : 1
              }}
            >
              <span className={`badge badge-${t.severity.toLowerCase()}`}>{t.severity}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.title}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>{t.type} â€¢ {t.platform}</div>
              </div>
              <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', flexShrink: 0 }}>
                {new Date(t.timestamp).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>

        {selected && (
          <div style={styles.detail}>
            <div style={styles.detailHeader}>
              <span className={`badge badge-${selected.severity.toLowerCase()}`}>{selected.severity}</span>
              <button style={styles.closeBtn} onClick={() => setSelected(null)}>âœ•</button>
            </div>
            <h3 style={styles.detailTitle}>{selected.title}</h3>
            <div style={styles.detailFields}>
              <Field label="TYPE" value={selected.type} />
              <Field label="SOURCE" value={selected.source} />
              <Field label="PLATFORM" value={selected.platform} />
              <Field label="TIMESTAMP" value={new Date(selected.timestamp).toLocaleString()} />
              {selected.ip && <Field label="IP ADDRESS" value={selected.ip} />}
              {selected.process && <Field label="PROCESS" value={selected.process} />}
              {selected.filePath && <Field label="FILE PATH" value={selected.filePath} />}
            </div>
            {selected.detail && (
              <div style={styles.detailText}>{selected.detail}</div>
            )}
            {!selected.acknowledged && (
              <button style={styles.ackBtn} onClick={() => { acknowledge(selected.id); setSelected(null); }}>
                ACKNOWLEDGE THREAT
              </button>
            )}
            {selected.acknowledged && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', padding: '8px 0' }}>
                âœ“ ACKNOWLEDGED
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 8, flexDirection: 'column' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.12em' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', wordBreak: 'break-all' }}>{value}</span>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em' },
  filters: { display: 'flex', gap: 8 },
  filterBtn: {
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    borderRadius: 3, padding: '5px 12px', fontFamily: 'var(--font-mono)', fontSize: 11,
    color: 'var(--text-muted)', cursor: 'pointer'
  },
  filterActive: { background: 'var(--accent-dim)', color: 'var(--accent)', borderColor: 'var(--border-hover)' },
  layout: { display: 'flex', gap: 20, alignItems: 'flex-start' },
  list: { flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  row: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 20px',
    borderBottom: '1px solid rgba(0,255,136,0.04)', cursor: 'pointer', transition: 'background 0.1s'
  },
  empty: { padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 },
  detail: {
    width: 340, flexShrink: 0, background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: 20, display: 'flex', flexDirection: 'column', gap: 16
  },
  detailHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  detailTitle: { fontSize: 15, fontWeight: 700, lineHeight: 1.4, color: 'var(--text-primary)' },
  detailFields: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  detailText: {
    background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', padding: '12px 14px',
    fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6
  },
  ackBtn: {
    background: 'var(--accent-dim)', border: '1px solid var(--border-hover)', color: 'var(--accent)',
    borderRadius: 'var(--radius)', padding: '10px 0', fontFamily: 'var(--font-mono)',
    fontSize: 12, fontWeight: 700, cursor: 'pointer', width: '100%'
  },
  closeBtn: { background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 16 }
};

