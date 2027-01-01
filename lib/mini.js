'use strict';
/** Petit lecteur flottant, toujours au-dessus des autres fenêtres. N'existe que quand il est affiché : masqué, il ne consomme rien. */
const path = require('node:path');
const WIDTH = 348, HEIGHT = 124, GAP = 14;

/** Place de départ : celle choisie par la personne si elle est encore entièrement sur un écran, sinon en bas à droite. */
function place(saved, areas, main) {
  if (saved && Number.isInteger(saved.x) && Number.isInteger(saved.y) && areas.some((a) => saved.x >= a.x - 20 && saved.y >= a.y - 20 && saved.x + WIDTH <= a.x + a.width + 20 && saved.y + HEIGHT <= a.y + a.height + 20)) return { x: saved.x, y: saved.y };
  return { x: main.x + main.width - WIDTH - GAP, y: main.y + main.height - HEIGHT - GAP };
}
/** `read`/`write` : place mémorisée ; `changed(ouvert)` ; `act(commande)`. */
function createMini({ read, write, changed, act }) {
  const { BrowserWindow, ipcMain, screen } = require('electron');
  let win = null, last = null, timer;
  const where = () => place(read(), screen.getAllDisplays().map((d) => d.workArea), screen.getPrimaryDisplay().workArea);
  const remember = () => { clearTimeout(timer); if (win) { const { x, y } = win.getBounds(); write({ x, y }); } };
  const back = () => { if (win) { const p = where(); win.setPosition(p.x, p.y); } };
  function show() {
    if (win) return;
    win = new BrowserWindow({
      ...where(), width: WIDTH, height: HEIGHT, show: false, frame: false, transparent: true, hasShadow: false, resizable: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true, title: 'Platine, petit lecteur',
      webPreferences: { preload: path.join(__dirname, 'mini-preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
    });
    const w = win;
    w.setAlwaysOnTop(true, 'screen-saver');
    w.on('move', () => { clearTimeout(timer); timer = setTimeout(remember, 400); });
    w.on('close', remember);
    w.on('closed', () => { clearTimeout(timer); if (win === w) win = null; changed(false); });
    w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    w.webContents.on('will-navigate', (e) => e.preventDefault());
    // Affiché sans prendre le clavier : on ne coupe ni une partie ni une phrase en cours.
    w.webContents.once('did-finish-load', () => { if (w.isDestroyed()) return; if (last) w.webContents.send('mini-state', last); w.showInactive(); });
    w.loadURL('platine://app/mini.html');
    changed(true);
  }
  const hide = () => { win?.close(); };
  ipcMain.on('mini-do', (e, what) => { if (win && e.sender === win.webContents) { if (what === 'hide') hide(); else act(what); } });
  for (const n of ['display-removed', 'display-metrics-changed']) screen.on(n, back);
  return { show, hide, isOpen: () => !!win, tell(state) { last = state; if (win && !win.webContents.isLoading()) win.webContents.send('mini-state', state); } };
}
module.exports = { createMini, place, WIDTH, HEIGHT };
