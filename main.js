'use strict';
const { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, net, protocol, shell } = require('electron');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { scan, saveCover } = require('./lib/library.js');
const { readJson, writeJson } = require('./lib/store.js');
const soundcloud = require('./lib/soundcloud.js');
const { createUpdater } = require('./lib/updater.js');
const { serveFile } = require('./lib/serve.js');

if (process.env.PLATINE_DATA) app.setPath('userData', process.env.PLATINE_DATA);
app.setAppUserModelId('fr.platine.lecteur');
protocol.registerSchemesAsPrivileged([{ scheme: 'platine', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const IMAGE = /^[0-9a-f]{40}\.(jpg|png|webp|gif)$/;
const UI = path.join(__dirname, 'renderer');
let win, library, updater, byId = new Map(), coverDir, thumbDir, imageDir, frame = { color: '#2a1526', symbolColor: '#f9edf3' }, scanning = null, again = false;
const dataFile = (name) => path.join(app.getPath('userData'), name);

const publicLibrary = () => ({
  folders: library.folders,
  unavailable: library.unavailable || [],
  // Le chemin complet reste ici : l'interface n'utilise que l'identifiant.
  tracks: library.tracks.map(({ path: _p, mtime: _m, size: _s, ...t }) => t),
});
const send = (channel, data) => { if (win && !win.isDestroyed()) win.webContents.send(channel, data); };

let shownFolders = [];
function setLibrary(l) { library = l; shownFolders = l.folders.slice(); byId = new Map(l.tracks.map((t) => [t.id, t])); }
/** Une seule analyse à la fois ; une demande pendant l'analyse en relance une ensuite. */
function rescan() {
  if (scanning) { again = true; return scanning; }
  scanning = (async () => {
    do {
      again = false;
      const folders = library.folders.slice();
      let last = 0;
      const { changed, ...res } = await scan({
        folders, known: library.tracks, coverDir,
        onProgress(done, total) { const now = Date.now(); if (now - last > 120) { last = now; send('scan', { done, total }); } },
      });
      if (again) continue;
      // Rien de neuf : on évite de tout réécrire et de tout réafficher.
      if (!changed && String(folders) === String(shownFolders) && String(res.unavailable) === String(library.unavailable || [])) continue;
      setLibrary({ folders, ...res });
      writeJson(dataFile('bibliotheque.json'), library);
      send('library', publicLibrary());
    } while (again);
  })().catch((e) => { console.error(e); send('problem', 'La lecture des dossiers a échoué. Clique sur Actualiser pour réessayer.'); })
    .finally(() => { scanning = null; send('scan', null); });
  return scanning;
}

/** Petite copie d'une pochette : une image de 3000 px affichée en 44 px gaspille la mémoire. */
async function thumbnail(name) {
  const full = path.join(coverDir, name), small = path.join(thumbDir, name + '.jpg');
  if (fs.existsSync(small)) return small;
  const img = nativeImage.createFromPath(full), { width, height } = img.getSize();
  if (!width || Math.min(width, height) <= 400) return full;
  await fs.promises.mkdir(thumbDir, { recursive: true });
  await fs.promises.writeFile(small, img.resize({ ...(width < height ? { width: 360 } : { height: 360 }), quality: 'best' }).toJPEG(88));
  return small;
}
async function handleRequest(request) {
  const url = new URL(request.url);
  const [, kind, name] = decodeURIComponent(url.pathname).split('/');
  if (kind === 'media') {
    const track = byId.get(name);
    return track ? serveFile(track.path, request.headers.get('range')) : new Response('Introuvable', { status: 404 });
  }
  if (kind === 'thumb' && IMAGE.test(name)) return serveFile(await thumbnail(name));
  if (kind === 'cover' && IMAGE.test(name)) return serveFile(path.join(coverDir, name));
  if (kind === 'fond' && IMAGE.test(name)) return serveFile(path.join(imageDir, name));
  if (/^[\w-]+\.(html|css|js|woff2)$/.test(kind) && name === undefined) return serveFile(path.join(UI, kind));
  return new Response('Introuvable', { status: 404 });
}

function saveState(state) {
  if (!state || typeof state !== 'object') return;
  try { writeJson(dataFile('etat.json'), state); } catch (e) { console.error(e); send('problem', 'Tes playlists n’ont pas pu être enregistrées. Vérifie l’espace disque.'); }
}

ipcMain.handle('start', () => ({ version: app.getVersion(), update: updater.state(), library: publicLibrary(), state: readJson(dataFile('etat.json'), {}) }));
ipcMain.handle('rescan', () => rescan());
ipcMain.handle('add-folder', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Choisir un dossier de musique', buttonLabel: 'Ajouter ce dossier',
    defaultPath: app.getPath('music'), properties: ['openDirectory', 'multiSelections'],
  });
  if (r.canceled) return false;
  library.folders = [...new Set([...library.folders, ...r.filePaths])];
  await rescan();
  return true;
});
ipcMain.handle('remove-folder', async (_e, folder) => { library.folders = library.folders.filter((f) => f !== folder); await rescan(); });
ipcMain.handle('reveal', (_e, id) => {
  const t = byId.get(id);
  if (!t || !fs.existsSync(t.path)) return false;
  shell.showItemInFolder(t.path);
  return true;
});
ipcMain.handle('choose-image', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Choisir une image de fond', buttonLabel: 'Utiliser cette image', defaultPath: app.getPath('pictures'),
    properties: ['openFile'], filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif'] }],
  });
  if (r.canceled) return null;
  try {
    // Copiée dans les données de l'appli : le thème survit si l'original est déplacé.
    const bytes = fs.readFileSync(r.filePaths[0]);
    const name = crypto.createHash('sha1').update(bytes).digest('hex') + path.extname(r.filePaths[0]).toLowerCase().replace('.jpeg', '.jpg');
    if (!IMAGE.test(name)) throw new Error('format');
    fs.mkdirSync(imageDir, { recursive: true });
    fs.writeFileSync(path.join(imageDir, name), bytes);
    return name;
  } catch (e) { console.error(e); send('problem', 'Cette image n’a pas pu être ouverte.'); return null; }
});
/** Adresse vers laquelle un lien court redirige. net.fetch ne la donne pas (res.url reste vide). */
function expandLink(url) {
  return new Promise((done, fail) => {
    const req = net.request({ url, redirect: 'manual', credentials: 'omit' });
    const timer = setTimeout(() => { fail(new Error('délai dépassé')); req.abort(); }, 15000);
    const end = (value) => { clearTimeout(timer); done(value); req.abort(); };
    req.on('redirect', (_status, _method, target) => end(target));
    req.on('response', () => end(null));
    req.on('error', (e) => { clearTimeout(timer); fail(e); });
    req.end();
  });
}
ipcMain.handle('soundcloud', async (_e, link) => {
  try {
    const { image, ...item } = await soundcloud.resolve(link, (u, o) => net.fetch(u, o), expandLink);
    item.cover = null;
    if (image) {
      try {
        const res = await net.fetch(image, { signal: AbortSignal.timeout(15000), credentials: 'omit' });
        const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }[res.headers.get('content-type')?.split(';')[0]];
        fs.mkdirSync(coverDir, { recursive: true });
        if (res.ok && ext) item.cover = await saveCover(Buffer.from(await res.arrayBuffer()), ext, coverDir);
      } catch { /* la pochette est facultative */ }
    }
    return { item };
  } catch (e) {
    if (!(e instanceof soundcloud.SoundCloudError)) console.error(e);
    if (e.search) return { error: e.message, search: e.search };
    return { error: e instanceof soundcloud.SoundCloudError ? e.message : 'Ce lien n’a pas pu être ajouté.' };
  }
});
const SITES = { soundcloud: 'https://soundcloud.com', bandcamp: 'https://bandcamp.com', qobuz: 'https://www.qobuz.com', jamendo: 'https://www.jamendo.com', fma: 'https://freemusicarchive.org' };
ipcMain.on('open', (_e, kind, value) => {
  if (kind === 'site' && Object.hasOwn(SITES, value)) shell.openExternal(SITES[value]);
  if (kind === 'search') shell.openExternal(`https://soundcloud.com/search?q=${encodeURIComponent(String(value).slice(0, 200))}`);
  if (kind === 'link' && /^https:\/\/soundcloud\.com\/[^\s]*$/.test(value)) shell.openExternal(value);
});
ipcMain.handle('check-update', () => updater.check());
ipcMain.on('install-update', () => updater.install());
ipcMain.on('frame', (_e, f) => {
  if (!f || ![f.color, f.symbolColor].every((c) => /^#[0-9a-f]{6}$/i.test(c))) return;
  frame = { color: f.color, symbolColor: f.symbolColor };
  try { win.setTitleBarOverlay({ ...frame, color: f.image ? '#00000000' : f.color, height: 44 }); } catch { /* boutons de fenêtre du système */ }
});
ipcMain.on('save', (_e, state) => saveState(state));
ipcMain.on('save-now', (e, state) => { saveState(state); e.returnValue = true; });

function createWindow() {
  const box = readJson(dataFile('fenetre.json'), {});
  frame = { ...frame, ...box.frame };
  win = new BrowserWindow({
    width: box.width || 1180, height: box.height || 760, minWidth: 760, minHeight: 520,
    show: false, backgroundColor: frame.color, title: 'Platine',
    titleBarStyle: 'hidden', titleBarOverlay: { ...frame, height: 44 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' },
  });
  if (box.maximized) win.maximize();
  // Fenêtre réduite : la musique continue, les animations s'arrêtent.
  win.on('minimize', () => send('visible', false));
  win.on('restore', () => send('visible', true));
  win.once('ready-to-show', () => win.show());
  win.on('close', () => { try { writeJson(dataFile('fenetre.json'), { ...win.getNormalBounds(), maximized: win.isMaximized(), frame }); } catch { /* sans gravité */ } });
  win.webContents.setWindowOpenHandler(({ url }) => {
    // Les liens du lecteur SoundCloud s'ouvrent dans le navigateur habituel.
    try { const u = new URL(url); if (u.protocol === 'https:' && /(^|\.)soundcloud\.com$/.test(u.hostname)) shell.openExternal(u.href); } catch { /* lien invalide */ }
    return { action: 'deny' };
  });
  win.webContents.session.setPermissionRequestHandler((_w, _p, done) => done(false));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadURL('platine://app/index.html');
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    fs.mkdirSync(app.getPath('userData'), { recursive: true });
    coverDir = dataFile('pochettes');
    imageDir = dataFile('fonds');
    thumbDir = dataFile('vignettes');
    setLibrary({ folders: [], tracks: [], ...readJson(dataFile('bibliotheque.json'), {}) });
    updater = createUpdater((s) => send('update', s));
    protocol.handle('platine', handleRequest);
    createWindow();
    win.webContents.once('did-finish-load', () => { if (library.folders.length) rescan(); });
  });
}
