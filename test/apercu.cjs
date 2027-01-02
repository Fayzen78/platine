'use strict';
/** Windows seulement : les boutons sont-ils vraiment sous l'aperçu de la barre des tâches ? On y va à la souris et on clique sur pause. */
const { _electron } = require('playwright'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { execFileSync, spawn } = require('node:child_process');
const exe = process.argv[2], name = process.argv[3] || 'apercu', shots = process.env.SHOTS || os.tmpdir();
const music = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-son-')); execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=d=120', '-metadata', 'title=Essai', path.join(music, 'a.mp3')]);
const shell = (file, ...args) => execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, file), ...args], { encoding: 'utf8', timeout: 60000 });
/** `occupee` : la barre des tâches ne répond pas pendant le démarrage, comme sur un PC chargé. */
async function one(kind) {
  const maximized = kind === 'agrandie', busy = kind === 'occupee';
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-')); require('./cle.cjs').seed(data); if (maximized) fs.writeFileSync(path.join(data, 'fenetre.json'), '{"maximized":true}');
  if (busy) spawn('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'barre-occupee.ps1')], { stdio: 'inherit' }), await new Promise((r) => setTimeout(r, 2500));
  const app = await _electron.launch({ ...(exe ? { executablePath: path.resolve(exe), args: ['--no-sandbox'] } : { executablePath: require('electron'), args: ['--no-sandbox', path.join(__dirname, '..')] }), env: { ...process.env, PLATINE_DATA: data } });
  const p = await app.firstWindow(); await p.waitForSelector('#nav button');
  await app.evaluate(({ dialog }, m) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [m] }); }, music); await p.getByText('Choisir un dossier').click(); await p.locator('#content').getByText('Essai').first().dblclick();
  const paused = () => p.evaluate(() => document.getElementById('audio').paused); await p.waitForFunction(() => !document.getElementById('audio').paused, null, { polling: 100 }); await p.waitForTimeout(busy ? 16000 : 2500);
  const label = name + (kind ? '-' + kind : ''), out = shell('apercu.ps1', '-Photo', path.join(shots, label + '.png'), '-Clic');
  const ok = await paused(); console.log(ok ? 'ok :' : 'ÉCHEC', 'pause cliquée dans la barre Windows,', label, out.trim()); await app.close(); return ok;
}
(async () => { let ok = true; for (const k of (process.argv[4] || ',agrandie,occupee').split(',')) ok = await one(k) && ok; process.exit(ok ? 0 : 1); })().catch((e) => { console.log('ÉCHEC', e); process.exit(1); });
