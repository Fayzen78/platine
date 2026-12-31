const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { execFileSync } = require('node:child_process');
const { parseRange, serveFile } = require('../lib/serve.js');
const { readJson, writeJson } = require('../lib/store.js');
const { scan, isInside } = require('../lib/library.js');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'platine-'));
test.after(() => fs.rmSync(tmp, { recursive: true, force: true }));

test('plages d’octets', () => {
  assert.equal(parseRange(null, 10), null);
  assert.deepEqual(parseRange('bytes=0-', 10), { start: 0, end: 9 });
  assert.deepEqual(parseRange('bytes=4-99', 10), { start: 4, end: 9 });
  assert.deepEqual(parseRange('bytes=-3', 10), { start: 7, end: 9 });
  assert.equal(parseRange('bytes=10-', 10), 'invalid');
});
test('sert une partie de fichier', async () => {
  const f = path.join(tmp, 'a.mp3'); fs.writeFileSync(f, '0123456789');
  const r = await serveFile(f, 'bytes=2-4');
  assert.equal(r.status, 206); assert.equal(await r.text(), '234'); assert.equal(r.headers.get('content-range'), 'bytes 2-4/10');
  assert.equal((await serveFile(path.join(tmp, 'non.mp3'))).status, 404);
});
test('sauvegarde : aller-retour et fichier abîmé mis de côté', () => {
  const f = path.join(tmp, 'e.json'); writeJson(f, { a: 1 }); assert.deepEqual(readJson(f), { a: 1 });
  fs.writeFileSync(f, '{oups'); assert.equal(readJson(f, 'défaut'), 'défaut');
  assert.ok(fs.readdirSync(tmp).some((n) => n.startsWith('e.json.abime-')));
});
test('isInside', () => {
  assert.ok(isInside('/m/a/x.mp3', '/m/a')); assert.ok(!isInside('/m/ab/x.mp3', '/m/a')); assert.ok(isInside('/m/..a/x', '/m'));
});
test('analyse des dossiers', async () => {
  const music = path.join(tmp, 'musique'), sub = path.join(music, 'été'), coverDir = path.join(tmp, 'covers');
  fs.mkdirSync(sub, { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'sine=d=2', '-metadata', 'title=Chanson', '-metadata', 'artist=Zoé', '-metadata', 'album=Été', '-metadata', 'track=3', '-metadata', 'disc=2', '-metadata', 'date=1999', '-metadata', 'album_artist=Divers', path.join(sub, 'x.mp3')]);
  execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'color=red:s=32x32:d=1', '-frames:v', '1', path.join(sub, 'Folder.JPG')]);
  fs.writeFileSync(path.join(music, 'cassé.mp3'), 'pas du son'); fs.writeFileSync(path.join(music, 'notes.txt'), 'x');
  const one = await scan({ folders: [music, sub], coverDir });
  assert.equal(one.tracks.length, 2);
  const t = one.tracks.find((x) => x.title === 'Chanson');
  assert.equal(t.artist, 'Zoé'); assert.equal(t.no, 3); assert.equal(t.disc, 2); assert.equal(t.year, 1999); assert.equal(t.albumArtist, 'Divers'); assert.ok(Math.abs(t.duration - 2) < 0.2); assert.ok(fs.existsSync(path.join(coverDir, t.cover)));
  assert.ok(one.tracks.some((x) => x.title === 'cassé'));
  const two = await scan({ folders: [music], known: one.tracks, coverDir });
  assert.ok(two.tracks.includes(t), 'cache réutilisé');
  fs.renameSync(music, music + '2');
  const three = await scan({ folders: [music], known: one.tracks, coverDir });
  assert.equal(three.tracks.length, 2); assert.deepEqual(three.unavailable, [music]);
});
