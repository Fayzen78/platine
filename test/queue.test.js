const test = require('node:test');
const assert = require('node:assert/strict');
const { Queue } = require('../renderer/queue.js');
const L = ['a', 'b', 'c', 'd'];

test('lit dans l’ordre puis s’arrête', () => {
  const q = new Queue(); q.set(L, 2);
  assert.equal(q.current, 'c'); assert.equal(q.next(), 'd'); assert.equal(q.next(true), null); assert.equal(q.current, 'd');
});
test('répétition de tout et d’un seul titre', () => {
  const q = new Queue(); q.set(L, 3); q.cycleRepeat();
  assert.equal(q.next(true), 'a'); q.cycleRepeat();
  assert.equal(q.next(true), 'a'); assert.equal(q.next(false), 'b');
});
test('aléatoire : chaque titre une fois, le choisi en premier, ordre retrouvé ensuite', () => {
  const q = new Queue(); q.toggleShuffle(); q.set(L, 1);
  assert.equal(q.current, 'b'); assert.deepEqual([...q.items].sort(), L);
  q.next(); const cur = q.current; q.toggleShuffle();
  assert.deepEqual(q.items, L); assert.equal(q.current, cur);
});
test('aléatoire en boucle : pas deux fois le même de suite', () => {
  for (let i = 0; i < 100; i++) {
    const q = new Queue(); q.toggleShuffle(); q.cycleRepeat(); q.set(['a', 'b'], 0); q.next();
    const last = q.current; assert.notEqual(q.next(true), last);
  }
});
test('lire ensuite, ajouter, retirer', () => {
  const q = new Queue(); q.playNext(['x']); assert.equal(q.current, 'x');
  q.set(L, 1); q.playNext(['x']); q.add(['y']);
  assert.deepEqual(q.items, ['a', 'b', 'x', 'c', 'd', 'y']);
  assert.equal(q.removeAt(0), false); assert.equal(q.current, 'b');
  assert.equal(q.removeAt(0), true); assert.equal(q.current, 'x');
  q.clearRest(); assert.deepEqual(q.items, ['x']);
  q.removeAt(0); assert.equal(q.current, null); assert.equal(q.next(), null); assert.equal(q.prev(), null);
});
test('se recharge depuis la sauvegarde, même abîmée', () => {
  const q = new Queue(); q.set(L, 2);
  assert.equal(new Queue(JSON.parse(JSON.stringify(q))).current, 'c');
  assert.equal(new Queue({ items: ['a'], pos: 9 }).current, 'a'); assert.equal(new Queue({ items: 3 }).current, null);
});
