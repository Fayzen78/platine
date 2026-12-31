// Test avec le vrai SoundCloud (internet requis) : xvfb-run node test/soundcloud-reel.cjs <lien>
const { _electron } = require('playwright');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-sc-'));
require('./cle.cjs').seed(data);
(async () => {
  const app = await _electron.launch({ executablePath: process.env.APPLI || require('electron'), args: ['--no-sandbox', ...(process.env.APPLI ? [] : [path.join(__dirname, '..')])], env: { ...process.env, PLATINE_DATA: data } });
  const p = await app.firstWindow();
  p.on('console', (m) => { if (m.type() === 'error') console.log('console :', m.text().slice(0, 200)); });
  p.on('requestfailed', (r) => console.log('échec :', r.url().slice(0, 110), r.failure()?.errorText));
  const t = (id) => p.locator('#' + id).innerText();
  await p.click('#nav >> text=SoundCloud'); await p.fill('#sc-link', process.argv[2]); await p.click('.paste button');
  try {
    await p.waitForSelector('.links .row', { timeout: 20000 }); console.log('fiche :', await p.locator('.links .row').innerText());
    await p.waitForFunction(() => document.getElementById('t-now').textContent > '0:02', null, { timeout: 25000 });
    console.log('lecture :', await t('now-title'), '|', await t('now-artist'), '|', await t('t-now'), '/', await t('t-end'));
    await p.click('#nav-end button:last-child');
    const a = await t('t-now'); await p.waitForTimeout(2500); console.log('continue sur une autre page :', a, '->', await t('t-now'));
    await p.click('#play'); await p.waitForTimeout(800); const b = await t('t-now'); await p.waitForTimeout(1500); console.log('pause :', b, '->', await t('t-now'));
    await p.locator('#seek').evaluate((e) => { e.value = 500; e.dispatchEvent(new Event('input')); e.dispatchEvent(new Event('change')); });
    await p.click('#play'); await p.waitForTimeout(3000); console.log('milieu :', await t('t-now'));
    await p.click('#nav >> text=SoundCloud'); await p.waitForTimeout(700);
  } catch (e) { console.log('ÉCHEC', e.message.split('\n')[0], '| toast :', await t('toast')); }
  await p.screenshot({ path: path.join(process.env.SHOTS || data, 'sc.png') });
  await app.close();
})().catch((e) => { console.error(e); process.exit(1); });
