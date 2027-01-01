# Platine

Lecteur de musique pour Windows. Les fichiers de musique ne sont jamais modifiés.

- `npm install` puis `npm start` : lancer l'appli
- `npm test` : tests rapides ; `xvfb-run node test/e2e.cjs` : test de l'appli complète (Linux, Playwright, ffmpeg)
- `npm run dist` : créer l'installeur dans `dist/`

Données de l'appli : `%APPDATA%\Platine`. Police : Familjen Grotesk (licence OFL, `renderer/police-licence.txt`).

SoundCloud : lecteur officiel intégré, piloté par messages (`renderer/app.js`), liens résolus dans `lib/soundcloud.js`.
Test réel : `xvfb-run node test/soundcloud-reel.cjs <lien>` (internet requis).

Autres tests : `test/son.cjs` (volume et égaliseur), `test/soundcloud-playlist.cjs` (internet requis), `test/vitesse.cjs` (20 000 morceaux).
Clés d'accès : `lib/acces.js`. Une clé ouvre Platine sur un seul PC ; le fichier secret qui les crée n'est jamais dans ce dépôt.
Mises à jour : changer `version` dans `package.json`, écrire les nouveautés dans `NOUVEAUTES.md` et envoyer sur `main` ; le robot (`.github/workflows/windows.yml`) teste sur Windows. Pour publier : Actions > Windows > Run workflow.
