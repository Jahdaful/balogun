/**
 * BALOGUN Monitoring Agent — runs in Electron main process
 * Polls system state every 30s, posts threats to backend
 */

const { execFile, exec } = require('child_process');
const path = require('path');
const os = require('os');
const axios = require('axios');
let chokidar;
try { chokidar = require('chokidar'); } catch { chokidar = null; }

let pollTimer = null;
let fsWatcher = null;
let lastConnections = [];
let lastProcesses = [];
let eventCallback = null;
let agentConfig = {};

const SENSITIVE_DIRS = {
  darwin: [
    path.join(os.homedir(), 'Documents'),
    path.join(os.homedir(), 'Desktop'),
    '/etc'
  ],
  win32: [
    path.join(os.homedir(), 'Documents'),
    path.join(os.homedir(), 'Desktop'),
    'C:\\Windows\\System32'
  ],
  linux: [
    path.join(os.homedir(), 'Documents'),
    '/etc',
    '/usr/bin'
  ]
};

// Known suspicious process name patterns
const SUSPICIOUS_NAMES = [
  /miner/i, /coin/i, /xmr/i, /cryptonight/i,
  /nc\.exe/i, /netcat/i, /ncat/i, /mimikatz/i,
  /backdoor/i, /rat\d*\.exe/i, /keylog/i
];

// Known malicious ports
const SUSPICIOUS_PORTS = [4444, 1337, 9001, 9030, 6667, 31337];

function startAgent(config, onEvent) {
  agentConfig = config;
  eventCallback = onEvent;

  pollTimer = setInterval(runPoll, config.pollInterval || 30000);
  runPoll(); // immediate first run

  startFsWatch();
}

function stopAgent() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  if (fsWatcher) { fsWatcher.close(); fsWatcher = null; }
}

async function runPoll() {
  try {
    lastConnections = await fetchConnections();
    lastProcesses = await fetchProcesses();

    const threats = [];
    threats.push(...analyzeConnections(lastConnections));
    threats.push(...analyzeProcesses(lastProcesses));

    for (const threat of threats) {
      await postThreat(threat);
    }
  } catch (err) {
    console.error('[BALOGUN AGENT] Poll error:', err.message);
  }
}

function fetchConnections() {
  return new Promise(resolve => {
    const platform = process.platform;
    if (platform === 'darwin' || platform === 'linux') {
      exec('netstat -tunaep 2>/dev/null || netstat -tuna 2>/dev/null', (err, stdout) => {
        resolve(parseNetstatUnix(stdout || ''));
      });
    } else {
      exec('netstat -ano', { shell: 'cmd.exe' }, (err, stdout) => {
        resolve(parseNetstatWin(stdout || ''));
      });
    }
  });
}

function parseNetstatUnix(output) {
  const lines = output.split('\n').slice(2);
  const conns = [];
  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 5) continue;
    const [proto, , , localAddr, foreignAddr, state] = parts;
    if (!foreignAddr || foreignAddr === '0.0.0.0:*') continue;
    const [remoteIp, remotePort] = foreignAddr.split(':');
    const [, localPort] = localAddr.split(':');
    conns.push({ protocol: proto?.toUpperCase(), localPort: parseInt(localPort) || 0, remoteIp: remoteIp || '', remotePort: parseInt(remotePort) || 0, state: state || 'UNKNOWN', process: parts[6] || 'unknown' });
  }
  return conns;
}

function parseNetstatWin(output) {
  const lines = output.split('\n').slice(4);
  const conns = [];
  for (const line of lines) {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 4) continue;
    const [proto, localAddr, foreignAddr, state, pid] = parts;
    if (!foreignAddr || foreignAddr === '0.0.0.0:0') continue;
    const lastColon = foreignAddr.lastIndexOf(':');
    const remoteIp = foreignAddr.substring(0, lastColon);
    const remotePort = parseInt(foreignAddr.substring(lastColon + 1)) || 0;
    const localColon = localAddr.lastIndexOf(':');
    const localPort = parseInt(localAddr.substring(localColon + 1)) || 0;
    conns.push({ protocol: proto?.toUpperCase(), localPort, remoteIp: remoteIp || '', remotePort, state: state || 'UNKNOWN', pid: parseInt(pid) || 0 });
  }
  return conns;
}

function fetchProcesses() {
  return new Promise(resolve => {
    if (process.platform === 'darwin') {
      exec('ps aux', (err, stdout) => resolve(parsePsAux(stdout || '')));
    } else if (process.platform === 'linux') {
      exec('ps aux', (err, stdout) => resolve(parsePsAux(stdout || '')));
    } else {
      exec('tasklist /FO CSV /NH', { shell: 'cmd.exe' }, (err, stdout) => resolve(parseTasklist(stdout || '')));
    }
  });
}

function parsePsAux(output) {
  const lines = output.split('\n').slice(1);
  return lines.map(line => {
    const parts = line.trim().split(/\s+/);
    if (parts.length < 11) return null;
    return {
      user: parts[0], pid: parseInt(parts[1]), cpu: parseFloat(parts[2]), mem: parseFloat(parts[3]),
      name: parts.slice(10).join(' ').split('/').pop() || 'unknown',
      path: parts.slice(10).join(' ')
    };
  }).filter(Boolean);
}

function parseTasklist(output) {
  return output.split('\n').map(line => {
    const match = line.match(/"([^"]+)","(\d+)","[^"]*","[^"]*","([^"]+)"/);
    if (!match) return null;
    return { name: match[1], pid: parseInt(match[2]), mem: parseInt(match[3].replace(/[^0-9]/g, '')) / 1024, cpu: 0, path: match[1] };
  }).filter(Boolean);
}

function analyzeConnections(conns) {
  const threats = [];
  for (const conn of conns) {
    if (SUSPICIOUS_PORTS.includes(conn.remotePort)) {
      threats.push({
        type: 'SUSPICIOUS_CONNECTION',
        severity: 'HIGH',
        title: `Suspicious outbound connection on port ${conn.remotePort}`,
        detail: `Process connecting to ${conn.remoteIp}:${conn.remotePort} — port associated with C2/Tor/IRC`,
        ip: conn.remoteIp,
        source: 'network-monitor',
        platform: process.platform
      });
    }
    // Flag connections to Tor exit range examples (91.108.x.x, 185.220.x.x)
    if (/^(185\.220\.|91\.108\.|194\.165\.)/.test(conn.remoteIp)) {
      threats.push({
        type: 'TOR_CONNECTION',
        severity: 'CRITICAL',
        title: 'Possible Tor network connection detected',
        detail: `Outbound connection to ${conn.remoteIp}:${conn.remotePort} — IP range associated with Tor exit nodes`,
        ip: conn.remoteIp,
        source: 'network-monitor',
        platform: process.platform
      });
    }
  }
  return threats;
}

function analyzeProcesses(procs) {
  const threats = [];
  for (const proc of procs) {
    if (SUSPICIOUS_NAMES.some(rx => rx.test(proc.name))) {
      threats.push({
        type: 'SUSPICIOUS_PROCESS',
        severity: 'HIGH',
        title: `Suspicious process detected: ${proc.name}`,
        detail: `Process "${proc.name}" (PID ${proc.pid}) matches known malware name pattern`,
        process: proc.name,
        source: 'process-monitor',
        platform: process.platform
      });
    }
    if (proc.cpu > 90) {
      threats.push({
        type: 'HIGH_CPU_PROCESS',
        severity: 'MEDIUM',
        title: `Abnormally high CPU process: ${proc.name}`,
        detail: `Process "${proc.name}" (PID ${proc.pid}) consuming ${proc.cpu}% CPU — possible crypto-miner or runaway script`,
        process: proc.name,
        source: 'process-monitor',
        platform: process.platform
      });
    }
  }
  return threats;
}

function startFsWatch() {
  if (!chokidar) return;
  const dirs = SENSITIVE_DIRS[process.platform] || [];
  fsWatcher = chokidar.watch(dirs, {
    ignoreInitial: true,
    depth: 1,
    awaitWriteFinish: { stabilityThreshold: 500 }
  });

  const debounceMap = new Map();
  const emit = (eventType, filePath) => {
    const key = filePath;
    if (debounceMap.has(key)) return;
    debounceMap.set(key, setTimeout(() => debounceMap.delete(key), 5000));

    const threat = {
      type: 'FS_CHANGE',
      severity: 'LOW',
      title: `File system change in sensitive directory`,
      detail: `${eventType}: ${filePath}`,
      filePath,
      source: 'fs-monitor',
      platform: process.platform
    };
    postThreat(threat);
  };

  fsWatcher.on('add', p => emit('NEW FILE', p));
  fsWatcher.on('change', p => emit('MODIFIED', p));
  fsWatcher.on('unlink', p => emit('DELETED', p));
}

async function postThreat(threat) {
  if (!agentConfig.apiUrl || !agentConfig.token) return;
  try {
    const res = await axios.post(`${agentConfig.apiUrl}/api/threats`, threat, {
      headers: { Authorization: `Bearer ${agentConfig.token}`, 'Content-Type': 'application/json' },
      timeout: 5000
    });
    if (eventCallback) eventCallback({ type: 'THREAT_POSTED', threat: res.data.threat });
  } catch (err) {
    console.error('[BALOGUN AGENT] Failed to post threat:', err.message);
  }
}

function getConnections() { return lastConnections; }
function getProcesses() { return lastProcesses; }

module.exports = { startAgent, stopAgent, getConnections, getProcesses };
