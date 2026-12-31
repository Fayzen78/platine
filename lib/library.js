'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const EXTENSIONS = new Set(['.mp3', '.flac', '.wav', '.m4a', '.aac', '.ogg', '.oga', '.opus']);
const COVER_NAMES = ['cover', 'folder', 'front', 'pochette', 'album'];
const IMAGE_EXT = { 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

const sha = (data) => crypto.createHash('sha1').update(data).digest('hex');

/** Parcourt un dossier. Lève une erreur si la racine est illisible ; ignore les sous-dossiers interdits. */
async function walk(root) {
  const files = [];
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    let entries;
    try { entries = await fs.promises.readdir(dir, { withFileTypes: true }); } catch (e) {
      if (dir === root) throw e;
      continue;
    }
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) stack.push(full);
      // Les fichiers « ._x » sont des restes de macOS, pas de la musique.
      else if (e.isFile() && !e.name.startsWith('._') && EXTENSIONS.has(path.extname(e.name).toLowerCase())) files.push(full);
    }
  }
  return files;
}

async function saveCover(data, ext, coverDir) {
  const name = sha(data) + ext;
  const file = path.join(coverDir, name);
  try { await fs.promises.access(file); } catch { await fs.promises.writeFile(file, data); }
  return name;
}

/** Cherche cover.jpg, folder.png... à côté du morceau. */
async function folderCover(dir, coverDir, memo) {
  if (!memo.has(dir)) {
    memo.set(dir, (async () => {
      try {
        const names = await fs.promises.readdir(dir);
        for (const base of COVER_NAMES) {
          const hit = names.find((n) => /\.(jpe?g|png|webp)$/i.test(n) && path.parse(n).name.toLowerCase() === base);
          if (hit) {
            const ext = path.extname(hit).toLowerCase().replace('.jpeg', '.jpg');
            return await saveCover(await fs.promises.readFile(path.join(dir, hit)), ext, coverDir);
          }
        }
      } catch { /* pas de pochette */ }
      return null;
    })());
  }
  return memo.get(dir);
}

async function readTrack(file, stat, coverDir, memo) {
  const track = {
    id: sha(file), path: file, mtime: stat.mtimeMs, size: stat.size,
    title: path.parse(file).name, artist: '', albumArtist: '', album: '', year: null, no: null, disc: null, duration: 0, cover: null, quality: null,
  };
  try {
    const mm = await import('music-metadata');
    const { common, format } = await mm.parseFile(file, { duration: true });
    const clean = (s) => (typeof s === 'string' ? s.replace(/\0/g, '').trim() : '');
    track.title = clean(common.title) || track.title;
    track.artist = clean(common.artist);
    track.albumArtist = clean(common.albumArtist);
    track.album = clean(common.album);
    track.year = common.year || null;
    track.no = common.trackNumber || null;
    track.disc = common.discNumber || null;
    track.duration = Number.isFinite(format.duration) ? format.duration : 0;
    track.quality = { codec: clean(format.codec) || clean(format.container), lossless: !!format.lossless, rate: format.sampleRate || 0, bits: format.bitsPerSample || 0, kbps: Math.round((format.bitrate || 0) / 1000) };
    const pic = mm.selectCover(common.picture);
    if (pic && IMAGE_EXT[pic.format]) track.cover = await saveCover(pic.data, IMAGE_EXT[pic.format], coverDir);
  } catch { /* étiquettes illisibles : on garde le nom du fichier */ }
  track.cover ||= await folderCover(path.dirname(file), coverDir, memo);
  return track;
}

const isInside = (file, folder) => {
  const rel = path.relative(folder, file);
  return rel !== '' && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel);
};

/**
 * Relit les dossiers en réutilisant les morceaux inchangés.
 * Un dossier injoignable (clé USB débranchée) garde ses morceaux connus.
 */
async function scan({ folders, known = [], coverDir, onProgress = () => {} }) {
  await fs.promises.mkdir(coverDir, { recursive: true });
  const cache = new Map(known.map((t) => [t.path, t]));
  const result = new Map();
  const files = new Set();
  const unavailable = [];
  for (const folder of folders) {
    try { for (const f of await walk(folder)) files.add(f); } catch {
      unavailable.push(folder);
      for (const t of known) if (isInside(t.path, folder)) result.set(t.path, t);
    }
  }
  const list = [...files];
  const memo = new Map();
  let next = 0, done = 0, read = 0;
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < list.length) {
      const file = list[next++];
      try {
        const stat = await fs.promises.stat(file);
        const old = cache.get(file);
        const same = old && old.quality !== undefined && old.mtime === stat.mtimeMs && old.size === stat.size;
        if (!same) read++;
        result.set(file, same ? old : await readTrack(file, stat, coverDir, memo));
      } catch { /* disparu pendant le parcours */ }
      onProgress(++done, list.length);
    }
  }));
  return { tracks: [...result.values()], unavailable, changed: read > 0 || result.size !== known.length };
}

module.exports = { scan, saveCover, isInside };
