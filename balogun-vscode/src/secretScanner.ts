import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';
import { apiRequest } from './api';

interface SecretPattern {
    name: string;
    pattern: RegExp;
    severity: 'HIGH' | 'CRITICAL';
}

const PATTERNS: SecretPattern[] = [
    { name: 'AWS Access Key ID',       pattern: /AKIA[0-9A-Z]{16}/g,                                                        severity: 'CRITICAL' },
    { name: 'AWS Secret Access Key',   pattern: /(?:aws[_-]?secret[_-]?(?:access[_-]?)?key)\s*[=:]\s*["']?[A-Za-z0-9/+=]{40}["']?/gi, severity: 'CRITICAL' },
    { name: 'GitHub Personal Token',   pattern: /ghp_[A-Za-z0-9]{36}/g,                                                      severity: 'CRITICAL' },
    { name: 'GitHub OAuth Token',      pattern: /gho_[A-Za-z0-9]{36}/g,                                                      severity: 'CRITICAL' },
    { name: 'GitHub Actions Token',    pattern: /ghs_[A-Za-z0-9]{36}/g,                                                      severity: 'CRITICAL' },
    { name: 'Google API Key',          pattern: /AIza[0-9A-Za-z_\-]{35}/g,                                                   severity: 'CRITICAL' },
    { name: 'Stripe Live Secret Key',  pattern: /sk_live_[0-9a-zA-Z]{24,}/g,                                                 severity: 'CRITICAL' },
    { name: 'Stripe Test Secret Key',  pattern: /sk_test_[0-9a-zA-Z]{24,}/g,                                                 severity: 'HIGH' },
    { name: 'Sendgrid API Key',        pattern: /SG\.[A-Za-z0-9_\-]{22}\.[A-Za-z0-9_\-]{43}/g,                              severity: 'CRITICAL' },
    { name: 'Twilio Auth Token',       pattern: /SK[0-9a-fA-F]{32}/g,                                                        severity: 'HIGH' },
    { name: 'Slack Token',             pattern: /xox[baprs]-[A-Za-z0-9\-]{10,}/g,                                            severity: 'HIGH' },
    { name: 'Slack Webhook',           pattern: /https:\/\/hooks\.slack\.com\/services\/T[A-Za-z0-9_]+\/B[A-Za-z0-9_]+\/[A-Za-z0-9_]+/g, severity: 'HIGH' },
    { name: 'PEM Private Key',         pattern: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY(?:\s+BLOCK)?-----/g, severity: 'CRITICAL' },
    { name: 'JWT Token',               pattern: /eyJ[A-Za-z0-9\-_]+\.eyJ[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+/g,               severity: 'HIGH' },
    { name: 'Generic API Key',         pattern: /(?:api[_-]?key|api[_-]?token|x-api-key)\s*[=:]\s*["']?[A-Za-z0-9_\-]{20,}["']?/gi, severity: 'HIGH' },
    { name: 'Generic Secret',          pattern: /(?:^|[^a-z])secret[_-]?(?:key)?\s*[=:]\s*["']?[A-Za-z0-9_\-+/]{16,}["']?/gim, severity: 'HIGH' },
    { name: 'Hardcoded Password',      pattern: /(?:password|passwd|pwd)\s*[=:]\s*["'][^"'\s]{8,}["']/gi,                    severity: 'HIGH' },
    { name: 'Database Connection URL', pattern: /(?:mongodb|postgres|mysql|redis|amqp):\/\/[^:]+:[^@\s]+@[^\s'"]+/gi,        severity: 'CRITICAL' },
];

const SKIP_EXTENSIONS = new Set([
    '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp',
    '.woff', '.woff2', '.ttf', '.eot', '.otf',
    '.zip', '.tar', '.gz', '.rar', '.7z',
    '.exe', '.dll', '.so', '.dylib',
    '.lock', '.bin', '.map'
]);

const SKIP_DIRS = new Set([
    'node_modules', '.git', 'dist', 'build', 'out', '.next',
    '__pycache__', '.venv', 'vendor', 'coverage', '.nyc_output'
]);

interface Finding {
    name: string;
    severity: 'HIGH' | 'CRITICAL';
    line: number;
    col: number;
    preview: string;
}

export class SecretScanner {
    private readonly diagnostics: vscode.DiagnosticCollection;

    constructor(context: vscode.ExtensionContext) {
        this.diagnostics = vscode.languages.createDiagnosticCollection('balogun-secrets');
        context.subscriptions.push(this.diagnostics);
    }

    async scanFile(uri: vscode.Uri): Promise<void> {
        const ext = path.extname(uri.fsPath).toLowerCase();
        if (SKIP_EXTENSIONS.has(ext)) return;

        const normalized = uri.fsPath.replace(/\\/g, '/');
        for (const dir of SKIP_DIRS) {
            if (normalized.includes(`/${dir}/`)) return;
        }

        let content: string;
        try {
            content = fs.readFileSync(uri.fsPath, { encoding: 'utf-8' });
        } catch {
            return;
        }

        const lines = content.split('\n');
        const findings: Finding[] = [];
        const diagList: vscode.Diagnostic[] = [];

        for (const { name, pattern, severity } of PATTERNS) {
            // Clone the regex so lastIndex resets per-file
            const re = new RegExp(pattern.source, pattern.flags.replace(/[^gimsuy]/g, '') + (pattern.flags.includes('g') ? '' : 'g'));

            for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
                re.lastIndex = 0;
                const line = lines[lineIdx];
                let m: RegExpExecArray | null;

                while ((m = re.exec(line)) !== null) {
                    const col = m.index;
                    const preview = m[0].length > 20 ? `${m[0].slice(0, 17)}...` : m[0];

                    findings.push({ name, severity, line: lineIdx, col, preview });

                    const range = new vscode.Range(lineIdx, col, lineIdx, col + m[0].length);
                    const diag = new vscode.Diagnostic(
                        range,
                        `[BALOGUN] Potential ${name} detected — remove before committing`,
                        severity === 'CRITICAL'
                            ? vscode.DiagnosticSeverity.Error
                            : vscode.DiagnosticSeverity.Warning
                    );
                    diag.source = 'BALOGUN Secret Scanner';
                    diagList.push(diag);
                }
            }
        }

        this.diagnostics.set(uri, diagList);

        if (findings.length === 0) return;

        const fileName = path.basename(uri.fsPath);
        const criticalCount = findings.filter(f => f.severity === 'CRITICAL').length;
        const highCount = findings.filter(f => f.severity === 'HIGH').length;

        const action = await vscode.window.showWarningMessage(
            `BALOGUN: ${findings.length} secret(s) in ${fileName} — ${criticalCount} CRITICAL, ${highCount} HIGH`,
            'View Problems',
            'Dismiss'
        );
        if (action === 'View Problems') {
            await vscode.commands.executeCommand('workbench.action.problems.focus');
        }

        // Report to backend asynchronously — fire and forget
        const hash = crypto.createHash('sha256').update(content).digest('hex');
        void apiRequest('POST', '/api/threats', {
            type: 'SECRET_DETECTED',
            severity: criticalCount > 0 ? 'CRITICAL' : 'HIGH',
            title: `Secret detected in ${fileName}`,
            detail: findings.slice(0, 5).map(f => `${f.name} at line ${f.line + 1}`).join('; '),
            source: 'vscode-secret-scanner',
            filePath: uri.fsPath,
            platform: process.platform
        }).catch(() => {});
    }
}
