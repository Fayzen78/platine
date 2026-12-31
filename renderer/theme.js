'use strict';
/** Calcule toutes les couleurs de l'appli à partir des deux ou trois choisies par la personne. */
const THEMES = [
  { id: 'platine', name: 'Platine', bg: '#2a1526', accent: '#ff7f6a', star: '#f3bd55' },
  { id: 'neon', name: 'Néon', bg: '#160a33', accent: '#ff4fb0', star: '#43f0ff', disc: 'couleur' },
  { id: 'ocean', name: 'Océan', bg: '#06333d', accent: '#56e3cf', star: '#ffd27a' },
  { id: 'foret', name: 'Forêt', bg: '#14291d', accent: '#a5dc72', star: '#ffc65c' },
  { id: 'braise', name: 'Braise', bg: '#330e08', accent: '#ff9142', star: '#ffe08a', disc: 'couleur' },
  { id: 'noir', name: 'Noir pur', bg: '#000000', accent: '#ffffff', star: '#ffd84d', radius: 2 },
  { id: 'jour', name: 'Plein jour', bg: '#ffffff', accent: '#3b4ee0', star: '#b86b00', disc: 'cd' },
  { id: 'bonbon', name: 'Bonbon', bg: '#ffd6e6', accent: '#c4186a', star: '#7a3fd1', disc: 'couleur', radius: 16 },
  { id: 'menthe', name: 'Menthe glacée', bg: '#c9f2e4', accent: '#00695a', star: '#c0392f', radius: 12 },
];
const DISCS = { vinyle: 'Vinyle noir', couleur: 'Vinyle coloré', cd: 'CD' };
const isHex = (s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);
const toRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const blend = (a, b, p) => { const x = toRgb(a), y = toRgb(b); return toHex(x.map((v, i) => v + (y[i] - v) * p)); };
const luminance = (h) => { const [r, g, b] = toRgb(h).map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function hsl(h, s, l) {
  const f = (n) => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return toHex([f(0), f(8), f(4)]);
}
const between = (v, lo, hi, or) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);

/** Remplace toute valeur absente ou abîmée. */
function cleanTheme(t = {}) {
  const base = THEMES[0];
  return {
    id: String(t.id || base.id), name: String(t.name || 'Mon thème').slice(0, 40),
    bg: isHex(t.bg) ? t.bg : base.bg, accent: isHex(t.accent) ? t.accent : base.accent, star: isHex(t.star) ? t.star : base.star,
    disc: DISCS[t.disc] ? t.disc : 'vinyle', radius: between(t.radius, 0, 20, 6),
    image: /^[0-9a-f]{40}\.(jpg|png|webp|gif)$/.test(t.image) ? t.image : null, veil: between(t.veil, 55, 95, 75), blur: between(t.blur, 0, 40, 8),
  };
}
/** Rapproche `color` de `target` jusqu'à être lisible sur tous les fonds donnés. */
function readable(color, target, grounds, min) {
  for (let p = 0; p <= 1; p += 0.05) {
    const c = blend(color, target, p);
    if (grounds.every((g) => contrast(c, g) >= min)) return c;
  }
  return target;
}
function palette(theme) {
  const { bg, accent, star } = theme;
  const dark = contrast('#ffffff', bg) >= contrast('#000000', bg);
  const pure = dark ? '#ffffff' : '#000000', away = dark ? '#000000' : '#ffffff';
  // Un panneau s'éloigne du fond tant que le texte y reste lisible.
  const panel = (tint, amount) => { for (let p = amount; p > 0; p -= 0.02) { const c = blend(bg, tint, p); if (contrast(c, pure) >= 4.6) return c; } return bg; };
  const side = blend(bg, away, dark ? 0.24 : 0.4);
  const lift = panel(pure, 0.07), bar = panel(blend(accent, pure, 0.15), dark ? 0.17 : 0.2), menu = panel(blend(accent, pure, 0.3), 0.25);
  const grounds = [bg, side, lift, bar, menu];
  const ink = readable(blend(pure, bg, 0.06), pure, grounds, 4.5);
  return {
    dark, bg, side, lift, bar, menu, ink,
    soft: readable(blend(ink, bg, 0.32), pure, grounds, 4.5),
    accent, onaccent: contrast(accent, '#000000') >= contrast(accent, '#ffffff') ? '#000000' : '#ffffff',
    accenttext: readable(accent, pure, [bg, side, lift, bar], 4.5),
    star: readable(star, pure, [bg, lift, bar], 3),
  };
}
/** Trouve un thème dans les pixels d'une pochette ; null si elle est grise. */
function fromPixels(data) {
  const bins = Array.from({ length: 24 }, () => 0);
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]], max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    if (d < 30) continue;
    const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    bins[Math.floor(h * 4) % 24] += d / 255;
  }
  const best = bins.indexOf(Math.max(...bins));
  if (bins[best] < data.length / 4 * 0.02) return null;
  // Deuxième teinte, assez éloignée de la première pour se voir.
  let second = best;
  bins.forEach((v, i) => { const gap = Math.min(Math.abs(i - best), 24 - Math.abs(i - best)); if (gap >= 4 && v > bins[best] * 0.15 && (second === best || v > bins[second])) second = i; });
  const hue = (i) => i * 15 + 7;
  return { bg: hsl(hue(best), 0.5, 0.13), accent: hsl(hue(second), 0.9, 0.68), star: hsl(hue(best), 0.85, 0.75) };
}
function randomColors(random = Math.random) {
  const h = random() * 360, light = random() < 0.3, a = h + [150, 180, 210, 40, 320][Math.floor(random() * 5)];
  return { bg: hsl(h, light ? 0.75 : 0.55, light ? 0.88 : 0.12), accent: hsl(a % 360, 0.85, light ? 0.36 : 0.66), star: hsl((a + 60) % 360, 0.85, light ? 0.36 : 0.7) };
}
if (typeof module !== 'undefined') module.exports = { THEMES, cleanTheme, palette, contrast, fromPixels, randomColors, isHex, hsl };
