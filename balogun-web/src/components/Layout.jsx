import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useAlerts } from '../hooks/useThreats.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'DASHBOARD', icon: 'â¬¡' },
  { to: '/connections', label: 'CONNECTIONS', icon: 'â¬¡' },
  { to: '/processes', label: 'PROCESSES', icon: 'â¬¡' },
  { to: '/scan', label: 'FILE VAULT', icon: 'â¬¡' },
  { to: '/incidents', label: 'INCIDENTS', icon: 'â¬¡' },
  { to: '/alerts', label: 'ALERTS', icon: 'â¬¡' },
  { to: '/settings', label: 'SETTINGS', icon: 'â¬¡' }
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { unread } = useAlerts();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(true);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={styles.root}>
      {/* Top bar */}
      <header style={styles.topbar}>
        <div style={styles.topbarLeft}>
          <button style={styles.menuBtn} onClick={() => setNavOpen(v => !v)}>â˜°</button>
          <span style={styles.logo}>
            <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 18 }}>BALOGUN</span>
            <span style={{ color: 'var(--text-muted)', fontSize: 11, marginLeft: 8 }}>THREAT INTELLIGENCE</span>
          </span>
        </div>
        <div style={styles.topbarRight}>
          <StatusIndicator />
          {unread > 0 && (
            <NavLink to="/alerts" style={styles.alertBadge}>{unread} ALERT{unread > 1 ? 'S' : ''}</NavLink>
          )}
          <span style={{ color: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>{user?.email}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>LOGOUT</button>
        </div>
      </header>

      <div style={styles.body}>
        {/* Sidebar */}
        <nav style={{ ...styles.sidebar, width: navOpen ? 200 : 0, overflow: 'hidden' }}>
          <div style={styles.sidebarInner}>
            {NAV_ITEMS.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                style={({ isActive }) => ({
                  ...styles.navItem,
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--accent-dim)' : 'transparent',
                  borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent'
                })}
              >
                <span style={{ fontSize: 10, marginRight: 8 }}>{item.icon}</span>
                {item.label}
                {item.to === '/alerts' && unread > 0 && (
                  <span style={styles.navBadge}>{unread}</span>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Main content */}
        <main style={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}

function StatusIndicator() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{
        width: 8, height: 8, borderRadius: '50%',
        background: 'var(--accent)',
        animation: 'pulse-green 2s infinite'
      }} />
      <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>LIVE</span>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--bg-base)' },
  topbar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0 16px', height: 48, background: 'var(--bg-surface)',
    borderBottom: '1px solid var(--border)', flexShrink: 0
  },
  topbarLeft: { display: 'flex', alignItems: 'center', gap: 12 },
  topbarRight: { display: 'flex', alignItems: 'center', gap: 16 },
  logo: { display: 'flex', alignItems: 'baseline', gap: 4 },
  menuBtn: {
    background: 'none', border: 'none', color: 'var(--text-secondary)',
    cursor: 'pointer', fontSize: 18, padding: '4px 6px'
  },
  alertBadge: {
    background: 'var(--danger-dim)', color: 'var(--danger)',
    border: '1px solid var(--danger)', borderRadius: 3,
    padding: '2px 8px', fontSize: 11, fontFamily: 'var(--font-mono)',
    fontWeight: 700, animation: 'blink 1.5s infinite'
  },
  logoutBtn: {
    background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)',
    cursor: 'pointer', borderRadius: 3, padding: '4px 10px', fontSize: 11,
    fontFamily: 'var(--font-mono)'
  },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  sidebar: {
    background: 'var(--bg-surface)', borderRight: '1px solid var(--border)',
    transition: 'width 0.2s ease', flexShrink: 0
  },
  sidebarInner: { width: 200, paddingTop: 12 },
  navItem: {
    display: 'flex', alignItems: 'center', padding: '10px 16px',
    fontSize: 11, fontFamily: 'var(--font-mono)', fontWeight: 600,
    letterSpacing: '0.06em', transition: 'all 0.15s ease', textDecoration: 'none'
  },
  navBadge: {
    marginLeft: 'auto', background: 'var(--danger)', color: '#fff',
    borderRadius: 10, padding: '1px 6px', fontSize: 10, fontWeight: 700
  },
  main: { flex: 1, overflow: 'auto', padding: 24 }
};

