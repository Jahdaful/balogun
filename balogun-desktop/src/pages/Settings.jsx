import React, { useState, useEffect } from 'react';

export default function Settings({ onReconfigure }) {
  const [config, setConfig] = useState({ apiUrl: '', jahdaUrl: '', pollInterval: 30000 });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (window.balogunAPI) {
      window.balogunAPI.getConfig().then(cfg => setConfig(c => ({ ...c, ...cfg })));
    }
  }, []);

  const handleSave = async e => {
    e.preventDefault();
    if (window.balogunAPI) await window.balogunAPI.setConfig(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={styles.root} className="animate-fade-in">
      <div>
        <h2 style={styles.pageTitle}>SETTINGS</h2>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>DESKTOP AGENT CONFIGURATION</p>
      </div>
      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 560 }}>
        <Section title="CONNECTION">
          <Field label="BACKEND API URL" value={config.apiUrl || ''} onChange={v => setConfig(c => ({ ...c, apiUrl: v }))} placeholder="https://your-balogun-backend.vercel.app" />
          <Field label="JAHDA OS WEBHOOK URL" value={config.jahdaUrl || ''} onChange={v => setConfig(c => ({ ...c, jahdaUrl: v }))} placeholder="https://jahda-os-client.vercel.app" />
        </Section>
        <Section title="AGENT">
          <Field label="POLL INTERVAL (ms)" value={String(config.pollInterval || 30000)} onChange={v => setConfig(c => ({ ...c, pollInterval: parseInt(v) || 30000 }))} placeholder="30000" type="number" />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>Minimum recommended: 10000ms. Lower values increase CPU usage.</p>
        </Section>
        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" style={styles.saveBtn}>{saved ? '✓ SAVED' : 'SAVE CONFIGURATION'}</button>
          <button type="button" style={styles.resetBtn} onClick={onReconfigure}>RE-AUTHENTICATE</button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h3 style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.12em' }}>{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4, padding: '9px 12px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none' }} />
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 24 },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', marginBottom: 4 },
  saveBtn: { background: 'var(--accent)', color: '#0a0d0f', border: 'none', borderRadius: 4, padding: '10px 24px', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, cursor: 'pointer' },
  resetBtn: { background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 4, padding: '10px 24px', fontFamily: 'var(--font-mono)', fontSize: 12, cursor: 'pointer' }
};
