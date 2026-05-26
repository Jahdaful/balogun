const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('balogunAPI', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (config) => ipcRenderer.invoke('set-config', config),
  getConnections: () => ipcRenderer.invoke('get-connections'),
  getProcesses: () => ipcRenderer.invoke('get-processes'),
  onAgentEvent: (callback) => {
    ipcRenderer.on('agent-event', (_, event) => callback(event));
    return () => ipcRenderer.removeAllListeners('agent-event');
  },
  sendThreatUpdate: (data) => ipcRenderer.send('threat-update', data),
  showNotification: (data) => ipcRenderer.send('show-notification', data),
  platform: process.platform
});
