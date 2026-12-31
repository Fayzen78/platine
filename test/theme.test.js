const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../renderer/theme.js');
const check = (t) => {
  const p = T.palette(t), at = JSON.stringify([t, p]);
  for (const g of ['bg', 'side', 'lift', 'bar', 'menu']) { assert.ok(T.contrast(p.ink, p[g]) >= 4.5, `texte sur ${g} ${at}`); assert.ok(T.contrast(p.soft, p[g]) >= 4.5, `texte doux sur ${g} ${at}`); }
  for (const g of ['bg', 'lift']) assert.ok(T.contrast(p.accenttext, p[g]) >= 4.5, at);
  assert.ok(T.contrast(p.onaccent, p.accent) >= 4.5, at);
};
test('tous les thèmes fournis sont lisibles', () => T.THEMES.forEach((t) => check(T.cleanTheme(t))));
test('n’importe quelles couleurs restent lisibles', () => {
  const c = () => '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0');
  for (let i = 0; i < 5000; i++) check({ bg: c(), accent: c(), star: c() });
  for (let i = 0; i < 500; i++) check(T.randomColors());
});
test('un thème abîmé est réparé', () => {
  const t = T.cleanTheme({ bg: 'red;}', accent: 4, disc: 'x', radius: 'a', image: '../../x', veil: 900 });
  assert.equal(t.bg, T.THEMES[0].bg); assert.equal(t.image, null); assert.equal(t.veil, 95); assert.equal(t.disc, 'vinyle'); assert.equal(t.radius, 6);
});
test('couleurs d’une pochette', () => {
  const px = (r, g, b) => Uint8ClampedArray.from(Array.from({ length: 100 }, () => [r, g, b, 255]).flat());
  assert.equal(T.fromPixels(px(120, 120, 120)), null);
  const t = T.fromPixels(px(20, 60, 220)); assert.ok(T.isHex(t.bg)); assert.ok(parseInt(t.bg.slice(5), 16) > parseInt(t.bg.slice(1, 3), 16));
});
