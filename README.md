# Site du mariage — « L'Affaire du 10 Juin »

Site statique (HTML/CSS/JS pur, aucune installation ni build nécessaire) pensé pour être publié directement via **GitHub Pages** sur `kimiaoi.github.io`.

## Structure

```
index.html          → Accueil : date, compte à rebours, résumé du dossier
lieu.html            → Mairie + salle de réception : adresses, horaires, train
hebergement.html     → Solution d'hébergement proposée + alternatives
tenue.html           → Thème victorien, règle du "pas de blanc", galerie d'exemples
infos.html           → Interdit -18 ans, RSVP, FAQ, contact
assets/css/style.css → Toute la feuille de style (une seule à modifier)
assets/js/main.js    → Menu mobile, compte à rebours, animations au scroll
```

## Comment publier

1. Copiez tous ces fichiers **à la racine** de votre dépôt `kimiaoi.github.io` (en conservant le dossier `assets/`).
2. Poussez sur la branche `main`.
3. Dans les paramètres du dépôt GitHub → **Pages**, vérifiez que la source est bien `main` / racine (`/`). Le site sera visible à `https://kimiaoi.github.io/`.
4. C'est cette URL (ou une page précise, ex. `https://kimiaoi.github.io/infos.html`) que vous pouvez encoder dans le QR code du faire-part.

## Ce qu'il reste à personnaliser

Tout ce qui est entre crochets `[...]` dans les pages est un espace réservé à remplacer :

- **Prénoms** : remplacez `[Prénom] & [Prénom]` dans le `<title>`, le héros de chaque page et le pied de page.
- **Date exacte** : dans `assets/js/main.js`, ligne `const WEDDING_DATE = "2027-06-10T14:00:00"` — confirmez l'année et l'heure. C'est cette seule ligne qui pilote le compte à rebours.
- **Adresses & horaires** : `lieu.html` (mairie, salle, gare, navette).
- **Hébergement** : `hebergement.html` (capacité, tarif, alternatives).
- **RSVP / date limite de réponse, contacts, cadeaux** : `infos.html`.
- **Photos** : les cadres `<div class="photo-frame">` affichent pour l'instant une légende à la place d'une image. Pour insérer une vraie photo, ajoutez le fichier dans `assets/img/` puis remplacez le contenu du cadre par :
  ```html
  <div class="photo-frame">
    <img src="assets/img/mairie.jpg" alt="La mairie de [Ville]">
  </div>
  ```
  (gardez les photos en poids raisonnable — 300–500 Ko suffisent largement pour le web).

## Notes techniques

- Aucune dépendance externe hormis les polices Google Fonts (Fraunces, EB Garamond, Special Elite), chargées via CDN dans `style.css`.
- Le site respecte `prefers-reduced-motion` et le focus clavier est visible partout.
- Responsive du mobile (menu ☰) au desktop.
- Les liens « Ouvrir dans Google Maps » (`lieu.html`) sont actuellement des ancres `#` à remplacer par de vrais liens `https://www.google.com/maps/search/?api=1&query=...` une fois les adresses connues.
