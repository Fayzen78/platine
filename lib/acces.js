'use strict';
// Clés d'accès : une clé est la signature (Ed25519) du code d'un PC. Elle ne marche que sur ce PC.
// La clé publique est dans package.json (« cle ») ; le fichier secret, lui, ne doit jamais être publié.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sans I, O, 0 ni 1, faciles à confondre
const message = (code) => Buffer.from('platine-acces-1:' + code);

function machineId(dir) {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync(path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'reg.exe'), ['query', 'HKLM\\SOFTWARE\\Microsoft\\Cryptography', '/v', 'MachineGuid', '/reg:64'], { encoding: 'utf8', windowsHide: true, timeout: 5000 });
      const id = /REG_SZ\s+(\S+)/.exec(out)?.[1];
      if (id) return id;
    } else {
      const id = fs.readFileSync('/etc/machine-id', 'utf8').trim();
      if (id) return id;
    }
  } catch { /* identifiant illisible : on en garde un à nous */ }
  const file = path.join(dir, 'appareil.txt');
  try { const id = fs.readFileSync(file, 'utf8').trim(); if (id) return id; } catch { /* premier lancement */ }
  const id = crypto.randomUUID();
  fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, id);
  return id;
}
/** Code du PC, par exemple « K7QF-2MXA-9RTC ». L'identifiant de Windows n'en est pas déductible. */
function deviceCode(dir) {
  const hash = crypto.createHash('sha256').update('platine-pc:' + machineId(dir)).digest();
  return [...hash.subarray(0, 12)].map((b) => LETTERS[b % 32]).join('').match(/.{4}/g).join('-');
}
/** Remet au propre un code recopié ou collé ; null s'il n'est pas valable. */
function cleanCode(text) {
  const c = String(text).toUpperCase().replace(/[\s-]/g, '');
  return c.length === 12 && [...c].every((l) => LETTERS.includes(l)) ? c.match(/.{4}/g).join('-') : null;
}
function checkKey(publicKey, code, key) {
  const m = /PLATINE-([\w-]{86})(?![\w-])/.exec(String(key).replace(/\s/g, ''));
  if (!m) return false;
  try {
    return crypto.verify(null, message(code), crypto.createPublicKey({ key: Buffer.from(publicKey, 'base64'), format: 'der', type: 'spki' }), Buffer.from(m[1], 'base64url'));
  } catch { return false; }
}
const makeKey = (secret, code) => 'PLATINE-' + crypto.sign(null, message(code), crypto.createPrivateKey(secret)).toString('base64url');
/** Vrai si ce fichier secret est bien celui de cette appli. */
function isOwner(publicKey, secret) {
  try { return crypto.createPublicKey(crypto.createPrivateKey(secret)).export({ format: 'der', type: 'spki' }).toString('base64') === publicKey; } catch { return false; }
}
// Clé du owner : le secret lui-même, en une ligne à coller. Elle ouvre l'appli et permet de créer les autres clés.
const PKCS8 = Buffer.from('302e020100300506032b657004220420', 'hex');
const ownerKey = (secret) => 'PLATINE-OWNER-' + crypto.createPrivateKey(secret).export({ format: 'der', type: 'pkcs8' }).subarray(-32).toString('base64url');
/** Le secret contenu dans une clé owner de cette appli, sinon null. */
function readOwnerKey(publicKey, key) {
  const m = /PLATINE-OWNER-([\w-]{43})(?![\w-])/.exec(String(key).replace(/\s/g, ''));
  if (!m) return null;
  try {
    const secret = crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(m[1], 'base64url')]), format: 'der', type: 'pkcs8' }).export({ format: 'pem', type: 'pkcs8' });
    return isOwner(publicKey, secret) ? secret : null;
  } catch { return null; }
}
function newPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  return { cle: publicKey.export({ format: 'der', type: 'spki' }).toString('base64'), secret: privateKey.export({ format: 'pem', type: 'pkcs8' }) };
}
module.exports = { deviceCode, cleanCode, checkKey, makeKey, isOwner, ownerKey, readOwnerKey, newPair };
