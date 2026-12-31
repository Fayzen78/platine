// Clé d'essai pour les tests. L'appli construite n'accepte que la clé publique de son propre package.json.
const fs = require('node:fs'), path = require('node:path'); const { newPair, makeKey, deviceCode } = require('../lib/acces.js');
const file = path.join(__dirname, '..', 'essai-secret.json');
const pair = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : newPair();
process.env.PLATINE_CLE = pair.cle;
/** Ouvre d'avance l'appli dont les données sont dans `dir`. */
const seed = (dir) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'cle.json'), JSON.stringify({ key: makeKey(pair.secret, deviceCode(dir)) })); };
const enter = async (p) => { const code = await p.locator('#gate-code').innerText(); await p.fill('#gate-key', makeKey(pair.secret, code)); await p.click('#gate .primary'); await p.waitForSelector('#nav button'); };
module.exports = { pair, seed, enter };
