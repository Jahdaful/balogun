export const C = {
  bgBase: '#0a0d0f',
  bgSurface: '#0f1417',
  bgElevated: '#141a1f',
  bgCard: '#111518',
  accent: '#00ff88',
  accentDim: 'rgba(0,255,136,0.12)',
  warning: '#ffb800',
  warningDim: 'rgba(255,184,0,0.12)',
  danger: '#ff3333',
  dangerDim: 'rgba(255,51,51,0.12)',
  textPrimary: '#e8f0e9',
  textSecondary: '#7a9080',
  textMuted: '#4a5a50',
  border: 'rgba(0,255,136,0.12)',
  borderHover: 'rgba(0,255,136,0.35)'
};

export function severityColor(severity) {
  switch (severity) {
    case 'CRITICAL': return C.danger;
    case 'HIGH': return '#ff6400';
    case 'MEDIUM': return C.warning;
    case 'LOW': return '#0096ff';
    default: return C.textMuted;
  }
}
