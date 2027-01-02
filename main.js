'use strict';
const { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, nativeImage, net, protocol, shell } = require('electron');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { scan, saveCover } = require('./lib/library.js');
const { readJson, writeJson } = require('./lib/store.js');
const soundcloud = require('./lib/soundcloud.js');
const { createUpdater } = require('./lib/updater.js');
const { serveFile } = require('./lib/serve.js');
const acces = require('./lib/acces.js');
const { createMini } = require('./lib/mini.js');
const { createBar } = require('./lib/barre.js');

if (process.env.PLATINE_DATA) app.setPath('userData', process.env.PLATINE_DATA);
app.setAppUserModelId('fr.platine.lecteur');
// Chromium garde d'avance un processus vide pour le prochain site visité. Ici, il n'y en a jamais.
app.commandLine.appendSwitch('disable-features', 'SpareRendererForSitePerProcess');
app.commandLine.appendSwitch('js-flags', '--expose-gc'); // pour rendre la mémoire d'un morceau analysé
protocol.registerSchemesAsPrivileged([{ scheme: 'platine', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

const IMAGE = /^[0-9a-f]{40}\.(jpg|png|webp|gif)$/, BACKDROP = /^[0-9a-f]{40}\.(jpg|png|webp|gif|mp4|webm)$/;
const UI = path.join(__dirname, 'renderer');
let win, mini, bar, library, updater, byId = new Map(), coverDir, thumbDir, imageDir, frame = { color: '#2a1526', symbolColor: '#f9edf3' }, scanning = null, again = false;
// Les tests ont leur propre clé, mais seulement hors de l'appli construite.
const PUBLIC_KEY = (!app.isPackaged && process.env.PLATINE_CLE) || require('./package.json').cle;
let code = '', unlocked = false, secret = null;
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
  if (!unlocked && ['media', 'thumb', 'cover', 'fond'].includes(kind)) return new Response('Fermé', { status: 403 });
  if (kind === 'media') {
    const track = byId.get(name);
    return track ? serveFile(track.path, request.headers.get('range')) : new Response('Introuvable', { status: 404 });
  }
  if (kind === 'thumb' && IMAGE.test(name)) return serveFile(await thumbnail(name));
  if (kind === 'cover' && IMAGE.test(name)) return serveFile(path.join(coverDir, name));
  if (kind === 'fond' && BACKDROP.test(name)) return serveFile(path.join(imageDir, name), request.headers.get('range'));
  if (/^[\w-]+\.(html|css|js|woff2)$/.test(kind) && name === undefined) return serveFile(path.join(UI, kind));
  return new Response('Introuvable', { status: 404 });
}

function saveState(state) {
  if (!unlocked || !state || typeof state !== 'object') return;
  try { writeJson(dataFile('etat.json'), state); } catch (e) { console.error(e); send('problem', 'Tes playlists n’ont pas pu être enregistrées. Vérifie l’espace disque.'); }
}

// ---- Clé d'accès ----
/** Comme ipcMain.handle, mais refuse tout tant que l'appli n'est pas ouverte. */
const handle = (channel, fn) => ipcMain.handle(channel, (...a) => { if (!unlocked) throw new Error('Clé d’accès manquante'); return fn(...a); });
function readAccess() {
  code = acces.deviceCode(app.getPath('userData'));
  try { const s = fs.readFileSync(dataFile('secret.txt'), 'utf8'); if (acces.isOwner(PUBLIC_KEY, s)) secret = s; } catch { /* pas le propriétaire */ }
  unlocked = !!secret || acces.checkKey(PUBLIC_KEY, code, readJson(dataFile('cle.json'), {})?.key);
}
function unlock() { unlocked = true; setImmediate(() => win.webContents.reload()); return { ok: true }; }
ipcMain.handle('unlock', (_e, key) => {
  if (unlocked) return { ok: true };
  const owner = acces.readOwnerKey(PUBLIC_KEY, key);
  if (owner) {
    try { fs.writeFileSync(dataFile('secret.txt'), owner); } catch (e) { console.error(e); return { error: 'La clé est bonne, mais elle n’a pas pu être enregistrée. Vérifie l’espace disque.' }; }
    secret = owner;
    return unlock();
  }
  if (!acces.checkKey(PUBLIC_KEY, code, key)) return { error: 'Cette clé ne marche pas sur ce PC. Vérifie que tu l’as copiée en entier, et qu’elle a été créée avec le code ci-dessus.' };
  try { writeJson(dataFile('cle.json'), { key }); } catch (e) { console.error(e); return { error: 'La clé est bonne, mais elle n’a pas pu être enregistrée. Vérifie l’espace disque.' }; }
  return unlock();
});
handle('make-key', (_e, text) => {
  if (!secret) return { error: 'Seul le owner peut créer des clés.' };
  const c = acces.cleanCode(text);
  if (!c) return { error: 'Ce code n’est pas complet. Il ressemble à ABCD-EFGH-JKLM.' };
  const key = acces.makeKey(secret, c);
  clipboard.writeText(key);
  return { code: c, key };
});
ipcMain.on('copy', (_e, text) => clipboard.writeText(String(text).slice(0, 1000)));

ipcMain.handle('start', () => (!unlocked ? { locked: true, code, version: app.getVersion(), update: updater.state() } : { owner: !!secret, version: app.getVersion(), update: updater.state(), library: publicLibrary(), state: readJson(dataFile('etat.json'), {}) }));
handle('rescan', () => rescan());
handle('add-folder', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Choisir un dossier de musique', buttonLabel: 'Ajouter ce dossier',
    defaultPath: app.getPath('music'), properties: ['openDirectory', 'multiSelections'],
  });
  if (r.canceled) return false;
  library.folders = [...new Set([...library.folders, ...r.filePaths])];
  await rescan();
  return true;
});
handle('remove-folder', async (_e, folder) => { library.folders = library.folders.filter((f) => f !== folder); await rescan(); });
handle('reveal', (_e, id) => {
  const t = byId.get(id);
  if (!t || !fs.existsSync(t.path)) return false;
  shell.showItemInFolder(t.path);
  return true;
});
handle('choose-image', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Choisir une image ou une vidéo de fond', buttonLabel: 'Utiliser ce fichier', defaultPath: app.getPath('pictures'),
    properties: ['openFile'], filters: [{ name: 'Images et vidéos', extensions: ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm'] }],
  });
  if (r.canceled) return null;
  const from = r.filePaths[0];
  try {
    if ((await fs.promises.stat(from)).size > 500e6) { send('problem', 'Ce fichier est trop lourd. Choisis-en un de moins de 500 Mo.'); return null; }
    // Copié dans les données de l'appli : le thème survit si l'original est déplacé.
    const hash = crypto.createHash('sha1');
    for await (const part of fs.createReadStream(from)) hash.update(part);
    const name = hash.digest('hex') + path.extname(from).toLowerCase().replace('.jpeg', '.jpg');
    if (!BACKDROP.test(name)) throw new Error('format');
    await fs.promises.mkdir(imageDir, { recursive: true });
    await fs.promises.copyFile(from, path.join(imageDir, name));
    return name;
  } catch (e) { console.error(e); send('problem', 'Ce fichier n’a pas pu être ouvert.'); return null; }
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
handle('soundcloud', async (_e, link) => {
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
// ---- Petit lecteur ----
handle('mini', (_e, on) => { if (on) mini.show(); else mini.hide(); });
ipcMain.on('mini-state', (e, s) => { if (e.sender === win?.webContents && s && typeof s === 'object') mini.tell(s); });
ipcMain.on('playing', (e, on) => { if (unlocked && e.sender === win?.webContents) bar.tell(!!on); });
function remote(what) {
  if (what === 'open') { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
  else if (['prev', 'play', 'next'].includes(what)) send('remote', what);
}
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
    width: box.width || 1180, height: box.height || 760, minWidth: 440, minHeight: 420,
    show: false, backgroundColor: frame.color, title: 'Platine',
    titleBarStyle: 'hidden', titleBarOverlay: { ...frame, height: 44 },
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false, autoplayPolicy: 'no-user-gesture-required' },
  });
  if (box.maximized) win.maximize();
  // Fenêtre réduite : la musique continue, les animations s'arrêtent.
  win.on('minimize', () => send('visible', false));
  win.on('restore', () => send('visible', true));
  win.once('ready-to-show', () => win.show());
  win.on('close', () => { try { writeJson(dataFile('fenetre.json'), { ...win.getNormalBounds(), maximized: win.isMaximized(), frame }); } catch { /* sans gravité */ } });
  // Fermer Platine ferme aussi le petit lecteur : rien ne reste caché.
  win.on('closed', () => mini.hide());
  bar = createBar({ win, act: remote });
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
    readAccess();
    coverDir = dataFile('pochettes');
    imageDir = dataFile('fonds');
    thumbDir = dataFile('vignettes');
    setLibrary({ folders: [], tracks: [], ...readJson(dataFile('bibliotheque.json'), {}) });
    updater = createUpdater((s) => send('update', s));
    protocol.handle('platine', handleRequest);
    mini = createMini({ read: () => readJson(dataFile('mini.json'), null), write: (p) => { try { writeJson(dataFile('mini.json'), p); } catch { /* sans gravité */ } }, changed: (on) => send('mini', on), act: remote });
    createWindow();
    win.webContents.on('did-finish-load', () => { if (unlocked && library.folders.length) rescan(); });
  });
}
