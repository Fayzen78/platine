'use strict';
// Crée l'installeur Windows sans Wine : electron-builder sait extraire le désinstalleur
// lui-même, mais ne le fait que sur macOS. On active ce chemin partout.
require('app-builder-lib/out/util/macosVersion').isMacOsCatalina = () => true;
const { build, Platform, Arch } = require('electron-builder');
build({ targets: Platform.WINDOWS.createTarget('nsis', Arch.x64), publish: 'never' })
  .then((files) => console.log(files.join('\n')))
  .catch((e) => { console.error(e); process.exit(1); });
