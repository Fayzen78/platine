const test = require('node:test');
const assert = require('node:assert/strict');
const { inputGain, PRESETS, BANDS } = require('../renderer/sound.js');
test('le son ne dépasse jamais le maximum et reste au niveau visé si possible', () => {
  for (let l = -45; l <= -4; l += 1) for (let peak = -20; peak <= 1; peak += 1) for (const boost of [0, 2.5, 9]) {
    const g = inputGain({ loudness: l, peak }, boost, true);
    if (boost || g) assert.ok(peak + g + boost <= -1 + 1e-9 || g === 0);
  }
  assert.equal(inputGain({ loudness: -8, peak: 0 }, 2.5, true), -6);
  assert.equal(inputGain(undefined, 0, false), 0, 'son d’origine intact');
  assert.equal(inputGain(undefined, 3, true), -4);
});
test('chaque réglage a dix bandes', () => Object.values(PRESETS).forEach((p) => assert.equal(p.bands.length, BANDS.length)));
