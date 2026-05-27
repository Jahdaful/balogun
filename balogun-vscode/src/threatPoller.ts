import * as vscode from 'vscode';
import { apiRequest } from './api';
import { BalogunStatusBar } from './statusBar';

interface Alert {
    id: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    title: string;
    message: string;
    timestamp: string;
    read: boolean;
}

interface AlertsResponse {
    alerts: Alert[];
    count: number;
    unread: number;
}

export class ThreatPoller {
    private intervalId?: ReturnType<typeof setInterval>;
    private readonly seenAlertIds = new Set<string>();

    constructor(
        private readonly context: vscode.ExtensionContext,
        private readonly statusBar: BalogunStatusBar
    ) {}

    start(): void {
        void this.poll();
        this.intervalId = setInterval(() => { void this.poll(); }, 60_000);
        this.context.subscriptions.push({ dispose: () => this.stop() });
    }

    stop(): void {
        if (this.intervalId !== undefined) {
            clearInterval(this.intervalId);
        }
    }

    async checkNow(): Promise<void> {
        try {
            const { alerts, unread } = await apiRequest<AlertsResponse>('GET', '/api/alerts?unread=true');

            const critical = alerts.filter(a => a.severity === 'CRITICAL').length;
            const high = alerts.filter(a => a.severity === 'HIGH').length;

            if (unread === 0) {
                vscode.window.showInformationMessage('BALOGUN: No unread alerts — system clear.');
            } else {
                const msg = `BALOGUN: ${unread} unread alert${unread !== 1 ? 's' : ''} — ${critical} CRITICAL, ${high} HIGH`;
                const action = await vscode.window.showWarningMessage(msg, 'Open Dashboard');
                if (action === 'Open Dashboard') {
                    await vscode.commands.executeCommand('balogun.openDashboard');
                }
            }

            await this.statusBar.poll();
        } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            vscode.window.showErrorMessage(`BALOGUN: Failed to reach backend — ${msg}`);
        }
    }

    private async poll(): Promise<void> {
        try {
            const { alerts } = await apiRequest<AlertsResponse>('GET', '/api/alerts?unread=true');

            for (const alert of alerts) {
                if (!['HIGH', 'CRITICAL'].includes(alert.severity)) continue;
                if (this.seenAlertIds.has(alert.id)) continue;

                this.seenAlertIds.add(alert.id);
                const msg = `BALOGUN [${alert.severity}]: ${alert.title}`;

                const showFn = alert.severity === 'CRITICAL'
                    ? vscode.window.showErrorMessage.bind(vscode.window)
                    : vscode.window.showWarningMessage.bind(vscode.window);

                showFn(msg, 'Open Dashboard', 'Dismiss').then(async (action) => {
                    if (action === 'Open Dashboard') {
                        await vscode.commands.executeCommand('balogun.openDashboard');
                    }
                });
            }

            await this.statusBar.poll();
        } catch {
            // Background poll — fail silently
        }
    }
}
