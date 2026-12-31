// Vitesse avec 20 000 morceaux : xvfb-run node test/vitesse.cjs
const { _electron } = require('playwright'); const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-v-'));
const tracks = Array.from({ length: 20000 }, (_, i) => { const a = i % 700, b = Math.floor(i / 11); return { id: crypto.createHash('sha1').update('' + i).digest('hex'), path: `/absent/${i}.mp3`, mtime: 1, size: 1, title: `Morceau ${(i * 7919) % 20011} été`, artist: `Artiste ${a}`, albumArtist: '', album: `Album ${b}`, year: 2000, no: i % 11 + 1, disc: 1, duration: 200, cover: null }; });
fs.writeFileSync(path.join(data, 'bibliotheque.json'), JSON.stringify({ version: 2, folders: ['/absent'], tracks }));
require('./cle.cjs').seed(data);
(async () => {
  const t0 = Date.now();
  const app = await _electron.launch({ executablePath: require('electron'), args: ['--no-sandbox', path.join(__dirname, '..')], env: { ...process.env, PLATINE_DATA: data } });
  const p = await app.firstWindow(); await p.waitForSelector('.list .row'); console.log('ouverture', Date.now() - t0, 'ms'); await p.waitForTimeout(2500);
  const time = async (name, sel) => console.log(name, await p.evaluate(async (s) => { const b = eval(s), t = performance.now(); b.click(); document.body.offsetHeight; const d = performance.now() - t; return Math.round(d); }, sel), 'ms');
  const nav = (n) => `[...document.querySelectorAll('#nav button')].find(b=>b.textContent==='${n}')`;
  await time('étoile', `document.querySelector('.list .like')`);
  for (const n of ['Albums', 'Artistes', 'Titres']) await time(n, nav(n));
  console.log('recherche', await p.evaluate(() => { const i = document.getElementById('search'), t = performance.now(); i.value = 'ete 19'; i.dispatchEvent(new Event('input')); document.body.offsetHeight; return Math.round(performance.now() - t); }), 'ms');
  await app.close(); fs.rmSync(data, { recursive: true, force: true });
})().catch((e) => { console.error(e.message); process.exit(1); });
