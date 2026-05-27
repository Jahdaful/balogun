import * as vscode from 'vscode';
import { apiRequest } from './api';

interface ScoreResponse {
    score: number;
    userId: string;
}

export class BalogunStatusBar {
    private readonly item: vscode.StatusBarItem;
    private intervalId?: ReturnType<typeof setInterval>;

    constructor(context: vscode.ExtensionContext) {
        this.item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this.item.command = 'balogun.checkThreatStatus';
        this.item.text = '$(shield) BALOGUN';
        this.item.tooltip = 'BALOGUN Security — click to check status';
        this.item.show();
        context.subscriptions.push(this.item);
    }

    start(): void {
        void this.poll();
        this.intervalId = setInterval(() => { void this.poll(); }, 60_000);
    }

    async poll(): Promise<void> {
        try {
            const { score } = await apiRequest<ScoreResponse>('GET', '/api/threats/score');
            this.updateFromScore(score);
        } catch {
            this.item.text = '$(shield) BALOGUN';
            this.item.backgroundColor = undefined;
            this.item.tooltip = 'BALOGUN: backend unreachable — check balogun.apiUrl setting';
        }
    }

    updateFromScore(score: number): void {
        if (score >= 80) {
            this.item.text = '🟢 SECURE';
            this.item.backgroundColor = undefined;
            this.item.tooltip = `BALOGUN: Score ${score}/100 — All clear`;
        } else if (score >= 50) {
            this.item.text = '🟡 WARNING';
            this.item.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
            this.item.tooltip = `BALOGUN: Score ${score}/100 — Threats detected`;
        } else {
            this.item.text = '🔴 THREAT';
            this.item.backgroundColor = new vscode.ThemeColor('statusBarItem.errorBackground');
            this.item.tooltip = `BALOGUN: Score ${score}/100 — Critical threats active!`;
        }
    }

    dispose(): void {
        if (this.intervalId !== undefined) {
            clearInterval(this.intervalId);
        }
        this.item.dispose();
    }
}
