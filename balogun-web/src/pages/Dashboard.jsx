import React from 'react';
import { useThreats, useAlerts } from '../hooks/useThreats.jsx';

function ScoreRing({ score }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 80 ? 'var(--accent)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';
  return (
    <div style={{ position: 'relative', width: 140, height: 140 }}>
      <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="70" cy="70" r={r} fill="none" stroke="var(--bg-elevated)" strokeWidth="10" />
        <circle cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.8s ease' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 32, fontWeight: 700, color }}>{score}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>SCORE</span>
      </div>
    </div>
  );
}

function ThreatRow({ threat }) {
  const severityClass = {
    CRITICAL: 'badge-critical', HIGH: 'badge-high', MEDIUM: 'badge-medium', LOW: 'badge-low'
  }[threat.severity] || 'badge-low';
  return (
    <div style={styles.threatRow}>
      <span className={`badge ${severityClass}`}>{threat.severity}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{threat.title}</div>
        <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>{threat.source} â€¢ {threat.platform}</div>
      </div>
      <div style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)', flexShrink: 0 }}>
        {new Date(threat.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { threats, score, loading, refresh } = useThreats();
  const { alerts, unread } = useAlerts();

  const critical = threats.filter(t => t.severity === 'CRITICAL').length;
  const high = threats.filter(t => t.severity === 'HIGH').length;
  const unacked = threats.filter(t => !t.acknowledged).length;

  return (
    <div style={styles.root} className="animate-fade-in">
      <div style={styles.header}>
        <div>
          <h2 style={styles.pageTitle}>COMMAND CENTER</h2>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            REAL-TIME THREAT INTELLIGENCE DASHBOARD
          </p>
        </div>
        <button style={styles.refreshBtn} onClick={refresh}>â†» REFRESH</button>
      </div>

      {/* Stat cards */}
      <div style={styles.statGrid}>
        <StatCard label="SECURITY SCORE" value={<ScoreRing score={score} />} wide />
        <StatCard label="CRITICAL THREATS" value={critical} color="var(--danger)" pulse={critical > 0} />
        <StatCard label="HIGH ALERTS" value={high} color="var(--warning)" pulse={high > 0} />
        <StatCard label="UNACKNOWLEDGED" value={unacked} color="var(--text-primary)" />
        <StatCard label="UNREAD ALERTS" value={unread} color={unread > 0 ? 'var(--danger)' : 'var(--accent)'} />
      </div>

      {/* Recent threats */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionTitle}>RECENT THREATS</span>
          <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>LAST 50</span>
        </div>
        <div style={styles.threatList}>
          {loading ? (
            <div style={styles.empty}>LOADING THREAT DATA...</div>
          ) : threats.length === 0 ? (
            <div style={styles.empty}>NO THREATS DETECTED â€” SYSTEM NOMINAL</div>
          ) : (
            threats.slice(0, 20).map(t => <ThreatRow key={t.id} threat={t} />)
          )}
        </div>
      </div>

      {/* Recent alerts */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionTitle}>ALERT FEED</span>
        </div>
        <div style={styles.threatList}>
          {alerts.length === 0 ? (
            <div style={styles.empty}>NO ACTIVE ALERTS</div>
          ) : (
            alerts.slice(0, 10).map(a => (
              <div key={a.id} style={{ ...styles.threatRow, opacity: a.read ? 0.5 : 1 }}>
                <span className={`badge ${a.severity === 'CRITICAL' ? 'badge-critical' : 'badge-high'}`}>{a.severity}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{a.title}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11 }}>{a.message}</div>
                </div>
                <span style={{ color: 'var(--text-muted)', fontSize: 11, fontFamily: 'var(--font-mono)' }}>
                  {new Date(a.timestamp).toLocaleTimeString()}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, pulse, wide }) {
  return (
    <div style={{
      ...styles.statCard,
      gridColumn: wide ? 'span 1' : undefined,
      border: pulse ? '1px solid var(--danger)' : '1px solid var(--border)',
      boxShadow: pulse ? '0 0 12px var(--danger-dim)' : 'none'
    }}>
      <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.12em', marginBottom: 12 }}>
        {label}
      </div>
      <div style={{ color: color || 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 36, fontWeight: 700 }}>
        {value}
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 24 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em' },
  refreshBtn: {
    background: 'var(--accent-dim)', border: '1px solid var(--border)', color: 'var(--accent)',
    borderRadius: 'var(--radius)', padding: '6px 14px', fontFamily: 'var(--font-mono)',
    fontSize: 11, fontWeight: 700, cursor: 'pointer', letterSpacing: '0.06em'
  },
  statGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 },
  statCard: {
    background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)',
    padding: '20px 24px', transition: 'border-color 0.2s, box-shadow 0.2s'
  },
  section: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' },
  sectionHeader: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 20px', borderBottom: '1px solid var(--border)'
  },
  sectionTitle: { fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.12em' },
  threatList: { padding: '8px 0' },
  threatRow: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '10px 20px', borderBottom: '1px solid rgba(0,255,136,0.05)',
    transition: 'background 0.15s'
  },
  empty: {
    padding: '32px 20px', textAlign: 'center',
    color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12
  }
};

