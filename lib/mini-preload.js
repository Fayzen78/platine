'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('mini', {
  onState: (fn) => ipcRenderer.on('mini-state', (_e, s) => fn(s)),
  run: (what) => ipcRenderer.send('mini-do', what),
});
