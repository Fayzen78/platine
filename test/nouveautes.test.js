'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'); const { news } = require('../lib/updater.js');
test('nouveautés : HTML de GitHub ou texte simple, sans balise', () => {
  assert.deepEqual(news('<ul>\n<li>Des <b>thèmes</b> &amp; d&#39;autres</li>\n<li>Deux</li>\n</ul>'), ["Des thèmes & d'autres", 'Deux']);
  assert.deepEqual(news('- Un\n- Deux\n'), ['Un', 'Deux']); assert.deepEqual(news('- Un\r\n- Deux\r\n'), ['Un', 'Deux']); assert.deepEqual(news(null), []); assert.deepEqual(news('<p>Mets à jour</p>'), []);
  assert.ok(news(fs.readFileSync(path.join(__dirname, '../NOUVEAUTES.md'), 'utf8')).length);
});
