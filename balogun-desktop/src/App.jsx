import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import DesktopLayout from './components/DesktopLayout';
import Dashboard from './pages/Dashboard';
import Connections from './pages/Connections';
import Processes from './pages/Processes';
import Scan from './pages/Scan';
import Incidents from './pages/Incidents';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import Setup from './pages/Setup';

export default function App() {
  const [configured, setConfigured] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (window.balogunAPI) {
      window.balogunAPI.getConfig().then(cfg => {
        setConfigured(!!(cfg.apiUrl && cfg.token));
        setLoading(false);
      });
    } else {
      // Running in browser dev mode without Electron
      setConfigured(true);
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#0a0d0f' }}>
        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontSize: 14 }}>INITIALIZING BALOGUN...</span>
      </div>
    );
  }

  if (!configured) return <Setup onComplete={() => setConfigured(true)} />;

  return (
    <DesktopLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/connections" element={<Connections />} />
        <Route path="/processes" element={<Processes />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/incidents" element={<Incidents />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/settings" element={<Settings onReconfigure={() => setConfigured(false)} />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </DesktopLayout>
  );
}
