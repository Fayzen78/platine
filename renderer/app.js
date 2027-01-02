'use strict';
{
const api = window.platine;
const $ = (id) => document.getElementById(id);
const audio = $('audio');
const ICONS = {
  cloud: 'M2 13h1.500v5H2zm3-2h1.500v7H5zm3-3h1.500v10H8zm3-2c4-1.800 8 .700 8.200 4.500 5.500-.500 5.300 7.500 0 7.500H11z',
  gear: 'M10 2h4l.6 2.800 1.900.800 2.400-1.600 2.800 2.800-1.600 2.400.800 1.900L23.700 12l-2.800 1-.800 1.900 1.600 2.400-2.800 2.800-2.400-1.600-1.900.800L14 22h-4l-.6-2.700-1.900-.800-2.400 1.600-2.800-2.800 1.600-2.400L3.100 13 .300 12l2.800-.900.800-1.900-1.600-2.400L5.100 4l2.400 1.600 1.900-.800zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  help: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m-1 5h2v4h4v2h-4v4h-2v-4H7v-2h4z',
  mini: 'M3 4h18v7h-2V6H5v10h5v2H3zm9 9h10v7H12z',
  note: 'M9 3v10.6A4 4 0 1 0 11 17V7h7V3z',
  album: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m0 14a4 4 0 1 1 0-8 4 4 0 0 1 0 8m0-5.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3',
  person: 'M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10m0 2c-5 0-9 2.500-9 6v2h18v-2c0-3.500-4-6-9-6',
  star: 'm12 2 3 6.600 7.200.800-5.400 4.800 1.500 7.100L12 17.700l-6.300 3.600 1.500-7.100L1.800 9.400 9 8.600z',
  list: 'M3 5h18v2H3zm0 6h18v2H3zm0 6h11v2H3z',
  queue: 'M3 5h12v2H3zm0 5h12v2H3zm0 5h8v2H3zm12-1v8l7-4z',
  plus: 'M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z',
  search: 'M10 3a7 7 0 1 0 4.200 12.600l5.100 5.100 1.400-1.400-5.100-5.100A7 7 0 0 0 10 3m0 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10',
  play: 'M7 4v16l13-8z', pause: 'M6 4h4v16H6zm8 0h4v16h-4z',
  next: 'M5 4v16l11-8zm12 0h3v16h-3z', prev: 'M19 4v16L8 12zM4 4h3v16H4z',
  shuffle: 'M16 3l5 4-5 4V8h-2l-8 10H2v-2h3L13 6h3zM2 6h4l2.500 3.100-1.300 1.600L5 8H2zm10 8.200 1.300-1.600L14.500 14H16v-3l5 5-5 4v-3h-2.500z',
  repeat: 'M7 6h10V3l5 4-5 4V8H6v4H4V8a2 2 0 0 1 2-2zm10 12H7v3l-5-4 5-4v3h11v-4h2v4a2 2 0 0 1-2 2z',
  one: 'M7 6h10V3l5 4-5 4V8H6v4H4V8a2 2 0 0 1 2-2zm10 12H7v3l-5-4 5-4v3h11v-4h2v4a2 2 0 0 1-2 2zM11 9h2v6h-2z',
  volume: 'M3 9v6h4l5 5V4L7 9zm11-1v8a4.500 4.500 0 0 0 0-8m0-5v2a7 7 0 0 1 0 14v2a9 9 0 0 0 0-18',
  muted: 'M3 9v6h4l5 5V4L7 9zm12.400-1L14 9.400l2.600 2.600-2.600 2.600 1.400 1.400 2.600-2.600 2.600 2.600 1.400-1.400-2.600-2.600L22 9.400 20.600 8 18 10.600z',
  more: 'M5 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
  close: 'M6.400 5 5 6.400l5.600 5.600L5 17.600 6.400 19l5.600-5.600 5.600 5.600 1.400-1.400-5.600-5.600L19 6.400 17.600 5 12 10.600z',
};
function icon(name) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', ICONS[name]); p.setAttribute('fill-rule', name === 'gear' ? 'evenodd' : 'nonzero'); s.append(p);
  return s;
}
/** Crée un élément. Le texte passe toujours par des nœuds texte, jamais par du HTML. */
function el(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith('aria-') && typeof v === 'boolean' && k !== 'aria-current') { e.setAttribute(k, String(v)); continue; }
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== false));
  return e;
}
const iconButton = (name, label, onclick, cls = '') => el('button', { class: `icon ${cls}`, title: label, 'aria-label': label, onclick }, icon(name));
function setButton(id, name, label, on) {
  const b = $(id); b.replaceChildren(icon(name)); b.title = label; b.setAttribute('aria-label', label);
  if (on !== undefined) { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
}
const fold = (s) => (s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const collator = new Intl.Collator('fr', { numeric: true, sensitivity: 'base' });
const plural = (n, one, many = one + 's') => `${n.toLocaleString('fr-FR')} ${n > 1 ? many : one}`;
function clock(s) {
  s = Math.max(0, Math.floor(s || 0));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
}
function length(s) {
  const m = Math.round(s / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
}

// ---- Données ----
let lib = { folders: [], unavailable: [], tracks: [] };
let byId = new Map(), albums = [], artists = [];
let queue, favorites = new Set(), playlists = [], volume = 80, muted = false, resumeAt = 0;
let view = { name: 'titres' }, sort = { key: 'title', dir: 1 }, scan = null;
let themes = [], themeId = 'platine', followCover = false, draft = null;
let links = [];
const sc = { on: false, item: null, id: null, loaded: false, ready: false, playing: false, pos: 0, startAt: 0, dur: 0, title: '', artist: '', index: 0, count: 1, timer: 0 };
const sound = new Sound(audio);
let tone = { preset: 'platine', bands: PRESETS.platine.bands.slice(), level: true }, levels = {}, update = { status: 'off' }, version = '', owner = false;
let failures = 0, seeking = false, saveTimer;

const artistOf = (t) => t.artist || 'Artiste inconnu';
const albumOf = (t) => t.album || 'Album inconnu';
const SLEEVES = ['#ff7f6a', '#f3bd55', '#e58ab8', '#8fc7c2', '#b7a1e8', '#f2a07b'];
function cover(file, name) {
  const c = el('div', { class: 'cover' });
  if (file) c.style.backgroundImage = `url("/thumb/${file}")`;
  else {
    let h = 0; for (const ch of name) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    c.style.backgroundColor = SLEEVES[h % SLEEVES.length];
    c.textContent = [...name.trim()][0]?.toUpperCase() || '?';
  }
  return c;
}
function setLibrary(data) {
  lib = data;
  for (const t of lib.tracks) t.key = fold(`${t.title} ${t.artist} ${t.album}`);
  indexTracks();
  const al = new Map(), ar = new Map();
  for (const t of lib.tracks) {
    // Sans artiste d'album, un même titre d'album regroupe ses invités dans une seule fiche.
    const k = fold(albumOf(t)) + '|' + fold(t.albumArtist);
    if (!al.has(k)) al.set(k, { key: k, name: albumOf(t), tracks: [] });
    al.get(k).tracks.push(t);
    const a = fold(artistOf(t));
    if (!ar.has(a)) ar.set(a, { key: a, name: artistOf(t), tracks: [] });
    ar.get(a).tracks.push(t);
  }
  const inAlbum = (a, b) => (a.disc || 1) - (b.disc || 1) || (a.no || 999) - (b.no || 999) || collator.compare(a.title, b.title);
  albums = [...al.values()].map((a) => {
    a.tracks.sort(inAlbum);
    const names = new Set(a.tracks.map(artistOf));
    a.artist = a.tracks[0].albumArtist || (names.size === 1 ? [...names][0] : 'Artistes variés');
    a.cover = a.tracks.find((t) => t.cover)?.cover;
    if (a.name !== 'Album inconnu') for (const t of a.tracks) t.cover ||= a.cover;
    return a;
  }).sort((a, b) => collator.compare(a.name, b.name));
  artists = [...ar.values()].map((a) => {
    a.tracks.sort((x, y) => collator.compare(albumOf(x), albumOf(y)) || inAlbum(x, y));
    a.cover = a.tracks.find((t) => t.cover)?.cover;
    return a;
  }).sort((a, b) => collator.compare(a.name, b.name));
}
const snapshot = () => ({ favorites: [...favorites], playlists, queue: queue.toJSON(), volume, muted, mini: miniOn, themes, themeId, followCover, moving: stage.moving, links, tone, levels, position: sc.on ? sc.pos : audio.hasAttribute('src') ? audio.currentTime : resumeAt });
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => api.save(snapshot()), 300); }

// ---- Messages, menus, fenêtres ----
let toastTimer;
function toast(text, action) {
  clearTimeout(toastTimer);
  $('toast').replaceChildren(el('span', {}, text), ...(action ? [el('button', { onclick: () => { $('toast').replaceChildren(); action.run(); } }, action.label)] : []));
  toastTimer = setTimeout(() => $('toast').replaceChildren(), action ? 7000 : 4500);
}
function openMenu(x, y, items) {
  const m = $('menu');
  m.replaceChildren(...items.filter(Boolean).map((i) => i === '-' ? el('hr') : el('button', { role: 'menuitem', onclick: () => { m.hidePopover(); i.run(); } }, i.label)));
  if (m.matches(':popover-open')) m.hidePopover();
  m.showPopover();
  m.style.left = Math.max(8, Math.min(x, innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(8, Math.min(y, innerHeight - m.offsetHeight - 8)) + 'px';
  m.querySelector('button')?.focus();
}
$('menu').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  e.preventDefault();
  const b = [...$('menu').querySelectorAll('button')], i = b.indexOf(document.activeElement);
  b[(i + (e.key === 'ArrowDown' ? 1 : -1) + b.length) % b.length].focus();
});
function askName(title, value, button, done, { max = 80, hint = 'Nom de la playlist' } = {}) {
  const d = $('dialog'), input = el('input', { id: 'name', maxlength: max, 'aria-label': hint, placeholder: hint, autocomplete: 'off', spellcheck: 'false' });
  input.value = value;
  d.replaceChildren(el('form', { onsubmit: (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return input.focus(); d.close(); done(v); } },
    el('h2', {}, title), input,
    el('div', { class: 'actions' }, el('button', { type: 'button', class: 'text', onclick: () => d.close() }, 'Annuler'), el('button', { class: 'primary' }, button))));
  if (!d.open) d.showModal();
  input.select();
}
// ---- Thèmes ----
const allThemes = () => [...THEMES, ...themes].map(cleanTheme);
const activeTheme = () => allThemes().find((t) => t.id === themeId) || cleanTheme(THEMES[0]);
function paint(node, t) {
  const { dark, veil, ...colors } = palette(t);
  for (const [k, v] of Object.entries(colors)) node.style.setProperty('--' + k, v);
  node.style.setProperty('--r', t.radius + 'px');
  node.style.setProperty('--veil', (t.scene ? veil : t.image ? t.veil : 100) + '%');
  node.style.colorScheme = dark ? 'dark' : 'light';
  node.dataset.disc = t.disc;
  return colors;
}
let coverColors = { file: null, colors: null };
async function colorsOf(file) {
  if (coverColors.file !== file) {
    const img = new Image(); img.src = `/thumb/${file}`; await img.decode();
    const c = new OffscreenCanvas(32, 32).getContext('2d'); c.drawImage(img, 0, 0, 32, 32);
    coverColors = { file, colors: fromPixels(c.getImageData(0, 0, 32, 32).data) };
  }
  return coverColors.colors;
}
// ---- Petit lecteur flottant ----
let miniOn = false, miniTimer, miniLook = {};
function tellMini() {
  if (!miniOn) return;
  clearTimeout(miniTimer);
  miniTimer = setTimeout(() => {
    const t = playingNow(), on = sc.on ? sc.playing : !audio.paused;
    api.tellMini({ ...miniLook, title: t ? t.title : 'Rien en lecture', artist: t ? artistOf(t) : '', cover: t?.cover || null, playing: on, position: sc.on ? sc.pos : audio.currentTime || resumeAt || 0, duration: total() || 0 });
  }, 30);
}
function miniButton() {
  return el('button', { id: 'mini-toggle', 'aria-pressed': miniOn, title: miniOn ? 'Masquer le lecteur' : 'Afficher le lecteur', onclick: () => api.showMini(!miniOn) }, icon('mini'), el('span', {}, miniOn ? 'Masquer le lecteur' : 'Afficher le lecteur'));
}
let themeRun = 0, painted = '', rgbTimer;
const stage = new Stage($('scene'), () => sound.levels(), () => (sc.on ? sc.playing : !audio.paused));
window.__ecoute = () => sound.levels(); window.__decor = stage;
const awake = () => !document.body.classList.contains('asleep');
$('clip').addEventListener('error', () => { if ($('clip').src) toast('Cette vidéo ne peut pas être lue. Essaie avec un fichier MP4 classique.'); });
/** Image, vidéo et décor derrière l'appli. */
function paintBackdrop(t) {
  const url = t.image ? `/fond/${t.image}` : '', clip = $('clip'), video = isVideo(t.image);
  $('backdrop').style.backgroundImage = url && !video ? `url("${url}")` : '';
  clip.hidden = !video;
  if (!video) { if (clip.src) { clip.removeAttribute('src'); clip.load(); } }
  else if (!clip.src.endsWith(url)) { clip.src = url; if (awake()) clip.play().catch(() => {}); }
  stage.set(t);
  clearInterval(rgbTimer);
  // Couleurs RGB : un tour complet en 36 secondes, à vitesse normale.
  if (t.rgb) { let h = 340; rgbTimer = setInterval(() => { if (!awake() || document.hidden || !document.hasFocus() || !stage.moving) return; h = (h + 2 * (t.speed / 100)) % 360; const c = { accent: hsl(h, 0.95, 0.63), star: hsl((h + 70) % 360, 0.95, 0.66) }; paint(document.body, { ...t, ...c }); if (stage.theme) Object.assign(stage.theme, c); }, 200); }
}
/** Applique le thème en cours de création, ou le thème choisi, éventuellement teinté par la pochette. */
async function applyTheme() {
  const run = ++themeRun;
  let t = draft || activeTheme();
  const file = !draft && followCover && playingNow()?.cover;
  if (file) { try { t = { ...t, ...await colorsOf(file) }; } catch { /* pochette illisible : thème normal */ } if (run !== themeRun) return; }
  const look = JSON.stringify(t);
  if (look === painted) return;
  painted = look;
  const p = paint(document.body, t);
  miniLook = { disc: t.disc, colors: { bg: p.bg, bar: p.bar, ink: p.ink, soft: p.soft, accent: p.accent, onaccent: p.onaccent, star: p.star, r: t.radius + 'px' } }; tellMini();
  paintBackdrop({ ...t });
  document.body.style.setProperty('--blur', t.blur + 'px');
  api.setFrame({ color: p.bg, symbolColor: p.ink, image: !!(t.image || t.scene) });
}
function chooseTheme(id) { themeId = id; save(); applyTheme(); if (view.name === 'catalogue') markTheme(); else render(); }
/** Les aperçus se dessinent seulement quand on les voit, un par image : ouvrir le catalogue reste instantané. */
const waiting = new Map(); let drawing = 0;
const seen = new IntersectionObserver((list) => {
  for (const { target: m, isIntersecting } of list) if (isIntersecting) { const t = m.theme; seen.unobserve(m); waiting.set(m, () => { sceneThumb(t, 336, 210, m.querySelector('canvas')); m.classList.add('drawn'); }); }
  if (!drawing && waiting.size) drawing = requestAnimationFrame(drawNext);
}, { rootMargin: '300px' });
function drawNext() {
  const until = performance.now() + 7;
  for (const [m, run] of waiting) { waiting.delete(m); if (m.isConnected) run(); if (performance.now() > until) break; }
  drawing = waiting.size ? requestAnimationFrame(drawNext) : 0;
}
function mini(t) {
  const m = el('div', { class: 'mini' }, el('i', { class: 'm-side' }), el('div', { class: 'm-main' }, el('i'), el('i'), el('i')), el('i', { class: 'm-bar' }), el('i', { class: 'm-disc' }));
  paint(m, t);
  if (isVideo(t.image)) m.prepend(el('video', { src: `/fond/${t.image}#t=1`, preload: 'metadata', class: 'm-back' }));
  else if (t.image) m.style.backgroundImage = `url("/fond/${t.image}")`;
  if (t.scene) { m.prepend(el('canvas', { class: 'm-back' })); m.theme = t; seen.observe(m); }
  return m;
}
/** Ouvre le créateur. Un thème fourni n'est jamais modifié : on part d'une copie. */
function editTheme(from) {
  const mine = themes.some((t) => t.id === from.id);
  go({ name: 'theme', isNew: !mine, draft: { ...cleanTheme(from), ...(mine ? {} : { id: newId(), name: `Mon thème ${themes.length + 1}` }) } });
}
function pasteTheme() {
  askName('Ajouter un thème', '', 'Ajouter', (code) => {
    const t = readThemeCode(code); if (!t) return toast('Ce code de thème n’est pas complet.');
    t.id = newId(); themes.push(t); followCover = false; themeId = t.id; save(); applyTheme(); shelf = 'miens'; render(); toast(`Thème « ${t.name} » ajouté`);
  }, { max: 2500, hint: 'PLATINE-THEME-...' });
}
const editButton = (t) => el('button', { class: 'text edit', onclick: () => editTheme(t) }, themes.some((m) => m.id === t.id) ? 'Modifier' : 'Personnaliser');
let shelf = 'tous';
/** Coche le thème choisi sans reconstruire la page. */
function markTheme() {
  const id = activeTheme().id;
  for (const b of $('content').querySelectorAll('.theme')) {
    const on = b.dataset.id === id, box = b.parentNode; b.setAttribute('aria-pressed', String(on));
    if (!on) box.querySelector('.edit')?.remove(); else if (!box.querySelector('.edit')) box.append(editButton(activeTheme()));
  }
}
function catalogue() {
  draw = null;
  const mine = themes.map(cleanTheme), shelves = { tous: 'Tous', ...(mine.length ? { miens: 'Les miens' } : {}), ...CATEGORIES };
  if (!shelves[shelf]) shelf = 'tous';
  const card = (t) => el('div', {}, el('button', { class: 'theme', 'data-id': t.id, onclick: () => chooseTheme(t.id) }, mini(t), el('strong', {}, t.name)));
  const grid = el('div', { class: 'themes' }), tabs = el('div', { class: 'tabs', role: 'group', 'aria-label': 'Rayons' });
  const show = () => {
    waiting.clear(); seen.disconnect();
    tabs.replaceChildren(...Object.entries(shelves).map(([k, l]) => el('button', { 'aria-pressed': shelf === k, 'data-shelf': k, onclick: () => { shelf = k; show(); tabs.querySelector('[aria-pressed=true]').focus(); $('scroll').scrollTop = 0; } }, l)));
    const list = shelf === 'miens' ? mine : THEMES.filter((t) => shelf === 'tous' || t.cat === shelf).map(cleanTheme);
    grid.replaceChildren(el('div', {}, el('button', { class: 'create', onclick: () => editTheme({ ...activeTheme(), id: '' }) }, icon('plus'), 'Créer mon thème')), ...(shelf === 'tous' ? mine : []).map(card), ...list.map(card));
    markTheme();
  };
  $('content').replaceChildren(el('div', { class: 'catalogue' }, el('div', { class: 'shelves' }, tabs, el('div', { class: 'actions' }, textButton('J’ai reçu un thème', pasteTheme), textButton('Retour aux paramètres', () => go({ name: 'parametres' })))), grid));
  show();
}
function settings() {
  draw = null;
  const now = activeTheme();
  const moving = el('input', { id: 'moving', type: 'checkbox', role: 'switch', onchange: (e) => { stage.moving = e.target.checked; stage.run(); save(); } }); moving.checked = stage.moving;
  const follow = el('input', { id: 'follow', type: 'checkbox', role: 'switch', onchange: (e) => { followCover = e.target.checked; save(); applyTheme(); } });
  follow.checked = followCover;
  $('content').replaceChildren(el('div', { class: 'settings' }, ...[
    el('section', {}, el('h2', {}, 'Thème'), el('div', { class: 'theme-now' }, mini(now), el('div', {}, el('strong', {}, now.name),
        el('button', { class: 'primary choose', onclick: () => go({ name: 'catalogue' }) }, 'Choisir mon thème'),
        el('div', { class: 'actions' }, textButton('Créer mon thème', () => editTheme({ ...now, id: '' })), editButton(now))))),
    el('section', {}, el('label', { class: 'switch' }, moving, el('span', {}, el('strong', {}, 'Décors animés'), 'Coupe-les pour économiser la batterie ou un vieux PC. Le décor reste, mais immobile.'))),
    el('section', {}, el('label', { class: 'switch' }, follow, el('span', {}, el('strong', {}, 'Suivre les couleurs de la pochette'), 'L’appli change de couleurs à chaque album.'))),
    soundSection(),
    el('section', {}, el('h2', {}, 'Dossiers de musique'), el('p', {}, 'Retirer un dossier ne supprime aucun fichier de ton PC.'),
      el('ul', {}, ...lib.folders.map((f) => el('li', {},
        el('span', {}, f, lib.unavailable.includes(f) && el('small', {}, 'Introuvable pour le moment. Rebranche le disque puis actualise.')),
        iconButton('close', `Retirer ${f} de Platine`, () => api.removeFolder(f))))),
      el('div', { class: 'actions' }, el('button', { class: 'primary', onclick: () => api.addFolder() }, 'Ajouter un dossier'), lib.folders.length > 0 && textButton('Actualiser', () => api.rescan()))), keySection(), updateSection()].filter(Boolean)));
}
function editor() {
  if ($('content').querySelector('.editor')) return; // ne pas couper un réglage en cours
  draw = null;
  const change = (part) => { Object.assign(draft, part); applyTheme(); };
  const toggle = (key, title, text) => { const i = el('input', { id: `o-${key}`, type: 'checkbox', role: 'switch', onchange: () => change({ [key]: i.checked }) }); i.checked = draft[key]; return el('label', { class: 'switch' }, i, el('span', {}, el('strong', {}, title), text)); };
  const colors = { bg: 'Fond', accent: 'Couleur principale', star: 'Détails' }, picks = {};
  const pick = (k) => { picks[k] = el('input', { id: `c-${k}`, type: 'color', oninput: (e) => { change({ [k]: e.target.value }); showScenes(); } }); picks[k].value = draft[k]; return el('label', {}, picks[k], colors[k]); };
  const range = (key, label, min, max) => {
    const r = el('input', { id: `r-${key}`, type: 'range', min, max, 'aria-label': label, oninput: () => { fill(r, ((r.value - min) / (max - min)) * 100); change({ [key]: +r.value }); } });
    r.value = draft[key]; fill(r, ((draft[key] - min) / (max - min)) * 100);
    return el('div', { class: 'field' }, el('b', {}, label), r);
  };
  const name = el('input', { id: 'theme-name', type: 'text', maxlength: 40, 'aria-label': 'Nom du thème', oninput: (e) => { draft.name = e.target.value; } });
  name.value = draft.name;
  const image = el('div', { class: 'editor', style: 'padding:0' });
  const showImage = () => image.replaceChildren(
    el('div', { class: 'field' }, el('b', {}, 'Image ou vidéo'), el('div', { class: 'actions' },
      el('button', { class: 'text', onclick: async () => { const f = await api.chooseImage(); if (f && draft) { change({ image: f }); showImage(); } } }, draft.image ? 'Changer' : 'Choisir un fichier'),
      draft.image && textButton('Enlever', () => { change({ image: null }); showImage(); }))),
    ...(draft.image || draft.scene ? [range('veil', 'Voile de couleur', draft.image ? 55 : 20, 95)] : []), ...(draft.image ? [range('blur', 'Flou', 0, 40)] : []),
    ...(draft.scene || draft.rgb ? [range('speed', 'Vitesse', 0, 300)] : []), ...(draft.scene ? [toggle('react', 'Bouge avec la musique', 'Le décor suit les basses de tes fichiers, pas de SoundCloud.')] : []));
  const scenes = el('div', { class: 'scenes' });
  let thumbTimer;
  const showScenes = (now) => { clearTimeout(thumbTimer); thumbTimer = setTimeout(() => scenes.replaceChildren(...[[null, 'Aucun'], ...Object.entries(SCENES)].map(([k, l]) => el('button', { 'aria-pressed': draft.scene === k, 'data-scene': k || 'aucun', onclick: () => { change({ scene: k, veil: draft.image ? Math.max(55, draft.veil) : Math.min(draft.veil, 40) }); for (const b of scenes.children) b.setAttribute('aria-pressed', String(b.dataset.scene === (k || 'aucun'))); showImage(); } }, k ? sceneThumb({ ...draft, scene: k, image: null }, 200, 112) : el('i'), el('span', {}, l)))), now ? 0 : 250); };
  showScenes(true); showImage();
  const { isNew } = view;
  $('content').replaceChildren(el('div', { class: 'editor' },
    el('div', { class: 'field' }, el('b', {}, 'Nom'), name),
    el('div', { class: 'field' }, el('b', {}, 'Couleurs'), el('div', { class: 'colors' }, ...Object.keys(colors).map(pick),
      textButton('Surprends-moi', () => { change({ ...randomColors(), scene: SCENE_IDS[Math.floor(Math.random() * SCENE_IDS.length)], veil: draft.image ? 60 : 35 }); for (const k in picks) picks[k].value = draft[k]; showScenes(true); showImage(); }))),
    el('div', { class: 'field' }, el('b', {}, 'Disque'), el('div', { class: 'discs' }, ...Object.entries(DISCS).map(([k, l]) => {
      const i = el('input', { type: 'radio', name: 'disc', value: k, onchange: () => change({ disc: k }) }); i.checked = draft.disc === k;
      return el('label', {}, i, el('i', { 'data-disc': k }), el('span', {}, l));
    }))),
    el('div', { class: 'field top-label' }, el('b', {}, 'Décor animé'), scenes), image,
    toggle('rgb', 'Couleurs RGB', 'La couleur principale et les détails défilent tout seuls.'),
    range('radius', 'Arrondis', 0, 20),
    el('div', { class: 'actions' },
      el('button', { class: 'primary', onclick: () => {
        const t = cleanTheme({ ...draft, name: draft.name.trim() }), i = themes.findIndex((x) => x.id === t.id);
        if (i < 0) themes.push(t); else themes[i] = t;
        themeId = t.id; followCover = false; save(); go({ name: 'parametres' }); toast(`Thème « ${t.name} » enregistré`);
      } }, 'Enregistrer'),
      textButton('Annuler', () => go({ name: 'parametres' })),
      textButton('Copier pour un pote', () => { api.copy(themeCode(draft)); toast(draft.image ? 'Thème copié, sans l’image. Colle-le dans un message.' : 'Thème copié. Colle-le dans un message.'); }),
      !isNew && textButton('Supprimer', () => {
        const i = themes.findIndex((x) => x.id === draft.id), [t] = themes.splice(i, 1);
        themeId = 'platine'; save(); go({ name: 'parametres' });
        toast(`Thème « ${t.name} » supprimé`, { label: 'Annuler', run: () => { themes.splice(i, 0, t); chooseTheme(t.id); } });
      }))));
}

// ---- Playlists et favoris ----
const newId = () => crypto.randomUUID();
function createPlaylist(tracks = []) {
  askName('Nouvelle playlist', '', 'Créer', (name) => {
    const p = { id: newId(), name, tracks: tracks.slice() };
    playlists.push(p); save();
    if (tracks.length) { render(); toast(`Ajouté à « ${name} »`); } else go({ name: 'playlist', id: p.id });
  });
}
function addTo(p, ids) {
  const fresh = ids.filter((i) => !p.tracks.includes(i));
  p.tracks.push(...fresh); save(); render();
  toast(fresh.length ? `Ajouté à « ${p.name} »` : `Déjà dans « ${p.name} »`);
}
function deletePlaylist(p) {
  const i = playlists.indexOf(p);
  playlists.splice(i, 1); save(); go({ name: 'titres' });
  toast(`« ${p.name} » supprimée`, { label: 'Annuler', run: () => { playlists.splice(i, 0, p); save(); go({ name: 'playlist', id: p.id }); } });
}
function toggleFavorite(id) {
  favorites.has(id) ? favorites.delete(id) : favorites.add(id);
  save(); render(); showNow();
}
const playlistMenu = (ids) => [
  ...playlists.map((p) => ({ label: `Ajouter à « ${p.name} »`, run: () => addTo(p, ids) })),
  { label: 'Ajouter à une nouvelle playlist', run: () => createPlaylist(ids) },
];
function trackMenu(x, y, t, index) {
  const p = view.name === 'playlist' && playlists.find((q) => q.id === view.id);
  const at = p ? p.tracks.indexOf(t.id) : -1;
  // On échange avec le voisin visible : un morceau introuvable reste à sa place.
  const shown = p ? p.tracks.filter((i) => byId.has(i)) : [], si = shown.indexOf(t.id);
  const swap = (other) => { const o = p.tracks.indexOf(other); [p.tracks[at], p.tracks[o]] = [p.tracks[o], p.tracks[at]]; save(); render(); };
  openMenu(x, y, [
    { label: 'Lire ensuite', run: () => { const idle = queue.current === null; queue.playNext([t.id]); if (idle) load(false); save(); render(); toast('Sera lu juste après'); } },
    { label: 'Ajouter à la file d’attente', run: () => { const idle = queue.current === null; queue.add([t.id]); if (idle) load(false); save(); render(); toast('Ajouté à la file d’attente'); } },
    view.name === 'file' && { label: 'Retirer de la file d’attente', run: () => removeFromQueue(index) },
    '-', ...playlistMenu([t.id]),
    p && '-',
    p && si > 0 && { label: 'Monter', run: () => swap(shown[si - 1]) },
    p && si < shown.length - 1 && { label: 'Descendre', run: () => swap(shown[si + 1]) },
    p && { label: 'Retirer de cette playlist', run: () => {
      p.tracks.splice(at, 1); save(); render();
      toast('Retiré de la playlist', { label: 'Annuler', run: () => { p.tracks.splice(at, 0, t.id); save(); render(); } });
    } },
    t.link && '-',
    t.link && { label: 'Ouvrir sur SoundCloud', run: () => api.open('link', t.link.url) },
    t.link && view.name === 'soundcloud' && { label: 'Retirer de SoundCloud', run: () => removeLink(t.link) },
    !t.link && '-', !t.link && { label: 'Ouvrir l’emplacement du fichier', run: async () => { if (!await api.reveal(t.id)) toast('Ce fichier est introuvable. Il a peut-être été déplacé.'); } },
  ]);
}

// ---- SoundCloud ----
// Un lien devient un morceau comme les autres (id « sc:adresse ») : playlists, favoris et file marchent pareil.
// On parle au lecteur officiel par messages, sans charger de code extérieur dans l'appli.
const SC = 'https://w.soundcloud.com';
const scSend = (method, value) => $('sc').contentWindow?.postMessage(JSON.stringify({ method, value }), SC);
const scVolume = () => scSend('setVolume', muted ? 0 : (volume / 100) ** 2 * 100);
const linkId = (l) => 'sc:' + l.url;
function indexTracks() {
  byId = new Map(lib.tracks.map((t) => [t.id, t]));
  for (const l of links) byId.set(linkId(l), { id: linkId(l), title: l.title, artist: l.artist, album: 'SoundCloud', cover: l.cover, duration: l.duration || 0, link: l, key: fold(`${l.title} ${l.artist} soundcloud`) });
}
const used = (id) => favorites.has(id) || queue.items.includes(id) || playlists.some((p) => p.tracks.includes(id));
/** Prépare un lien. Le lecteur n'est chargé qu'au moment de lire. */
function openLink(t, autoplay, position) {
  clearTimeout(sc.timer);
  Object.assign(sc, { on: true, item: t.link, id: t.id, loaded: false, ready: false, playing: false, pos: position, startAt: position, dur: t.duration, title: t.title, artist: t.artist, index: 0, count: 1 });
  if (autoplay) startLink(); else { $('sc').src = 'about:blank'; $('sc').hidden = true; }
}
function startLink() {
  Object.assign(sc, { loaded: true, ready: false });
  $('sc').hidden = false;
  $('sc').src = `${SC}/player/?${new URLSearchParams({ url: sc.item.url, auto_play: 'true', hide_related: 'true', show_comments: 'false', show_teaser: 'false', visual: 'false', color: palette(activeTheme()).accent })}`;
  clearTimeout(sc.timer);
  sc.timer = setTimeout(() => { sc.loaded = false; failed('SoundCloud ne répond pas. Vérifie ta connexion internet.'); }, 15000);
}
function closeLink() {
  if (!sc.on) return;
  clearTimeout(sc.timer);
  Object.assign(sc, { on: false, item: null, id: null, playing: false, loaded: false });
  $('sc').src = 'about:blank'; $('sc').hidden = true;
}
addEventListener('message', (e) => {
  if (e.origin !== SC || e.source !== $('sc').contentWindow || !sc.on || !sc.loaded) return;
  let m; try { m = JSON.parse(e.data); } catch { return; }
  const v = m.value;
  if (m.method !== 'ready' && !sc.ready) return;
  switch (m.method) {
    case 'ready':
      sc.ready = true;
      for (const n of ['play', 'pause', 'finish', 'playProgress', 'error']) scSend('addEventListener', n);
      scVolume(); scSend('play');
      break;
    case 'play':
      clearTimeout(sc.timer); failures = 0; sc.playing = true; scVolume();
      for (const n of ['getDuration', 'getCurrentSound', ...(sc.item.playlist ? ['getSounds', 'getCurrentSoundIndex'] : [])]) scSend(n);
      if (sc.startAt) { scSend('seekTo', sc.startAt * 1000); sc.startAt = 0; }
      showPlaying();
      break;
    case 'pause': sc.playing = false; showPlaying(); save(); break;
    case 'playProgress': if (Number.isFinite(v?.currentPosition) && !sc.startAt) { sc.pos = v.currentPosition / 1000; if (!seeking) showTime(); } break;
    case 'getDuration':
      if (!Number.isFinite(v)) break;
      sc.dur = v / 1000; showTime();
      if (!sc.item.playlist && !sc.item.duration) { sc.item.duration = sc.dur; indexTracks(); save(); render(); }
      break;
    case 'getSounds': if (Array.isArray(v)) sc.count = v.length; break;
    case 'getCurrentSoundIndex': if (Number.isInteger(v)) sc.index = v; break;
    case 'getCurrentSound':
      if (v && typeof v.title === 'string') { sc.title = v.title; sc.artist = String(v.user?.username || sc.item.artist); showNow(); }
      break;
    case 'finish': {
      // Une liste enchaîne d'elle-même ; sinon on passe au morceau suivant de la file.
      sc.playing = false; clearTimeout(sc.timer);
      const more = sc.item.playlist && sc.index < sc.count - 1;
      sc.timer = setTimeout(() => { if (sc.on && !sc.playing) next(true); }, more ? 5000 : 100);
      break;
    }
    case 'error': clearTimeout(sc.timer); sc.loaded = false; failed(`SoundCloud ne peut pas lire « ${sc.title} » ici.`); break;
  }
});
/** Cherche un lien et l'ajoute. Renvoie la fiche, ou null après avoir expliqué le problème. */
async function addLink(text) {
  const { item, error, search } = await api.soundcloud(text);
  if (error) { toast(error, search && { label: 'Le chercher', run: () => api.open('search', search) }); return null; }
  let l = links.find((x) => x.url === item.url);
  if (l) l.hidden = false; else links.push(l = item);
  indexTracks(); save();
  return byId.get(linkId(l));
}
function removeLink(l) {
  const before = links.slice();
  // Encore utilisé dans une playlist ou en favori : on le cache seulement de cette page.
  if (used(linkId(l))) l.hidden = true; else links = links.filter((x) => x !== l);
  indexTracks(); save(); render();
  toast('Retiré de la page SoundCloud', { label: 'Annuler', run: () => { links = before; l.hidden = false; indexTracks(); save(); render(); } });
}
function soundcloudPage() {
  if (!$('head').querySelector('.paste')) {
    const input = el('input', { id: 'sc-link', type: 'text', placeholder: 'Colle un lien SoundCloud', 'aria-label': 'Lien SoundCloud', spellcheck: 'false' });
    const button = el('button', { class: 'primary' }, 'Ajouter');
    const submit = async (e) => {
      e.preventDefault();
      if (!input.value.trim() || button.disabled) return;
      button.disabled = true; button.textContent = 'Recherche...';
      const t = await addLink(input.value);
      button.disabled = false; button.textContent = 'Ajouter';
      if (!t) return;
      input.value = ''; toast(`« ${t.title} » ajouté`); render();
    };
    setHead('SoundCloud', 'Lecture en ligne, avec le lecteur officiel.');
    $('head').firstChild.append(el('form', { class: 'paste', onsubmit: submit }, input, button));
  }
  const all = links.filter((l) => !l.hidden).map((l) => byId.get(linkId(l)));
  const words = searchWords(), l = all.filter((t) => words.every((w) => t.key.includes(w)));
  view.tracks = l;
  if (l.length) return trackList(l, false);
  if (all.length) return empty('Aucun résultat', 'Aucun de tes liens ne correspond.');
  empty('Aucun lien pour le moment', 'Sur SoundCloud, clique sur Partager puis Copier le lien, et colle-le ici. Ça marche pour un morceau, une playlist ou un artiste.', { label: 'Voir le tuto', run: () => go({ name: 'tuto' }) });
}
const playingNow = () => { const t = byId.get(queue.current); return t && sc.on ? { ...t, title: sc.title, artist: sc.artist } : t; };

// ---- Tuto ----
const TUTO = [
  { id: 'soundcloud', name: 'SoundCloud', intro: 'Le plus simple : le morceau se lit directement dans Platine.',
    steps: ['Ouvre ton morceau sur SoundCloud.', 'Clique sur Partager, puis sur Copier le lien.', 'Dans Platine, ouvre une playlist et clique sur « Ajouter un lien SoundCloud ». Tu peux aussi passer par la page SoundCloud.', 'Colle le lien et valide. C’est prêt.'],
    note: 'Il faut internet pour écouter. Quelques morceaux sont bloqués par leur artiste ou réservés aux abonnés.', actions: [['Ouvrir SoundCloud', () => api.open('site', 'soundcloud')], ['Aller à la page SoundCloud', () => go({ name: 'soundcloud' })]] },
  { id: 'pc', name: 'Fichiers sur ton PC', intro: 'MP3, FLAC, WAV, M4A et OGG. Ça marche sans internet, avec la meilleure qualité.',
    steps: ['Range tes morceaux dans un dossier, par exemple Musique.', 'Clique sur « Ajouter un dossier » ci-dessous et choisis ce dossier. Une seule fois suffit.', 'Plus tard, dépose de nouveaux morceaux dans ce dossier : Platine les trouve à son prochain lancement.'],
    note: 'Pour les voir tout de suite, clique sur Actualiser dans les Paramètres.', actions: [['Ajouter un dossier', () => api.addFolder()]] },
  { id: 'spotify', name: 'Spotify et Deezer', intro: 'Leurs morceaux sont verrouillés : même téléchargés, ils ne se lisent que chez eux. Platine t’aide à retrouver le même titre ailleurs.',
    steps: ['Dans Spotify ou Deezer, clique sur Partager puis Copier le lien du morceau.', 'Colle-le ici : Platine lit le titre et ouvre la recherche SoundCloud dans ton navigateur.', 'Choisis le bon morceau, copie son lien SoundCloud et ajoute-le à ta playlist.'], find: true,
    note: 'Évite les sites qui promettent de convertir Spotify en MP3 : ils ne respectent pas ses règles et cachent souvent des virus.' },
  { id: 'autres', name: 'YouTube et Apple Music', intro: 'Leurs morceaux ne peuvent pas être sortis de leur appli non plus.',
    steps: ['Cherche le même titre sur SoundCloud : beaucoup d’artistes sont sur les deux.', 'Si tu l’as acheté sur iTunes (pas en abonnement), le fichier M4A est à toi : mets-le dans ton dossier de musique.'], actions: [['Ouvrir SoundCloud', () => api.open('site', 'soundcloud')]] },
  { id: 'acheter', name: 'Télécharger légalement', intro: 'Pour avoir de vrais fichiers, à garder pour toujours.',
    steps: ['Bandcamp : beaucoup d’artistes indépendants, parfois à prix libre. Choisis FLAC pour le meilleur son.', 'Qobuz : achat de titres connus en qualité CD ou mieux.', 'Jamendo et Free Music Archive : musique gratuite et autorisée.', 'Mets les fichiers dans ton dossier de musique.'],
    actions: [['Bandcamp', () => api.open('site', 'bandcamp')], ['Qobuz', () => api.open('site', 'qobuz')], ['Jamendo', () => api.open('site', 'jamendo')], ['Free Music Archive', () => api.open('site', 'fma')]] },
];
function tuto() {
  draw = null;
  const x = TUTO.find((t) => t.id === view.tab) || TUTO[0];
  const find = () => {
    const input = el('input', { id: 'find', type: 'text', placeholder: 'Colle un lien Spotify ou Deezer', 'aria-label': 'Lien Spotify ou Deezer', spellcheck: 'false' });
    return el('form', { class: 'paste', onsubmit: async (e) => {
      e.preventDefault(); if (!input.value.trim()) return;
      const { item, error, search } = await api.soundcloud(input.value);
      if (search) { api.open('search', search); toast(`Recherche de « ${search} » dans ton navigateur`); }
      else toast(item ? 'C’est déjà un lien SoundCloud : ajoute-le à une playlist.' : /open\.spotify|deezer\.com/.test(input.value) ? 'Titre introuvable. Vérifie le lien et ta connexion.' : 'Colle un lien de morceau open.spotify.com ou deezer.com.');
    } }, input, el('button', { class: 'primary' }, 'Trouver sur SoundCloud'));
  };
  $('content').replaceChildren(el('div', { class: 'tuto' },
    el('div', { class: 'tabs', role: 'tablist' }, ...TUTO.map((t) => el('button', { role: 'tab', 'aria-selected': t === x, onclick: () => { view.tab = t.id; tuto(); } }, t.name))),
    el('section', {}, el('h2', {}, x.name), el('p', {}, x.intro), el('ol', {}, ...x.steps.map((s) => el('li', {}, s))), x.find && find(),
      x.note && el('p', { class: 'note' }, x.note), x.actions && el('div', { class: 'actions' }, ...x.actions.map(([l, f], i) => el('button', { class: i ? 'text' : 'primary', onclick: f }, l))))));
}

// ---- Son ----
let applied = 0;
/** Règle l'égaliseur et, si demandé, met le morceau en cours au même volume que les autres. */
async function applySound() {
  const run = ++applied, id = queue.current, t = byId.get(id);
  sound.apply(tone.bands, tone.level, levels[id]);
  if (!tone.level && !tone.bands.some((b) => b)) return;
  const following = queue.items[queue.pos + 1];
  for (const k of [id, following]) {
    const x = byId.get(k);
    if (!x || x.link || levels[k] || x.duration > 1200) continue;
    try { levels[k] = await measure(`/media/${k}`); } catch { levels[k] = { loudness: null, peak: 0 }; }
    if (run !== applied) return;
    if (k === id && t) sound.apply(tone.bands, tone.level, levels[k], true);
    save();
  }
}
function quality(t) {
  const q = t?.quality;
  if (t?.link) return 'SoundCloud, son compressé en ligne';
  if (!q) return '';
  const khz = q.rate ? `${(q.rate / 1000).toLocaleString('fr-FR')} kHz` : '';
  return [q.codec, q.lossless ? 'sans perte' : q.kbps ? `${q.kbps} kbit/s` : '', q.lossless && q.bits ? `${q.bits} bits` : '', khz].filter(Boolean).join(', ');
}
function soundSection() {
  const sliders = [];
  const paintBand = (r) => { fill(r, ((+r.value + 12) / 24) * 100); r.setAttribute('aria-valuetext', `${r.value} dB`); r.nextElementSibling.textContent = `${r.value > 0 ? '+' : ''}${(+r.value).toLocaleString('fr-FR')}`; };
  const presets = el('div', { class: 'tabs' });
  const showPresets = () => presets.replaceChildren(...Object.entries(PRESETS).map(([k, p]) => el('button', { 'aria-selected': tone.preset === k, onclick: () => {
    tone.preset = k; tone.bands = p.bands.slice(); sliders.forEach((r, i) => { r.value = tone.bands[i]; paintBand(r); }); showPresets(); applySound(); save();
  } }, p.name)), ...(tone.preset === 'perso' ? [el('button', { 'aria-selected': true }, 'Mon réglage')] : []));
  const eq = el('div', { class: 'eq' }, ...BANDS.map((f, i) => {
    const r = el('input', { id: `eq-${f}`, type: 'range', min: -12, max: 12, step: 0.5, 'aria-label': `${f} hertz`, oninput: () => { tone.bands[i] = +r.value; tone.preset = tone.bands.some((b) => b) ? 'perso' : 'origine'; paintBand(r); showPresets(); applySound(); save(); } });
    r.value = tone.bands[i]; sliders.push(r);
    const col = el('label', {}, r, el('b', {}), el('span', {}, f < 1000 ? f : `${f / 1000}k`)); paintBand(r); return col;
  }));
  showPresets();
  const level = el('input', { id: 'level', type: 'checkbox', role: 'switch', onchange: (e) => { tone.level = e.target.checked; applySound(); save(); } }); level.checked = tone.level;
  const q = quality(byId.get(queue.current));
  return el('section', {}, el('h2', {}, 'Son'), el('p', {}, '« Son Platine » est réglé pour être beau tout de suite, au casque comme aux écouteurs. « Son d’origine » laisse la musique telle que l’artiste l’a faite.'),
    presets, eq,
    el('label', { class: 'switch' }, level, el('span', {}, el('strong', {}, 'Même volume pour tous les morceaux'), 'Plus besoin de toucher au volume entre deux titres.')),
    el('p', { class: 'note' }, (q ? `Morceau en cours : ${q}. ` : '') + 'Ces réglages agissent sur tes fichiers, pas sur SoundCloud.'));
}

// ---- Clé d'accès ----
function gate(code) {
  const problem = el('p', { class: 'problem', role: 'alert' });
  const input = el('input', { id: 'gate-key', 'aria-label': 'Clé d’accès', placeholder: 'PLATINE-...', autocomplete: 'off', spellcheck: 'false', oninput: () => problem.replaceChildren() });
  const attempt = async (run) => { const r = await run(); if (r.error) { problem.replaceChildren(r.error); input.select(); } };
  $('gate').replaceChildren(el('div', { class: 'gate-top' }), el('div', { class: 'gate-body' },
    el('h1', {}, 'Entre ta clé d’accès'), el('p', {}, 'Platine s’ouvre avec une clé faite pour ton PC. Tu ne la tapes qu’une fois.'),
    el('ol', {},
      el('li', {}, el('b', {}, 'Envoie ce code à la personne qui te donne Platine'), el('div', { class: 'code' }, el('output', { id: 'gate-code' }, code), textButton('Copier le code', () => { api.copy(code); toast('Code copié'); }))),
      el('li', {}, el('b', {}, 'Colle la clé qu’elle te renvoie'), el('form', { class: 'paste', onsubmit: (e) => { e.preventDefault(); if (input.value.trim()) attempt(() => api.unlock(input.value)); else input.focus(); } }, input, el('button', { class: 'primary' }, 'Ouvrir Platine')), problem))), $('update'));
  for (const n of ['aside', 'main', 'footer']) document.querySelector(n).hidden = true;
  $('gate').hidden = false; input.focus();
}
function keySection() {
  if (!owner) return null;
  const input = el('input', { id: 'friend-code', 'aria-label': 'Code du PC de ton pote', placeholder: 'Son code, par exemple ABCD-EFGH-JKLM', autocomplete: 'off', spellcheck: 'false' }), out = el('div', { id: 'new-key', role: 'status' });
  return el('section', {}, el('h2', {}, 'Clés d’accès'), el('p', {}, 'Tu es le owner de Platine : toi seul peux créer des clés. Ton pote installe l’appli et t’envoie le code affiché. Sa clé ne marchera que sur son PC.'),
    el('form', { class: 'paste', onsubmit: async (e) => {
      e.preventDefault(); if (!input.value.trim()) return input.focus();
      const r = await api.makeKey(input.value);
      out.replaceChildren(r.error ? el('p', { class: 'problem' }, r.error) : el('div', {}, el('p', {}, `Clé pour ${r.code}, déjà copiée. Colle-la dans un message à ton pote.`), el('code', {}, r.key), textButton('Copier la clé', () => { api.copy(r.key); toast('Clé copiée'); })));
    } }, input, el('button', { class: 'primary' }, 'Créer la clé')), out);
}

// ---- Mise à jour ----
function showUpdate() {
  const { status, version, percent } = update;
  const text = { available: 'Nouvelle mise à jour', downloading: `Téléchargement ${percent || 0} %`, ready: 'Platine redémarre...', failed: 'La mise à jour a échoué' }[status];
  $('update').replaceChildren(...(text ? [el('strong', {}, text), ...(status === 'available' ? [el('span', {}, `Platine ${version}`)] : []),
    ...(status === 'available' || status === 'failed' ? [el('button', { class: 'primary', onclick: () => api.installUpdate() }, status === 'failed' ? 'Réessayer' : 'Mettre à jour')] : [])] : []));
  updateDialog();
}
/** Au lancement, la mise à jour est proposée au milieu de l'appli. Plus tard dans la journée, seulement dans le menu. */
let updateAsked = false;
function updateDialog() {
  const d = $('update-dialog'), { status, version: v, percent, news = [] } = update;
  if (!d.open) {
    if (status !== 'available' || updateAsked || performance.now() > 60000 || $('dialog').open || sessionStorage.getItem('plus-tard') === v) return;
    updateAsked = true;
  } else if (status === 'none') return d.close();
  const install = (label) => el('button', { class: 'primary', onclick: () => api.installUpdate() }, label);
  const later = textButton('Plus tard', () => d.close());
  const [title, text, ...actions] = {
    available: ['Nouvelle mise à jour', `Platine ${v} est là. Ta musique, tes playlists et tes réglages ne bougent pas.`, later, install('Mettre à jour')],
    downloading: ['Téléchargement', `Platine redémarre toute seule à la fin. ${percent || 0} %`],
    ready: ['Installation', 'Platine se ferme et revient dans un instant.'],
    failed: ['La mise à jour a échoué', 'Regarde ta connexion internet, puis réessaie.', later, install('Réessayer')],
  }[status];
  const bar = el('div', { class: 'progress' }, el('i', { style: `width:${status === 'ready' ? 100 : percent || 0}%` }));
  d.replaceChildren(el('h2', { id: 'update-title' }, title), el('p', {}, text), status === 'available' && news.length ? el('ul', { class: 'news' }, ...news.map((n) => el('li', {}, n))) : '', actions.length ? el('div', { class: 'actions' }, ...actions) : bar);
  if (!d.open) d.showModal();
  d.querySelector('.primary')?.focus();
}
$('update-dialog').addEventListener('close', () => sessionStorage.setItem('plus-tard', update.version || ''));
const updateSection = () => el('section', {}, el('h2', {}, 'Platine'), el('p', {}, `Version ${version}.${update.status === 'off' ? '' : ' Les nouvelles versions sont proposées ici et dans le menu.'}`),
  update.status !== 'off' && el('div', { class: 'actions' }, el('button', { class: 'text', onclick: async (e) => {
    const b = e.currentTarget; b.disabled = true; const r = await api.checkUpdate(); b.disabled = false;
    if (r.unreachable) toast('Impossible de vérifier. Regarde ta connexion internet.'); else if (r.status === 'none') toast('Tu as déjà la dernière version.');
  } }, 'Rechercher une mise à jour')));

// ---- Lecture ----
function load(autoplay, position = 0) {
  const id = queue.current;
  resumeAt = position;
  const t = byId.get(id);
  if (t?.link) {
    audio.pause(); audio.removeAttribute('src'); audio.load(); openLink(t, autoplay, position);
  } else if (id === null) { closeLink(); audio.removeAttribute('src'); audio.load(); resumeAt = 0; }
  else {
    closeLink();
    audio.src = `/media/${id}`;
    if (position) audio.currentTime = position;
    if (autoplay) audio.play().catch(() => { /* l'événement error s'en charge */ });
  }
  showNow(); showPlaying(); applySound(); save();
}
function playList(ids, start = 0) {
  if (!ids.length) return;
  failures = 0; queue.set(ids, start); load(true); render();
}
function toggle() {
  if (sc.on) { failures = 0; if (!sc.loaded) { sc.startAt = sc.pos; return startLink(); } return scSend(sc.playing ? 'pause' : 'play'); }
  if (queue.current === null) { const l = view.tracks?.length ? view.tracks : lib.tracks; return playList(l.map((t) => t.id)); }
  if (audio.paused) { failures = 0; audio.error ? load(true) : audio.play().catch(() => {}); } else audio.pause();
}
function next(auto = false) {
  if (sc.on && !auto && sc.item.playlist && sc.index < sc.count - 1) return scSend('next');
  if (queue.next(auto) !== null) { load(true); render(); }
  else if (auto) { if (sc.on) load(false); else audio.currentTime = 0; showNow(); showPlaying(); }
}
function prev() {
  if (sc.on && (sc.pos > 3 || queue.items.length < 2)) { sc.pos = 0; showTime(); return scSend('seekTo', 0); }
  if (sc.on && sc.item.playlist && sc.index > 0) return scSend('prev');
  if (audio.currentTime > 3 || queue.current === null) { audio.currentTime = 0; return; }
  queue.prev(); load(true); render();
}
/** Explique, puis passe au suivant, sans tourner en boucle si tout échoue. */
function failed(text) {
  toast(text);
  sc.playing = false; showPlaying();
  if (++failures < Math.min(queue.items.length, 10) && queue.next() !== null) { load(true); render(); }
}
function removeFromQueue(i) {
  const playing = sc.on ? sc.playing : !audio.paused, wasLast = i === queue.items.length - 1;
  if (queue.removeAt(i)) load(playing && !wasLast);
  save(); render();
}
let draw = null, artUrl;
async function showNow() {
  const t = playingNow(), id = queue.current;
  $('now-title').textContent = t ? t.title : id ? 'Morceau introuvable' : 'Rien en lecture';
  $('now-artist').textContent = t ? artistOf(t) + (sc.on ? ', sur SoundCloud' : '') : '';
  document.title = t ? `${t.title} - ${artistOf(t)}` : 'Platine';
  $('disc-label').style.backgroundImage = t?.cover ? `url("/thumb/${t.cover}")` : '';
  $('now-fav').hidden = !t;
  if (t) { const f = favorites.has(id); setButton('now-fav', 'star', f ? 'Retirer des favoris' : 'Ajouter aux favoris'); $('now-fav').classList.toggle('fav', f); }
  setButton('shuffle', 'shuffle', 'Lecture aléatoire', queue.shuffle);
  setButton('repeat', queue.repeat === 'one' ? 'one' : 'repeat', { off: 'Répéter', all: 'Répétition de toute la file', one: 'Répétition de ce titre' }[queue.repeat], queue.repeat !== 'off');
  showTime(); applyTheme(); tellMini();
  let artwork = [];
  if (t?.cover) {
    try {
      const blob = await (await fetch(`/thumb/${t.cover}`)).blob();
      if (playingNow()?.cover !== t.cover) return;
      if (artUrl) URL.revokeObjectURL(artUrl);
      artwork = [{ src: artUrl = URL.createObjectURL(blob), type: blob.type }];
    } catch { /* la pochette Windows est facultative */ }
  }
  navigator.mediaSession.metadata = t ? new MediaMetadata({ title: t.title, artist: artistOf(t), album: t.album, artwork }) : null;
}
const total = () => (sc.on ? sc.dur : Number.isFinite(audio.duration) ? audio.duration : byId.get(queue.current)?.duration || 0);
const fill = (r, p) => r.style.setProperty('--p', p + '%');
function showTime() {
  const d = total(), now = seeking ? ($('seek').value / 1000) * d : sc.on ? sc.pos : audio.currentTime || resumeAt;
  if (!seeking) $('seek').value = d ? (now / d) * 1000 : 0;
  fill($('seek'), d ? (now / d) * 100 : 0);
  // On ne touche au texte que s'il change : une fois par seconde au lieu de quatre.
  const a = clock(now), b = clock(d);
  if ($('t-now').textContent !== a || $('t-end').textContent !== b) { $('t-now').textContent = a; $('t-end').textContent = b; $('seek').setAttribute('aria-valuetext', `${a} sur ${b}`); }
}
function showPlaying() {
  const on = sc.on ? sc.playing : !audio.paused;
  setButton('play', on ? 'pause' : 'play', on ? 'Pause' : 'Lecture');
  $('disc').classList.toggle('on', on);
  navigator.mediaSession.playbackState = on ? 'playing' : 'paused'; tellMini(); api.tellPlaying(on);
}
function setVolume(v, m = false) {
  volume = Math.max(0, Math.min(100, Math.round(v))); muted = m;
  audio.volume = (volume / 100) ** 2; audio.muted = muted;
  if (sc.on) scVolume();
  const shown = muted ? 0 : volume;
  $('volume').value = shown; fill($('volume'), shown);
  setButton('mute', shown ? 'volume' : 'muted', shown ? 'Couper le son' : 'Remettre le son');
}
audio.addEventListener('play', showPlaying); audio.addEventListener('playing', () => stage.run()); audio.addEventListener('pause', () => stage.run());
audio.addEventListener('pause', () => { showPlaying(); save(); });
audio.addEventListener('playing', () => { failures = 0; });
audio.addEventListener('ended', () => next(true));
audio.addEventListener('durationchange', () => { showTime(); tellMini(); });
audio.addEventListener('error', () => {
  if (queue.current === null || !audio.hasAttribute('src')) return;
  showPlaying();
  const t = byId.get(queue.current);
  failed(`Impossible de lire « ${t ? t.title : 'ce morceau'} » : fichier introuvable ou format non pris en charge.`);
});
let leaving = false, lastSave = 0, lastPosition = 0;
audio.addEventListener('timeupdate', () => {
  if (!seeking && !document.hidden && awake()) showTime();
  if (Date.now() - lastSave > 10000) { lastSave = Date.now(); save(); tellMini(); }
  if (Date.now() - lastPosition > 1000 && Number.isFinite(audio.duration) && audio.duration > 0) { lastPosition = Date.now(); navigator.mediaSession.setPositionState({ duration: audio.duration, position: Math.min(audio.currentTime, audio.duration) }); }
});
audio.addEventListener('seeked', () => { lastPosition = 0; tellMini(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) showTime(); });
$('seek').addEventListener('input', () => { seeking = true; showTime(); });
$('seek').addEventListener('change', () => { seeking = false; const at = ($('seek').value / 1000) * total(); if (sc.on) { sc.pos = at; if (sc.loaded) scSend('seekTo', at * 1000); } else if (audio.hasAttribute('src')) audio.currentTime = ($('seek').value / 1000) * total(); showTime(); });
$('volume').addEventListener('input', (e) => { setVolume(+e.target.value); save(); });
$('mute').onclick = () => { setVolume(volume || 50, !muted && volume > 0); save(); };
$('play').onclick = toggle; $('next').onclick = () => next(); $('prev').onclick = prev;
$('shuffle').onclick = () => { queue.toggleShuffle(); showNow(); save(); render(); };
$('repeat').onclick = () => { queue.cycleRepeat(); showNow(); save(); };
$('now-fav').onclick = () => toggleFavorite(queue.current);
for (const [k, f] of Object.entries({ play: toggle, pause: toggle, nexttrack: () => next(), previoustrack: prev, seekto: (d) => { sc.on ? scSend('seekTo', d.seekTime * 1000) : audio.currentTime = d.seekTime; } })) navigator.mediaSession.setActionHandler(k, f);

// ---- Affichage ----
function go(v) {
  const had = draft; view = v; draft = v.draft || null; if (had || draft) applyTheme();
  $('content').replaceChildren(); $('search').value = ''; render(true); $('scroll').scrollTop = 0; draw?.(); }
const ROW = 56;
function trackRow(t, i, tracks) {
  const isQueue = view.name === 'file', fav = favorites.has(t.id);
  const now = isQueue ? i === queue.pos : t.id === queue.current;
  const play = () => { if (isQueue) { failures = 0; queue.jump(t.qi); load(true); render(); } else playList(tracks.map((x) => x.id), i); };
  const menu = (x, y) => trackMenu(x, y, t, t.qi);
  const row = el('div', {
    class: `row${(isQueue ? t.qi === queue.pos : now) ? ' playing' : ''}${isQueue && t.qi < queue.pos ? ' past' : ''}`,
    ondblclick: (e) => { if (!e.target.closest('button')) play(); }, oncontextmenu: (e) => { e.preventDefault(); menu(e.clientX, e.clientY); },
  },
  el('button', { class: 'song', onclick: play, title: `Lire ${t.title}` }, cover(t.cover, albumOf(t)), el('span', {}, t.title)),
  el('span', {}, artistOf(t)), el('span', { class: 'album' }, albumOf(t)),
  iconButton('star', fav ? 'Retirer des favoris' : 'Ajouter aux favoris', () => toggleFavorite(t.id), fav ? 'like fav' : 'like'),
  el('span', { class: 'time' }, t.link && !t.duration ? '' : clock(t.duration)),
  iconButton('more', 'Plus d’actions', (e) => { const r = e.currentTarget.getBoundingClientRect(); menu(r.right - 230, r.bottom); }));
  row.style.top = i * ROW + 'px';
  return row;
}
/** N'affiche que les lignes visibles : une bibliothèque de 20 000 titres reste fluide. */
function trackList(tracks, sortable) {
  const list = el('div', { class: 'list' });
  list.style.height = tracks.length * ROW + 'px';
  const head = (key, label, cls) => sortable
    ? el('button', { class: cls, 'aria-pressed': sort.key === key, onclick: () => { sort = { key, dir: sort.key === key ? -sort.dir : 1 }; render(); } }, label + (sort.key === key ? (sort.dir > 0 ? ' ↑' : ' ↓') : ''))
    : el('span', { class: cls }, label);
  $('cols').replaceChildren(el('div', { class: 'row cols' }, head('title', 'Titre'), head('artist', 'Artiste'), head('album', 'Album', 'album'), el('span'), head('duration', 'Durée', 'time'), el('span')));
  $('content').replaceChildren(list);
  let from = -1, to = -1;
  draw = () => {
    const s = $('scroll'), a = Math.max(0, Math.floor(s.scrollTop / ROW) - 6), b = Math.min(tracks.length, a + Math.ceil(s.clientHeight / ROW) + 13);
    if (a === from && b === to) return;
    from = a; to = b;
    list.replaceChildren(...tracks.slice(a, b).map((t, i) => trackRow(t, a + i, tracks)));
  };
  draw();
}
$('scroll').addEventListener('scroll', () => draw?.(), { passive: true });
addEventListener('resize', () => draw?.());

function cards(items, cls, sub, open) {
  draw = null;
  $('content').replaceChildren(el('div', { class: `grid ${cls}` }, ...items.map((a) => el('button', { onclick: () => open(a), title: a.name }, cover(a.cover, a.name), el('strong', {}, a.name), el('span', {}, sub(a))))));
}
function empty(title, text, button, other) {
  draw = null;
  $('content').replaceChildren(el('div', { class: 'empty' }, el('h2', {}, title), el('p', {}, text), button && el('button', { class: 'primary', onclick: button.run }, button.label), other && el('button', { class: 'text', onclick: other.run }, other.label)));
}
function setHead(title, sub, { art, tracks, extra = [] } = {}) {
  const ids = tracks?.map((t) => t.id);
  $('head').replaceChildren(...(art ? [art] : []), el('div', {}, el('h1', {}, title), sub && el('p', {}, sub),
    (ids?.length || extra.length) ? el('div', { class: 'actions' },
      ids?.length > 0 && el('button', { class: 'primary', onclick: () => playList(ids, queue.shuffle ? Math.floor(Math.random() * ids.length) : 0) }, 'Tout lire'),
      ...extra) : null));
}
const textButton = (label, run) => el('button', { class: 'text', onclick: run }, label);
const summary = (l) => `${plural(l.length, 'titre')}, ${length(l.reduce((n, t) => n + t.duration, 0))}`;
let memo = {};
/** Garde le dernier tri de la bibliothèque : trier 20 000 titres à chaque clic se sent. */
function sorted(l) {
  if (memo.list === l && memo.key === sort.key && memo.dir === sort.dir) return memo.result;
  const result = sortTracks(l);
  if (l === lib.tracks) memo = { list: l, ...sort, result };
  return result;
}
const sortTracks = (l) => {
  const v = { title: (t) => t.title, artist: artistOf, album: albumOf, duration: (t) => t.duration }[sort.key];
  return l.slice().sort((a, b) => sort.dir * (sort.key === 'duration' ? a.duration - b.duration : collator.compare(v(a), v(b))) || collator.compare(a.title, b.title));
};
const NAV = [['titres', 'note', 'Titres'], ['albums', 'album', 'Albums'], ['artistes', 'person', 'Artistes'], ['favoris', 'star', 'Favoris'], ['file', 'queue', 'File d’attente'], ['soundcloud', 'cloud', 'SoundCloud']];

const searchWords = () => fold($('search').value.trim()).split(/\s+/).filter(Boolean);
const scanLabel = () => (scan?.total ? `Analyse : ${scan.done} sur ${scan.total}` : 'Paramètres');
function render() {
  const parent = { album: 'albums', artiste: 'artistes' }[view.name] || view.name;
  $('nav').replaceChildren(...NAV.map(([n, i, l]) => el('button', { 'aria-current': parent === n && 'page', title: l, 'aria-label': l, onclick: () => go({ name: n }) }, icon(i), el('span', {}, l))));
  $('playlists').replaceChildren(...(playlists.length ? playlists.map((p) => el('button', { 'aria-current': view.name === 'playlist' && view.id === p.id && 'page', title: p.name, 'aria-label': p.name, onclick: () => go({ name: 'playlist', id: p.id }) }, icon('list'), el('span', {}, p.name)))
    : [el('p', {}, 'Clique sur + pour créer ta première playlist.')]));
  $('nav-end').replaceChildren(miniButton(), el('button', { 'aria-current': view.name === 'tuto' && 'page', title: 'Ajouter de la musique', onclick: () => go({ name: 'tuto' }) }, icon('help'), el('span', {}, 'Ajouter de la musique')), el('button', { 'aria-current': ['parametres', 'catalogue', 'theme'].includes(view.name) && 'page', title: 'Paramètres', onclick: () => go({ name: 'parametres' }) }, icon('gear'), el('span', { id: 'settings-label' }, scanLabel())));
  view.tracks = null; $('cols').replaceChildren();
  $('sc-box').classList.toggle('away', view.name !== 'soundcloud');
  if (view.name === 'soundcloud') return soundcloudPage();
  if (view.name === 'tuto') { setHead('Ajouter de la musique', 'Où se trouve ta musique ?'); return $('content').querySelector('.tuto') ? undefined : tuto(); }
  if (view.name === 'parametres') { setHead('Paramètres'); return settings(); }
  if (view.name === 'catalogue') { setHead('Choisir mon thème', 'Clique sur un thème pour l’essayer tout de suite.'); return catalogue(); }
  if (view.name === 'theme') { setHead(view.isNew ? 'Créer mon thème' : 'Modifier mon thème', 'Toute l’appli change en direct pendant tes réglages.'); return editor(); }

  if (!lib.tracks.length && ['titres', 'albums', 'artistes', 'album', 'artiste'].includes(view.name)) {
    setHead(NAV.find((n) => n[0] === parent)[2]);
    if (scan) return empty('Lecture de ta musique', scan.total ? `${scan.done} sur ${plural(scan.total, 'fichier')}` : 'Recherche des fichiers...');
    if (lib.folders.length) return empty('Aucune musique trouvée', 'Ces dossiers ne contiennent pas de fichier MP3, FLAC, WAV, M4A ou OGG.', { label: 'Voir mes dossiers', run: () => go({ name: 'parametres' }) });
    return empty('Ajoute ta musique', 'Choisis le dossier où se trouvent tes morceaux. Platine les lit sans jamais les modifier. Tu écoutes sur SoundCloud, Spotify ou Deezer ? Le tuto t’explique quoi faire.', { label: 'Choisir un dossier', run: () => api.addFolder() }, { label: 'Voir le tuto', run: () => go({ name: 'tuto' }) });
  }
  const q = searchWords();
  const hit = (key) => q.every((w) => key.includes(w));
  const none = () => empty('Aucun résultat', `Rien ne correspond à « ${$('search').value.trim()} » ici.`);
  const showTracks = (all, sortable, whenEmpty) => {
    let l = sortable ? sorted(all) : all;
    if (q.length) l = l.filter((t) => hit(t.key));
    view.tracks = l;
    if (l.length) trackList(l, sortable); else if (q.length) none(); else whenEmpty?.();
  };
  switch (view.name) {
    case 'albums': case 'artistes': {
      const isAlbum = view.name === 'albums', l = (isAlbum ? albums : artists).filter((a) => hit(fold(a.name + ' ' + (a.artist || ''))));
      setHead(isAlbum ? 'Albums' : 'Artistes', isAlbum ? plural(albums.length, 'album') : plural(artists.length, 'artiste'));
      if (!l.length) return none();
      return cards(l, isAlbum ? '' : 'artists', isAlbum ? (a) => a.artist : (a) => plural(a.tracks.length, 'titre'), (a) => go({ name: isAlbum ? 'album' : 'artiste', id: a.key }));
    }
    case 'album': case 'artiste': {
      const isAlbum = view.name === 'album', a = (isAlbum ? albums : artists).find((x) => x.key === view.id);
      if (!a) return go({ name: parent });
      const year = isAlbum && a.tracks.find((t) => t.year)?.year;
      setHead(a.name, (isAlbum ? a.artist + (year ? `, ${year}` : '') + '. ' : '') + summary(a.tracks), { art: cover(a.cover, a.name), tracks: a.tracks,
        extra: [el('button', { class: 'text', onclick: (e) => openMenu(e.clientX, e.clientY, playlistMenu(a.tracks.map((t) => t.id))) }, 'Ajouter à une playlist')] });
      return showTracks(a.tracks, false);
    }
    case 'favoris': {
      const l = [...favorites].map((id) => byId.get(id)).filter(Boolean);
      setHead('Favoris', l.length ? summary(l) : '', { tracks: sorted(l) });
      return showTracks(l, true, () => empty('Pas encore de favoris', 'Clique sur l’étoile d’un morceau pour le retrouver ici.'));
    }
    case 'file': {
      const l = queue.items.map((id, qi) => byId.has(id) ? { ...byId.get(id), qi } : null).filter(Boolean);
      const left = queue.items.length - queue.pos - 1;
      setHead('File d’attente', l.length ? (left ? `Encore ${plural(left, 'titre')} après celui-ci` : 'Dernier titre') : '', { extra: l.length > 1 ? [textButton('Vider la file', () => { queue.clearRest(); save(); render(); })] : [] });
      return showTracks(l, false, () => empty('La file est vide', 'Lance un morceau : les suivants apparaîtront ici.'));
    }
    case 'playlist': {
      const p = playlists.find((x) => x.id === view.id);
      if (!p) return go({ name: 'titres' });
      const l = p.tracks.map((id) => byId.get(id)).filter(Boolean), lost = p.tracks.length - l.length;
      setHead(p.name, l.length || lost ? summary(l) + (lost ? `. ${plural(lost, 'titre introuvable', 'titres introuvables')}` : '') : '', { tracks: l,
        extra: [textButton('Ajouter un lien SoundCloud', () => askName('Ajouter un lien SoundCloud', '', 'Ajouter', async (v) => { toast('Recherche du morceau...'); const t = await addLink(v); if (t) addTo(p, [t.id]); }, { max: 2000, hint: 'Colle le lien ici' })), textButton('Renommer', () => askName('Renommer la playlist', p.name, 'Renommer', (n) => { p.name = n; save(); render(); })), textButton('Supprimer', () => deletePlaylist(p))] });
      return showTracks(l, false, () => empty('Cette playlist est vide', 'Clic droit sur un morceau, puis choisis « Ajouter à ». Ou colle un lien SoundCloud avec le bouton au-dessus.', { label: 'Voir mes titres', run: () => go({ name: 'titres' }) }));
    }
    default:
      setHead('Titres', summary(lib.tracks), { tracks: sorted(lib.tracks) });
      return showTracks(lib.tracks, true);
  }
}

// ---- Démarrage ----
$('search-icon').append(icon('search')); $('new-playlist').append(icon('plus')); $('prev').append(icon('prev')); $('next').append(icon('next'));
$('new-playlist').onclick = () => createPlaylist();
$('search').addEventListener('input', () => { $('scroll').scrollTop = 0; render(); });
addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.key.toLowerCase() === 'f') { e.preventDefault(); $('search').select(); return; }
  if ($('update-dialog').open) return;
  if ($('dialog').open || e.target.matches('input:not([type=range])')) { if (e.key === 'Escape' && e.target.id === 'search') { $('search').value = ''; render(); } return; }
  if (e.key === ' ' && !e.target.closest('button')) { e.preventDefault(); toggle(); }
  else if (e.ctrlKey && e.key === 'ArrowRight') { e.preventDefault(); next(); }
  else if (e.ctrlKey && e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
});
for (const n of ['dragover', 'drop']) addEventListener(n, (e) => e.preventDefault());

(async () => {
  const { library, state, ...info } = await api.start();
  version = info.version; update = info.update; owner = !!info.owner;
  if (info.locked) { applyTheme(); gate(info.code); api.onUpdate((u) => { update = u; showUpdate(); }); return showUpdate(); }
  favorites = new Set(Array.isArray(state.favorites) ? state.favorites : []);
  playlists = (Array.isArray(state.playlists) ? state.playlists : []).filter((p) => p && p.id && Array.isArray(p.tracks));
  themes = (Array.isArray(state.themes) ? state.themes : []).filter((t) => t && t.id).map(cleanTheme);
  themeId = state.themeId || 'platine'; followCover = !!state.followCover; stage.moving = state.moving !== false;
  links = (Array.isArray(state.links) ? state.links : []).filter((l) => l && /^https:\/\/soundcloud\.com\//.test(l.url)).map((l) => ({ ...l, title: String(l.title), artist: String(l.artist || '') }));
  queue = new Queue(state.queue || {});
  links = links.filter((l) => !l.hidden || used(linkId(l)));
  if (Array.isArray(state.tone?.bands) && state.tone.bands.length === BANDS.length) tone = { preset: String(state.tone.preset), bands: state.tone.bands.map((b) => between(b, -12, 12, 0)), level: !!state.tone.level };
  levels = state.levels && typeof state.levels === 'object' ? state.levels : {};
  setLibrary(library); setVolume(state.volume ?? 80, !!state.muted);
  if (queue.current !== null) load(false, state.position || 0); else showNow();
  showPlaying(); render();
  api.onScan((s) => { scan = s; if (!lib.tracks.length) render(); $('settings-label').textContent = scanLabel(); });
  api.onLibrary((l) => { setLibrary(l); render(); showNow(); });
  api.onUpdate((u) => { update = u; showUpdate(); }); showUpdate();
  api.onVisible((v) => { document.body.classList.toggle('asleep', !v); if (v) showTime(); stage.wake(v); if ($('clip').src) { if (v) $('clip').play().catch(() => {}); else $('clip').pause(); } });
  api.onMini((on) => { miniOn = on; $('mini-toggle')?.replaceWith(miniButton()); tellMini(); if (!leaving) save(); });
  api.onRemote((what) => ({ prev, play: toggle, next: () => next() })[what]?.());
  api.tellPlaying(false);
  if (state.mini) api.showMini(true);
  api.onProblem((m) => toast(m));
  addEventListener('pagehide', () => { leaving = true; clearTimeout(saveTimer); api.saveNow(snapshot()); });
})();
}
