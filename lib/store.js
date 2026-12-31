'use strict';
const fs = require('node:fs');

/** Lit un fichier JSON. Un fichier illisible est mis de côté, jamais écrasé. */
function readJson(file, fallback) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch { return fallback; }
  try { return JSON.parse(text); } catch {
    try { fs.renameSync(file, `${file}.abime-${Date.now()}`); } catch { /* rien à faire de plus */ }
    return fallback;
  }
}

/** Écrit via un fichier temporaire, pour ne pas perdre les données si l'appli s'arrête au milieu. */
function writeJson(file, data) {
  const text = JSON.stringify(data);
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, text);
  try { fs.renameSync(tmp, file); } catch {
    // Sous Windows, un antivirus peut bloquer brièvement le remplacement.
    fs.writeFileSync(file, text);
    fs.rmSync(tmp, { force: true });
  }
}

module.exports = { readJson, writeJson };
