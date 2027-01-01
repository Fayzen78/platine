'use strict';
const test = require('node:test'), assert = require('node:assert/strict'); const { place, WIDTH, HEIGHT } = require('../lib/mini.js');
test('petit lecteur : en bas à droite, ou là où on l’a laissé s’il est encore visible', () => {
  const main = { x: 0, y: 0, width: 1920, height: 1040 }, left = { x: -1920, y: 0, width: 1920, height: 1080 }, corner = { x: 1920 - WIDTH - 14, y: 1040 - HEIGHT - 14 };
  for (const bad of [null, {}, { x: 'a', y: 2 }, { x: 5000, y: 10 }, { x: 1900, y: 10 }, { x: 10, y: 1030 }]) assert.deepEqual(place(bad, [main], main), corner);
  assert.deepEqual(place({ x: 30, y: 40 }, [main], main), { x: 30, y: 40 });
  assert.deepEqual(place({ x: -900, y: 40 }, [main, left], main), { x: -900, y: 40 }); assert.deepEqual(place({ x: -900, y: 40 }, [main], main), corner);
});
