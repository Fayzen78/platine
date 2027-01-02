// Test de l'appli complète : xvfb-run node test/e2e.cjs [exécutable]
const { _electron } = require('playwright');
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { execFileSync } = require('node:child_process'); const cle = require('./cle.cjs'), { newPair, makeKey, checkKey, ownerKey } = require('../lib/acces.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-e2e-')), music = path.join(tmp, 'Musique'), data = path.join(tmp, 'data');
const shots = process.env.SHOTS || tmp;
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const make = (file, title, artist, album, no, secs, art) => {
  const out = path.join(music, file); fs.mkdirSync(path.dirname(out), { recursive: true });
  const meta = ['-metadata', `title=${title}`, '-metadata', `artist=${artist}`, '-metadata', `album=${album}`, '-metadata', `track=${no}`];
  if (art) { ff('-f', 'lavfi', '-i', `${art}:s=300x300:d=1`, '-frames:v', '1', path.join(tmp, 'a.png')); ff('-f', 'lavfi', '-i', `sine=f=${200 + no * 60}:d=${secs}`, '-i', path.join(tmp, 'a.png'), '-map', '0', '-map', '1', '-c:v', 'png', ...meta, out); }
  else ff('-f', 'lavfi', '-i', `sine=f=${200 + no * 60}:d=${secs}`, ...meta, out);
};
const args = process.argv[2] ? { executablePath: process.argv[2], args: ['--no-sandbox'] } : { executablePath: require('electron'), args: ['--no-sandbox', path.join(__dirname, '..')] };
const start = async (first) => {
  const app = await _electron.launch({ ...args, env: { ...process.env, PLATINE_DATA: data } });
  const p = await app.firstWindow(); const errors = [];
  p.on('pageerror', (e) => errors.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text() + ' ' + m.location().url); });
  await p.waitForSelector(first ? '#gate-key' : '#nav button'); return { app, p, errors };
};
(async () => {
  const g = (a, b) => `gradients=c0=${a}:c1=${b}`;
  make('Marées/1.mp3', 'Sel et brume', 'Les Marées', 'Port d’hiver', 1, 60, g('0x1b6f8a', '0xf6d186'));
  make('Marées/2.flac', 'Phare éteint', 'Les Marées', 'Port d’hiver', 2, 60, g('0x1b6f8a', '0xf6d186'));
  make('Marées/3.ogg', 'Retour à quai', 'Les Marées', 'Port d’hiver', 3, 60);
  make('Néon/1.m4a', 'Minuit moins une', 'Néon Vallée', 'Périphérique', 1, 3);
  make('Néon/2.wav', 'Sortie 14', 'Néon Vallée', 'Périphérique', 2, 60);
  make('Éloi #1 100%/é&.opus', '<b>Gras</b>', 'Éloi', 'Carnets', 1, 60);
  make('zz.mp3', 'Zèbre', 'Éloi', 'Carnets', 2, 60, g('0xd1495b', '0xedae49'));
  fs.writeFileSync(path.join(music, 'abîmé.mp3'), 'pas du son');

  let { app, p, errors } = await start(true);
  // Sans clé, rien ne s'ouvre : ni l'écran, ni ce qu'il y a derrière.
  const code = await p.locator('#gate-code').innerText(), good = makeKey(cle.pair.secret, code);
  assert.ok(await p.evaluate(() => window.platine.addFolder().then(() => false, () => true)));
  assert.equal(await p.evaluate(() => window.platine.start().then((s) => 'library' in s)), false);
  assert.equal(await p.locator('aside').isVisible(), false); await p.screenshot({ path: path.join(shots, '0-cle.png') });
  for (const k of ['bonjour', makeKey(newPair().secret, code), makeKey(cle.pair.secret, code === 'AAAA-AAAA-AAAA' ? 'BBBB-BBBB-BBBB' : 'AAAA-AAAA-AAAA')]) {
    await p.fill('#gate-key', k); await p.click('#gate .primary'); await p.waitForSelector('#gate .problem:not(:empty)'); assert.ok(await p.locator('#gate').isVisible());
  }
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(440, 620)); await p.waitForTimeout(250);
  assert.ok(await p.evaluate(() => document.getElementById('gate').scrollWidth <= innerWidth)); await p.screenshot({ path: path.join(shots, '0-cle-petite.png') });
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1180, 760));
  await p.fill('#gate-key', good); await p.click('#gate .primary'); await p.waitForSelector('#nav button');
  await p.click('#nav-end button:last-child'); assert.equal(await p.locator('#friend-code').count(), 0); await p.click('#nav button:first-child');
  console.log('ok : clé demandée, mauvaises clés refusées');
  const t = (id) => p.locator('#' + id).innerText();
  const song = (n) => p.locator('.list .song', { hasText: n });
  assert.match(await t('content'), /Ajoute ta musique/); await p.screenshot({ path: path.join(shots, '1-vide.png') });
  await app.evaluate(({ dialog }, d) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [d] }); }, music);
  await p.click('.primary'); await p.waitForSelector('.list .row');
  assert.equal(await p.locator('.list .row').count(), 8);
  const playing = () => p.waitForFunction(() => { const a = document.getElementById('audio'); return !a.paused && a.currentTime > 0.2; });
  for (const n of ['Sel et brume', 'Phare', 'Retour', 'Minuit', 'Sortie', 'Gras']) { await song(n).click(); await playing(); assert.ok((await t('now-title')).includes(n), n); }
  console.log('ok : mp3, flac, ogg, m4a, wav, opus');
  await song('Sel et brume').click(); await playing();
  await p.locator('#seek').evaluate((e) => { e.value = 500; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); });
  await p.waitForFunction(() => { const c = document.getElementById('audio').currentTime; return c > 29 && c < 34; });
  await p.waitForTimeout(400); await p.screenshot({ path: path.join(shots, '2-titres.png') });
  console.log('ok : avancer dans un morceau');
  await song('Minuit').click(); await p.waitForFunction(() => /Phare/.test(document.getElementById('now-title').textContent), null, { timeout: 15000 });
  console.log('ok : enchaînement');
  await song('abîmé').click(); await p.waitForFunction(() => /Impossible de lire/.test(document.getElementById('toast').textContent)); await playing();
  assert.doesNotMatch(await t('now-title'), /abîmé/); console.log('ok : fichier abîmé sauté');
  await p.fill('#search', 'zebre eloi'); assert.equal(await p.locator('.list .row').count(), 1); await p.fill('#search', '');
  await song('Zèbre').click(); await playing(); await p.click('#now-fav');
  await song('Zèbre').click({ button: 'right' }); await p.click('#menu >> text=nouvelle playlist'); await p.fill('#name', 'Soirée'); await p.keyboard.press('Enter');
  await song('Sortie').click({ button: 'right' }); await p.click('#menu >> text=« Soirée »');
  await p.click('#playlists >> text=Soirée'); assert.equal(await p.locator('.list .row').count(), 2);
  await song('Sortie').click({ button: 'right' }); await p.screenshot({ path: path.join(shots, '3-menu.png') }); await p.click('#menu >> text=Monter');
  assert.match(await p.locator('.list .row').first().innerText(), /Sortie/);
  await p.click('text=Supprimer'); await p.click('#toast button'); assert.equal(await p.locator('.list .row').count(), 2); console.log('ok : recherche, favoris, playlists, annuler');
  await p.click('#nav >> text=Albums'); assert.equal(await p.locator('.grid button').count(), 4); await p.waitForTimeout(300); await p.screenshot({ path: path.join(shots, '4-albums.png') });
  await p.click('.grid >> text=Port d’hiver'); assert.match(await p.locator('.list .row').first().innerText(), /Sel et brume/); await p.screenshot({ path: path.join(shots, '5-album.png') });
  await p.click('.primary'); await playing(); await p.click('#nav >> text=File'); assert.equal(await p.locator('.list .row').count(), 3);
  assert.equal(await p.locator('.list .row.playing').count(), 1);
  await p.click('#shuffle'); await p.click('#repeat'); await p.click('#next'); await playing();
  await p.keyboard.press('Control+f'); await p.keyboard.press('Escape'); await p.locator('#scroll').focus(); await p.keyboard.press('Space');
  assert.ok(await p.locator('#audio').evaluate((a) => a.paused));
  await p.locator('#seek').evaluate((e) => { e.value = 700; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); });
  const title = await t('now-title'); await app.close();
  console.log('erreurs console :', errors);

  fs.rmSync(path.join(music, 'zz.mp3'));
  ({ app, p, errors } = await start()); await p.waitForTimeout(1500);
  assert.equal(await t('now-title'), title); assert.match(await t('t-now'), /^0:4[12]$/);
  assert.equal(await p.locator('.list .row').count(), 7);
  await p.click('#playlists >> text=Soirée'); assert.match(await t('head'), /1 titre introuvable/);
  await p.click('#play'); await playing(); assert.match(await t('t-now'), /^0:4/);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(760, 520)); await p.click('#nav button:first-child'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(shots, '6-petit.png') });
  for (const w of [440, 561, 700, 821, 1500]) {
    await app.evaluate(({ BrowserWindow }, x) => BrowserWindow.getAllWindows()[0].setSize(x, 620), w); await p.waitForFunction((x) => Math.abs(innerWidth - x) < 20, w); await p.waitForTimeout(150);
    const r = await p.evaluate(() => { const b = document.getElementById('play').getBoundingClientRect(), f = [...document.querySelectorAll('footer .left, footer .buttons, footer .right')].map((e) => e.getBoundingClientRect()); return { off: b.x + b.width / 2 - innerWidth / 2, wide: document.documentElement.scrollWidth - innerWidth, hit: f[0].right > f[1].left + 1 || f[1].right > f[2].left + 1 }; });
    assert.ok(Math.abs(r.off) < 1 && r.wide <= 0 && !r.hit, w + JSON.stringify(r)); await p.screenshot({ path: path.join(shots, `t${w}.png`) });
  }
  console.log('ok : lecture au milieu à toutes les tailles');
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1180, 860));
  const bg = () => p.evaluate(() => document.body.style.getPropertyValue('--bg'));
  await p.click('#nav-end button:last-child'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(shots, '7-parametres.png') });
  const shop = async () => { await p.click('#nav-end button:last-child'); await p.click('text=Choisir mon thème'); await p.waitForSelector('.catalogue .theme'); };
  await shop(); await p.waitForSelector('.mini.drawn'); await p.waitForTimeout(500); await p.screenshot({ path: path.join(shots, '7-catalogue.png') });
  for (const k of ['espace', 'sobre', 'tous']) { await p.click(`[data-shelf=${k}]`); assert.ok(await p.locator('.catalogue .theme').count() >= 6); }
  // Tous les décors se dessinent sans erreur, et seuls les aperçus visibles ont été peints.
  const drawn = await p.evaluate(() => [document.querySelectorAll('.catalogue canvas').length, document.querySelectorAll('.catalogue .mini.drawn').length]); assert.ok(drawn[0] > 35 && drawn[1] < drawn[0], String(drawn));
  await p.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); for (const k of SCENE_IDS) for (const over of [false, true]) for (const t of [0, 3.3, 9.9]) drawScene(c, 300, 200, k, THEMES[0], { t, over, bass: 1, bars: new Float32Array(32).fill(1) }); });
  for (const [n, c] of [['Cerisiers', '#ffe6ee'], ['Galaxie', '#070818'], ['Plein jour', '#ffffff']]) { await p.click(`.theme >> text=${n}`); assert.equal(await bg(), c); await p.click('#nav >> text=Titres'); await p.waitForTimeout(200); await p.screenshot({ path: path.join(shots, `8-${n}.png`) }); await shop(); }
  await p.click('.create'); const set = (id, v) => p.locator('#' + id).evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input')); }, v);
  await set('c-bg', '#102a43'); assert.equal(await bg(), '#102a43'); await p.click('text=Annuler'); assert.equal(await bg(), '#ffffff'); await shop();
  await p.click('.create'); await p.fill('#theme-name', 'Coucher de soleil'); await set('c-bg', '#2b0b3f'); await set('c-accent', '#ffb03a'); await p.click('.discs >> text=CD'); await set('r-radius', '14');
  ff('-f', 'lavfi', '-i', 'gradients=s=1200x800:c0=0xff7a3d:c1=0x5a1f9c:d=1:x0=600:y0=800:x1=600:y1=0', '-frames:v', '1', path.join(tmp, 'fond.png'));
  await app.evaluate(({ dialog }, d) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [d] }); }, path.join(tmp, 'fond.png'));
  await p.click('text=Choisir un fichier'); await set('r-veil', '62'); await p.waitForTimeout(400); await p.screenshot({ path: path.join(shots, '9-createur.png') });
  // Décor par-dessus l'image, puis vidéo.
  const file = (f) => app.evaluate(({ dialog }, d) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [d] }); }, path.join(tmp, f));
  await p.click('[data-scene=petales]'); assert.ok(await p.locator('#scene').isVisible()); await p.waitForTimeout(400); await p.screenshot({ path: path.join(shots, '9-createur-decor.png') });
  ff('-f', 'lavfi', '-i', 'testsrc2=s=640x360:d=2:r=15', '-c:v', 'libvpx', path.join(tmp, 'clip.webm')); await file('clip.webm');
  await p.click('.editor >> text="Changer"'); await p.waitForFunction(() => { const v = document.getElementById('clip'); return !v.hidden && v.currentTime > 0.2; }); console.log('ok : décor et vidéo de fond');
  await file('fond.png'); await p.click('.editor >> text="Changer"'); await p.waitForFunction(() => document.getElementById('clip').hidden);
  await p.click('.editor >> text=Copier pour un pote'); const themeText = await app.evaluate(({ clipboard }) => clipboard.readText()); assert.match(themeText, /^PLATINE-THEME-/); await p.click('[data-scene=aucun]'); await set('r-veil', '62');
  await p.click('text=Enregistrer'); await p.click('#nav >> text=Albums'); await p.waitForTimeout(300); await p.screenshot({ path: path.join(shots, '9-perso.png') });
  await app.close(); ({ app, p, errors } = await start()); assert.equal(await bg(), '#2b0b3f'); assert.match(await p.locator('#backdrop').evaluate((e) => e.style.backgroundImage), /fond/);
  await p.click('#nav-end button:last-child'); await p.click('#follow'); await p.click('#nav >> text=Titres'); await song('Sel et brume').click(); await playing(); await p.waitForFunction(() => document.body.style.getPropertyValue('--bg') !== '#2b0b3f'); console.log('pochette :', await bg());
  await p.click('#nav-end button:last-child'); await p.click('#follow'); assert.equal(await bg(), '#2b0b3f');
  await shop(); await p.click('text=J’ai reçu un thème'); await p.fill('#name', themeText); await p.keyboard.press('Enter'); await p.waitForFunction(() => /ajouté/.test(document.getElementById('toast').textContent)); assert.ok(await p.locator('#scene').isVisible());
  // Les messages restent au-dessus des vignettes, où qu'on soit dans la page.
  assert.ok(await p.evaluate(() => { const s = document.getElementById('scroll'), t = document.getElementById('toast'); let ok = true; for (let y = 0; y < 900; y += 15) { s.scrollTop = y; const b = t.getBoundingClientRect(); for (let x = b.left + 8; x < b.right - 8; x += 12) ok &&= t.contains(document.elementFromPoint(x, b.top + b.height / 2)); } s.scrollTop = 0; return ok; }), 'message recouvert');
  // Le décor bouge, et entend la musique.
  const pixels = () => p.evaluate(() => document.getElementById('scene').getContext('2d').getImageData(0, 0, innerWidth, 400).data.reduce((n, v, i) => (n * 31 + v * (i % 97)) % 1000003, 7));
  const one = await pixels(); await p.waitForTimeout(400); assert.notEqual(one, await pixels()); assert.ok(await p.evaluate(() => { document.getElementById('audio').paused && document.getElementById('play').click(); return true; })); await p.waitForTimeout(700); assert.ok(await p.evaluate(() => window.__ecoute?.().some((v) => v > 0.1) ?? false), 'musique entendue');
  // Consommation : ralenti quand on est ailleurs, arrêté sans musique, réduit, ou coupé dans les paramètres.
  const rates = await p.evaluate(() => { const d = window.__decor, r = [d.rate()], has = document.hasFocus; document.hasFocus = () => false; r.push(d.rate()); const was = d.playing; d.playing = () => false; r.push(d.rate()); document.hasFocus = has; d.playing = was; d.moving = false; r.push(d.rate()); d.moving = true; d.wake(false); r.push(d.rate()); d.wake(true); return r; }); assert.deepEqual(rates, [24, 12, 0, 0, 0]);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('visible', false)); await p.waitForTimeout(300); const c1 = await p.evaluate(() => window.__decor.count); await p.waitForTimeout(600); assert.equal(await p.evaluate(() => window.__decor.count), c1); await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.send('visible', true)); await p.waitForTimeout(400); assert.ok(await p.evaluate(() => window.__decor.count) > c1); console.log('ok : le décor dort quand il faut');
  await p.click('.edit'); await p.click('.editor >> text=Supprimer'); await shop(); await p.click('.theme >> text=Coucher de soleil'); console.log('ok : thème envoyé et reçu, décor en musique');
  await p.click('.edit'); await p.click('.editor >> text=Supprimer'); assert.equal(await bg(), '#2a1526'); await p.click('#toast button'); assert.equal(await bg(), '#2b0b3f');
  console.log('ok : thèmes, créateur, image, pochette, annuler');
  // Petit lecteur : affiché, commandé, suivi, masqué, et retrouvé.
  // Ordre fixe : en aléatoire, « précédent » après un nouveau mélange ou un fichier abîmé tombe ailleurs.
  if (await p.locator('#shuffle').getAttribute('aria-pressed') === 'true') await p.click('#shuffle');
  assert.equal(await p.locator('#shuffle').getAttribute('aria-pressed'), 'false');
  await p.click('#nav >> text=Titres'); await p.locator('#content').getByText('Retour à quai').first().dblclick(); await p.waitForFunction(() => !document.getElementById('audio').paused);
  const opened = app.waitForEvent('window'); await p.click('#mini-toggle'); const m = await opened; m.on('pageerror', (e) => errors.push(e.message)); await m.waitForFunction(() => document.getElementById('title').textContent === 'Retour à quai' && document.body.classList.contains('on')); assert.match(await p.locator('#mini-toggle').innerText(), /Masquer/);
  const info = () => app.evaluate(({ BrowserWindow, screen }) => { const w = BrowserWindow.getAllWindows().find((x) => x.webContents.getURL().endsWith('mini.html')); return w && { ...w.getBounds(), top: w.isAlwaysOnTop(), shown: w.isVisible(), area: screen.getPrimaryDisplay().workArea }; });
  await m.waitForTimeout(700); const i1 = await info(); assert.ok(i1.top && i1.shown && i1.x + i1.width <= i1.area.x + i1.area.width && i1.x > i1.area.width / 2 && i1.y > i1.area.height / 2, JSON.stringify(i1)); await m.screenshot({ path: path.join(shots, '10-mini.png'), omitBackground: true });
  await m.click('#play'); await p.waitForFunction(() => document.getElementById('audio').paused); await m.waitForFunction(() => !document.body.classList.contains('on')); await m.click('#play'); await m.waitForFunction(() => document.body.classList.contains('on'));
  await m.click('#next'); await m.waitForFunction(() => document.getElementById('title').textContent !== 'Retour à quai'); assert.equal(await m.locator('#title').innerText(), await p.locator('#now-title').innerText());
  // Boutons de l'aperçu, dans la barre des tâches de Windows : on lit ce que Platine donne à Windows, et on clique dessus, fenêtre réduite.
  await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows().find((x) => x.webContents.getURL().endsWith('index.html')), real = w.setThumbarButtons?.bind(w); w.setThumbarButtons = (b) => { global.barre = { b, ok: real?.(b) }; return global.barre.ok; }; });
  const bar = () => app.evaluate(() => global.barre && { ok: global.barre.ok, tips: global.barre.b.map((x) => x.tooltip), full: global.barre.b.every((x) => !x.icon.isEmpty()) }), press = (i) => app.evaluate((_e, n) => global.barre.b[n].click(), i);
  const shows = async (label) => { for (let i = 0; i < 50; i++) { if ((await bar())?.tips[1] === label) return; await p.waitForTimeout(100); } assert.fail('barre : ' + label + ' attendu, ' + JSON.stringify(await bar())); };
  await p.click('#play'); await shows('Lecture'); await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find((x) => x.webContents.getURL().endsWith('index.html')).minimize());
  await press(1); await shows('Pause'); assert.equal(await p.evaluate(() => document.getElementById('audio').paused), false);
  const b1 = await bar(); assert.deepEqual(b1.tips, ['Précédent', 'Pause', 'Suivant']); assert.ok(b1.full); if (process.platform === 'win32') assert.equal(b1.ok, true, 'Windows a accepté les boutons');
  // Fenêtre réduite, Windows ne la redessine plus : on attend avec une horloge, pas avec les dessins.
  const was = await p.locator('#now-title').textContent(); await press(2); await p.waitForFunction((x) => document.getElementById('now-title').textContent !== x, was, { polling: 100 }); await press(0); await p.waitForFunction((x) => document.getElementById('now-title').textContent === x, was, { polling: 100 });
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find((x) => x.webContents.getURL().endsWith('index.html')).restore()); console.log('ok : boutons de la barre Windows', b1.ok);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find((x) => x.webContents.getURL().endsWith('mini.html')).setPosition(60, 70)); await p.waitForTimeout(700);
  await app.close(); ({ app, p, errors } = await start()); await p.waitForTimeout(1200); const i2 = await info(); assert.ok(i2?.shown && Math.abs(i2.x - 60) < 9 && Math.abs(i2.y - 70) < 9, JSON.stringify(i2));
  const again = app.windows().find((w) => w.url().endsWith('mini.html')); await again.click('#hide').catch(() => {}); await p.waitForFunction(() => /Afficher/.test(document.getElementById('mini-toggle').textContent)); assert.equal(await info(), undefined); await p.waitForTimeout(500); console.log('ok : petit lecteur');
  for (const w of [1180, 440]) { await app.evaluate(({ BrowserWindow }, x) => BrowserWindow.getAllWindows()[0].setSize(x, 420), w); await p.waitForTimeout(300); await p.locator('#nav-end button:last-child').scrollIntoViewIfNeeded(); assert.ok(await p.evaluate(() => { const b = document.querySelector('#nav-end button:last-child'), r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.right - 12, r.top + r.height / 2)); }), 'Paramètres accessible à ' + w); }
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setSize(1180, 860)); await p.waitForTimeout(300);
  await p.click('#nav-end button:last-child');
  await p.click('.settings li button'); await p.waitForTimeout(500); await p.click('#nav >> text=Titres'); await p.waitForFunction(() => /Ajoute ta musique/.test(document.getElementById('content').textContent));
  assert.ok(fs.existsSync(path.join(music, 'Marées/1.mp3')));
  await app.close(); console.log('erreurs console :', errors); console.log('ok : tout est retrouvé après redémarrage');
  // Owner : sa clé ouvre l'appli et permet de créer des clés.
  fs.rmSync(path.join(data, 'cle.json')); ({ app, p, errors } = await start(true));
  await p.fill('#gate-key', ownerKey(newPair().secret)); await p.click('#gate .primary'); await p.waitForSelector('#gate .problem:not(:empty)');
  await p.fill('#gate-key', ownerKey(cle.pair.secret)); await p.click('#gate .primary'); await p.waitForSelector('#nav button'); await p.waitForSelector('#playlists >> text=Soirée');
  // Mise à jour proposée au milieu de l'appli.
  const tell = (u) => app.evaluate(({ BrowserWindow }, x) => BrowserWindow.getAllWindows()[0].webContents.send('update', x), u), box = p.locator('#update-dialog');
  await tell({ status: 'available', version: '9.0.0', news: ['Dix thèmes animés qui bougent avec ta musique', 'Envoie tes thèmes à tes potes avec un simple code'] }); await box.waitFor(); assert.match(await box.innerText(), /Dix thèmes/); await p.waitForTimeout(200); await p.screenshot({ path: path.join(shots, '9-mise-a-jour.png') });
  const mid = await box.evaluate((e) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2 - innerWidth / 2, b.y + b.height / 2 - innerHeight / 2]; }); assert.ok(mid.every((v) => Math.abs(v) < 2), String(mid));
  await tell({ status: 'downloading', version: '9.0.0', percent: 40 }); assert.match(await box.innerText(), /40 %/); await p.screenshot({ path: path.join(shots, '9-telechargement.png') });
  await tell({ status: 'failed', version: '9.0.0' }); assert.match(await box.innerText(), /échoué/); await box.locator('text=Plus tard').click(); assert.equal(await box.isVisible(), false);
  await tell({ status: 'available', version: '9.0.0' }); await p.waitForTimeout(150); assert.equal(await box.isVisible(), false); assert.ok(await p.locator('#update .primary').isVisible());
  await tell({ status: 'none' }); console.log('ok : clé owner, mise à jour au milieu');
  await p.click('#nav-end button:last-child'); await p.fill('#friend-code', 'abcd efgh jklm'); await p.click('text=Créer la clé'); await p.waitForSelector('#new-key code');
  assert.ok(checkKey(cle.pair.cle, 'ABCD-EFGH-JKLM', await p.locator('#new-key code').innerText()));
  await p.locator('#new-key').scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(shots, '9-cles.png') });
  // Le dossier vient d'être retiré : seuls les morceaux introuvables sont attendus.
  assert.deepEqual(errors.filter((e) => !e.includes('platine://app/media/')), []); await app.close();
  console.log('ok : création de clés');
  fs.rmSync(tmp, { recursive: true, force: true });
})().catch((e) => { console.error('ÉCHEC', e); process.exit(1); });
