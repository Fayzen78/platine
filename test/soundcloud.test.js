const test = require('node:test');
const assert = require('node:assert/strict');
const { resolve, parseLink } = require('../lib/soundcloud.js');
const reply = (body, url, status = 200) => ({ ok: status < 400, status, url, json: async () => body });
test('reconnaît les liens et refuse les imitations', () => {
  assert.equal(parseLink('Écoute ça https://on.soundcloud.com/abc sur SoundCloud').hostname, 'on.soundcloud.com');
  assert.equal(parseLink('soundcloud.com/a/b').href, 'https://soundcloud.com/a/b');
  for (const bad of ['', 'bonjour', 'https://evil.com/soundcloud.com/x', 'https://w.soundcloud.com/x', 'https://soundcloud.com.evil.com/x', 'https://evilsoundcloud.com/x']) {
    let u; try { u = parseLink(bad); } catch (e) { assert.equal(e.kind, 'link'); continue; }
    assert.equal(u.hostname, 'soundcloud.com', bad);
  }
});
test('lien court, titre nettoyé, image', async () => {
  const seen = [];
  const r = await resolve('https://on.soundcloud.com/x', async (u) => { seen.push(u); return reply({ title: 'Son by Moi', author_name: 'Moi', thumbnail_url: 'https://i1.sndcdn.com/a.jpg' }); }, async () => 'https://soundcloud.com/moi/son?si=1&utm_source=x');
  assert.deepEqual(r, { url: 'https://soundcloud.com/moi/son', title: 'Son', artist: 'Moi', playlist: false, image: 'https://i1.sndcdn.com/a.jpg' });
  assert.match(seen[0], /url=https%3A%2F%2Fsoundcloud.com%2Fmoi%2Fson$/);
});
test('lien Spotify ou Deezer : propose une recherche', async () => {
  await assert.rejects(resolve('https://www.deezer.com/track/1', async () => reply({ title: 'T', author_name: 'A' })), { kind: 'locked', search: 'A T' });
  await assert.rejects(resolve('https://open.spotify.com/track/1?si=2', async () => { throw new Error(); }), { kind: 'locked', search: undefined });
});
test('liste, redirection étrangère, morceau bloqué, hors ligne', async () => {
  assert.equal((await resolve('https://soundcloud.com/a/sets/b', async () => reply({ title: 'L', thumbnail_url: 'https://evil.com/a.jpg' }))).playlist, true);
  await assert.rejects(resolve('https://on.soundcloud.com/x', null, async () => 'https://evil.com/'), { kind: 'missing' });
  await assert.rejects(resolve('https://on.soundcloud.com/x', null, async () => null), { kind: 'missing' });
  await assert.rejects(resolve('https://soundcloud.com/a/b', async () => reply(null, '', 403)), { kind: 'missing' });
  await assert.rejects(resolve('https://soundcloud.com/a/b', async () => { throw new Error('x'); }), { kind: 'offline' });
});
