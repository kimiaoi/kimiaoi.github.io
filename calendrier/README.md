# Calendrier de l'Avent — Amandine

Site statique (HTML/CSS/JS, aucune dépendance, pas de build).

## Structure
- `contenu.js` — **le seul fichier à remplir** : le contenu des 24 cases. **Privé** : ignoré par git.
- `contenu.chiffre.js` — version chiffrée (AES-GCM, clé dérivée du mot de passe) — c'est elle qui est publiée
- `outils/chiffrer.mjs` — régénère `contenu.chiffre.js`
- `app.js` — logique (dates, portes, modale, animations)
- `style.css` — apparence
- `assets/audio/` — livres audio (`livre-1.mp3`, `livre-2.mp3`, `livre-3.mp3`) et chanson Suno (`chanson-noel.mp3`)
- `assets/images/` — images publiques (fond)
- `prive/` — photos perso, **ignoré par git** : tout chemin `prive/…` dans contenu.js est intégré au fichier chiffré

## Après chaque modification de contenu.js
```bash
node outils/chiffrer.mjs <date de fiançailles>
```
Le mot de passe s'accepte sous les formes jj/mm/aaaa, j/m/aaaa, jj-mm-aaaa ou jjmmaaaa. Une fois trouvé, il est retenu sur l'appareil.

## Tester en local
```bash
cd ~/projects/kimiaoi.github.io/calendrier
python3 -m http.server 8000
```
- http://localhost:8000/?test → toutes les portes déverrouillées
- http://localhost:8000/?reset → remet les portes à « non ouvertes » et les bons à « non utilisés »

## Règles
- La porte N s'ouvre à partir du N décembre (heure locale de l'appareil d'Amandine).
- Les portes ouvertes sont mémorisées dans le navigateur (localStorage).

## Reste à faire
- [ ] Remplir les TODO de `contenu.js`
- [x] Audios : 3 livres maison sur Drive (portes 2, 10, 17), 3 contes en mp3 sur le site (7, 14, 21)
- [x] Chanson du 24 → `assets/audio/chanson-noel.mp3`
- [x] Hébergement : GitHub Pages
