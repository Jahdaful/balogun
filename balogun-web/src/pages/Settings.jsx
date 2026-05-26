import React, { useState } from 'react';

export default function Settings() {
  const [apiUrl, setApiUrl] = useState(localStorage.getItem('balogun_api_url') || '');
  const [jahdaUrl, setJahdaUrl] = useState(localStorage.getItem('balogun_jahda_url') || 'https://jahda-os-client.vercel.app');
  const [vtKey, setVtKey] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = e => {
    e.preventDefault();
    if (apiUrl) localStorage.setItem('balogun_api_url', apiUrl);
    if (jahdaUrl) localStorage.setItem('balogun_jahda_url', jahdaUrl);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={styles.root} className="animate-fade-in">
      <div>
        <h2 style={styles.pageTitle}>SETTINGS</h2>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>OPERATOR CONFIGURATION</p>
      </div>

      <form onSubmit={handleSave} style={styles.form}>
        <Section title="API CONFIGURATION">
          <Field label="BALOGUN BACKEND URL" value={apiUrl} onChange={setApiUrl} placeholder="https://your-backend.vercel.app" />
          <Field label="JAHDA OS WEBHOOK URL" value={jahdaUrl} onChange={setJahdaUrl} placeholder="https://jahda-os-client.vercel.app/api/balogun-alert" />
        </Section>

        <Section title="VIRUSTOTAL INTEGRATION">
          <Field label="VIRUSTOTAL API KEY" value={vtKey} onChange={setVtKey} placeholder="Set in backend .env — not stored here" type="password" />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
            The VirusTotal API key is configured server-side in <code style={{ color: 'var(--accent)' }}>VIRUSTOTAL_API_KEY</code>. This field is informational only.
          </p>
        </Section>

        <Section title="CONNECTED SYSTEMS">
          <div style={styles.statusRow}>
            <span style={styles.statusLabel}>BALOGUN BACKEND</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>● CONNECTED</span>
          </div>
          <div style={styles.statusRow}>
            <span style={styles.statusLabel}>JAHDA OS</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--warning)' }}>● PENDING WEBHOOK CONFIRM</span>
          </div>
          <div style={styles.statusRow}>
            <span style={styles.statusLabel}>DESKTOP AGENT</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>○ NOT RUNNING</span>
          </div>
          <div style={styles.statusRow}>
            <span style={styles.statusLabel}>MOBILE AGENT</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>○ NOT CONNECTED</span>
          </div>
        </Section>

        <div style={styles.buttonRow}>
          <button type="submit" style={styles.saveBtn}>
            {saved ? '✓ SAVED' : 'SAVE CONFIGURATION'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <h3 style={styles.sectionTitle}>{title}</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={styles.fieldLabel}>{label}</label>
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)}
        placeholder={placeholder} style={styles.input}
      />
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640 },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', marginBottom: 4 },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  section: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 },
  sectionTitle: { fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.12em', marginBottom: 4 },
  fieldLabel: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em' },
  input: {
    background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius)',
    padding: '9px 12px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none'
  },
  statusRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)' },
  statusLabel: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-secondary)', letterSpacing: '0.06em' },
  buttonRow: { display: 'flex' },
  saveBtn: {
    background: 'var(--accent)', color: '#0a0d0f', border: 'none', borderRadius: 'var(--radius)',
    padding: '10px 28px', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, cursor: 'pointer'
  }
};
