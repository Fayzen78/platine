// Windows seulement : installe une version, clique sur « Mettre à jour », vérifie la nouvelle.
// node test/mise-a-jour.cjs <dossier version 1> <dossier version 2>
const { _electron } = require('playwright'); const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http'); const { execFileSync } = require('node:child_process');
const [one, two] = process.argv.slice(2).map((d) => path.resolve(d));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const exe = path.join(process.env.LOCALAPPDATA, 'Programs', 'platine', 'Platine.exe');
const version = () => { try { return execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Item '${exe}').VersionInfo.ProductVersion`], { encoding: 'utf8' }).trim(); } catch { return ''; } };
const running = () => execFileSync('tasklist', ['/FI', 'IMAGENAME eq Platine.exe'], { encoding: 'utf8' }).includes('Platine.exe');
const server = http.createServer((q, s) => {
  const f = path.join(two, path.basename(decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Length': fs.statSync(f).size }); fs.createReadStream(f).pipe(s);
}).listen(8765, '127.0.0.1');
const cle = require('./cle.cjs');
const open = async (first) => { const app = await _electron.launch({ executablePath: exe }); const p = await app.firstWindow(); await p.waitForSelector(first ? '#gate-key' : '#nav button'); if (first) { await p.click('#update-dialog >> text=Plus tard', { timeout: 30000 }); await cle.enter(p); } return { app, p }; };
(async () => {
  execFileSync(path.join(one, fs.readdirSync(one).find((f) => f.endsWith('.exe'))), ['/S'], { timeout: 120000 });
  for (let i = 0; i < 60 && !version(); i++) await wait(1000);
  const before = version(); console.log('installée :', before); assert.ok(before);
  let { app, p } = await open(true);
  await p.click('#new-playlist'); await p.fill('#name', 'Shingy'); await p.keyboard.press('Enter');
  assert.equal(await p.locator('#update-dialog').isVisible(), false); await p.waitForTimeout(800); await app.close();
  ({ app, p } = await open()); await p.waitForSelector('#update-dialog .primary', { timeout: 30000 }); console.log(await p.locator('#update-dialog').innerText());
  await p.screenshot({ path: path.join(process.env.SHOTS || '.', 'mise-a-jour.png') });
  const closed = new Promise((r) => app.on('close', r));
  await p.click('#update-dialog .primary'); await closed; console.log('Platine se ferme pour se mettre à jour');
  let ok = false;
  for (let i = 0; i < 120 && !ok; i++) { await wait(1000); ok = version().startsWith('99.') && running(); }
  assert.ok(ok, `version ${version()}, relancée : ${running()}`); console.log('mise à jour :', version(), 'relancée toute seule');
  await wait(5000); execFileSync('taskkill', ['/IM', 'Platine.exe', '/F']); await wait(2000);
  ({ app, p } = await open()); await p.waitForSelector('#playlists >> text=Shingy'); console.log('ok : clé et playlists conservées');
  await app.close(); server.close(); process.exit(0);
})().catch((e) => { console.error('ÉCHEC', e); process.exit(1); });
