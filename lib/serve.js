'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');

const TYPES = {
  '.mp3': 'audio/mpeg', '.flac': 'audio/flac', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.aac': 'audio/aac',
  '.ogg': 'audio/ogg', '.oga': 'audio/ogg', '.opus': 'audio/ogg',
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

/** Renvoie {start,end}, null (pas de plage) ou 'invalid'. */
function parseRange(header, size) {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!m || (!m[1] && !m[2])) return null;
  let start, end;
  if (!m[1]) { start = Math.max(0, size - Number(m[2])); end = size - 1; if (Number(m[2]) === 0) return 'invalid'; }
  else { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
  return start >= size || start > end ? 'invalid' : { start, end };
}

async function serveFile(file, rangeHeader) {
  let stat;
  try { stat = await fs.promises.stat(file); } catch { return new Response('Introuvable', { status: 404 }); }
  if (!stat.isFile()) return new Response('Introuvable', { status: 404 });
  const headers = {
    'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
  };
  const range = parseRange(rangeHeader, stat.size);
  if (range === 'invalid') return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } });
  const { start, end } = range || { start: 0, end: stat.size - 1 };
  headers['Content-Length'] = String(Math.max(0, end - start + 1));
  if (range) headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
  const body = stat.size ? Readable.toWeb(fs.createReadStream(file, { start, end })) : null;
  return new Response(body, { status: range ? 206 : 200, headers });
}

module.exports = { parseRange, serveFile };
