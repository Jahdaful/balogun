import React, { useState } from 'react';

export default function Setup({ onComplete }) {
  const [apiUrl, setApiUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSetup = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      if (window.balogunAPI) {
        await window.balogunAPI.setConfig({ apiUrl, token: data.token, email });
      }
      onComplete();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.card}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, color: 'var(--accent)' }}>⬡</div>
          <h1 style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent)', fontSize: 24, letterSpacing: '0.1em' }}>BALOGUN</h1>
          <p style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 10, marginTop: 4, letterSpacing: '0.15em' }}>DESKTOP AGENT SETUP</p>
        </div>
        <form onSubmit={handleSetup} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="BACKEND API URL" value={apiUrl} onChange={setApiUrl} placeholder="https://your-balogun-backend.vercel.app" />
          <Field label="OPERATOR EMAIL" value={email} onChange={setEmail} placeholder="operator@domain.com" type="email" />
          <Field label="PASSWORD" value={password} onChange={setPassword} placeholder="••••••••" type="password" />
          {error && <div style={{ background: 'var(--danger-dim)', border: '1px solid var(--danger)', borderRadius: 4, padding: '8px 12px', color: 'var(--danger)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>{error}</div>}
          <button type="submit" disabled={loading} style={{ background: 'var(--accent)', color: '#0a0d0f', border: 'none', borderRadius: 4, padding: '12px 0', fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, cursor: 'pointer', marginTop: 8 }}>
            {loading ? 'CONNECTING...' : 'CONNECT & LAUNCH AGENT'}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.12em' }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 4, padding: '10px 12px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 13, outline: 'none' }} />
    </div>
  );
}

const styles = {
  root: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)' },
  card: { width: 400, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: 40 }
};
