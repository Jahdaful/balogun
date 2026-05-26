import React, { useState } from 'react';
import { scan } from '../api/client';

function ResultCard({ result, type }) {
  if (!result) return null;
  const { threatLevel } = result;
  const color = { clean: 'var(--accent)', 'low-risk': 'var(--warning)', suspicious: 'var(--warning)', malicious: 'var(--danger)' }[threatLevel] || 'var(--text-primary)';
  const badgeClass = { clean: 'badge-clean', 'low-risk': 'badge-medium', suspicious: 'badge-high', malicious: 'badge-critical' }[threatLevel] || 'badge-low';

  return (
    <div style={{ ...styles.resultCard, border: `1px solid ${color}40` }}>
      <div style={styles.resultHeader}>
        <span className={`badge ${badgeClass}`}>{(threatLevel || 'unknown').toUpperCase()}</span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
          {result.malicious} malicious / {result.suspicious} suspicious / {result.total} engines
        </span>
      </div>
      <div style={styles.resultDetails}>
        {type === 'url' && <Detail label="URL" value={result.url} />}
        {type === 'ip' && <>
          <Detail label="IP" value={result.ip} />
          <Detail label="COUNTRY" value={result.country} />
          <Detail label="ASN" value={result.asOwner} />
          <Detail label="REPUTATION" value={result.reputation} />
        </>}
        {type === 'file' && <>
          <Detail label="FILE" value={result.name} />
          <Detail label="TYPE" value={result.type} />
          <Detail label="SIZE" value={result.size ? `${result.size} bytes` : 'Unknown'} />
        </>}
      </div>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.1em', minWidth: 80 }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-secondary)', wordBreak: 'break-all' }}>{value ?? '—'}</span>
    </div>
  );
}

function ScanPanel({ type, label, placeholder, onScan }) {
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async () => {
    if (!value.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await onScan(value.trim());
      setResult(res);
    } catch (err) {
      setError(err.error || 'Scan failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.panel}>
      <h3 style={styles.panelTitle}>{label}</h3>
      <div style={styles.inputRow}>
        <input
          style={styles.input} value={value} onChange={e => setValue(e.target.value)}
          placeholder={placeholder} onKeyDown={e => e.key === 'Enter' && handleScan()}
        />
        <button style={styles.scanBtn} onClick={handleScan} disabled={loading || !value.trim()}>
          {loading ? 'SCANNING...' : 'SCAN'}
        </button>
      </div>
      {error && <div style={styles.error}>{error}</div>}
      {result && <ResultCard result={result} type={type} />}
    </div>
  );
}

export default function ScanPage() {
  return (
    <div style={styles.root} className="animate-fade-in">
      <div>
        <h2 style={styles.pageTitle}>FILE VAULT & SCANNER</h2>
        <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          REPUTATION CHECKS VIA VIRUSTOTAL — REQUIRES API KEY IN BACKEND
        </p>
      </div>
      <div style={styles.grid}>
        <ScanPanel type="url" label="SCAN URL" placeholder="https://suspicious-domain.com" onScan={url => scan.url(url)} />
        <ScanPanel type="ip" label="SCAN IP ADDRESS" placeholder="192.168.1.1" onScan={ip => scan.ip(ip)} />
        <ScanPanel type="file" label="FILE HASH LOOKUP" placeholder="SHA-256 hash (64 hex chars)" onScan={hash => scan.file(hash)} />
      </div>
    </div>
  );
}

const styles = {
  root: { display: 'flex', flexDirection: 'column', gap: 24 },
  pageTitle: { fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em', marginBottom: 4 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 },
  panel: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 },
  panelTitle: { fontFamily: 'var(--font-mono)', fontSize: 12, fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.1em' },
  inputRow: { display: 'flex', gap: 10 },
  input: {
    flex: 1, background: 'var(--bg-elevated)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', padding: '9px 12px', color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)', fontSize: 12, outline: 'none'
  },
  scanBtn: {
    background: 'var(--accent)', color: '#0a0d0f', border: 'none',
    borderRadius: 'var(--radius)', padding: '0 18px', fontFamily: 'var(--font-mono)',
    fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap'
  },
  error: {
    background: 'var(--danger-dim)', border: '1px solid var(--danger)',
    borderRadius: 'var(--radius)', padding: '8px 12px',
    color: 'var(--danger)', fontFamily: 'var(--font-mono)', fontSize: 12
  },
  resultCard: { background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 },
  resultHeader: { display: 'flex', alignItems: 'center', gap: 12 },
  resultDetails: { display: 'flex', flexDirection: 'column', gap: 6 }
};
