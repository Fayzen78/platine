'use strict';
/** Calcule toutes les couleurs de l'appli à partir des deux ou trois choisies par la personne. */
const CATEGORIES = { nature: 'Nature', espace: 'Espace', ville: 'Ville et néon', fete: 'Ça bouge', clair: 'Clairs', sobre: 'Sobres' };
const THEMES = [
  { id: 'platine', cat: 'sobre', name: 'Platine', bg: '#2a1526', accent: '#ff7f6a', star: '#f3bd55' },
  { id: 'neon', cat: 'ville', name: 'Néon 84', bg: '#14062e', accent: '#ff3fa4', star: '#ffb03a', scene: 'soleil', disc: 'couleur' },
  { id: 'galaxie', cat: 'espace', name: 'Galaxie', bg: '#070818', accent: '#8f6bff', star: '#8fe3ff', scene: 'etoiles' },
  { id: 'tokyo', cat: 'ville', name: 'Tokyo la nuit', bg: '#0b1024', accent: '#ff4d7d', star: '#38d6ff', scene: 'pluie', radius: 3 },
  { id: 'menthe', cat: 'nature', name: 'Aurore boréale', bg: '#04161f', accent: '#3ff0a8', star: '#7a8bff', scene: 'aurore', radius: 12 },
  { id: 'plage', cat: 'nature', name: 'Dernier soleil', bg: '#2b0d33', accent: '#ff6b4a', star: '#ffd07a', scene: 'plage', disc: 'couleur', radius: 12 },
  { id: 'saturne', cat: 'espace', name: 'Saturne', bg: '#0d0a1a', accent: '#e08a4f', star: '#ffe0b0', scene: 'planete' },
  { id: 'orage', cat: 'nature', name: 'Nuit d’orage', bg: '#0a0f1f', accent: '#5a7bff', star: '#dfe8ff', scene: 'orage', radius: 4 },
  { id: 'braise', cat: 'nature', name: 'Volcan', bg: '#1c0503', accent: '#ff5a1f', star: '#ff962e', scene: 'lave', disc: 'couleur' },
  { id: 'matrice', cat: 'ville', name: 'Matrice', bg: '#020a05', accent: '#21e06b', star: '#c8ffd9', scene: 'code', radius: 0 },
  { id: 'chalet', cat: 'nature', name: 'Chalet', bg: '#0f1b33', accent: '#6f9dff', star: '#f4f8ff', scene: 'neige', radius: 8 },
  { id: 'aquarium', cat: 'nature', name: 'Aquarium', bg: '#03203a', accent: '#19b8e6', star: '#ffb454', scene: 'aquarium', disc: 'cd', radius: 14 },
  { id: 'fete', cat: 'fete', name: 'Feu d’artifice', bg: '#0c0820', accent: '#ff4f8b', star: '#ffd75e', scene: 'artifice', disc: 'couleur' },
  { id: 'blocs', cat: 'fete', name: 'Blocs', bg: '#140b2e', accent: '#7c4dff', star: '#3df0d0', scene: 'cubes', radius: 2 },
  { id: 'foret', cat: 'nature', name: 'Lucioles', bg: '#0a1c14', accent: '#b9f04a', star: '#ffe98a', scene: 'lucioles' },
  { id: 'ocean', cat: 'nature', name: 'Abysses', bg: '#021a2e', accent: '#2ee6d6', star: '#ff9dbb', scene: 'vagues', disc: 'cd', radius: 14 },
  { id: 'bonbon', cat: 'clair', name: 'Cerisiers', bg: '#ffe6ee', accent: '#c81e66', star: '#f27ba6', scene: 'petales', disc: 'couleur', radius: 16 },
  { id: 'or', cat: 'fete', name: 'Or noir', bg: '#0b0906', accent: '#e2a93b', star: '#fff0c2', scene: 'spectre', disc: 'couleur', radius: 2 },
  { id: 'rgb', cat: 'fete', name: 'RGB', bg: '#08080e', accent: '#ff3b6b', star: '#3bd1ff', scene: 'tunnel', disc: 'cd', rgb: true, radius: 4 },
  { id: 'miami', cat: 'ville', name: 'Miami', bg: '#06283a', accent: '#ff5fa8', star: '#4ff0e0', scene: 'plage', radius: 16 },
  { id: 'outrun', cat: 'ville', name: 'Route de glace', bg: '#050b2b', accent: '#29b6ff', star: '#e96bff', scene: 'soleil' },
  { id: 'hyper', cat: 'espace', name: 'Hyperespace', bg: '#02060c', accent: '#ffffff', star: '#5cc8ff', scene: 'etoiles', speed: 220, radius: 2 },
  { id: 'mars', cat: 'espace', name: 'Mars', bg: '#200a07', accent: '#ff6a3d', star: '#ffc9a0', scene: 'planete', disc: 'couleur' },
  { id: 'glace', cat: 'espace', name: 'Planète de glace', bg: '#071426', accent: '#57c7ff', star: '#eafaff', scene: 'planete', disc: 'cd' },
  { id: 'nebuleuse', cat: 'espace', name: 'Nébuleuse', bg: '#1a0526', accent: '#ff4fd8', star: '#ffb35c', scene: 'etoiles', speed: 60 },
  { id: 'trounoir', cat: 'espace', name: 'Trou noir', bg: '#050505', accent: '#ff8a2b', star: '#fff1d6', scene: 'tunnel', speed: 60, radius: 2 },
  { id: 'acide', cat: 'ville', name: 'Ville acide', bg: '#0d1408', accent: '#b6ff2e', star: '#ff4df0', scene: 'pluie', radius: 0 },
  { id: 'romance', cat: 'ville', name: 'Pluie rouge', bg: '#1c070d', accent: '#ff3347', star: '#ffb3a1', scene: 'pluie' },
  { id: 'pirate', cat: 'ville', name: 'Écran ambre', bg: '#120a00', accent: '#ff9d1c', star: '#ffe2a8', scene: 'code', radius: 0 },
  { id: 'equalizer', cat: 'fete', name: 'Égaliseur', bg: '#041016', accent: '#19e3b1', star: '#f6ff5c', scene: 'spectre' },
  { id: 'disco', cat: 'fete', name: 'Disco', bg: '#1d0633', accent: '#ff4fc3', star: '#ffd84d', scene: 'cubes', disc: 'cd', radius: 20 },
  { id: 'lampe', cat: 'fete', name: 'Lampe à lave', bg: '#1b0a3a', accent: '#ff3d9a', star: '#ffb02e', scene: 'lave', disc: 'couleur', radius: 18 },
  { id: 'toxique', cat: 'fete', name: 'Toxique', bg: '#07130a', accent: '#4dff3d', star: '#eaff6b', scene: 'lave', radius: 4 },
  { id: 'hypnose', cat: 'fete', name: 'Hypnose', bg: '#12031f', accent: '#a44dff', star: '#ff5c8a', scene: 'tunnel' },
  { id: 'spectacle', cat: 'fete', name: 'Arc-en-ciel', bg: '#0a0a12', accent: '#ff3b6b', star: '#3bd1ff', scene: 'spectre', rgb: true, disc: 'cd', radius: 10 },
  { id: 'automne', cat: 'nature', name: 'Automne', bg: '#26100a', accent: '#f0742b', star: '#ffc04d', scene: 'petales', disc: 'couleur', radius: 10 },
  { id: 'jungle', cat: 'nature', name: 'Jungle', bg: '#04150f', accent: '#1fd18a', star: '#ffd24d', scene: 'lucioles' },
  { id: 'tempete', cat: 'nature', name: 'Tempête violette', bg: '#150a24', accent: '#a866ff', star: '#ffe3a6', scene: 'orage' },
  { id: 'solaire', cat: 'nature', name: 'Ciel polaire', bg: '#0c0a24', accent: '#ff5fb0', star: '#5ff0ff', scene: 'aurore', radius: 12 },
  { id: 'recif', cat: 'nature', name: 'Récif', bg: '#04262b', accent: '#ff7a59', star: '#ffe08a', scene: 'aquarium', disc: 'cd', radius: 18 },
  { id: 'sommet', cat: 'clair', name: 'Sommet au petit matin', bg: '#e4eefb', accent: '#2b62c4', star: '#7f9fd6', scene: 'neige', radius: 10 },
  { id: 'lagon', cat: 'clair', name: 'Lagon', bg: '#dcf7f5', accent: '#00756f', star: '#3fb8ad', scene: 'vagues', disc: 'cd', radius: 18 },
  { id: 'bulles', cat: 'clair', name: 'Bassin clair', bg: '#e3f3ff', accent: '#1763b8', star: '#e0623a', scene: 'aquarium', disc: 'cd', radius: 16 },
  { id: 'papier', cat: 'clair', name: 'Papier et menthe', bg: '#eef7ee', accent: '#1d7a4c', star: '#a35a00', radius: 8 },
  { id: 'lavande', cat: 'clair', name: 'Lavande', bg: '#efe9fb', accent: '#6a3fc0', star: '#b04a8f', radius: 14 },
  { id: 'jour', cat: 'clair', name: 'Plein jour', bg: '#ffffff', accent: '#3b4ee0', star: '#b86b00', disc: 'cd' },
  { id: 'noir', cat: 'sobre', name: 'Noir pur', bg: '#000000', accent: '#ffffff', star: '#ffd84d', radius: 2 },
  { id: 'minuit', cat: 'sobre', name: 'Bleu minuit', bg: '#0b1530', accent: '#7fb0ff', star: '#ffcf70' },
  { id: 'bordeaux', cat: 'sobre', name: 'Bordeaux', bg: '#2a0a14', accent: '#ff8f9f', star: '#e8c07a' },
  { id: 'sapin', cat: 'sobre', name: 'Sapin', bg: '#0c211b', accent: '#86e0b4', star: '#f2c879', radius: 10 },
  { id: 'ardoise', cat: 'sobre', name: 'Ardoise', bg: '#1d242c', accent: '#8fd0ff', star: '#ffb38a', radius: 4 },
  { id: 'cacao', cat: 'sobre', name: 'Cacao', bg: '#241711', accent: '#ffb078', star: '#ffe0a3', disc: 'couleur' },
];
const SCENE_IDS = ['soleil', 'etoiles', 'pluie', 'aurore', 'lave', 'lucioles', 'vagues', 'petales', 'spectre', 'tunnel', 'neige', 'planete', 'orage', 'aquarium', 'artifice', 'cubes', 'code', 'plage'];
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
if (typeof module !== 'undefined') module.exports = { THEMES, CATEGORIES, cleanTheme, palette, contrast, fromPixels, randomColors, isHex, hsl, SCENE_IDS, isVideo, themeCode, readThemeCode };
