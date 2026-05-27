import * as http from 'http';
import * as https from 'https';
import * as vscode from 'vscode';

function getConfig(): { apiUrl: string; apiToken: string } {
    const cfg = vscode.workspace.getConfiguration('balogun');
    return {
        apiUrl: cfg.get<string>('apiUrl', 'http://localhost:3001'),
        apiToken: cfg.get<string>('apiToken', '')
    };
}

export async function apiRequest<T>(method: string, path: string, body?: unknown): Promise<T> {
    return new Promise((resolve, reject) => {
        const { apiUrl, apiToken } = getConfig();

        let parsedUrl: URL;
        try {
            parsedUrl = new URL(apiUrl.replace(/\/$/, '') + path);
        } catch {
            reject(new Error(`Invalid API URL: ${apiUrl}`));
            return;
        }

        const isHttps = parsedUrl.protocol === 'https:';
        const lib = isHttps ? https : http;
        const bodyStr = body !== undefined ? JSON.stringify(body) : undefined;

        const options: http.RequestOptions = {
            hostname: parsedUrl.hostname,
            port: parsedUrl.port || (isHttps ? 443 : 80),
            path: parsedUrl.pathname + parsedUrl.search,
            method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiToken}`,
                ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr).toString() } : {})
            }
        };

        const req = lib.request(options, (res) => {
            let data = '';
            res.on('data', (chunk: Buffer) => { data += chunk.toString(); });
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (res.statusCode && res.statusCode >= 400) {
                        reject(new Error(parsed.error || `HTTP ${res.statusCode}`));
                    } else {
                        resolve(parsed as T);
                    }
                } catch {
                    reject(new Error(`Invalid JSON response from backend`));
                }
            });
        });

        req.on('error', (err: Error) => reject(new Error(`Network error: ${err.message}`)));
        req.setTimeout(10000, () => {
            req.destroy();
            reject(new Error('Request timed out after 10s'));
        });

        if (bodyStr) {
            req.write(bodyStr);
        }
        req.end();
    });
}
