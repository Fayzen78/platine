'use strict';
/** Calcule toutes les couleurs de l'appli à partir des deux ou trois choisies par la personne. */
const THEMES = [
  { id: 'platine', name: 'Platine', bg: '#2a1526', accent: '#ff7f6a', star: '#f3bd55' },
  { id: 'neon', name: 'Néon 84', bg: '#14062e', accent: '#ff3fa4', star: '#ffb03a', disc: 'couleur', scene: 'soleil' },
  { id: 'galaxie', name: 'Galaxie', bg: '#070818', accent: '#8f6bff', star: '#8fe3ff', scene: 'etoiles' },
  { id: 'tokyo', name: 'Tokyo la nuit', bg: '#0b1024', accent: '#ff4d7d', star: '#38d6ff', scene: 'pluie', radius: 3 },
  { id: 'menthe', name: 'Aurore boréale', bg: '#04161f', accent: '#3ff0a8', star: '#7a8bff', scene: 'aurore', radius: 12 },
  { id: 'braise', name: 'Volcan', bg: '#1c0503', accent: '#ff5a1f', star: '#ff962e', disc: 'couleur', scene: 'lave' },
  { id: 'foret', name: 'Lucioles', bg: '#0a1c14', accent: '#b9f04a', star: '#ffe98a', scene: 'lucioles' },
  { id: 'ocean', name: 'Abysses', bg: '#021a2e', accent: '#2ee6d6', star: '#ff9dbb', disc: 'cd', scene: 'vagues', radius: 14 },
  { id: 'bonbon', name: 'Cerisiers', bg: '#ffe6ee', accent: '#c81e66', star: '#f27ba6', disc: 'couleur', scene: 'petales', radius: 16 },
  { id: 'or', name: 'Or noir', bg: '#0b0906', accent: '#e2a93b', star: '#fff0c2', disc: 'couleur', scene: 'spectre', radius: 2 },
  { id: 'rgb', name: 'RGB', bg: '#08080e', accent: '#ff3b6b', star: '#3bd1ff', disc: 'cd', scene: 'tunnel', rgb: true, radius: 4 },
  { id: 'noir', name: 'Noir pur', bg: '#000000', accent: '#ffffff', star: '#ffd84d', radius: 2 },
  { id: 'jour', name: 'Plein jour', bg: '#ffffff', accent: '#3b4ee0', star: '#b86b00', disc: 'cd' },
];
const SCENE_IDS = ['soleil', 'etoiles', 'pluie', 'aurore', 'lave', 'lucioles', 'vagues', 'petales', 'spectre', 'tunnel'];
const isVideo = (f) => /\.(mp4|webm)$/.test(f || '');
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
    image: /^[0-9a-f]{40}\.(jpg|png|webp|gif|mp4|webm)$/.test(t.image) ? t.image : null, veil: between(t.veil, t.image ? 55 : 20, 95, t.image ? 75 : 40), blur: between(t.blur, 0, 40, 8),
    scene: SCENE_IDS.includes(t.scene) ? t.scene : null, speed: between(t.speed, 0, 300, 100), react: t.react !== false, rgb: !!t.rgb,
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
  // Décor animé : le voile monte si besoin, pour que le texte reste lisible même devant la partie la plus claire.
  let veil = theme.veil ?? 75;
  if (theme.scene) {
    const behind = (v) => [bg, side, bar].flatMap((g) => [accent, star].map((c) => blend(g, c, 1 - v / 100)));
    // Au-delà de 85, on ne verrait plus le décor : pour un fond ni clair ni foncé, on s'arrête là.
    while (veil < 85 && !behind(veil).every((g) => contrast(pure, g) >= 4.6)) veil += 1;
    grounds.push(...behind(veil));
  }
  const ink = readable(blend(pure, bg, 0.06), pure, grounds, 4.5);
  return {
    dark, veil, bg, side, lift, bar, menu, ink,
    soft: readable(blend(ink, bg, 0.32), pure, grounds, 4.5),
    accent, onaccent: contrast(accent, '#000000') >= contrast(accent, '#ffffff') ? '#000000' : '#ffffff',
    accenttext: readable(accent, pure, [bg, side, lift, bar, ...grounds.slice(5)], 4.5),
    star: readable(star, pure, [bg, lift, bar], 3),
  };
}
/** Thème en une ligne, à envoyer à un pote. L'image reste sur le PC. */
const themeCode = ({ id, image, ...t }) => 'PLATINE-THEME-' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(t)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
/** Le thème d'un code collé, ou null. */
function readThemeCode(text) {
  const m = /PLATINE-THEME-([\w-]{20,2000})/.exec(String(text).replace(/\s/g, ''));
  try { const t = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); return isHex(t.bg) && isHex(t.accent) ? cleanTheme({ ...t, id: 'x', image: null }) : null; } catch { return null; }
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
if (typeof module !== 'undefined') module.exports = { THEMES, cleanTheme, palette, contrast, fromPixels, randomColors, isHex, hsl, SCENE_IDS, isVideo, themeCode, readThemeCode };
