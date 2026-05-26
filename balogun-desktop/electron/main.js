const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, shell, Notification } = require('electron');
const path = require('path');
const Store = require('electron-store');

const store = new Store();
const isDev = process.env.NODE_ENV === 'development';

let mainWindow = null;
let tray = null;

// Import monitoring agent (runs in main process)
const { startAgent, stopAgent } = require('./agent');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0a0d0f',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    icon: path.join(__dirname, '../assets/icon.png')
  });

  const url = isDev ? 'http://localhost:5174' : `file://${path.join(__dirname, '../dist/index.html')}`;
  mainWindow.loadURL(url);

  mainWindow.on('close', e => {
    if (process.platform === 'darwin') {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

function createTray() {
  // Use a simple 16x16 tray icon (nativeImage from buffer)
  const icon = nativeImage.createFromDataURL(getTrayIconDataURL('green'));
  tray = new Tray(icon);
  tray.setToolTip('BALOGUN — Threat Monitor');
  updateTrayMenu('green', 0);

  tray.on('click', () => {
    if (mainWindow) {
      mainWindow.isVisible() ? mainWindow.focus() : mainWindow.show();
    } else {
      createWindow();
    }
  });
}

function updateTrayMenu(status, threatCount) {
  const statusLabel = { green: '● SECURE', amber: '● THREATS DETECTED', red: '● CRITICAL THREAT' }[status] || '● UNKNOWN';
  const menu = Menu.buildFromTemplate([
    { label: 'BALOGUN', enabled: false },
    { type: 'separator' },
    { label: statusLabel, enabled: false },
    { label: `Active Threats: ${threatCount}`, enabled: false },
    { type: 'separator' },
    { label: 'Open Dashboard', click: () => { mainWindow ? mainWindow.show() : createWindow(); } },
    { type: 'separator' },
    { label: 'Quit BALOGUN', click: () => { app.quit(); } }
  ]);
  tray.setContextMenu(menu);

  const iconColor = threatCount > 0 ? (status === 'red' ? 'red' : 'amber') : 'green';
  tray.setImage(nativeImage.createFromDataURL(getTrayIconDataURL(iconColor)));
}

// Generate a simple colored circle as tray icon
function getTrayIconDataURL(color) {
  const colors = { green: '#00ff88', amber: '#ffb800', red: '#ff3333' };
  const hex = colors[color] || '#00ff88';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><circle cx="8" cy="8" r="7" fill="${hex}"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

// IPC handlers for renderer -> main communication
ipcMain.handle('get-config', () => ({
  apiUrl: store.get('apiUrl', ''),
  jahdaUrl: store.get('jahdaUrl', 'https://jahda-os-client.vercel.app'),
  token: store.get('token', ''),
  pollInterval: store.get('pollInterval', 30000)
}));

ipcMain.handle('set-config', (_, config) => {
  Object.entries(config).forEach(([k, v]) => store.set(k, v));
  return true;
});

ipcMain.handle('get-connections', () => {
  const { getConnections } = require('./agent');
  return getConnections();
});

ipcMain.handle('get-processes', () => {
  const { getProcesses } = require('./agent');
  return getProcesses();
});

ipcMain.on('threat-update', (_, { status, count }) => {
  updateTrayMenu(status, count);
});

ipcMain.on('show-notification', (_, { title, body }) => {
  if (Notification.isSupported()) {
    new Notification({ title, body, icon: path.join(__dirname, '../assets/icon.png') }).show();
  }
});

app.whenReady().then(() => {
  createWindow();
  createTray();

  const config = {
    apiUrl: store.get('apiUrl', ''),
    token: store.get('token', ''),
    pollInterval: store.get('pollInterval', 30000)
  };
  if (config.apiUrl && config.token) {
    startAgent(config, (event) => {
      if (mainWindow) mainWindow.webContents.send('agent-event', event);
    });
  }
});

app.on('activate', () => {
  if (!mainWindow) createWindow();
  else mainWindow.show();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  stopAgent();
});
