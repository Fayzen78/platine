'use strict';
/** Les trois boutons de l'aperçu Windows : on passe la souris sur Platine dans la barre des tâches, et on commande sans ouvrir la fenêtre. */
const path = require('node:path');
const SIZES = [16, 20, 24, 32], TRIES = [1000, 3000, 7000, 15000, 40000];

/** Windows affiche ces icônes en 16 points : on prend la taille exacte de l'écran, pour qu'elles restent nettes. */
const iconSize = (scale) => SIZES.find((s) => s >= Math.round(16 * scale)) || 32;
const layout = (playing) => [['prev', 'Précédent', 'prev'], ['play', playing ? 'Pause' : 'Lecture', playing ? 'pause' : 'play'], ['next', 'Suivant', 'next']];

/** `act(commande)` reçoit prev, play ou next. */
function createBar({ win, act }) {
  const { nativeImage, nativeTheme, screen } = require('electron');
  let playing = null, ready = false, last = 0; const timers = [];
  function draw() {
    if (!ready || playing === null || win.isDestroyed()) return;
    const tone = nativeTheme.shouldUseDarkColorsForSystemIntegratedUI === false ? 'noir' : 'clair', size = iconSize(screen.getDisplayMatching(win.getBounds()).scaleFactor);
    win.setThumbarButtons?.(layout(playing).map(([what, tooltip, name]) => ({ tooltip, icon: nativeImage.createFromPath(path.join(__dirname, 'barre', `${name}-${tone}-${size}.png`)), click: () => act(what) })));
  }
  // Donnés avant que l'icône existe, ou pendant que la barre est occupée, les boutons sont perdus : Electron les croit posés et ne recommence jamais.
  // `setSkipTaskbar(false)` les fait reposer ; s'ils y sont déjà, il ne se passe rien. On insiste donc au démarrage, puis à chaque fois que la fenêtre est réduite ou reprise.
  function put() {
    if (win.isDestroyed() || !win.isVisible()) return;
    ready = true; last = Date.now(); win.setSkipTaskbar(false); draw();
  }
  const clear = () => timers.splice(0).forEach(clearTimeout);
  const arm = () => { clear(); for (const ms of TRIES) timers.push(setTimeout(put, ms)); };
  const again = () => { if (ready && Date.now() - last > 3000) setTimeout(put, 300); };
  win.on('show', arm); win.once('ready-to-show', () => setImmediate(arm)); // Agrandie au démarrage, elle est déjà visible : « show » peut ne pas venir.
  win.on('hide', () => { clear(); ready = false; });
  for (const e of ['minimize', 'restore', 'focus', 'blur']) win.on(e, again);
  nativeTheme.on('updated', draw); screen.on('display-metrics-changed', draw);
  win.on('closed', () => { clear(); nativeTheme.off('updated', draw); screen.off('display-metrics-changed', draw); });
  return { tell(on) { if (on !== playing) { playing = on; draw(); } } };
}
module.exports = { createBar, iconSize, layout };
