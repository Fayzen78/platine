// Vérifie le son : xvfb-run node test/son.cjs
const { _electron } = require('playwright'); const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'); const { execFileSync, spawnSync } = require('node:child_process');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-son-')), M = path.join(D, 'm'); fs.mkdirSync(M);
const src = { fort: 'anoisesrc=c=pink:a=0.9:d=20:r=44100', doux: 'anoisesrc=c=pink:a=0.05:d=20:r=44100', grave: 'sine=f=60:d=20:r=44100,volume=6dB' };
for (const [n, f] of Object.entries(src)) execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', f, '-ac', '2', path.join(M, n + '.flac')]);
require('./cle.cjs').seed(path.join(D, 'd'));
(async () => {
  const app = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', path.join(__dirname, '..')], env: { ...process.env, PLATINE_DATA: path.join(D, 'd') } });
  const p = await app.firstWindow(); p.setDefaultTimeout(10000); p.on('pageerror', (e) => console.log('ERREUR', e.message));
  await app.evaluate(({ dialog }, d) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [d] }); }, M);
  await p.click('#content .primary'); await p.waitForSelector('.list .row');
  for (const n of Object.keys(src)) {
    const log = spawnSync('ffmpeg', ['-i', path.join(M, n + '.flac'), '-af', 'ebur128=peak=sample', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.split('Summary:')[1];
    const ref = +/I:\s+(-?[\d.]+)/.exec(log)[1];
    const r = await p.evaluate(async (t) => { const id = await (async () => (await window.platine.start()).library.tracks.find((x) => x.title === t).id)(); return measure('/media/' + id); }, n);
    console.log(n, 'ffmpeg', ref, 'Platine', r.loudness.toFixed(1), 'crête', r.peak.toFixed(1)); assert.ok(Math.abs(ref - r.loudness) < 1);
  }
  // Rendu hors ligne de la vraie chaîne : le pire cas (graves à fond sur un grave fort) ne sature pas.
  const peak = await p.evaluate(async () => {
    const R = 44100, c = new OfflineAudioContext(1, R * 2, R), o = c.createOscillator(); o.frequency.value = 50;
    const s = new Sound(null); s.ctx = c; s.pre = c.createGain();
    s.filters = BANDS.map((f, i) => new BiquadFilterNode(c, { type: i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking', frequency: f, Q: 1.41, gain: 12 }));
    s.pre.gain.value = 10 ** (-s.boost() / 20); [o, s.pre, ...s.filters, c.destination].reduce((a, b) => (a.connect(b), b)); o.start();
    return Math.max(...(await c.startRendering()).getChannelData(0).slice(R).map(Math.abs));
  });
  console.log('égaliseur à fond, crête', peak.toFixed(3)); assert.ok(peak <= 1.0);
  // Morceau enregistré très fort, à travers le son de base : propre et au bon niveau.
  const r = await p.evaluate(async () => {
    const id = (await window.platine.start()).library.tracks.find((x) => x.title === 'fort').id, info = await measure('/media/' + id);
    const c0 = new OfflineAudioContext(1, 1, 44100), buf = await c0.decodeAudioData(await (await fetch('/media/' + id)).arrayBuffer());
    let top = 0; for (const v of buf.getChannelData(0)) top = Math.max(top, Math.abs(v));
    const c = new OfflineAudioContext(2, buf.length, 44100), o = c.createBufferSource(); o.buffer = buf;
    const s = new Sound(null); s.ctx = c; s.pre = c.createGain(); s.filters = BANDS.map((f, i) => new BiquadFilterNode(c, { type: i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking', frequency: f, Q: 1.41, gain: PRESETS.platine.bands[i] }));
    const boost = s.boost(); s.pre.gain.value = 10 ** (inputGain(info, boost, true) / 20); [o, s.pre, ...s.filters, c.destination].reduce((a, b) => (a.connect(b), b)); o.start();
    const d = (await c.startRendering()).getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return { boost, gain: inputGain(info, boost, true), avant: top, apres: m };
  });
  console.log('Son Platine :', JSON.stringify(r)); assert.ok(r.apres < 1 && r.boost < 5);
  await p.click('.list .song'); await p.waitForTimeout(700); await p.click('#nav-end button:last-child');
  console.log(await p.locator('.note').first().innerText());
  assert.equal(await p.locator('.tabs [aria-selected=true]').innerText(), 'Son Platine'); assert.ok(await p.locator('#level').isChecked());
  await p.click('.tabs >> text=Grosses basses');  assert.equal(await p.locator('.tabs [aria-selected=true]').innerText(), 'Grosses basses'); await p.click('#level'); await p.click('#level'); await p.waitForTimeout(1500);
  const a = await p.locator('#audio').evaluate((x) => x.currentTime); await p.waitForTimeout(700); assert.ok(await p.locator('#audio').evaluate((x, v) => x.currentTime > v, a), 'la lecture continue avec l’égaliseur');
  await p.locator('.eq').scrollIntoViewIfNeeded(); if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'son.png') });
  await app.close(); console.log('ok : son'); fs.rmSync(D, { recursive: true, force: true });
})().catch((e) => { console.log('ÉCHEC', e.message.slice(0, 500)); process.exit(1); });
