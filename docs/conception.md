# Platine : lecteur de musique Windows (conception approuvée)

But : écouter ses propres fichiers musicaux sur PC, sans internet, avec un vrai logiciel installé.

Dans la v1 : dossiers de musique (MP3, FLAC, WAV, M4A, OGG), titres/albums/artistes/pochettes,
recherche, favoris, playlists, file d'attente, aléatoire, répétition, touches multimédia, état conservé.
Hors v1 : musique en ligne, paroles, modification des fichiers.
À ne jamais faire : modifier ou supprimer un fichier de musique ; perdre les playlists.

Approches : Electron (retenue : testable sous Linux, même moteur partout, environ 100 Mo) ;
Tauri (plus léger, mais difficile à tester hors Windows) ; page web (refusée : une vraie appli est voulue).

Structure
- `lib/library.js` : parcours des dossiers, lecture des étiquettes, pochettes, cache.
- `lib/store.js` : fichiers JSON écrits de façon atomique.
- `lib/serve.js` : requêtes partielles, nécessaires pour avancer dans un morceau.
- `renderer/queue.js` : file d'attente, sans interface, testée seule.
- `renderer/app.js` : interface.
- `main.js`, `preload.js` : fenêtre et pont sécurisé.
