'use strict';
const fs = require('node:fs');
const path = require('node:path');

/** Les lignes « - ... » des notes de version, en texte simple. GitHub les envoie en HTML. */
function news(notes) {
  const text = String(typeof notes === 'string' ? notes : '').replace(/<li>/gi, '\n- ').replace(/<[^>]*>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  return text.split(/\r?\n/).map((l) => /^\s*[-*]\s+(.+)$/.exec(l)?.[1].trim().slice(0, 140)).filter(Boolean).slice(0, 5);
}
/** Mises à jour : on prévient, on télécharge seulement si la personne clique. `notify` reçoit {status,version,percent}. */
function createUpdater(notify) {
  const { app } = require('electron');
  const enabled = app.isPackaged && fs.existsSync(path.join(process.resourcesPath, 'app-update.yml'));
  let state = { status: enabled ? 'none' : 'off' }, wanted = false;
  const set = (s) => { state = { ...state, ...s }; notify(state); };
  if (!enabled) return { state: () => state, check: async () => state, install() {} };
  const { autoUpdater } = require('electron-updater');
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (i) => set({ status: 'available', version: i.version, news: news(i.releaseNotes) }));
  autoUpdater.on('update-not-available', () => set({ status: 'none' }));
  autoUpdater.on('download-progress', (p) => set({ status: 'downloading', percent: Math.round(p.percent) }));
  autoUpdater.on('update-downloaded', () => { set({ status: 'ready' }); setTimeout(() => autoUpdater.quitAndInstall(true, true), 600); });
  // Une vérification qui échoue (pas d'internet) reste discrète ; un téléchargement demandé, non.
  autoUpdater.on('error', (e) => { console.error(e.message); set({ status: wanted ? 'failed' : state.status === 'available' ? 'available' : 'none' }); wanted = false; });
  const check = async () => {
    if (['downloading', 'ready'].includes(state.status)) return state;
    try { await autoUpdater.checkForUpdates(); return state; } catch { return { ...state, unreachable: true }; }
  };
  setTimeout(check, 3000);
  setInterval(check, 6 * 3600 * 1000);
  return { state: () => state, check, install() { wanted = true; set({ status: 'downloading', percent: 0 }); autoUpdater.downloadUpdate().catch(() => {}); } };
}
module.exports = { createUpdater, news };
