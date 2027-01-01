'use strict';
{
const $ = (id) => document.getElementById(id), put = (id, text) => { if ($(id).textContent !== text) $(id).textContent = text; };
let state = {}, at = 0, timer;
/** La position avance toute seule ici : Platine n'a pas besoin d'écrire en continu. */
function progress() {
  const now = (state.position || 0) + (state.playing ? (performance.now() - at) / 1000 : 0);
  document.querySelector('#progress i').style.transform = `scaleX(${state.duration ? Math.min(1, now / state.duration) : 0})`;
}
window.mini.onState((s) => {
  state = s; at = performance.now();
  for (const [k, v] of Object.entries(s.colors || {})) document.documentElement.style.setProperty('--' + k, v);
  document.body.dataset.disc = s.disc; document.body.classList.toggle('on', s.playing);
  put('title', s.title); put('artist', s.artist); $('text').title = [s.title, s.artist].filter(Boolean).join(', ');
  $('label').style.backgroundImage = s.cover ? `url("/thumb/${s.cover}")` : '';
  const l = s.playing ? 'Pause' : 'Lecture'; $('play').title = l; $('play').setAttribute('aria-label', l); $('play-icon').setAttribute('d', s.playing ? 'M6 4h4v16H6zm8 0h4v16h-4z' : 'M7 4v16l13-8z');
  progress(); clearInterval(timer); if (s.playing) timer = setInterval(progress, 1000);
});
for (const id of ['prev', 'play', 'next', 'hide', 'open']) $(id).onclick = () => window.mini.run(id);
}
