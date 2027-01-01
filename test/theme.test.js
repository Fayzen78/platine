const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../renderer/theme.js');
const check = (t, behind = 4.4) => {
  const p = T.palette(t), at = JSON.stringify([t, p]);
  for (const g of ['bg', 'side', 'lift', 'bar', 'menu']) { assert.ok(T.contrast(p.ink, p[g]) >= 4.5, `texte sur ${g} ${at}`); assert.ok(T.contrast(p.soft, p[g]) >= 4.5, `texte doux sur ${g} ${at}`); }
  for (const g of ['bg', 'lift']) assert.ok(T.contrast(p.accenttext, p[g]) >= 4.5, at);
  assert.ok(T.contrast(p.onaccent, p.accent) >= 4.5, at);
  // Décor : même devant sa couleur la plus vive, le texte reste lisible à travers le voile.
  if (t.scene) for (const g of ['bg', 'side', 'bar']) for (const c of [t.accent, t.star]) { const mix = '#' + [1, 3, 5].map((i) => { const a = parseInt(p[g].slice(i, i + 2), 16), b = parseInt(c.slice(i, i + 2), 16); return Math.round(a + (b - a) * (1 - p.veil / 100)).toString(16).padStart(2, '0'); }).join(''); for (const k of ['ink', 'soft']) assert.ok(T.contrast(p[k], mix) >= behind, `${k} devant le décor ${mix} ${at}`); }
};
test('tous les thèmes fournis sont lisibles', () => T.THEMES.forEach((t) => check(T.cleanTheme(t))));
test('n’importe quelles couleurs restent lisibles', () => {
  const c = () => '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0');
  for (let i = 0; i < 5000; i++) check({ bg: c(), accent: c(), star: c() });
  for (let i = 0; i < 500; i++) check(T.randomColors());
  for (let i = 0; i < 2000; i++) check(T.cleanTheme({ bg: c(), accent: c(), star: c(), scene: 'lave', veil: 20 }), 3);
});
test('un thème abîmé est réparé', () => {
  const t = T.cleanTheme({ bg: 'red;}', accent: 4, disc: 'x', radius: 'a', image: '../../x', veil: 900 });
  assert.equal(t.bg, T.THEMES[0].bg); assert.equal(t.image, null); assert.equal(t.veil, 95); assert.equal(t.disc, 'vinyle'); assert.equal(t.radius, 6);
});
test('décors : la liste et les dessins correspondent', () => {
  const { SCENES, DRAW } = require('../renderer/scene.js'); assert.deepEqual(Object.keys(SCENES), T.SCENE_IDS); assert.deepEqual(Object.keys(DRAW), T.SCENE_IDS);
  assert.equal(T.cleanTheme({ scene: 'constructor' }).scene, null);
});
test('code de thème : aller-retour, sans l’image, et code abîmé refusé', () => {
  const t = T.cleanTheme({ id: 'a', name: 'Été « fou » 🔥', bg: '#102030', accent: '#ff00aa', star: '#00ffaa', scene: 'pluie', speed: 150, react: false, rgb: true, image: 'a'.repeat(40) + '.mp4', veil: 60 });
  const r = T.readThemeCode(`regarde : ${T.themeCode(t)}`.replace(/.{30}/g, '$&\n')); assert.deepEqual({ ...r, id: 0, image: 0, veil: 0 }, { ...t, id: 0, image: 0, veil: 0 }); assert.equal(r.image, null);
  for (const b of ['', 'PLATINE-THEME-', T.themeCode(t).slice(0, 60), null]) assert.equal(T.readThemeCode(b), null);
});
test('couleurs d’une pochette', () => {
  const px = (r, g, b) => Uint8ClampedArray.from(Array.from({ length: 100 }, () => [r, g, b, 255]).flat());
  assert.equal(T.fromPixels(px(120, 120, 120)), null);
  const t = T.fromPixels(px(20, 60, 220)); assert.ok(T.isHex(t.bg)); assert.ok(parseInt(t.bg.slice(5), 16) > parseInt(t.bg.slice(1, 3), 16));
});
