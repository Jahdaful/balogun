import React from 'react';
import { useAlerts } from '../hooks/useThreats.jsx';

export default function AlertsPage() {
  const { alerts, unread, markRead, markAllRead, loading } = useAlerts();

  return (
    <div style={styles.root} className="animate-fade-in">
      <div style={styles.header}>
        <div>
          <h2 style={styles.pageTitle}>ALERT CENTER</h2>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            {unread} UNREAD ALERT{unread !== 1 ? 'S' : ''}
          </p>
        </div>
        {unread > 0 && (
          <button style={styles.markAllBtn} onClick={markAllRead}>MARK ALL READ</button>
        )}
      </div>

      <div style={styles.list}>
        {loading ? (
          <div style={styles.empty}>LOADING ALERTS...</div>
        ) : alerts.length === 0 ? (
          <div style={styles.empty}>NO ALERTS â€” ALL CLEAR</div>
        ) : alerts.map(a => (
          <div key={a.id} style={{ ...styles.card, opacity: a.read ? 0.45 : 1, borderLeft: a.read ? '3px solid transparent' : `3px solid ${a.severity === 'CRITICAL' ? 'var(--danger)' : '#ff6400'}` }}>
            <div style={styles.cardTop}>
              <span className={`badge ${a.severity === 'CRITICAL' ? 'badge-critical' : 'badge-high'}`}>{a.severity}</span>
              <span style={styles.timestamp}>{new Date(a.timestamp).toLocaleString()}</span>
              {!a.read && <button style={styles.readBtn} onClick={() => markRead(a.id)}>MARK READ</button>}
            </div>
            <div style={styles.alertTitle}>{a.title}</div>
            {a.message && <div style={styles.alertMessage}>{a.message}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em' },
  markAllBtn: {
    background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-muted)',
    borderRadius: 'var(--radius)', padding: '6px 14px', fontFamily: 'var(--font-mono)', fontSize: 11, cursor: 'pointer'
  },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  card: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '16px 20px',
    display: 'flex', flexDirection: 'column', gap: 8, transition: 'opacity 0.2s'
  },
  cardTop: { display: 'flex', alignItems: 'center', gap: 12 },
  timestamp: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' },
  readBtn: {
    background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)',
    borderRadius: 3, padding: '3px 8px', fontFamily: 'var(--font-mono)', fontSize: 10, cursor: 'pointer'
  },
  alertTitle: { fontWeight: 600, fontSize: 14 },
  alertMessage: { fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 },
  empty: { padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }
};

