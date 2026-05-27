import * as vscode from 'vscode';
import { apiRequest } from './api';

interface Threat {
    id: string;
    type: string;
    severity: string;
    title: string;
    detail: string;
    timestamp: string;
    acknowledged: boolean;
}

interface Alert {
    id: string;
    severity: string;
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
}

interface ThreatsResponse {
    threats: Threat[];
    total: number;
    score: number;
}

interface AlertsResponse {
    alerts: Alert[];
    count: number;
    unread: number;
}

function escHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function relTime(ts: string): string {
    try {
        const diff = Date.now() - new Date(ts).getTime();
        if (diff < 60_000)    return 'just now';
        if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
        if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
        return new Date(ts).toLocaleDateString();
    } catch { return ts; }
}

function nonce(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    return Array.from({ length: 32 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

export class BalogunWebviewPanel {
    public static currentPanel: BalogunWebviewPanel | undefined;

    private readonly panel: vscode.WebviewPanel;
    private readonly disposables: vscode.Disposable[] = [];
    private refreshTimer?: ReturnType<typeof setInterval>;

    public static createOrShow(extensionUri: vscode.Uri): void {
        const column = vscode.window.activeTextEditor?.viewColumn ?? vscode.ViewColumn.One;

        if (BalogunWebviewPanel.currentPanel) {
            BalogunWebviewPanel.currentPanel.panel.reveal(column);
            return;
        }

        const panel = vscode.window.createWebviewPanel(
            'balogunDashboard',
            'BALOGUN — Command Center',
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [extensionUri]
            }
        );

        BalogunWebviewPanel.currentPanel = new BalogunWebviewPanel(panel);
    }

    private constructor(panel: vscode.WebviewPanel) {
        this.panel = panel;
        this.panel.webview.html = this.loadingHtml();

        this.panel.onDidDispose(() => this.dispose(), null, this.disposables);

        this.panel.webview.onDidReceiveMessage(async (msg: { command: string; id?: string }) => {
            switch (msg.command) {
                case 'refresh':
                    await this.refresh();
                    break;
                case 'acknowledgeThreat':
                    if (msg.id) {
                        try {
                            await apiRequest('PATCH', `/api/threats/${msg.id}/acknowledge`, {});
                            await this.refresh();
                        } catch (err) {
                            vscode.window.showErrorMessage(`BALOGUN: ${err instanceof Error ? err.message : String(err)}`);
                        }
                    }
                    break;
                case 'markAlertRead':
                    if (msg.id) {
                        void apiRequest('PATCH', `/api/alerts/${msg.id}/read`, {}).catch(() => {});
                        await this.refresh();
                    }
                    break;
                case 'scanDeps':
                    await vscode.commands.executeCommand('balogun.scanDependencies');
                    break;
                case 'scanFile':
                    await vscode.commands.executeCommand('balogun.scanThisFile');
                    break;
                case 'openSettings':
                    await vscode.commands.executeCommand('workbench.action.openSettings', 'balogun');
                    break;
            }
        }, null, this.disposables);

        void this.refresh();
        this.refreshTimer = setInterval(() => { void this.refresh(); }, 60_000);
    }

    private async refresh(): Promise<void> {
        try {
            const [threatsRes, alertsRes] = await Promise.all([
                apiRequest<ThreatsResponse>('GET', '/api/threats?limit=10'),
                apiRequest<AlertsResponse>('GET', '/api/alerts')
            ]);
            this.panel.webview.html = this.dashboardHtml(threatsRes, alertsRes);
        } catch (err) {
            this.panel.webview.html = this.errorHtml(err instanceof Error ? err.message : String(err));
        }
    }

    private loadingHtml(): string {
        const n = nonce();
        return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${n}';">
<style>
body{background:var(--vscode-editor-background,#1e1e1e);color:var(--vscode-foreground,#d4d4d4);font-family:var(--vscode-font-family,monospace);display:flex;align-items:center;justify-content:center;height:100vh;margin:0}
.c{text-align:center}
.s{width:40px;height:40px;border:3px solid #333;border-top:3px solid #00c853;border-radius:50%;animation:spin 0.9s linear infinite;margin:0 auto 16px}
@keyframes spin{to{transform:rotate(360deg)}}
p{color:#858585;font-size:13px}
</style></head>
<body><div class="c"><div class="s"></div><p>Connecting to BALOGUN backend...</p></div></body></html>`;
    }

    private errorHtml(error: string): string {
        const n = nonce();
        return `<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${n}';">
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--vscode-editor-background,#1e1e1e);color:var(--vscode-foreground,#d4d4d4);font-family:var(--vscode-font-family,'Segoe UI',sans-serif);font-size:13px;padding:24px}
.box{background:#2d1a1a;border:1px solid #f44747;border-radius:6px;padding:20px;max-width:560px}
h2{color:#f44747;font-size:15px;margin-bottom:10px}
p{margin:6px 0;line-height:1.5}
code{background:#252526;padding:1px 5px;border-radius:3px;font-size:12px;font-family:monospace}
ul{margin:8px 0 0 16px}
li{margin:4px 0}
.btns{display:flex;gap:8px;margin-top:14px}
button{background:var(--vscode-button-background,#0e639c);color:var(--vscode-button-foreground,#fff);border:none;padding:6px 14px;border-radius:3px;cursor:pointer;font-size:12px}
button:hover{background:var(--vscode-button-hoverBackground,#1177bb)}
button.sec{background:transparent;border:1px solid #555;color:var(--vscode-foreground,#d4d4d4)}
button.sec:hover{background:#333}
</style></head>
<body>
<div class="box">
  <h2>⚠ Cannot reach BALOGUN backend</h2>
  <p>Error: <code>${escHtml(error)}</code></p>
  <p>Check your settings:</p>
  <ul>
    <li><code>balogun.apiUrl</code> — backend base URL (default: <code>http://localhost:3001</code>)</li>
    <li><code>balogun.apiToken</code> — JWT token from <code>/api/auth/login</code></li>
  </ul>
  <div class="btns">
    <button onclick="postMsg('openSettings')">⚙ Open Settings</button>
    <button class="sec" onclick="postMsg('refresh')">↺ Retry</button>
  </div>
</div>
<script nonce="${n}">
const vscode=acquireVsCodeApi();
function postMsg(cmd){vscode.postMessage({command:cmd});}
</script>
</body></html>`;
    }

    private dashboardHtml(t: ThreatsResponse, a: AlertsResponse): string {
        const n = nonce();
        const score = t.score ?? 100;
        const statusEmoji = score >= 80 ? '🟢' : score >= 50 ? '🟡' : '🔴';
        const statusLabel = score >= 80 ? 'SECURE' : score >= 50 ? 'WARNING' : 'THREAT';
        const cardBg     = score >= 80 ? '#0d2b1a' : score >= 50 ? '#2b200a' : '#2b0d0d';
        const cardBorder = score >= 80 ? '#00c853' : score >= 50 ? '#ffc107' : '#f44747';
        const scoreColor = cardBorder;

        const unackThreats = t.threats.filter(x => !x.acknowledged).length;

        const threatsHtml = t.threats.length === 0
            ? '<div class="empty">No threats recorded yet.</div>'
            : t.threats.map(th => `
<div class="item${th.acknowledged ? ' dim' : ''}">
  <div class="row">
    <span class="sev ${th.severity.toLowerCase()}">${escHtml(th.severity)}</span>
    <span class="ititle">${escHtml(th.title)}</span>
    <span class="itime">${relTime(th.timestamp)}</span>
  </div>
  ${th.detail ? `<div class="idetail">${escHtml(th.detail)}</div>` : ''}
  ${!th.acknowledged
        ? `<button class="sbtn" onclick="postMsg('acknowledgeThreat','${escHtml(th.id)}')">Acknowledge</button>`
        : '<span class="ack-ok">✓ Acknowledged</span>'}
</div>`).join('');

        const alertsHtml = a.alerts.length === 0
            ? '<div class="empty">No alerts.</div>'
            : a.alerts.map(al => `
<div class="item${al.read ? ' dim' : ' unread'}">
  <div class="row">
    <span class="sev ${al.severity.toLowerCase()}">${escHtml(al.severity)}</span>
    <span class="ititle">${escHtml(al.title)}</span>
    <span class="itime">${relTime(al.timestamp)}</span>
  </div>
  ${al.message ? `<div class="idetail">${escHtml(al.message)}</div>` : ''}
  ${!al.read ? `<button class="sbtn" onclick="postMsg('markAlertRead','${escHtml(al.id)}')">Mark Read</button>` : ''}
</div>`).join('');

        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${n}';">
<title>BALOGUN Command Center</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--vscode-editor-background,#1e1e1e);color:var(--vscode-foreground,#d4d4d4);font-family:var(--vscode-font-family,'Segoe UI',sans-serif);font-size:13px;padding:14px;min-height:100vh}
header{display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid var(--vscode-panel-border,#333);margin-bottom:14px}
.brand{font-size:15px;font-weight:700;letter-spacing:1.5px;color:var(--vscode-textLink-foreground,#4fc1ff)}
.sub{font-size:10px;color:#858585;margin-top:1px}
.rbtn{background:var(--vscode-button-background,#0e639c);color:var(--vscode-button-foreground,#fff);border:none;padding:4px 11px;border-radius:3px;cursor:pointer;font-size:11px}
.rbtn:hover{background:var(--vscode-button-hoverBackground,#1177bb)}

/* Status card */
.card{background:${cardBg};border:1px solid ${cardBorder};border-radius:7px;padding:14px 16px;margin-bottom:14px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.status-main{font-size:18px;font-weight:700}
.score-num{font-size:26px;font-weight:900;color:${scoreColor};line-height:1}
.score-lbl{font-size:10px;color:#858585}
.stats{display:flex;gap:7px;margin-left:auto}
.stat{text-align:center;background:rgba(255,255,255,0.05);border-radius:5px;padding:7px 11px;min-width:52px}
.stat-v{font-size:17px;font-weight:700}
.stat-l{font-size:10px;color:#858585}

/* Action buttons */
.actions{display:flex;gap:7px;margin-bottom:14px}
.abtn{flex:1;background:rgba(255,255,255,0.04);color:var(--vscode-foreground,#d4d4d4);border:1px solid #3a3a3a;padding:7px 6px;border-radius:4px;cursor:pointer;font-size:11px;text-align:center}
.abtn:hover{background:rgba(255,255,255,0.09);border-color:#555}

/* Sections */
.sec{margin-bottom:14px}
.sec-hdr{font-size:10px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#858585;padding:6px 0 5px;border-bottom:1px solid #2a2a2a;margin-bottom:7px;display:flex;justify-content:space-between;align-items:center}
.badge{background:#f44747;color:#fff;border-radius:10px;padding:1px 6px;font-size:9px;font-weight:700}
.badge.ok{background:#00c853}

/* Items */
.item{padding:7px 9px;border-radius:4px;margin-bottom:4px;border-left:3px solid #3a3a3a;background:rgba(255,255,255,0.025)}
.item.unread{border-left-color:#ffc107;background:rgba(255,193,7,0.05)}
.item.dim{opacity:0.55}
.row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ititle{flex:1;font-size:12px}
.itime{font-size:10px;color:#858585}
.idetail{font-size:11px;color:#6e6e6e;margin-top:4px;line-height:1.4}
.sev{font-size:9px;font-weight:700;padding:1px 5px;border-radius:3px;letter-spacing:0.4px;white-space:nowrap}
.sev.critical{background:#f44747;color:#fff}
.sev.high{background:#ff8c00;color:#fff}
.sev.medium{background:#ffc107;color:#000}
.sev.low{background:#4caf50;color:#fff}
.sbtn{font-size:10px;padding:2px 8px;border-radius:3px;border:1px solid #454545;background:transparent;color:#c8c8c8;cursor:pointer;margin-top:5px}
.sbtn:hover{background:#2d2d2d}
.ack-ok{font-size:10px;color:#4caf50;margin-top:5px;display:inline-block}
.empty{color:#454545;font-style:italic;padding:7px;font-size:12px}
footer{color:#383838;font-size:10px;text-align:center;margin-top:14px;padding-top:7px;border-top:1px solid #252525}
</style>
</head>
<body>

<header>
  <div>
    <div class="brand">⚔ BALOGUN</div>
    <div class="sub">Command Center — Threat Detection Suite</div>
  </div>
  <button class="rbtn" onclick="postMsg('refresh')">↺ Refresh</button>
</header>

<div class="card">
  <div>
    <div class="status-main">${statusEmoji} ${statusLabel}</div>
    <div class="score-lbl">Security Status</div>
  </div>
  <div>
    <div class="score-num">${score}</div>
    <div class="score-lbl">/ 100</div>
  </div>
  <div class="stats">
    <div class="stat"><div class="stat-v">${t.total}</div><div class="stat-l">Threats</div></div>
    <div class="stat"><div class="stat-v">${a.unread}</div><div class="stat-l">Unread</div></div>
    <div class="stat"><div class="stat-v">${a.count}</div><div class="stat-l">Alerts</div></div>
  </div>
</div>

<div class="actions">
  <button class="abtn" onclick="postMsg('scanDeps')">📦 Scan Deps</button>
  <button class="abtn" onclick="postMsg('scanFile')">🔍 Scan File</button>
  <button class="abtn" onclick="postMsg('openSettings')">⚙ Settings</button>
</div>

<div class="sec">
  <div class="sec-hdr">
    Recent Threats
    <span class="badge${unackThreats === 0 ? ' ok' : ''}">${unackThreats}</span>
  </div>
  ${threatsHtml}
</div>

<div class="sec">
  <div class="sec-hdr">
    Alerts
    <span class="badge${a.unread === 0 ? ' ok' : ''}">${a.unread}</span>
  </div>
  ${alertsHtml}
</div>

<footer>Updated ${new Date().toLocaleTimeString()} · auto-refreshes every 60s</footer>

<script nonce="${n}">
const vscode = acquireVsCodeApi();
function postMsg(command, id) {
  vscode.postMessage(id ? { command, id } : { command });
}
</script>
</body>
</html>`;
    }

    dispose(): void {
        BalogunWebviewPanel.currentPanel = undefined;
        if (this.refreshTimer !== undefined) {
            clearInterval(this.refreshTimer);
        }
        this.panel.dispose();
        for (const d of this.disposables) { d.dispose(); }
    }
}
