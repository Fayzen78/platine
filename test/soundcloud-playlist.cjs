// Fichiers et SoundCloud mélangés (internet requis) : xvfb-run node test/soundcloud-playlist.cjs
const { _electron } = require('playwright'); const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'); const { execFileSync } = require('node:child_process');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-mix-')), M = path.join(D, 'm'); fs.mkdirSync(M);
execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=d=6', '-metadata', 'title=Local', path.join(M, 'l.mp3')]);
require('./cle.cjs').seed(path.join(D, 'd'));
const go = async () => { const app = await _electron.launch({ executablePath: process.env.APPLI || require('electron'), args: ['--no-sandbox', ...(process.env.APPLI ? [] : [path.join(__dirname, '..')])], env: { ...process.env, PLATINE_DATA: path.join(D, 'd') } }); const p = await app.firstWindow(); p.setDefaultTimeout(12000); p.on('pageerror', (e) => console.log('ERREUR', e.message)); await p.waitForSelector('#nav button'); return { app, p }; };
const T = (p, i) => p.locator('#' + i).innerText();
const plays = (p, re) => p.waitForFunction((r) => new RegExp(r).test(document.getElementById('now-title').textContent) && document.getElementById('t-now').textContent > '0:00', re, { timeout: 20000 });
const seek = (p, v) => p.locator('#seek').evaluate((e, x) => { e.value = x; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); }, v);
const shot = (p, n) => process.env.SHOTS && p.screenshot({ path: path.join(process.env.SHOTS, n + '.png') });
(async () => {
  let { app, p } = await go();
  await app.evaluate(({ dialog, shell }, d) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [d] }); shell.openExternal = async (u) => { globalThis.opened = u; }; }, M);
  await p.click('#content .primary'); await p.waitForSelector('.list .row');
  await p.click('#new-playlist'); await p.fill('#name', 'Shingy'); await p.keyboard.press('Enter');
  await p.click('#head >> text=Ajouter un lien'); await p.fill('#name', 'https://on.soundcloud.com/BMb5K3SZBQZGyEG7X2'); await p.keyboard.press('Enter');
  await p.waitForSelector('.list >> text=POKY'); console.log('ok : lien collé directement dans la playlist');
  await p.click('#nav >> text=Titres'); await p.click('.list .song', { button: 'right' }); await p.click('#menu >> text=Shingy'); await p.click('#playlists >> text=Shingy'); assert.equal(await p.locator('.list .row').count(), 2);
  await p.click('.list .song'); await plays(p, 'POKY'); await p.click('#now-fav'); await p.waitForTimeout(800); await shot(p, 'mix');
  await seek(p, 985); await plays(p, 'Local'); console.log('ok : SoundCloud puis fichier, enchaînés');
  await p.click('#prev'); await plays(p, 'POKY'); await seek(p, 400); await p.waitForTimeout(2500); await p.click('#play'); await p.waitForTimeout(500); const at = await T(p, 't-now');
  await p.click('#nav >> text=Favoris'); assert.equal(await p.locator('.list .row').count(), 1);
  await p.click('#nav >> text=SoundCloud'); await p.click('.list .song', { button: 'right' }); await p.click('#menu >> text=Retirer de SoundCloud'); await p.click('#playlists >> text=Shingy'); assert.equal(await p.locator('.list .row').count(), 2, 'reste dans la playlist');
  await app.close(); ({ app, p } = await go()); await app.evaluate(({ shell }) => { shell.openExternal = async (u) => { globalThis.opened = u; }; });
  assert.equal(await T(p, 't-now'), at); await p.click('#play'); await plays(p, 'POKY'); await p.waitForTimeout(2000); console.log('ok : reprise après redémarrage', at, '->', await T(p, 't-now'));
  await p.click('#nav-end button:first-child'); await shot(p, 'tuto'); await p.click('.tabs >> text=Spotify');
  for (const l of ['https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=x', 'https://www.deezer.com/track/3135556']) { await p.fill('#find', l); await p.click('.paste button'); await p.waitForFunction(() => /Recherche de/.test(document.getElementById('toast').textContent)); console.log('ok :', await app.evaluate(() => globalThis.opened)); await p.evaluate(() => document.getElementById('toast').replaceChildren()); }
  await shot(p, 'tuto2'); await app.close(); fs.rmSync(D, { recursive: true, force: true });
})().catch((e) => { console.log('ÉCHEC', e.message.slice(0, 500)); process.exit(1); });
