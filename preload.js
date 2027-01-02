'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const on = (channel) => (fn) => ipcRenderer.on(channel, (_e, data) => fn(data));
contextBridge.exposeInMainWorld('platine', {
  start: () => ipcRenderer.invoke('start'),
  unlock: (key) => ipcRenderer.invoke('unlock', key),
  makeKey: (code) => ipcRenderer.invoke('make-key', code),
  copy: (text) => ipcRenderer.send('copy', text),
  rescan: () => ipcRenderer.invoke('rescan'),
  addFolder: () => ipcRenderer.invoke('add-folder'),
  removeFolder: (f) => ipcRenderer.invoke('remove-folder', f),
  reveal: (id) => ipcRenderer.invoke('reveal', id),
  soundcloud: (link) => ipcRenderer.invoke('soundcloud', link),
  open: (kind, value) => ipcRenderer.send('open', kind, value),
  checkUpdate: () => ipcRenderer.invoke('check-update'),
  installUpdate: () => ipcRenderer.send('install-update'),
  showMini: (on) => ipcRenderer.invoke('mini', on), tellMini: (s) => ipcRenderer.send('mini-state', s), onMini: on('mini'), onRemote: on('remote'), tellPlaying: (on) => ipcRenderer.send('playing', on),
  onUpdate: on('update'), onVisible: on('visible'),
  chooseImage: () => ipcRenderer.invoke('choose-image'),
  setFrame: (f) => ipcRenderer.send('frame', f),
  save: (s) => ipcRenderer.send('save', s),
  saveNow: (s) => ipcRenderer.sendSync('save-now', s),
  onScan: on('scan'), onLibrary: on('library'), onProblem: on('problem'),
});
