'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'); const { iconSize, layout } = require('../lib/barre.js');
test('boutons de la barre Windows : ordre, pause ou lecture, icônes présentes', () => {
  assert.deepEqual(layout(true).map((b) => b[1]), ['Précédent', 'Pause', 'Suivant']); assert.equal(layout(false)[1][1], 'Lecture');
  assert.deepEqual([1, 1.25, 1.5, 1.75, 2, 3].map(iconSize), [16, 20, 24, 32, 32, 32]);
  for (const on of [true, false]) for (const [, , name] of layout(on)) for (const tone of ['clair', 'noir']) for (const s of [16, 20, 24, 32]) assert.ok(fs.statSync(path.join(__dirname, '../lib/barre', `${name}-${tone}-${s}.png`)).size > 60);
});
