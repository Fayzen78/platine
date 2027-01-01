'use strict';
/** Son : égaliseur et volume égal. Tant que rien n'est activé, le fichier va droit à la carte son, sans aucun traitement. */
const BANDS = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const PRESETS = {
  // Le son de base : graves chauds, bas-médiums allégés, voix nettes, aigus aérés. Volontairement doux.
  platine: { name: 'Son Platine', bands: [2.5, 2.5, 1.5, 0, -1, -0.5, 0, 1, 1.5, 2] },
  origine: { name: 'Son d’origine', bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  casque: { name: 'Casque', bands: [2, 2, 1, 0, 0, 0, 0, -1, 1, 1.5] },
  ecouteurs: { name: 'Écouteurs', bands: [5, 4, 2, 0, -1, 0, 1, 0, -1, 1] },
  basses: { name: 'Grosses basses', bands: [7, 6, 4, 1, 0, 0, 0, 0, 0, 0] },
  voix: { name: 'Voix claire', bands: [-3, -2, -1, 0, 1, 2, 3, 2, 0, 0] },
  aigus: { name: 'Aigus brillants', bands: [0, 0, 0, 0, 0, 0, 1, 2, 4, 5] },
};
const TARGET = -14; // niveau visé en LUFS, celui des grands services d'écoute

/**
 * Gain d'entrée en dB. `info` : mesure du morceau, si connue ; `boost` : plus forte hausse de l'égaliseur.
 * Le résultat garde toujours 1 dB de marge : le son ne peut pas grésiller.
 */
function inputGain(info, boost, even) {
  const known = info && Number.isFinite(info.loudness);
  const wanted = even && known ? Math.max(-20, Math.min(12, TARGET - info.loudness)) : 0;
  if (!boost && !wanted) return 0;
  return Math.min(wanted, -1 - boost - (known ? info.peak : 0));
}

/** Volume ressenti (ITU-R BS.1770) : filtre d'oreille, blocs de 400 ms, silences ignorés. */
function gatedLoudness(channels, rate) {
  // Tranches de 100 ms, regroupées par 4 : chaque échantillon n'est lu qu'une fois.
  const hop = Math.round(rate * 0.1), slices = [], power = [];
  for (let at = 0; at + hop <= channels[0].length; at += hop) {
    let sum = 0;
    for (const c of channels) for (let i = at; i < at + hop; i++) sum += c[i] * c[i];
    slices.push(sum / hop);
  }
  for (let i = 3; i < slices.length; i++) power.push((slices[i] + slices[i - 1] + slices[i - 2] + slices[i - 3]) / 4);
  const db = (p) => -0.691 + 10 * Math.log10(p), mean = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  let kept = power.filter((p) => db(p) > -70);
  if (!kept.length) return -Infinity;
  const gate = db(mean(kept)) - 10;
  kept = kept.filter((p) => db(p) > gate);
  return db(mean(kept));
}
async function measure(url) {
  const RATE = 32000;
  const bytes = await (await fetch(url)).arrayBuffer();
  const buf = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(bytes);
  let peak = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) for (const v of buf.getChannelData(c)) { const a = Math.abs(v); if (a > peak) peak = a; }
  const ctx = new OfflineAudioContext(buf.numberOfChannels, buf.length, RATE), src = ctx.createBufferSource(); src.buffer = buf;
  const shelf = new BiquadFilterNode(ctx, { type: 'highshelf', frequency: 1681, gain: 4 }), pass = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 38, Q: -6 });
  src.connect(shelf).connect(pass).connect(ctx.destination); src.start();
  const out = await ctx.startRendering();
  return { loudness: gatedLoudness(Array.from({ length: out.numberOfChannels }, (_, c) => out.getChannelData(c)), RATE), peak: 20 * Math.log10(peak || 1e-6) };
}

class Sound {
  constructor(audio) { this.audio = audio; }
  build() {
    if (this.ctx) return;
    this.ctx = new AudioContext({ latencyHint: 'playback' });
    this.pre = this.ctx.createGain();
    this.filters = BANDS.map((f, i) => new BiquadFilterNode(this.ctx, { type: i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking', frequency: f, Q: 1.41 }));
    [this.ctx.createMediaElementSource(this.audio), this.pre, ...this.filters, this.ctx.destination].reduce((a, b) => (a.connect(b), b));
    // Écoute seule, pour les thèmes qui bougent avec la musique : ne change rien au son.
    this.ear = new AnalyserNode(this.ctx, { fftSize: 2048, smoothingTimeConstant: 0.72 }); this.filters.at(-1).connect(this.ear); this.bins = new Uint8Array(this.ear.frequencyBinCount);
  }
  /** 32 niveaux de 0 à 1, des graves aux aigus ; null si rien ne joue par ici. */
  levels() {
    if (!this.ear || this.audio.paused) return null;
    this.ear.getByteFrequencyData(this.bins);
    const hz = this.ctx.sampleRate / this.ear.fftSize;
    return Float32Array.from({ length: 32 }, (_, i) => { const from = Math.floor((35 * 380 ** (i / 32)) / hz), to = Math.max(from + 1, Math.floor((35 * 380 ** ((i + 1) / 32)) / hz)); let m = 0; for (let k = from; k < to; k++) m = Math.max(m, this.bins[k]); return (m / 255) ** 1.6; });
  }
  /** Plus forte hausse de tout l'égaliseur, en dB. On baisse d'autant pour ne jamais saturer. */
  boost() {
    const n = 256, freq = Float32Array.from({ length: n }, (_, i) => 20 * 1000 ** (i / (n - 1))), mag = new Float32Array(n), phase = new Float32Array(n), sum = new Float32Array(n);
    for (const f of this.filters) { f.getFrequencyResponse(freq, mag, phase); for (let i = 0; i < n; i++) if (mag[i] > 0) sum[i] += 20 * Math.log10(mag[i]); }
    return Math.max(0, ...sum);
  }
  /** `slow` : le morceau joue déjà, on ajuste en douceur. */
  apply(bands, even, info, slow = false) {
    if (!this.ctx && !even && bands.every((b) => !b)) return;
    this.build();
    this.filters.forEach((f, i) => { f.gain.value = bands[i]; });
    this.pre.gain.setTargetAtTime(10 ** (inputGain(info, this.boost(), even) / 20), this.ctx.currentTime, slow ? 0.6 : 0.03);
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }
}
if (typeof module !== 'undefined') module.exports = { gatedLoudness, inputGain, PRESETS, BANDS };
