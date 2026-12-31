'use strict';
// Prépare deux constructions d'essai qui se mettent à jour depuis ce PC, pour test/mise-a-jour.cjs.
const fs = require('node:fs');
const { build } = require('../package.json');
const local = { ...build, publish: { provider: 'generic', url: 'http://127.0.0.1:8765' } };
fs.writeFileSync('essai1.json', JSON.stringify({ ...local, directories: { output: 'essai1' } }));
fs.writeFileSync('essai2.json', JSON.stringify({ ...local, directories: { output: 'essai2' }, extraMetadata: { version: '99.0.0' } }));
