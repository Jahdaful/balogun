import * as vscode from 'vscode';
import * as child_process from 'child_process';
import * as path from 'path';
import * as fs from 'fs';

interface NpmVuln {
    name: string;
    severity: string;
    range: string;
    fixAvailable: boolean | { name: string; version: string; isSemVerMajor: boolean };
}

interface AuditMetadataVulns {
    critical?: number;
    high?: number;
    moderate?: number;
    low?: number;
    info?: number;
}

export class DependencyScanner {
    constructor(private readonly context: vscode.ExtensionContext) {}

    async scan(): Promise<void> {
        const folder = vscode.workspace.workspaceFolders?.[0];
        if (!folder) {
            vscode.window.showErrorMessage('BALOGUN: No workspace folder open.');
            return;
        }

        const pkgPath = path.join(folder.uri.fsPath, 'package.json');
        if (!fs.existsSync(pkgPath)) {
            vscode.window.showWarningMessage('BALOGUN: No package.json found at workspace root — nothing to scan.');
            return;
        }

        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'BALOGUN: Running npm audit...',
                cancellable: false
            },
            () => this.runAudit(folder.uri.fsPath)
        );
    }

    private runAudit(cwd: string): Promise<void> {
        return new Promise((resolve) => {
            child_process.exec('npm audit --json', { cwd }, (_err, stdout) => {
                this.parseAndReport(stdout, cwd);
                resolve();
            });
        });
    }

    private parseAndReport(output: string, cwd: string): void {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let data: any;
        try {
            data = JSON.parse(output);
        } catch {
            vscode.window.showErrorMessage('BALOGUN: Could not parse npm audit output. Make sure npm is installed.');
            return;
        }

        const vulns: NpmVuln[] = [];

        // npm v7+ uses data.vulnerabilities
        if (data.vulnerabilities && typeof data.vulnerabilities === 'object') {
            for (const [name, v] of Object.entries(data.vulnerabilities as Record<string, Record<string, unknown>>)) {
                vulns.push({
                    name,
                    severity: String(v['severity'] ?? 'unknown'),
                    range: String(v['range'] ?? '*'),
                    fixAvailable: v['fixAvailable'] as boolean | { name: string; version: string; isSemVerMajor: boolean }
                });
            }
        }

        const metaVulns: AuditMetadataVulns = data?.metadata?.vulnerabilities ?? {};
        const total = (metaVulns.critical ?? 0) + (metaVulns.high ?? 0) +
                      (metaVulns.moderate ?? 0) + (metaVulns.low ?? 0) +
                      (metaVulns.info ?? 0);

        if (total === 0 && vulns.length === 0) {
            vscode.window.showInformationMessage('BALOGUN: No known vulnerabilities found. Dependencies are clean.');
            return;
        }

        const count = vulns.length || total;
        const critical = vulns.filter(v => v.severity === 'critical').length || (metaVulns.critical ?? 0);
        const high     = vulns.filter(v => v.severity === 'high').length     || (metaVulns.high ?? 0);
        const moderate = vulns.filter(v => v.severity === 'moderate').length || (metaVulns.moderate ?? 0);
        const low      = vulns.filter(v => v.severity === 'low').length      || (metaVulns.low ?? 0);

        const summary = `BALOGUN Dependency Scan: ${count} vuln${count !== 1 ? 's' : ''} — ${critical} critical, ${high} high, ${moderate} moderate, ${low} low`;

        const channel = vscode.window.createOutputChannel('BALOGUN Dependency Scan');
        channel.clear();
        channel.appendLine('╔══════════════════════════════════════════════════╗');
        channel.appendLine('║     BALOGUN — Dependency Vulnerability Report    ║');
        channel.appendLine('╚══════════════════════════════════════════════════╝');
        channel.appendLine(`Workspace : ${cwd}`);
        channel.appendLine(`Scanned   : ${new Date().toLocaleString()}`);
        channel.appendLine('');
        channel.appendLine(`Total     : ${count}`);
        channel.appendLine(`Critical  : ${critical}`);
        channel.appendLine(`High      : ${high}`);
        channel.appendLine(`Moderate  : ${moderate}`);
        channel.appendLine(`Low       : ${low}`);
        channel.appendLine('');

        if (vulns.length > 0) {
            channel.appendLine('Affected packages:');
            for (const v of vulns) {
                const fixNote = v.fixAvailable === true
                    ? '  ✓ fix available'
                    : typeof v.fixAvailable === 'object' && v.fixAvailable
                        ? `  ✓ fix: ${v.fixAvailable.name}@${v.fixAvailable.version}`
                        : '  ✗ no fix available';
                channel.appendLine(`  [${v.severity.toUpperCase().padEnd(8)}] ${v.name} (${v.range})${fixNote}`);
            }
        }

        channel.appendLine('');
        channel.appendLine('Run "npm audit fix" to auto-remediate compatible issues.');
        channel.show(true);

        const showFn = (critical > 0 || high > 0)
            ? vscode.window.showErrorMessage.bind(vscode.window)
            : vscode.window.showWarningMessage.bind(vscode.window);

        showFn(summary, 'Run npm audit fix', 'View Report').then(async (action) => {
            if (action === 'Run npm audit fix') {
                const terminal = vscode.window.createTerminal({ name: 'BALOGUN: audit fix', cwd });
                terminal.show();
                terminal.sendText('npm audit fix');
            } else if (action === 'View Report') {
                channel.show();
            }
        });
    }
}
