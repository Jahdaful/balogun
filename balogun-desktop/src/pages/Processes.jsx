import React, { useState } from 'react';

const DEMO_PROCESSES = [
  { pid: 9012, name: 'unknown.exe', path: 'C:\\Temp\\unknown.exe', cpu: 12.3, mem: 45.2, user: 'SYSTEM', signed: false, flagged: true, reason: 'Unsigned binary in Temp directory with outbound Tor connections' },
  { pid: 4521, name: 'svchost.exe', path: 'C:\\Windows\\System32\\svchost.exe', cpu: 0.2, mem: 12.1, user: 'SYSTEM', signed: true, flagged: false, reason: null },
  { pid: 7823, name: 'python3', path: '/usr/local/bin/python3', cpu: 8.7, mem: 120.4, user: 'user', signed: false, flagged: true, reason: 'High CPU usage from unsigned interpreter with open network socket' },
  { pid: 2341, name: 'Chrome', path: '/Applications/Google Chrome.app', cpu: 4.1, mem: 340.2, user: 'user', signed: true, flagged: false, reason: null },
  { pid: 6677, name: 'miner64', path: 'C:\\Users\\Public\\miner64.exe', cpu: 98.4, mem: 78.0, user: 'SYSTEM', signed: false, flagged: true, reason: 'Possible crypto-miner: 98% CPU, unsigned, unusual path, no window handle' },
];

export default function Processes() {
  const [filter, setFilter] = useState('flaggedOnly', false);

  const shown = filter ? DEMO_PROCESSES.filter(p => p.flagged) : DEMO_PROCESSES;

  return (
    <div style={styles.root} className="animate-fade-in">
      <div style={styles.header}>
        <div>
          <h2 style={styles.pageTitle}>PROCESS MONITOR</h2>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            RUNNING PROCESSES — SUSPICIOUS ACTIVITY FLAGGED
          </p>
        </div>
        <label style={styles.toggleLabel}>
          <input type="checkbox" checked={filter} onChange={e => setFilter(e.target.checked)} style={{ marginRight: 8 }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--warning)' }}>SHOW FLAGGED ONLY</span>
        </label>
      </div>

      <div style={styles.list}>
        {shown.map(proc => (
          <div key={proc.pid} style={{ ...styles.card, border: proc.flagged ? '1px solid rgba(255,51,51,0.3)' : '1px solid var(--border)' }}>
            <div style={styles.cardTop}>
              <div style={styles.processName}>
                {proc.flagged && <span style={{ color: 'var(--danger)', marginRight: 8 }}>⚠</span>}
                <span style={{ color: proc.flagged ? 'var(--danger)' : 'var(--text-primary)', fontWeight: 700 }}>{proc.name}</span>
                <span style={styles.pid}>PID {proc.pid}</span>
                {!proc.signed && <span className="badge badge-high">UNSIGNED</span>}
              </div>
              <div style={styles.metrics}>
                <Metric label="CPU" value={`${proc.cpu.toFixed(1)}%`} warn={proc.cpu > 50} />
                <Metric label="MEM" value={`${proc.mem.toFixed(0)} MB`} warn={proc.mem > 500} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{proc.user}</span>
              </div>
            </div>
            <div style={styles.path}>{proc.path}</div>
            {proc.reason && (
              <div style={styles.reason}>
                <span style={{ color: 'var(--danger)', fontWeight: 700, marginRight: 8 }}>ALERT:</span>
                {proc.reason}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Metric({ label, value, warn }) {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.1em' }}>{label}</div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 700, color: warn ? 'var(--danger)' : 'var(--accent)' }}>{value}</div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em' },
  toggleLabel: { display: 'flex', alignItems: 'center', cursor: 'pointer' },
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: {
    background: 'var(--bg-card)', borderRadius: 'var(--radius-lg)',
    padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8
  },
  cardTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  processName: { display: 'flex', alignItems: 'center', gap: 10, fontSize: 15 },
  pid: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg-elevated)', padding: '2px 6px', borderRadius: 3 },
  metrics: { display: 'flex', alignItems: 'center', gap: 20 },
  path: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', wordBreak: 'break-all' },
  reason: {
    background: 'var(--danger-dim)', border: '1px solid rgba(255,51,51,0.2)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)'
  }
};
