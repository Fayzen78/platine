'use strict';
/** Décors animés. Chaque décor se dessine à partir du temps seul : même image pour l'aperçu et pour le vrai fond. */
const SCENES = { soleil: 'Soleil néon', etoiles: 'Voyage spatial', pluie: 'Ville sous la pluie', aurore: 'Aurore', lave: 'Lave', lucioles: 'Lucioles', vagues: 'Vagues', petales: 'Pétales', spectre: 'Spectre', tunnel: 'Tunnel', neige: 'Montagnes sous la neige', planete: 'Planète', orage: 'Orage', aquarium: 'Aquarium', artifice: 'Feu d’artifice', cubes: 'Cubes', code: 'Pluie de code', plage: 'Coucher de soleil' };
{
const { PI, sin, cos, abs, min, max, floor } = Math, TAU = PI * 2;
const rnd = (i, k = 0) => { const v = sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return v - floor(v); };
const fr = (v) => v - floor(v);
// Les couleurs restent toujours entre le fond et les deux couleurs du thème : c'est ce qui garantit un texte lisible.
const a = (hex, o) => hex + Math.round(max(0, min(1, o)) * 255).toString(16).padStart(2, '0');
// Une lueur est peinte une seule fois par couleur, puis recopiée : bien moins cher qu'un dégradé à chaque image.
const glows = new Map();
const sprite = (key, w, h, paint) => { let e = glows.get(key); if (!e) { if (glows.size > 48) glows.clear(); e = new OffscreenCanvas(w, h); paint(e.getContext('2d')); glows.set(key, e); } return e; };
const glow = (c, x, y, r, color, o) => {
  if (o <= 0.004 || r <= 0) return;
  const e = sprite(color, 128, 128, (k) => { const g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, color); g.addColorStop(1, a(color, 0)); k.fillStyle = g; k.fillRect(0, 0, 128, 128); });
  const was = c.globalAlpha; c.globalAlpha = was * min(1, o); c.drawImage(e, x - r, y - r, r * 2, r * 2); c.globalAlpha = was;
};
/** Partie immobile d'un décor : repeinte seulement si la taille, les couleurs ou `step` changent. */
const layer = (c, w, h, s, key, step, paint) => {
  const k = s.scale, W = Math.ceil(w * k), H = Math.ceil(h * k), stamp = [W, H, s.bg, s.accent, s.star, s.over, step].join(); let l = s.cache[key];
  if (!l || l.stamp !== stamp) {
    if (!l || l.e.width !== W || l.e.height !== H) { const e = new OffscreenCanvas(W, H); l = s.cache[key] = { e, c: e.getContext('2d') }; } else { l.c.setTransform(1, 0, 0, 1, 0, 0); l.c.clearRect(0, 0, W, H); }
    l.stamp = stamp; l.c.setTransform(k, 0, 0, k, 0, 0); l.c.globalAlpha = 1; paint(l.c);
  }
  c.drawImage(l.e, 0, 0, W / k, H / k);
};
const stars = (c, w, h, s, n, bottom) => { const was = c.globalAlpha; for (let k = 0; k < 2; k++) { c.fillStyle = k ? s.star : s.accent; for (let i = 0; i < n; i++) { if (!!(i % 4) !== !!k) continue; c.globalAlpha = 0.25 + 0.6 * abs(sin(s.t * 0.7 + i * 2.1)); const r = 0.7 + rnd(i, 3) * 1.5; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * bottom, r, r); } } c.globalAlpha = was; };
const sky = (c, w, h, from, to) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, from); g.addColorStop(1, to); c.fillStyle = g; c.fillRect(0, 0, w, h); };
const ridge = (c, w, h, k, base, high, n = 24) => { c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= n; i++) c.lineTo((i / n) * w, h * (1 - base - high * rnd(i, k))); c.lineTo(w, h); c.fill(); };

const DRAW = {
  soleil(c, w, h, s) {
    const hz = h * 0.62, x = w * 0.58, r = min(w, h) * 0.32 * (1 + s.bass * 0.09);
    if (!s.over) sky(c, w, hz + 1, s.bg, s.mix(s.bg, s.accent, 0.5));
    stars(c, w, h, s, 90, hz * 0.75);
    glow(c, x, hz - r * 0.5, r * 2.2, s.accent, 0.45);
    // Soleil découpé en bandes qui descendent.
    c.save(); c.beginPath(); c.rect(x - r, hz - r * 1.6, r * 2, r * 0.95);
    for (let i = 0; i < 7; i++) { const p = (i + fr(s.t * 0.25)) / 7; c.rect(x - r, hz - r * 0.65 + p * r * 0.65, r * 2, r * 0.093 * (1 - p * 0.75)); }
    c.clip(); const g = c.createLinearGradient(0, hz - r * 1.6, 0, hz); g.addColorStop(0, s.star); g.addColorStop(0.75, s.accent); c.fillStyle = g; c.beginPath(); c.arc(x, hz - r * 0.6, r, 0, TAU); c.fill(); c.restore();
    c.save(); c.beginPath(); c.rect(0, hz, w, h - hz); c.clip();
    c.fillStyle = a(s.shade, s.over ? 0.75 : 1); c.fillRect(0, hz, w, h - hz);
    c.strokeStyle = a(s.accent, 0.85); c.lineWidth = 1.6; c.beginPath();
    for (let i = -26; i <= 26; i++) { c.moveTo(x + i * w * 0.012, hz); c.lineTo(x + i * w * 0.16, h); }
    for (let i = 0; i < 12; i++) { const p = ((i + fr(s.t * 0.6)) / 12) ** 2.4; c.moveTo(0, hz + p * (h - hz)); c.lineTo(w, hz + p * (h - hz)); }
    c.stroke(); glow(c, x, hz, w * 0.5, s.accent, 0.25 + s.bass * 0.3); c.restore();
  },
  etoiles(c, w, h, s) {
    glow(c, w * (0.7 + 0.04 * sin(s.t * 0.11)), h * 0.3, h * 1.05, s.accent, 0.85); glow(c, w * 0.28, h * (0.85 + 0.05 * cos(s.t * 0.09)), h * 0.85, s.star, 0.45 + s.bass * 0.2); glow(c, w * 0.62, h * 0.45, h * 0.35, s.star, 0.35 + s.bass * 0.25);
    const x = w * 0.55, y = h * 0.45, d = max(w, h) * 0.5; c.lineCap = 'round';
    // Regroupées par éclat : 12 tracés au lieu de 420.
    const B = 6, groups = Array.from({ length: B * 2 }, () => []);
    for (let i = 0; i < 420; i++) {
      const z = 1 - fr(rnd(i, 4) + s.t * 0.055), q = min(1, z + 0.012 + s.bass * 0.05), px = (rnd(i, 1) - 0.5) * d, py = (rnd(i, 2) - 0.5) * d, sx = x + px / z, sy = y + py / z;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) continue;
      groups[min(B - 1, floor((1 - z) * B)) * 2 + (i % 5 ? 1 : 0)].push(x + px / q, y + py / q, sx, sy);
    }
    groups.forEach((g, k) => { if (!g.length) return; const near = (floor(k / 2) + 0.6) / B; c.strokeStyle = a(k % 2 ? s.star : s.accent, near * 1.6); c.lineWidth = 0.9 + near * 3.2; c.beginPath(); for (let i = 0; i < g.length; i += 4) { c.moveTo(g[i], g[i + 1]); c.lineTo(g[i + 2], g[i + 3]); } c.stroke(); });
  },
  pluie(c, w, h, s) {
    if (!s.over) sky(c, w, h, s.bg, s.mix(s.bg, s.accent, 0.35));
    for (let i = 0; i < 16; i++) glow(c, rnd(i, 1) * w, h * (0.45 + rnd(i, 2) * 0.5), h * (0.07 + rnd(i, 3) * 0.14), i % 2 ? s.accent : s.star, 0.3 + 0.18 * sin(s.t * (0.4 + rnd(i, 4)) + i) + s.bass * 0.25);
    layer(c, w, h, s, 'ville', floor(s.t), (c) => { for (const [row, n, base, tone] of [[0, 15, 0.56, 0.24], [1, 11, 0.36, 0]]) {
      const color = s.mix(s.shade, s.accent, tone);
      for (let i = 0; i < n; i++) {
        const k = i + row * 50, bw = (w / n) * (0.78 + rnd(k, 1) * 0.5), bh = h * (base - 0.17 + rnd(k, 2) * 0.3), x = (i / n) * w; c.fillStyle = color; c.fillRect(x, h - bh, bw, bh);
        const u = max(9, w / 110);
        for (let yy = h - bh + u; yy < h; yy += u * 1.7) for (let xx = x + u * 0.7; xx < x + bw - u * 0.7; xx += u * 1.25) { const q = rnd(floor(xx), floor(yy)); if (q > 0.6) { c.fillStyle = a(q > 0.9 ? s.accent : s.star, (row ? 0.75 : 0.4) * (rnd(q * 99, floor(floor(s.t) * 0.3 + q * 40)) > 0.12 ? 1 : 0.2)); c.fillRect(xx, yy, u * 0.5, u * 0.75); } }
        if (row && i % 3 === 1) { c.fillStyle = a(i % 2 ? s.star : s.accent, 0.9); c.fillRect(x + bw * 0.42, h - bh * 0.86, max(4, bw * 0.13), bh * 0.3); glow(c, x + bw * 0.48, h - bh * 0.72, h * 0.16, i % 2 ? s.star : s.accent, 0.4); }
      }
    } });
    c.strokeStyle = a(s.star, 0.42); c.lineWidth = 1.3; c.beginPath();
    for (let i = 0; i < 220; i++) { const v = 0.9 + rnd(i, 3) * 0.9, y = fr(rnd(i, 2) + s.t * v) * (h + 60) - 40, x = rnd(i, 1) * (w + 80) - y * 0.1, l = 14 + rnd(i, 4) * 26; c.moveTo(x, y); c.lineTo(x - l * 0.1, y + l); } c.stroke();
  },
  aurore(c, w, h, s) {
    stars(c, w, h, s, 130, h * 0.9);
    const n = 64, step = w / n;
    for (let b = 0; b < 3; b++) {
      const color = b === 1 ? s.star : s.accent, e = sprite('rideau' + color, 1, 128, (k) => { const g = k.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, a(color, 0)); g.addColorStop(0.82, color); g.addColorStop(1, a(color, 0)); k.fillStyle = g; k.fillRect(0, 0, 1, 128); });
      for (let i = 0; i < n; i++) {
        const x = i / n, y = h * (0.3 + b * 0.13 + 0.1 * sin(x * 4.2 + s.t * 0.25 + b * 2) + 0.05 * sin(x * 11 - s.t * 0.4 + b)), tall = h * (0.38 + 0.13 * sin(x * 7 + s.t * 0.5 + b * 3) + s.bass * 0.12), o = (0.28 + 0.24 * sin(x * 17 + s.t * 0.8 + b * 1.7)) * (b === 1 ? 0.8 : 1);
        c.globalAlpha = min(1, max(0.03, o + s.bass * 0.15)); c.drawImage(e, x * w, y - tall, step + 0.6, tall + h * 0.06);
      }
    }
    c.globalAlpha = 1;
    layer(c, w, h, s, 'monts', 0, (c) => { c.fillStyle = s.shade; ridge(c, w, h, 21, 0.2, 0.13); c.fillStyle = s.mix(s.shade, s.accent, 0.1); ridge(c, w, h, 22, 0.14, 0.13); });
  },
  lave(c, w, h, s) {
    const W = 96, H = max(20, Math.round((W * h) / w)), k = s.cache, N = 11;
    if (!k.lave || k.lave.height !== H) { k.lave = new OffscreenCanvas(W, H); k.ctx = k.lave.getContext('2d'); k.px = k.ctx.createImageData(W, H); }
    const B = Array.from({ length: N }, (_, i) => { const r = (0.07 + rnd(i, 1) * 0.1) * H * (1 + s.bass * 0.35); return [W * (rnd(i, 2) + 0.1 * sin(s.t * 0.3 * (0.5 + rnd(i, 3)) + i)), H * (0.5 + 0.56 * sin(s.t * 0.22 * (0.4 + rnd(i, 4)) + i * 2.4)), r * r]; });
    const tones = [s.bg, s.accent, s.star, s.over].join();
    if (k.tones !== tones) {
      const bg = s.rgb(s.bg), ac = s.rgb(s.accent), st = s.rgb(s.star); k.tones = tones; k.lut = new Uint32Array(512);
      for (let i = 0; i < 512; i++) { const f = i / 128, e = max(0, min(1, (f - 0.62) * 1.9)), q = max(0, min(1, (f - 1.5) * 0.55)), v = bg.map((b, j) => { const m = b + (ac[j] - b) * e * 0.95; return Math.round(m + (st[j] - m) * q); }); k.lut[i] = (((s.over ? e * 235 : 255) << 24) | (v[2] << 16) | (v[1] << 8) | v[0]) >>> 0; }
      k.out = null;
    }
    if (k.out?.buffer !== k.px.data.buffer) k.out = new Uint32Array(k.px.data.buffer);
    const { lut, out } = k;
    for (let y = 0, p = 0; y < H; y++) { const low = ((y / H) ** 6) * 0.9; for (let x = 0; x < W; x++) { let f = low; for (let i = 0; i < N; i++) { const b = B[i], X = x - b[0], Y = y - b[1]; f += b[2] / (X * X + Y * Y + 1); } out[p++] = lut[min(511, (f * 128) | 0)]; } }
    k.ctx.putImageData(k.px, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(k.lave, 0, 0, w, h);
  },
  lucioles(c, w, h, s) {
    glow(c, w * 0.62, h * 0.95, h * 0.9, s.accent, 0.28 + s.bass * 0.12);
    layer(c, w, h, s, 'troncs', 0, (c) => { for (let i = 0; i < 13; i++) { const x = w * (i / 12 + (rnd(i, 7) - 0.5) * 0.08), b = w * (0.01 + rnd(i, 8) * 0.016), far = i % 2; c.fillStyle = far ? s.mix(s.bg, s.accent, 0.1) : s.shade; c.fillRect(x, 0, b, h); } });
    for (let i = 0; i < 64; i++) {
      const x = w * fr(rnd(i, 1) + 0.03 * sin(s.t * 0.4 + i) + s.t * 0.006 * (rnd(i, 5) - 0.5)), y = h * fr(rnd(i, 2) - s.t * 0.012 * (0.3 + rnd(i, 3)) + 0.02 * sin(s.t * 0.7 + i * 3)), on = max(0, sin(s.t * (0.6 + rnd(i, 4)) + i * 2.7)), r = (7 + rnd(i, 6) * 17) * (1 + s.bass * 0.7);
      glow(c, x, y, r * 2, s.accent, on * 0.6); c.fillStyle = a(s.star, on); c.beginPath(); c.arc(x, y, r * 0.13 + 0.8, 0, TAU); c.fill();
    }
    c.fillStyle = s.shade; c.beginPath();
    for (let i = 0; i < 130; i++) { const x = (i / 130) * w, t = h * (0.08 + rnd(i, 9) * 0.14), sway = sin(s.t * 0.8 + i * 0.35) * 9; c.moveTo(x - 5, h); c.quadraticCurveTo(x, h - t * 0.6, x + sway + (rnd(i, 2) - 0.5) * 34, h - t); c.quadraticCurveTo(x + 5, h - t * 0.5, x + 9, h); } c.fill();
  },
  vagues(c, w, h, s) {
    glow(c, w * 0.65, 0, h * 0.9, s.accent, 0.4);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = s.over ? a(s.accent, 0.16) : s.mix(s.bg, i === 5 ? s.shade : s.accent, [0.5, 0.4, 0.3, 0.2, 0.11, 0.6][i]); c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w + 24; x += 24) c.lineTo(x, h * (0.36 + i * 0.11) + h * (0.035 + s.bass * 0.035) * (sin(x * 0.0042 + s.t * (0.3 + i * 0.07) + i * 1.9) + 0.5 * sin(x * 0.011 - s.t * 0.5 + i)));
      c.lineTo(w + 24, h); c.fill();
    }
    for (let i = 0; i < 46; i++) { const p = fr(rnd(i, 2) + s.t * 0.03 * (0.5 + rnd(i, 3))), r = 2 + rnd(i, 4) * 7; c.strokeStyle = a(s.star, 0.75 * sin(p * PI)); c.lineWidth = 1.5; c.beginPath(); c.arc(w * rnd(i, 1) + 14 * sin(s.t + i), h * (1.03 - p * 0.95), r, 0, TAU); c.stroke(); }
  },
  petales(c, w, h, s) {
    glow(c, w * 0.72, h * 0.3, h * 0.6, s.star, 0.4); c.fillStyle = a(s.star, 0.22); c.beginPath(); c.arc(w * 0.72, h * 0.3, h * 0.2, 0, TAU); c.fill();
    c.save(); c.translate(w, 0); c.rotate(0.01 * sin(s.t * 0.6)); c.translate(-w, 0);
    layer(c, w, h, s, 'arbre', 0, (c) => { c.lineCap = 'round';
    const branch = (x, y, ang, len, wd, k) => { const X = x + cos(ang) * len, Y = y + sin(ang) * len; c.strokeStyle = s.mix(s.bg, s.accent, 0.55); c.lineWidth = wd; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); if (wd > 1.6) { branch(X, Y, ang - 0.42 - rnd(k) * 0.25, len * 0.74, wd * 0.62, k * 2); branch(X, Y, ang + 0.3 + rnd(k, 2) * 0.35, len * 0.8, wd * 0.66, k * 2 + 1); } else for (let i = 0; i < 4; i++) { c.fillStyle = a(i % 2 ? s.accent : s.star, 0.6); c.beginPath(); c.arc(X + (rnd(k, i) - 0.5) * len, Y + (rnd(k, i + 5) - 0.5) * len, len * 0.16, 0, TAU); c.fill(); } };
    branch(w * 1.02, h * 0.02, PI * 0.93, min(w, h) * 0.24, 15 * min(1, w / 900) + 2, 3); }); c.restore();
    for (let i = 0; i < 64; i++) {
      const y = fr(rnd(i, 2) + s.t * (0.025 + rnd(i, 3) * 0.035)) * 1.1 - 0.05, x = fr(rnd(i, 1) - y * 0.25 + 0.03 * sin(s.t * 0.7 + i) + 2), r = (5 + rnd(i, 4) * 9) * (1 + s.bass * 0.35);
      c.save(); c.translate(x * w, y * h); c.rotate(s.t * (rnd(i, 5) - 0.5) * 1.6 + i); c.scale(1, 0.35 + 0.5 * abs(sin(s.t * 0.9 + i))); c.fillStyle = a(i % 3 ? s.star : s.accent, 0.8); c.beginPath(); c.moveTo(0, -r); c.bezierCurveTo(r, -r, r, r * 0.7, 0, r); c.bezierCurveTo(-r, r * 0.7, -r, -r, 0, -r); c.fill(); c.restore();
    }
  },
  spectre(c, w, h, s) {
    const n = 56, base = h * 0.64, bw = w / n; glow(c, w * 0.5, base, w * 0.5, s.accent, 0.28 + s.bass * 0.3);
    const g = c.createLinearGradient(0, base - h * 0.5, 0, base); g.addColorStop(0, s.star); g.addColorStop(1, s.accent);
    for (let i = 0; i < n; i++) { const k = abs(i - (n - 1) / 2) / (n / 2), v = max(0.02, s.bars ? s.bars[min(31, floor(k * 32))] : 0.16 + 0.13 * sin(i * 0.5 + s.t * 1.1) * sin(i * 0.17 - s.t * 0.6)), t = v * h * 0.5; c.fillStyle = g; c.beginPath(); c.roundRect(i * bw + bw * 0.16, base - t, bw * 0.68, t, bw * 0.3); c.fill(); c.globalAlpha = 0.28; c.beginPath(); c.roundRect(i * bw + bw * 0.16, base + 6, bw * 0.68, t * 0.55, bw * 0.3); c.fill(); c.globalAlpha = 1; }
  },
  tunnel(c, w, h, s) {
    const n = 15, x = w * 0.56, y = h * 0.47, R = Math.hypot(w, h) * 0.62; glow(c, x, y, h * (0.35 + s.bass * 0.25), s.star, 0.55);
    for (let i = 0; i < n; i++) {
      const p = (i + fr(s.t * 0.35)) / n, r = R * p ** 2.1 * (1 + s.bass * 0.06), turn = p * 1.5 + s.t * 0.07, id = i - floor(s.t * 0.35);
      c.strokeStyle = a(((id % 2) + 2) % 2 ? s.accent : s.star, min(0.9, p * 2)); c.lineWidth = 1 + p * p * h * 0.035; c.beginPath(); for (let j = 0; j < 6; j++) c.lineTo(x + r * cos(turn + (j * PI) / 3), y + r * sin(turn + (j * PI) / 3)); c.closePath(); c.stroke();
    }
  },
  neige(c, w, h, s) {
    layer(c, w, h, s, 'neige', 0, (c) => {
      if (!s.over) sky(c, w, h, s.bg, s.mix(s.bg, s.accent, 0.42)); glow(c, w * 0.74, h * 0.24, h * 0.42, s.star, 0.5); c.fillStyle = a(s.star, 0.9); c.beginPath(); c.arc(w * 0.74, h * 0.24, h * 0.055, 0, TAU); c.fill();
      for (let m = 0; m < 3; m++) {
        const peaks = Array.from({ length: 9 + m * 3 }, (_, i, l = 9 + m * 3) => [(i / (l - 2) - 0.06 + (rnd(i, m + 30) - 0.5) * 0.07) * w, h * ([0.34, 0.52, 0.7][m] + rnd(i, m + 33) * 0.17)]);
        c.fillStyle = s.mix(s.bg, m === 2 ? s.shade : s.accent, [0.34, 0.2, 0.7][m]); c.beginPath(); c.moveTo(-20, h); peaks.forEach(([x, y], i) => { if (i) c.lineTo((x + peaks[i - 1][0]) / 2, max(y, peaks[i - 1][1]) + h * 0.13); c.lineTo(x, y); }); c.lineTo(w + 20, h); c.fill();
        if (m < 2) { c.fillStyle = a(s.star, m ? 0.45 : 0.75); for (const [x, y] of peaks) { const k = h * 0.05; c.beginPath(); c.moveTo(x, y); c.lineTo(x + k * 0.8, y + k * 1.15); c.lineTo(x + k * 0.3, y + k * 0.8); c.lineTo(x, y + k * 1.25); c.lineTo(x - k * 0.35, y + k * 0.8); c.lineTo(x - k * 0.8, y + k * 1.15); c.fill(); } }
      }
      c.fillStyle = s.shade; for (let i = 0; i < 44; i++) { const x = (i / 43) * w, t = h * (0.06 + rnd(i, 41) * 0.1), y = h * (0.97 - rnd(i, 42) * 0.03); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x, y - t + (k * t) / 4); c.lineTo(x + t * (0.14 + k * 0.07), y - t * 0.55 + (k * t) / 4); c.lineTo(x - t * (0.14 + k * 0.07), y - t * 0.55 + (k * t) / 4); c.fill(); } } c.fillRect(0, h * 0.95, w, h * 0.05);
    });
    for (let k = 0; k < 3; k++) { c.fillStyle = a(s.star, 0.45 + k * 0.2); c.beginPath(); for (let i = k; i < 180; i += 3) { const r = (1 + k * 1.1 + rnd(i, 3)) * (1 + s.bass * 0.5), y = fr(rnd(i, 2) + s.t * (0.03 + k * 0.022)) * (h + 20) - 10, x = fr(rnd(i, 1) + 0.02 * sin(s.t * 0.6 + i) + s.t * 0.006) * w; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); }
  },
  planete(c, w, h, s) {
    stars(c, w, h, s, 120, h); const x = w * 0.66, y = h * 0.5, r = min(w, h) * 0.3;
    glow(c, x, y, r * (1.9 + s.bass * 0.3), s.accent, 0.5);
    const ring = (front) => { c.save(); c.translate(x, y); c.rotate(-0.38); c.scale(1, 0.24); for (let i = 0; i < 5; i++) { c.strokeStyle = a(i % 2 ? s.accent : s.star, [0.75, 0.5, 0.85, 0.35, 0.6][i]); c.lineWidth = r * [0.1, 0.05, 0.14, 0.04, 0.07][i]; c.beginPath(); c.arc(0, 0, r * (1.38 + i * 0.15) * (1 + s.bass * 0.03), front ? 0 : PI, front ? PI : TAU); c.stroke(); } c.restore(); };
    ring(false);
    layer(c, w, h, s, 'globe', floor(s.t * 6), (c) => { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = s.mix(s.bg, s.accent, 0.75); c.fillRect(x - r, y - r, r * 2, r * 2); c.translate(x, y); c.rotate(-0.38);
      for (let i = 0; i < 9; i++) { c.fillStyle = a(i % 2 ? s.star : s.bg, 0.16 + rnd(i, 51) * 0.22); const Y = -r + (i / 9) * r * 2, H = r * (0.1 + rnd(i, 52) * 0.13); c.beginPath(); c.moveTo(-r, Y); for (let k = 0; k <= 16; k++) c.lineTo(-r + (k / 8) * r, Y + sin(k * 0.8 + floor(s.t * 6) * 0.03 * (1 + rnd(i, 53)) + i) * r * 0.025); c.lineTo(r, Y + H); c.lineTo(-r, Y + H); c.fill(); }
      const g = c.createRadialGradient(-r * 0.45, -r * 0.35, r * 0.2, 0, 0, r * 1.25); g.addColorStop(0, a(s.bg, 0)); g.addColorStop(1, a(s.bg, 0.95)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); });
    ring(true);
    const u = s.t * 0.28, mx = x + cos(u) * r * 2.3, my = y + sin(u) * r * 0.7 - cos(u) * r * 0.8; if (sin(u) > -0.2) { c.fillStyle = s.mix(s.bg, s.star, 0.8); c.beginPath(); c.arc(mx, my, r * 0.1, 0, TAU); c.fill(); }
  },
  orage(c, w, h, s) {
    // Un éclair toutes les 4 secondes environ, ou sur les grosses basses.
    const n = floor(s.t / 4), age = s.t - n * 4 - rnd(n, 61) * 2, flash = age > 0 && age < 0.5 ? (1 - age / 0.5) * (age < 0.1 || age > 0.16 ? 1 : 0.35) : 0, lit = max(flash, s.bass * 0.55);
    if (!s.over) sky(c, w, h, s.bg, s.mix(s.bg, s.accent, 0.5)); glow(c, w * (0.3 + rnd(n, 62) * 0.5), h * 0.1, h * 0.95, s.star, 0.1 + lit * 0.6);
    for (let i = 0; i < 15; i++) glow(c, fr(rnd(i, 63) + s.t * 0.006 * (1 + (i % 3))) * w * 1.4 - w * 0.2, h * (0.02 + rnd(i, 64) * 0.24), h * (0.22 + rnd(i, 65) * 0.16), i % 3 ? s.mix(s.bg, s.accent, 0.7) : s.accent, 0.6 + lit * 0.3);
    if (flash) {
      const bolt = (x, y, len, wd, k) => { c.beginPath(); c.moveTo(x, y); for (let i = 1; i <= 9; i++) { x += (rnd(i + n * 13, k) - 0.48) * w * 0.07; y += len / 9; c.lineTo(x, y); if (i === 4 && wd > 2) c.fork = [x, y]; } c.lineWidth = wd; c.stroke(); };
      c.lineJoin = 'round'; c.strokeStyle = a(s.star, flash); const x = w * (0.35 + rnd(n, 62) * 0.45); c.shadowColor = s.accent; c.shadowBlur = 24; bolt(x, 0, h * 0.78, 4, 66); if (c.fork) bolt(...c.fork, h * 0.3, 1.8, 67); c.shadowBlur = 0; c.fork = null;
    }
    layer(c, w, h, s, 'collines', 0, (c) => { c.fillStyle = s.mix(s.shade, s.accent, 0.12); ridge(c, w, h, 68, 0.17, 0.09, 14); c.fillStyle = s.shade; ridge(c, w, h, 69, 0.07, 0.08, 18); });
    c.strokeStyle = a(s.star, 0.3); c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 190; i++) { const y = fr(rnd(i, 2) + s.t * (1.1 + rnd(i, 3))) * (h + 60) - 40, x = rnd(i, 1) * (w + 200) - y * 0.22, l = 18 + rnd(i, 4) * 26; c.moveTo(x, y); c.lineTo(x - l * 0.22, y + l); } c.stroke();
  },
  aquarium(c, w, h, s) {
    if (!s.over) sky(c, w, h, s.mix(s.bg, s.accent, 0.34), s.bg);
    for (let i = 0; i < 6; i++) { const x = w * (0.08 + i * 0.18 + 0.03 * sin(s.t * 0.3 + i)), d = w * 0.1; c.fillStyle = a(s.accent, 0.07 + 0.05 * sin(s.t * 0.5 + i * 2) + s.bass * 0.06); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + d * 0.7, 0); c.lineTo(x - d * 0.5, h); c.lineTo(x - d * 2.2, h); c.fill(); }
    for (let i = 0; i < 22; i++) {
      const way = i % 3 ? 1 : -1, size = h * (0.016 + rnd(i, 71) * 0.03), p = fr(rnd(i, 72) + way * s.t * (0.01 + rnd(i, 73) * 0.014)), x = p * (w + size * 8) - size * 4, y = h * (0.14 + rnd(i, 74) * 0.62) + sin(s.t * 0.8 + i) * size, tail = sin(s.t * (5 + rnd(i, 75) * 3) + i) * 0.5 * (1 + s.bass);
      c.fillStyle = a(i % 2 ? s.star : s.accent, 0.5 + rnd(i, 76) * 0.45); c.beginPath(); c.ellipse(x, y, size * 1.7, size * 0.8, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - way * size * 1.3, y); c.lineTo(x - way * size * 2.7, y - size * (0.9 + tail * 0.4)); c.lineTo(x - way * size * 2.3, y + size * tail * 0.5); c.lineTo(x - way * size * 2.7, y + size * (0.9 - tail * 0.4)); c.fill(); c.fillStyle = s.bg; c.beginPath(); c.arc(x + way * size, y - size * 0.2, size * 0.16, 0, TAU); c.fill();
    }
    for (let k = 0; k < 2; k++) { c.strokeStyle = k ? s.shade : s.mix(s.bg, s.accent, 0.28); c.lineCap = 'round'; c.lineWidth = h * 0.012; c.beginPath(); for (let i = k; i < 42; i += 2) { const x = (i / 41) * w, t = h * (0.1 + rnd(i, 77) * 0.2), q = sin(s.t * 0.8 + i * 0.7) * h * 0.022; c.moveTo(x, h); c.bezierCurveTo(x + q, h - t * 0.35, x - q * 1.5, h - t * 0.7, x + q * 2, h - t); } c.stroke(); }
    c.strokeStyle = a(s.star, 0.6); c.lineWidth = 1.4; c.beginPath(); for (let i = 0; i < 40; i++) { const r = 2 + rnd(i, 78) * 6, x = w * (floor(rnd(i, 79) * 5) * 0.2 + 0.1) + sin(s.t * 1.4 + i) * 9, y = h * (1.03 - fr(rnd(i, 80) + s.t * 0.05) * 1.08); c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.stroke();
  },
  artifice(c, w, h, s) {
    stars(c, w, h, s, 60, h * 0.6);
    for (let i = 0; i < 12; i++) {
      const life = 2.6 + rnd(i, 81), T = s.t / life + rnd(i, 82), id = floor(T), p = T - id, x = w * (0.12 + rnd(i + id * 7, 83) * 0.8), y = h * (0.14 + rnd(i + id * 7, 84) * 0.36), color = (i + id) % 2 ? s.accent : s.star;
      if (p < 0.24) { const q = p / 0.24, Y = h - (h - y) * (1 - (1 - q) ** 2); c.strokeStyle = a(color, 0.8); c.lineWidth = 2; c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + h * 0.05 * (1 - q)); c.stroke(); continue; }
      const q = (p - 0.24) / 0.76, R = h * (0.16 + rnd(i + id * 7, 85) * 0.14) * (1 - (1 - q) ** 3) * (1 + s.bass * 0.12), fade = (1 - q) ** 0.8, back = max(0, q - 0.09), R0 = R * (1 - (1 - back) ** 3) / max(0.001, 1 - (1 - q) ** 3);
      glow(c, x, y, R * 1.6, color, fade * 0.75);
      for (let k = 0; k < 2; k++) { c.strokeStyle = a(k ? s.star : color, fade); c.lineWidth = 2.4 - k; c.lineCap = 'round'; c.beginPath(); const N = k ? 14 : 30, z = k ? 0.55 : 1; for (let j = 0; j < N; j++) { const u = (j / N) * TAU + rnd(i, 86), v = z * (0.85 + rnd(j, 87) * 0.2); c.moveTo(x + cos(u) * R0 * v, y + sin(u) * R0 * v + back * back * h * 0.07); c.lineTo(x + cos(u) * R * v, y + sin(u) * R * v + q * q * h * 0.07); } c.stroke(); }
    }
    layer(c, w, h, s, 'toits', 0, (c) => { c.fillStyle = s.shade; for (let i = 0; i < 26; i++) { const H = h * (0.06 + rnd(i, 88) * 0.14); c.fillRect((i / 26) * w, h - H, w / 26 + 1, H); } c.fillStyle = a(s.star, 0.55); for (let i = 0; i < 120; i++) { const x = rnd(i, 89) * w, k = min(25, floor((x / w) * 26)), H = h * (0.06 + rnd(k, 88) * 0.14); c.fillRect(x, h - rnd(i, 90) * (H - 8), 3, 4); } });
  },
  cubes(c, w, h, s) {
    // Trois couleurs de faces, trois tracés par rangée : tout le damier tient en peu de dessins.
    const u = max(38, w / 15), rows = Math.ceil(h / (u * 0.5)) + 5, cols = Math.ceil(w / (u * 1.732)) + 2, X = u * 0.866, Y = u * 0.5, tops = [s.mix(s.bg, s.accent, 0.4), s.mix(s.bg, s.accent, 0.62), s.accent, s.star], left = s.mix(s.bg, s.accent, 0.2), right = s.mix(s.bg, s.shade, 0.5);
    for (let r = 0; r < rows; r++) {
      const L = new Path2D(), Q = new Path2D(), P = tops.map(() => new Path2D());
      for (let i = 0; i < cols; i++) {
        const x = (i + (r % 2) / 2) * X * 2 - X, v = 0.5 + 0.5 * sin(i * 0.9 + r * 0.35 + s.t * 0.9) * sin(r * 0.42 - i * 0.5 + s.t * 0.55), beat = s.bars ? s.bars[(i * 7 + r * 3) % 24] : 0, up = u * (v * 0.75 + beat * 0.9), y = r * Y * 1 + u * 0.4 - up, D = up + u * 0.9;
        L.moveTo(x - X, y); L.lineTo(x, y + Y); L.lineTo(x, y + Y + D); L.lineTo(x - X, y + D); Q.moveTo(x + X, y); Q.lineTo(x, y + Y); Q.lineTo(x, y + Y + D); Q.lineTo(x + X, y + D);
        const t = P[v + beat * 0.5 > 1.02 ? 3 : v > 0.86 ? 2 : v > 0.5 ? 1 : 0]; t.moveTo(x, y - Y); t.lineTo(x + X, y); t.lineTo(x, y + Y); t.lineTo(x - X, y); t.closePath();
      }
      c.fillStyle = left; c.fill(L); c.fillStyle = right; c.fill(Q); P.forEach((t, k) => { c.fillStyle = tops[k]; c.fill(t); });
    }
  },
  code(c, w, h, s) {
    // Les signes sont peints une fois sur une planche, puis recopiés.
    const G = 30, u = max(13, w / 84), H = u * 1.25, cols = floor(w / u), rows = Math.ceil(h / H), sheet = sprite('signes' + s.accent + s.star, G * 24, 48, (k) => { k.font = '600 20px monospace'; k.textAlign = 'center'; const set = 'アイウエオカキクケコサシスセソタチツテト0123456789'; [s.accent, s.star].forEach((color, j) => { k.fillStyle = color; for (let i = 0; i < G; i++) k.fillText(set[i], i * 24 + 12, j * 24 + 19); }); });
    glow(c, w * 0.6, h * 0.4, h * 0.8, s.accent, 0.14 + s.bass * 0.25);
    // Le code avance par crans : la planche n'est refaite que 10 fois par seconde.
    const T = floor(s.t * 10) / 10;
    layer(c, w, h, s, 'code', T, (c) => { for (let i = 0; i < cols; i++) for (let d = 0; d < 2; d++) {
      const len = 9 + floor(rnd(i, 92 + d) * 15), head = floor(fr(rnd(i, 91 + d * 7) + T * (0.05 + rnd(i, 93 + d) * 0.09)) * (rows + len));
      for (let k = 0; k < len; k++) { const y = head - k; if (y < 0 || y >= rows) continue; c.globalAlpha = k ? (1 - k / len) * 0.9 : 1; c.drawImage(sheet, floor(rnd(i * 31 + y, floor(T * 0.7 + rnd(y, i)) % 50) * G) * 24, k ? 0 : 24, 24, 24, i * u, y * H, u * 1.15, H); }
    } });
  },
  plage(c, w, h, s) {
    const hz = h * 0.58, x = w * 0.6, r = min(w, h) * 0.17 * (1 + s.bass * 0.06);
    if (!s.over) sky(c, w, hz + 1, s.bg, s.mix(s.bg, s.accent, 0.85)); glow(c, x, hz, h * 0.75, s.star, 0.6 + s.bass * 0.15);
    c.save(); c.beginPath(); c.rect(0, 0, w, hz); c.clip(); c.fillStyle = s.star; c.beginPath(); c.arc(x, hz - r * 0.25, r, 0, TAU); c.fill(); c.restore();
    for (let i = 0; i < 7; i++) { const X = fr(rnd(i, 101) + s.t * 0.004) * w * 1.3 - w * 0.15, Y = hz * (0.2 + rnd(i, 102) * 0.55), L = w * (0.06 + rnd(i, 103) * 0.1); c.fillStyle = a(i % 2 ? s.star : s.accent, 0.3); c.beginPath(); c.roundRect(X, Y, L, h * 0.012, 9); c.roundRect(X + L * 0.25, Y - h * 0.014, L * 0.55, h * 0.012, 9); c.fill(); }
    c.fillStyle = s.over ? a(s.shade, 0.7) : s.mix(s.bg, s.accent, 0.3); c.fillRect(0, hz, w, h - hz);
    for (let k = 0; k < 2; k++) { c.fillStyle = a(k ? s.star : s.accent, k ? 0.75 : 0.4); c.beginPath(); for (let i = 0; i < 34; i++) { const p = (i / 34) ** 1.5, Y = hz + p * (h - hz), W = (k ? r * (0.25 + p * 1.1) : w * (0.05 + rnd(i, 104) * 0.1)) * (0.6 + 0.4 * sin(s.t * 1.1 + i * 2.3)), X = k ? x + sin(s.t * 0.9 + i) * r * 0.2 : fr(rnd(i, 105) + s.t * 0.006) * w; c.rect(X - W, Y, W * 2, 1.5 + p * 4); } c.fill(); }
    c.save(); c.translate(0, h); c.rotate(0.012 * sin(s.t * 0.5)); c.translate(0, -h);
    layer(c, w, h, s, 'palmiers', 0, (c) => { c.strokeStyle = c.fillStyle = s.shade; c.lineCap = 'round'; for (const [px, tall, lean] of [[0.9, 0.62, -0.05], [0.97, 0.46, -0.03], [0.3, 0.36, 0.03]]) { const X = px * w, tx = X + lean * w, ty = h - tall * h; c.lineWidth = h * 0.016; c.beginPath(); c.moveTo(X, h * 1.02); c.quadraticCurveTo(X, h - tall * h * 0.5, tx, ty); c.stroke(); for (let i = 0; i < 9; i++) { const u = -PI * 1.12 + (i / 8) * PI * 1.24, L = tall * h * 0.42, ex = tx + cos(u) * L, ey = ty + sin(u) * L * 0.55 + L * 0.28; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + cos(u) * L * 0.6, ty + sin(u) * L * 0.75 - L * 0.12, ex, ey); c.quadraticCurveTo(tx + cos(u) * L * 0.5, ty + sin(u) * L * 0.5 + L * 0.06, tx, ty + h * 0.008); c.fill(); } } c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.93); c.quadraticCurveTo(w * 0.35, h * 0.88, w * 0.55, h * 0.96); c.quadraticCurveTo(w * 0.8, h * 0.9, w, h * 0.9); c.lineTo(w, h); c.fill(); });
    c.restore();
  },
};

/** Dessine un décor. `colors` : bg, accent, star. `over` : par-dessus une image, sans repeindre le fond. `scale` : points réels par unité. */
function drawScene(c, w, h, name, colors, { t = 8, bass = 0, bars = null, over = false, cache = {}, scale = 1 } = {}) {
  c.clearRect(0, 0, w, h);
  if (!Object.hasOwn(DRAW, name)) return;
  const dark = contrast('#ffffff', colors.bg) >= contrast('#000000', colors.bg);
  if (!over) { c.fillStyle = colors.bg; c.fillRect(0, 0, w, h); }
  DRAW[name](c, w, h, { ...colors, t, bass, bars, over, cache, scale, mix: blend, rgb: toRgb, shade: blend(colors.bg, dark ? '#000000' : '#ffffff', 0.45) });
}
/** Aperçu immobile, pour les vignettes. */
function sceneThumb(theme, w = 336, h = 210, e = document.createElement('canvas')) {
  e.width = w; e.height = h; const c = e.getContext('2d');
  c.scale(0.3, 0.3); drawScene(c, w / 0.3, h / 0.3, theme.scene, theme, { over: !!theme.image, scale: 0.3 }); return e;
}

// Le prix d'un décor, ce sont ses pixels. Les décors doux sont peints en plus petit : derrière l'appli, ça ne se voit pas.
const FINE = new Set(['soleil', 'pluie', 'neige', 'cubes', 'code']), pixels = (name) => (FINE.has(name) ? 7e5 : 4.2e5);
class Stage {
  /** `listen` : niveaux de la musique ou null. `playing` : vrai si quelque chose joue. */
  constructor(canvas, listen, playing = () => false) {
    Object.assign(this, { canvas, c: canvas.getContext('2d'), listen, playing, time: 8, last: 0, top: 0.3, bass: 0, cache: {}, awake: true, moving: true, still: matchMedia('(prefers-reduced-motion:reduce)') });
    addEventListener('resize', () => { if (this.theme) this.draw(); });
    for (const n of ['focus', 'blur']) addEventListener(n, () => this.run());
    document.addEventListener('visibilitychange', () => this.run());
  }
  /** Change de décor ; null l'arrête et libère sa mémoire. */
  set(theme) {
    const same = this.theme?.scene === theme?.scene; this.theme = theme?.scene ? theme : null; this.canvas.hidden = !this.theme; if (!same) this.cache = {};
    if (this.theme) this.draw(); else this.canvas.width = this.canvas.height = 1;
    this.run();
  }
  wake(on) { this.awake = on; this.run(); }
  /** Images par seconde utiles en ce moment ; 0 : plus rien ne bouge, plus rien ne consomme. */
  rate() {
    if (!this.theme || !this.awake || !this.moving || document.hidden || this.still.matches) return 0;
    const plays = this.playing(), reacts = plays && this.theme.react;
    if (!this.theme.speed && !reacts && !this.theme.rgb) return 0;
    // Tu es sur un jeu ou une autre appli : le décor ralentit, et s'arrête sans musique.
    if (!document.hasFocus() && !document.activeElement?.matches('iframe')) return plays ? 12 : 0;
    return reacts ? 24 : 20;
  }
  /** (Re)lance l'animation au bon rythme. Une minuterie : sur un écran 240 Hz, on ne se réveille pas 240 fois. */
  run() {
    clearTimeout(this.timer); cancelAnimationFrame(this.frame); this.last = 0;
    const loop = () => {
      const fps = this.rate(); if (!fps) { this.last = 0; return; }
      this.timer = setTimeout(() => { this.frame = requestAnimationFrame((now) => { this.step(now); loop(); }); }, max(0, 1000 / fps - 9));
    };
    loop();
  }
  step(now) {
    const dt = this.last ? min(0.1, (now - this.last) / 1000) : 0; this.last = now;
    const heard = this.theme.react && this.listen(); this.bars = heard || null;
    if (heard) { const b = (heard[0] + heard[1] + heard[2] + heard[3]) / 4; this.top = max(0.25, b, this.top * 0.998); const hit = max(0, (b / this.top - 0.55) / 0.45); this.bass += (hit - this.bass) * (hit > this.bass ? 0.6 : 0.16); } else this.bass *= 0.9;
    this.time += dt * (this.theme.speed / 100) * (1 + this.bass * 1.4); this.draw(); this.count = (this.count || 0) + 1;
  }
  draw() {
    const w = innerWidth, h = innerHeight, k = min(1, Math.sqrt(pixels(this.theme.scene) / max(1, w * h))), W = Math.round(w * k), H = Math.round(h * k);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    this.c.setTransform(k, 0, 0, k, 0, 0);
    drawScene(this.c, w, h, this.theme.scene, this.theme, { t: this.time, bass: this.bass, bars: this.bars, over: !!this.theme.image, cache: this.cache, scale: k });
  }
}
if (typeof module !== 'undefined') module.exports = { SCENES, DRAW }; else Object.assign(window, { drawScene, sceneThumb, Stage });
}
