'use strict';
/** Décors animés. Chaque décor se dessine à partir du temps seul : même image pour l'aperçu et pour le vrai fond. */
const SCENES = { soleil: 'Soleil néon', etoiles: 'Voyage spatial', pluie: 'Ville sous la pluie', aurore: 'Aurore', lave: 'Lave', lucioles: 'Lucioles', vagues: 'Vagues', petales: 'Pétales', spectre: 'Spectre', tunnel: 'Tunnel' };
{
const { PI, sin, cos, abs, min, max, floor } = Math, TAU = PI * 2;
const rnd = (i, k = 0) => { const v = sin(i * 127.1 + k * 311.7 + 1.3) * 43758.5453; return v - floor(v); };
const fr = (v) => v - floor(v);
// Les couleurs restent toujours entre le fond et les deux couleurs du thème : c'est ce qui garantit un texte lisible.
const a = (hex, o) => hex + Math.round(max(0, min(1, o)) * 255).toString(16).padStart(2, '0');
const glow = (c, x, y, r, color, o) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a(color, o)); g.addColorStop(1, a(color, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const stars = (c, w, h, s, n, bottom) => { for (let i = 0; i < n; i++) { c.fillStyle = a(i % 4 ? s.star : s.accent, 0.25 + 0.6 * abs(sin(s.t * 0.7 + i * 2.1))); const r = 0.7 + rnd(i, 3) * 1.5; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * bottom, r, r); } };

const DRAW = {
  soleil(c, w, h, s) {
    const hz = h * 0.62, x = w * 0.58, r = min(w, h) * 0.32 * (1 + s.bass * 0.09);
    if (!s.over) { const g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, s.bg); g.addColorStop(1, s.mix(s.bg, s.accent, 0.5)); c.fillStyle = g; c.fillRect(0, 0, w, hz + 1); }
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
    for (let i = 0; i < 420; i++) {
      const z = 1 - fr(rnd(i, 4) + s.t * 0.055), q = min(1, z + 0.012 + s.bass * 0.05), px = (rnd(i, 1) - 0.5) * d, py = (rnd(i, 2) - 0.5) * d, sx = x + px / z, sy = y + py / z;
      if (sx < -50 || sx > w + 50 || sy < -50 || sy > h + 50) continue;
      c.strokeStyle = a(i % 5 ? s.star : s.accent, min(1, (1 - z) * 1.6)); c.lineWidth = min(5, 0.9 + (1 - z) * 3.2); c.beginPath(); c.moveTo(x + px / q, y + py / q); c.lineTo(sx, sy); c.stroke();
    }
  },
  pluie(c, w, h, s) {
    if (!s.over) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, s.bg); g.addColorStop(1, s.mix(s.bg, s.accent, 0.35)); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 16; i++) glow(c, rnd(i, 1) * w, h * (0.45 + rnd(i, 2) * 0.5), h * (0.07 + rnd(i, 3) * 0.14), i % 2 ? s.accent : s.star, 0.3 + 0.18 * sin(s.t * (0.4 + rnd(i, 4)) + i) + s.bass * 0.25);
    for (const [row, n, base, tone] of [[0, 15, 0.56, 0.24], [1, 11, 0.36, 0]]) {
      const color = s.mix(s.shade, s.accent, tone);
      for (let i = 0; i < n; i++) {
        const k = i + row * 50, bw = (w / n) * (0.78 + rnd(k, 1) * 0.5), bh = h * (base - 0.17 + rnd(k, 2) * 0.3), x = (i / n) * w; c.fillStyle = color; c.fillRect(x, h - bh, bw, bh);
        const u = max(9, w / 110);
        for (let yy = h - bh + u; yy < h; yy += u * 1.7) for (let xx = x + u * 0.7; xx < x + bw - u * 0.7; xx += u * 1.25) { const q = rnd(floor(xx), floor(yy)); if (q > 0.6) { c.fillStyle = a(q > 0.9 ? s.accent : s.star, (row ? 0.75 : 0.4) * (rnd(q * 99, floor(s.t * 0.3 + q * 40)) > 0.12 ? 1 : 0.2)); c.fillRect(xx, yy, u * 0.5, u * 0.75); } }
        if (row && i % 3 === 1) { c.fillStyle = a(i % 2 ? s.star : s.accent, 0.8 + s.bass * 0.2); c.fillRect(x + bw * 0.42, h - bh * 0.86, max(4, bw * 0.13), bh * 0.3); glow(c, x + bw * 0.48, h - bh * 0.72, h * 0.16, i % 2 ? s.star : s.accent, 0.4); }
      }
    }
    c.strokeStyle = a(s.star, 0.42); c.lineWidth = 1.3; c.beginPath();
    for (let i = 0; i < 220; i++) { const v = 0.9 + rnd(i, 3) * 0.9, y = fr(rnd(i, 2) + s.t * v) * (h + 60) - 40, x = rnd(i, 1) * (w + 80) - y * 0.1, l = 14 + rnd(i, 4) * 26; c.moveTo(x, y); c.lineTo(x - l * 0.1, y + l); } c.stroke();
  },
  aurore(c, w, h, s) {
    stars(c, w, h, s, 130, h * 0.9);
    const n = 84, step = w / n;
    for (let b = 0; b < 3; b++) for (let i = 0; i < n; i++) {
      const x = i / n, y = h * (0.3 + b * 0.13 + 0.1 * sin(x * 4.2 + s.t * 0.25 + b * 2) + 0.05 * sin(x * 11 - s.t * 0.4 + b)), tall = h * (0.38 + 0.13 * sin(x * 7 + s.t * 0.5 + b * 3) + s.bass * 0.12), o = (0.28 + 0.24 * sin(x * 17 + s.t * 0.8 + b * 1.7)) * (b === 1 ? 0.8 : 1);
      const color = b === 1 ? s.star : s.accent, g = c.createLinearGradient(0, y - tall, 0, y + h * 0.06); g.addColorStop(0, a(color, 0)); g.addColorStop(0.82, a(color, max(0.03, o + s.bass * 0.15))); g.addColorStop(1, a(color, 0)); c.fillStyle = g; c.fillRect(x * w, y - tall, step + 1, tall + h * 0.06);
    }
    c.fillStyle = s.shade;
    for (const [k, base] of [[1, 0.2], [2, 0.14]]) { c.beginPath(); c.moveTo(0, h); for (let i = 0; i <= 24; i++) c.lineTo((i / 24) * w, h * (1 - base - 0.13 * rnd(i, k + 20))); c.lineTo(w, h); c.fill(); c.fillStyle = s.mix(s.shade, s.accent, 0.1); }
  },
  lave(c, w, h, s) {
    const W = 150, H = max(20, Math.round((W * h) / w)), k = s.cache, N = 11;
    if (!k.lave || k.lave.height !== H) { k.lave = new OffscreenCanvas(W, H); k.ctx = k.lave.getContext('2d'); k.px = k.ctx.createImageData(W, H); }
    const B = Array.from({ length: N }, (_, i) => { const r = (0.07 + rnd(i, 1) * 0.1) * H * (1 + s.bass * 0.35); return [W * (rnd(i, 2) + 0.1 * sin(s.t * 0.3 * (0.5 + rnd(i, 3)) + i)), H * (0.5 + 0.56 * sin(s.t * 0.22 * (0.4 + rnd(i, 4)) + i * 2.4)), r * r]; });
    const bg = s.rgb(s.bg), ac = s.rgb(s.accent), st = s.rgb(s.star), d = k.px.data;
    for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++, p += 4) {
      let f = ((y / H) ** 6) * 0.9; for (const [bx, by, r2] of B) f += r2 / ((x - bx) ** 2 + (y - by) ** 2 + 1);
      const e = max(0, min(1, (f - 0.62) * 1.9)), q = max(0, min(1, (f - 1.5) * 0.55)), m = e * 0.95;
      for (let j = 0; j < 3; j++) { const v = bg[j] + (ac[j] - bg[j]) * m; d[p + j] = v + (st[j] - v) * q; } d[p + 3] = s.over ? e * 235 : 255;
    }
    k.ctx.putImageData(k.px, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(k.lave, 0, 0, w, h);
  },
  lucioles(c, w, h, s) {
    glow(c, w * 0.62, h * 0.95, h * 0.9, s.accent, 0.28 + s.bass * 0.12);
    for (let i = 0; i < 13; i++) { const x = w * (i / 12 + (rnd(i, 7) - 0.5) * 0.08), b = w * (0.01 + rnd(i, 8) * 0.016), far = i % 2; c.fillStyle = far ? s.mix(s.bg, s.accent, 0.1) : s.shade; c.fillRect(x, 0, b, h); }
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
      for (let x = 0; x <= w + 12; x += 12) c.lineTo(x, h * (0.36 + i * 0.11) + h * (0.035 + s.bass * 0.035) * (sin(x * 0.0042 + s.t * (0.3 + i * 0.07) + i * 1.9) + 0.5 * sin(x * 0.011 - s.t * 0.5 + i)));
      c.lineTo(w + 12, h); c.fill();
    }
    for (let i = 0; i < 46; i++) { const p = fr(rnd(i, 2) + s.t * 0.03 * (0.5 + rnd(i, 3))), r = 2 + rnd(i, 4) * 7; c.strokeStyle = a(s.star, 0.75 * sin(p * PI)); c.lineWidth = 1.5; c.beginPath(); c.arc(w * rnd(i, 1) + 14 * sin(s.t + i), h * (1.03 - p * 0.95), r, 0, TAU); c.stroke(); }
  },
  petales(c, w, h, s) {
    glow(c, w * 0.72, h * 0.3, h * 0.6, s.star, 0.4); c.fillStyle = a(s.star, 0.22); c.beginPath(); c.arc(w * 0.72, h * 0.3, h * 0.2, 0, TAU); c.fill();
    c.lineCap = 'round';
    const branch = (x, y, ang, len, wd, k) => { const X = x + cos(ang) * len, Y = y + sin(ang) * len; c.strokeStyle = s.mix(s.bg, s.accent, 0.55); c.lineWidth = wd; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); if (wd > 1.6) { branch(X, Y, ang - 0.42 - rnd(k) * 0.25, len * 0.74, wd * 0.62, k * 2); branch(X, Y, ang + 0.3 + rnd(k, 2) * 0.35, len * 0.8, wd * 0.66, k * 2 + 1); } else for (let i = 0; i < 4; i++) { c.fillStyle = a(i % 2 ? s.accent : s.star, 0.6); c.beginPath(); c.arc(X + (rnd(k, i) - 0.5) * len, Y + (rnd(k, i + 5) - 0.5) * len, len * 0.16, 0, TAU); c.fill(); } };
    branch(w * 1.02, h * 0.02, PI * 0.93 + 0.012 * sin(s.t * 0.6), min(w, h) * 0.24, 15 * min(1, w / 900) + 2, 3);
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
};

/** Dessine un décor. `colors` : bg, accent, star. `over` : par-dessus une image, sans repeindre le fond. */
function drawScene(c, w, h, name, colors, { t = 8, bass = 0, bars = null, over = false, cache = {} } = {}) {
  c.clearRect(0, 0, w, h);
  if (!DRAW[name]) return;
  const dark = contrast('#ffffff', colors.bg) >= contrast('#000000', colors.bg);
  if (!over) { c.fillStyle = colors.bg; c.fillRect(0, 0, w, h); }
  DRAW[name](c, w, h, { ...colors, t, bass, bars, over, cache, mix: blend, rgb: toRgb, shade: blend(colors.bg, dark ? '#000000' : '#ffffff', 0.45) });
}
/** Aperçu immobile, pour les vignettes. */
function sceneThumb(theme, w = 336, h = 210) {
  const e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d');
  c.scale(0.3, 0.3); drawScene(c, w / 0.3, h / 0.3, theme.scene, theme, { over: !!theme.image }); return e;
}

class Stage {
  constructor(canvas, listen) { this.canvas = canvas; this.c = canvas.getContext('2d'); this.listen = listen; this.time = 8; this.last = 0; this.top = 0.3; this.bass = 0; this.cache = {}; this.awake = true; this.still = matchMedia('(prefers-reduced-motion:reduce)'); addEventListener('resize', () => { if (this.theme) this.draw(); }); }
  /** Change de décor ; null l'arrête. */
  set(theme) { this.theme = theme?.scene ? theme : null; this.canvas.hidden = !this.theme; cancelAnimationFrame(this.frame); this.last = 0; if (this.theme) { this.draw(); this.run(); } }
  wake(on) { this.awake = on; cancelAnimationFrame(this.frame); this.last = 0; if (on && this.theme) this.run(); }
  run() {
    if (!this.awake || this.still.matches) return;
    this.frame = requestAnimationFrame((now) => {
      // 30 images par seconde suffisent, et l'ordinateur reste libre pour un jeu à côté.
      if (!this.last || now - this.last >= 31) {
        const dt = this.last ? min(0.1, (now - this.last) / 1000) : 0; this.last = now;
        const heard = this.theme.react && this.listen(); this.bars = heard || null;
        if (heard) { const b = (heard[0] + heard[1] + heard[2] + heard[3]) / 4; this.top = max(0.25, b, this.top * 0.998); const hit = max(0, (b / this.top - 0.55) / 0.45); this.bass += (hit - this.bass) * (hit > this.bass ? 0.6 : 0.16); } else this.bass *= 0.9;
        this.time += dt * (this.theme.speed / 100) * (1 + this.bass * 1.4); this.draw();
      }
      this.run();
    });
  }
  draw() {
    const w = innerWidth, h = innerHeight; if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    drawScene(this.c, w, h, this.theme.scene, this.theme, { t: this.time, bass: this.bass, bars: this.bars, over: !!this.theme.image, cache: this.cache });
  }
}
if (typeof module !== 'undefined') module.exports = { SCENES, DRAW }; else Object.assign(window, { drawScene, sceneThumb, Stage });
}
