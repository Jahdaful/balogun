import * as vscode from 'vscode';
import { BalogunStatusBar } from './statusBar';
import { BalogunWebviewPanel } from './webviewPanel';
import { SecretScanner } from './secretScanner';
import { DependencyScanner } from './dependencyScanner';
import { ThreatPoller } from './threatPoller';

export function activate(context: vscode.ExtensionContext): void {
    const statusBar        = new BalogunStatusBar(context);
    const threatPoller     = new ThreatPoller(context, statusBar);
    const secretScanner    = new SecretScanner(context);
    const dependencyScanner = new DependencyScanner(context);

    context.subscriptions.push(
        vscode.commands.registerCommand('balogun.openDashboard', () => {
            BalogunWebviewPanel.createOrShow(context.extensionUri);
        }),

        vscode.commands.registerCommand('balogun.scanThisFile', async (uri?: vscode.Uri) => {
            const target = uri ?? vscode.window.activeTextEditor?.document.uri;
            if (!target) {
                vscode.window.showWarningMessage('BALOGUN: Open a file or right-click one to scan it.');
                return;
            }
            await secretScanner.scanFile(target);
        }),

        vscode.commands.registerCommand('balogun.scanDependencies', async () => {
            await dependencyScanner.scan();
        }),

        vscode.commands.registerCommand('balogun.checkThreatStatus', async () => {
            await threatPoller.checkNow();
        }),

        // Scan on save
        vscode.workspace.onDidSaveTextDocument(async (doc) => {
            await secretScanner.scanFile(doc.uri);
        })
    );

    statusBar.start();
    threatPoller.start();
}

export function deactivate(): void {
    // VS Code disposes subscriptions automatically
}
