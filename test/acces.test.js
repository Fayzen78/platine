'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { deviceCode, cleanCode, checkKey, makeKey, isOwner, ownerKey, readOwnerKey, newPair } = require('../lib/acces.js');
const mine = newPair(), other = newPair(), A = 'ABCD-EFGH-JKLM', B = 'ABCD-EFGH-JKLN';
test('une clé marche sur son PC et sur aucun autre', () => {
  const key = makeKey(mine.secret, A);
  assert.ok(checkKey(mine.cle, A, key)); assert.ok(!checkKey(mine.cle, B, key)); assert.notEqual(key, makeKey(mine.secret, B));
});
test('une clé collée avec du texte et des retours à la ligne est acceptée', () => {
  const key = makeKey(mine.secret, A); assert.ok(checkKey(mine.cle, A, `  ${key.slice(0, 40)}\n${key.slice(40)} `));
});
test('clé inventée, abîmée ou signée par un autre secret : refusée', () => {
  const key = makeKey(mine.secret, A);
  for (const k of ['', 'PLATINE-', null, undefined, key.slice(0, -1), key + 'A', 'PLATINE-' + 'A'.repeat(86), makeKey(other.secret, A)]) assert.ok(!checkKey(mine.cle, A, k), String(k));
});
test('clé owner : retrouve le secret, et seulement celui de cette appli', () => {
  const k = ownerKey(mine.secret);
  assert.equal(readOwnerKey(mine.cle, ` ${k}\n`), mine.secret); assert.ok(!checkKey(mine.cle, A, k));
  for (const x of [ownerKey(other.secret), k.slice(0, -1), k + 'A', makeKey(mine.secret, A), '', null]) assert.equal(readOwnerKey(mine.cle, x), null, String(x));
});
test('fichier secret reconnu', () => { assert.ok(isOwner(mine.cle, mine.secret)); assert.ok(!isOwner(mine.cle, other.secret)); assert.ok(!isOwner(mine.cle, 'bonjour')); });
test('code du PC : stable et bien formé', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-c-')), c = deviceCode(d);
  assert.equal(c, deviceCode(d)); assert.equal(cleanCode(c), c); assert.equal(cleanCode(' ' + c.toLowerCase().replaceAll('-', ' ')), c); assert.equal(cleanCode('ABC'), null); assert.equal(cleanCode('OOOO-IIII-1100'), null);
  fs.rmSync(d, { recursive: true });
});
test('la vraie clé publique est dans package.json, sans fichier secret dans le projet', () => {
  assert.match(require('../package.json').cle, /^MCowBQYDK2VwAyEA/);
});
