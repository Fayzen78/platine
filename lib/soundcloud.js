'use strict';
const LINK_HOSTS = new Set(['soundcloud.com', 'www.soundcloud.com', 'm.soundcloud.com', 'on.soundcloud.com']);
const MESSAGES = {
  link: 'Ce n’est pas un lien SoundCloud. Sur SoundCloud, clique sur Partager puis copie le lien.',
  locked: 'Spotify et Deezer verrouillent leurs morceaux. Cherche plutôt ce titre sur SoundCloud.',
  offline: 'SoundCloud ne répond pas. Vérifie ta connexion internet.',
  missing: 'Ce lien ne peut pas être lu ici. Le morceau est privé, supprimé, ou l’artiste bloque la lecture hors de SoundCloud.',
};
class SoundCloudError extends Error { constructor(kind, search) { super(MESSAGES[kind]); this.kind = kind; this.search = search; } }

function parseLink(text) {
  // Le bouton Partager du téléphone ajoute souvent une phrase autour du lien.
  const found = /(?:https?:\/\/)?(?:[\w-]+\.)*soundcloud\.com\/[^\s"'<>]+/i.exec(String(text || ''));
  if (!found) throw new SoundCloudError('link');
  let url;
  try { url = new URL(/^https?:/i.test(found[0]) ? found[0] : `https://${found[0]}`); } catch { throw new SoundCloudError('link'); }
  if (!LINK_HOSTS.has(url.hostname) || url.port || url.username) throw new SoundCloudError('link');
  url.protocol = 'https:';
  return url;
}
/** Retire le suivi publicitaire et garde l'adresse publique. */
function canonical(url) {
  if (!LINK_HOSTS.has(url.hostname) || url.hostname === 'on.soundcloud.com' || url.pathname.length < 2) throw new SoundCloudError('missing');
  return `https://soundcloud.com${url.pathname.replace(/\/+$/, '')}`;
}
/** Titre (et artiste si connu) derrière un lien Spotify ou Deezer, pour le chercher ailleurs. */
async function nameOf(link, fetch) {
  const api = link.includes('spotify') ? 'https://open.spotify.com/oembed?url=' : 'https://api.deezer.com/oembed?format=json&url=';
  try {
    const info = await (await fetch(api + encodeURIComponent(link.split('?')[0]), { signal: AbortSignal.timeout(8000), credentials: 'omit' })).json();
    return [info.author_name, info.title].filter((s) => typeof s === 'string' && s).join(' ').slice(0, 200) || undefined;
  } catch { return undefined; }
}
/** Transforme un lien partagé en fiche. `expand` renvoie l'adresse derrière un lien court, ou null. */
async function resolve(text, fetch, expand) {
  const locked = /https:\/\/(?:open\.spotify\.com|(?:www\.)?deezer\.com)\/[^\s"'<>]+/i.exec(String(text || ''))?.[0];
  if (locked) throw new SoundCloudError('locked', await nameOf(locked, fetch));
  let url = parseLink(text);
  const get = async (u) => { try { return await fetch(u, { signal: AbortSignal.timeout(15000), credentials: 'omit' }); } catch { throw new SoundCloudError('offline'); } };
  if (url.hostname === 'on.soundcloud.com') {
    let target;
    try { target = await expand(url.href); } catch { throw new SoundCloudError('offline'); }
    try { url = new URL(target); } catch { throw new SoundCloudError('missing'); }
  }
  const clean = canonical(url);
  const res = await get(`https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(clean)}`);
  if (!res.ok) throw new SoundCloudError(res.status >= 500 ? 'offline' : 'missing');
  let info; try { info = await res.json(); } catch { throw new SoundCloudError('offline'); }
  const artist = String(info.author_name || '').slice(0, 200);
  let title = String(info.title || 'SoundCloud').slice(0, 300);
  if (artist && title.endsWith(` by ${artist}`)) title = title.slice(0, -` by ${artist}`.length);
  let image = null;
  try { const i = new URL(info.thumbnail_url); if (i.protocol === 'https:' && i.hostname.endsWith('.sndcdn.com')) image = i.href; } catch { /* pas d'image */ }
  // Un morceau a deux parties (artiste/titre) ; le reste est une liste.
  const parts = new URL(clean).pathname.split('/').filter(Boolean);
  return { url: clean, title, artist, playlist: parts.length === 1 || parts[1] === 'sets' || ['tracks', 'likes', 'albums', 'popular-tracks', 'reposts'].includes(parts[1]), image };
}
module.exports = { resolve, parseLink, SoundCloudError };
