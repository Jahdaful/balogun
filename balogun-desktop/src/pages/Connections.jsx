import React, { useState, useEffect } from 'react';

// Simulated connection data (in prod, this comes from the desktop agent via backend)
const DEMO_CONNECTIONS = [
  { pid: 1234, process: 'Chrome', localPort: 52341, remoteIp: '142.250.80.46', remotePort: 443, country: 'US', flag: '🇺🇸', protocol: 'TCP', state: 'ESTABLISHED', threatScore: 0 },
  { pid: 5678, process: 'node', localPort: 3001, remoteIp: '0.0.0.0', remotePort: 0, country: '—', flag: '—', protocol: 'TCP', state: 'LISTEN', threatScore: 0 },
  { pid: 9012, process: 'unknown.exe', localPort: 54021, remoteIp: '185.220.101.1', remotePort: 9001, country: 'RU', flag: '🇷🇺', protocol: 'TCP', state: 'ESTABLISHED', threatScore: 87 },
  { pid: 3456, process: 'Slack', localPort: 49201, remoteIp: '54.83.79.31', remotePort: 443, country: 'US', flag: '🇺🇸', protocol: 'TCP', state: 'ESTABLISHED', threatScore: 0 },
  { pid: 7890, process: 'curl', localPort: 61234, remoteIp: '91.108.56.172', remotePort: 443, country: 'NL', flag: '🇳🇱', protocol: 'TCP', state: 'ESTABLISHED', threatScore: 30 },
];

function ThreatDot({ score }) {
  if (score === 0) return <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>CLEAN</span>;
  if (score < 40) return <span style={{ color: 'var(--warning)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>{score}</span>;
  return (
    <span style={{ color: 'var(--danger)', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, animation: 'blink 1s infinite' }}>
      ⚠ {score}
    </span>
  );
}

export default function Connections() {
  const [connections, setConnections] = useState(DEMO_CONNECTIONS);
  const [filter, setFilter] = useState('');

  const filtered = connections.filter(c =>
    c.process.toLowerCase().includes(filter.toLowerCase()) ||
    c.remoteIp.includes(filter) ||
    c.country.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div style={styles.root} className="animate-fade-in">
      <div style={styles.header}>
        <div>
          <h2 style={styles.pageTitle}>LIVE CONNECTIONS</h2>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
            ACTIVE NETWORK CONNECTIONS — UPDATED EVERY 30s
          </p>
        </div>
        <input
          style={styles.search} placeholder="FILTER BY PROCESS / IP / COUNTRY"
          value={filter} onChange={e => setFilter(e.target.value)}
        />
      </div>

      <div style={styles.tableWrap}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.theadRow}>
              {['THREAT', 'PROCESS', 'PID', 'LOCAL PORT', 'REMOTE IP', 'REMOTE PORT', 'COUNTRY', 'PROTO', 'STATE'].map(h => (
                <th key={h} style={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((c, i) => (
              <tr key={i} style={{
                ...styles.tr,
                background: c.threatScore > 70 ? 'rgba(255,51,51,0.04)' : c.threatScore > 30 ? 'rgba(255,184,0,0.03)' : undefined
              }}>
                <td style={styles.td}><ThreatDot score={c.threatScore} /></td>
                <td style={{ ...styles.td, fontWeight: 600, color: c.threatScore > 70 ? 'var(--danger)' : 'var(--text-primary)' }}>{c.process}</td>
                <td style={{ ...styles.td, ...styles.mono }}>{c.pid}</td>
                <td style={{ ...styles.td, ...styles.mono }}>{c.localPort}</td>
                <td style={{ ...styles.td, ...styles.mono, color: c.threatScore > 0 ? 'var(--warning)' : 'var(--text-secondary)' }}>{c.remoteIp}</td>
                <td style={{ ...styles.td, ...styles.mono }}>{c.remotePort || '—'}</td>
                <td style={styles.td}>{c.flag} {c.country}</td>
                <td style={{ ...styles.td, ...styles.mono }}>{c.protocol}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.statePill,
                    color: c.state === 'ESTABLISHED' ? 'var(--accent)' : 'var(--text-muted)',
                    borderColor: c.state === 'ESTABLISHED' ? 'var(--border)' : 'transparent'
                  }}>{c.state}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={styles.empty}>NO CONNECTIONS MATCH FILTER</div>
        )}
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 20 },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em' },
  search: {
    background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    padding: '8px 12px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 12,
    outline: 'none', width: 320
  },
  tableWrap: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  theadRow: { background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' },
  th: { padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em', fontWeight: 700, whiteSpace: 'nowrap' },
  tr: { borderBottom: '1px solid rgba(0,255,136,0.04)', transition: 'background 0.1s' },
  td: { padding: '10px 16px', fontSize: 13 },
  mono: { fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' },
  statePill: { fontFamily: 'var(--font-mono)', fontSize: 10, border: '1px solid', borderRadius: 3, padding: '2px 6px' },
  empty: { padding: '32px', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }
};
