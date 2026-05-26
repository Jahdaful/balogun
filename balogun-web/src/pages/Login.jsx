import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, password);
      navigate('/');
    } catch (err) {
      setError(err.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.scanLine} />
      <div style={styles.card}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>â¬¡</div>
          <h1 style={styles.title}>BALOGUN</h1>
          <p style={styles.subtitle}>THREAT INTELLIGENCE SUITE</p>
        </div>

        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(mode === 'login' ? styles.tabActive : {}) }} onClick={() => setMode('login')}>LOGIN</button>
          <button style={{ ...styles.tab, ...(mode === 'register' ? styles.tabActive : {}) }} onClick={() => setMode('register')}>REGISTER</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>EMAIL ADDRESS</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              style={styles.input} placeholder="operator@domain.com"
              required autoComplete="email"
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>PASSWORD</label>
            <input
              type="password" value={password} onChange={e => setPassword(e.target.value)}
              style={styles.input} placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
              required autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" style={styles.submitBtn} disabled={loading}>
            {loading ? 'AUTHENTICATING...' : mode === 'login' ? 'ENTER COMMAND CENTER' : 'CREATE OPERATOR ACCOUNT'}
          </button>
        </form>

        <p style={styles.footerText}>
          BALOGUN v1.0 â€” Integrated with{' '}
          <a href="https://jahda-os-client.vercel.app" target="_blank" rel="noopener noreferrer">Jahda OS</a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: '100vh', background: 'var(--bg-base)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    position: 'relative', overflow: 'hidden'
  },
  scanLine: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
    background: 'linear-gradient(90deg, transparent, var(--accent), transparent)',
    animation: 'scan-line 4s linear infinite', opacity: 0.3
  },
  card: {
    width: 400, background: 'var(--bg-card)',
    border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
    padding: 40, position: 'relative',
    boxShadow: '0 0 40px rgba(0,255,136,0.05)'
  },
  logo: { textAlign: 'center', marginBottom: 32 },
  logoIcon: { fontSize: 48, color: 'var(--accent)', lineHeight: 1, marginBottom: 8 },
  title: { fontFamily: 'var(--font-mono)', fontSize: 28, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em' },
  subtitle: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.2em', marginTop: 4 },
  tabs: { display: 'flex', marginBottom: 24, border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' },
  tab: {
    flex: 1, padding: '8px 0', background: 'none', border: 'none',
    color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12,
    fontWeight: 700, letterSpacing: '0.08em', cursor: 'pointer'
  },
  tabActive: { background: 'var(--accent-dim)', color: 'var(--accent)' },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.15em' },
  input: {
    background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '10px 12px',
    color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 13,
    outline: 'none', transition: 'border-color 0.15s'
  },
  error: {
    background: 'var(--danger-dim)', border: '1px solid var(--danger)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--danger)', fontFamily: 'var(--font-mono)', fontSize: 12
  },
  submitBtn: {
    background: 'var(--accent)', color: '#0a0d0f', border: 'none',
    borderRadius: 'var(--radius)', padding: '12px 0',
    fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700,
    letterSpacing: '0.08em', cursor: 'pointer', marginTop: 8,
    transition: 'opacity 0.15s'
  },
  footerText: { textAlign: 'center', marginTop: 24, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }
};

