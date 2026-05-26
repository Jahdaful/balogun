import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

const NAV = [
  { to: '/', label: 'DASHBOARD' },
  { to: '/connections', label: 'CONNECTIONS' },
  { to: '/processes', label: 'PROCESSES' },
  { to: '/scan', label: 'FILE VAULT' },
  { to: '/incidents', label: 'INCIDENTS' },
  { to: '/alerts', label: 'ALERTS' },
  { to: '/settings', label: 'SETTINGS' }
];

export default function DesktopLayout({ children }) {
  const [threatCount, setThreatCount] = useState(0);
  const [status, setStatus] = useState('green');
  const isMac = window.balogunAPI?.platform === 'darwin';

  useEffect(() => {
    if (!window.balogunAPI) return;
    const unsub = window.balogunAPI.onAgentEvent(event => {
      if (event.type === 'THREAT_POSTED') {
        const sev = event.threat?.severity;
        setThreatCount(c => c + 1);
        if (sev === 'CRITICAL') setStatus('red');
        else if (sev === 'HIGH' && status !== 'red') setStatus('amber');
        window.balogunAPI.sendThreatUpdate({ status, count: threatCount + 1 });
        if (['HIGH', 'CRITICAL'].includes(sev)) {
          window.balogunAPI.showNotification({
            title: `BALOGUN [${sev}]`,
            body: event.threat?.title || 'Threat detected'
          });
        }
      }
    });
    return unsub;
  }, [status, threatCount]);

  return (
    <div style={styles.root}>
      {/* Traffic-light safe drag region on Mac */}
      {isMac && <div style={styles.macTitlebar} />}
      <div style={{ ...styles.body, paddingTop: isMac ? 28 : 0 }}>
        <nav style={styles.sidebar}>
          <div style={styles.logoArea}>
            <div style={{ color: 'var(--accent)', fontSize: 28 }}>⬡</div>
            <div>
              <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 14, color: 'var(--accent)' }}>BALOGUN</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.15em' }}>DESKTOP AGENT</div>
            </div>
          </div>
          <div style={styles.statusChip}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: status === 'green' ? 'var(--accent)' : status === 'amber' ? 'var(--warning)' : 'var(--danger)', animation: 'pulse-green 2s infinite' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-secondary)' }}>
              {threatCount > 0 ? `${threatCount} THREAT${threatCount > 1 ? 'S' : ''}` : 'SECURE'}
            </span>
          </div>
          <div style={styles.navList}>
            {NAV.map(item => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}
                style={({ isActive }) => ({
                  ...styles.navItem,
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent-dim)' : 'transparent',
                  borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent'
                })}>
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
        <main style={styles.main}>{children}</main>
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-base)', userSelect: 'none' },
  macTitlebar: { height: 28, background: 'var(--bg-surface)', WebkitAppRegion: 'drag', flexShrink: 0 },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  sidebar: { width: 190, background: 'var(--bg-surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  logoArea: { display: 'flex', alignItems: 'center', gap: 10, padding: '20px 16px 12px', borderBottom: '1px solid var(--border)' },
  statusChip: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', borderBottom: '1px solid var(--border)' },
  navList: { paddingTop: 8, flex: 1 },
  navItem: { display: 'block', padding: '9px 16px', fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600, letterSpacing: '0.07em', textDecoration: 'none', transition: 'all 0.15s' },
  main: { flex: 1, overflow: 'auto', padding: 24 }
};
