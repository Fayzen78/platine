'use strict';
/** Les trois boutons de l'aperçu Windows : on passe la souris sur Platine dans la barre des tâches, et on commande sans ouvrir la fenêtre. */
const path = require('node:path');
const SIZES = [16, 20, 24, 32], READY = 1500;

/** Windows affiche ces icônes en 16 points : on prend la taille exacte de l'écran, pour qu'elles restent nettes. */
const iconSize = (scale) => SIZES.find((s) => s >= Math.round(16 * scale)) || 32;
const layout = (playing) => [['prev', 'Précédent', 'prev'], ['play', playing ? 'Pause' : 'Lecture', playing ? 'pause' : 'play'], ['next', 'Suivant', 'next']];

/** `act(commande)` reçoit prev, play ou next. */
function createBar({ win, act }) {
  const { nativeImage, nativeTheme, screen } = require('electron');
  let playing = null, ready = false, timer;
  function draw() {
    if (!ready || playing === null || win.isDestroyed()) return;
    const tone = nativeTheme.shouldUseDarkColorsForSystemIntegratedUI === false ? 'noir' : 'clair', size = iconSize(screen.getDisplayMatching(win.getBounds()).scaleFactor);
    win.setThumbarButtons?.(layout(playing).map(([what, tooltip, name]) => ({ tooltip, icon: nativeImage.createFromPath(path.join(__dirname, 'barre', `${name}-${tone}-${size}.png`)), click: () => act(what) })));
  }
  // Donnés avant que l'icône existe dans la barre, les boutons sont perdus pour de bon : Electron les croit déjà posés. On attend donc que la fenêtre soit affichée.
  const arm = () => { clearTimeout(timer); timer = setTimeout(() => { if (!win.isDestroyed() && win.isVisible()) { ready = true; draw(); } }, READY); };
  win.on('show', arm); win.once('ready-to-show', () => setImmediate(arm)); // Agrandie au démarrage, elle est déjà visible : « show » peut ne pas venir.
  win.on('hide', () => { clearTimeout(timer); ready = false; });
  nativeTheme.on('updated', draw); screen.on('display-metrics-changed', draw);
  win.on('closed', () => { clearTimeout(timer); nativeTheme.off('updated', draw); screen.off('display-metrics-changed', draw); });
  return { tell(on) { if (on !== playing) { playing = on; draw(); } } };
}
module.exports = { createBar, iconSize, layout };
