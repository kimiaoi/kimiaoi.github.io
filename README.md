# Site du mariage — Vincent & Amandine

Site statique (HTML/CSS/JS pur, aucune installation ni build nécessaire) pensé pour être publié directement via **GitHub Pages** sur `kimiaoi.github.io`, et consulté via un QR code (donc mobile-first, mais lisible aussi sur ordinateur).

## Structure

```
index.html          → Accueil : date, compte à rebours, résumé du week-end
hebergement.html     → Hébergement sur place à la Salle de l'Oison (52 couchages) + alternatives
tenue.html           → Thème victorien léger, dress code, galerie d'exemples
infos.html           → RSVP, cérémonies, déroulé complet du week-end, repas, FAQ, contact
assets/css/style.css → Toute la feuille de style (une seule à modifier)
assets/js/main.js    → Menu mobile, compte à rebours, lien RSVP, animations au scroll
assets/img/          → Photos des lieux et de la tenue
robots.txt           → Empêche l'indexation du site par les moteurs de recherche
```

## Le week-end en un coup d'œil

- **Vendredi 9 juin 2028, horaire à définir** — cérémonie civile (facultative) à la mairie de La Frénaye (39 Rue Félix Faure, 76170 La Frénaye).
- **Samedi 10 juin 2028, 10h45** — cérémonie laïque (le rendez-vous principal, ouvert à tous) à la Salle de l'Oison (1 Rte de Tourville, 27370 Amfreville-Saint-Amand).
- Hébergement gratuit sur place les nuits de vendredi et samedi : 52 couchages en chambres de 4 à 12 personnes, plus matelas gonflables en renfort si besoin (60 invités max).
- Samedi midi : repas principal. Samedi après-midi : activités. Samedi soir : repas plus léger. Dimanche midi (pour ceux qui restent) : salades maison et restes. Dimanche après-midi : rangement de la salle.
- Aucun enfant accueilli à la cérémonie ni à la réception.

⚠️ Le mot « témoins » désigne spécifiquement les 4 personnes qui signeront le registre avec les mariés — à ne pas utiliser pour désigner les invités hébergés sur place ou tout autre groupe.

⚠️ Le téléphone et l'email du couple ont été volontairement retirés du site (choix des mariés) — ils circulent uniquement sur le faire-part papier. Ne pas les remettre sur une page publique sans revalider ce choix avec eux.

## Comment publier

1. Poussez sur la branche `main`.
2. Dans les paramètres du dépôt GitHub → **Pages**, vérifiez que la source est bien `main` / racine (`/`). Le site sera visible à `https://kimiaoi.github.io/`.
3. C'est cette URL (ou une page précise, ex. `https://kimiaoi.github.io/infos.html`) que vous pouvez encoder dans le QR code du faire-part.

## Ce qu'il reste à personnaliser

- **Lien RSVP** : dans `assets/js/main.js`, ligne `const RSVP_URL = "#"` — collez-y le lien du questionnaire (Google Forms ou équivalent) une fois créé. Il alimente automatiquement tous les boutons « Répondre au questionnaire » du site.
- **Date limite de réponse** : `infos.html`, section RSVP (`[date limite à préciser]`).
- **Horaire de la mairie** : `infos.html`, section Programme (actuellement « À définir »).
- **Hébergement** : `hebergement.html` (tarif déjà à « Gratuit » — à ajuster si ça change ; alternatives d'hôtels/gîtes déjà renseignées).
- **Photos** : dans `assets/img/`. Pour en changer une, remplacez le fichier ou mettez à jour le `src` dans la page concernée. Gardez les photos en poids raisonnable (300–500 Ko suffisent largement pour le web) — un `ffmpeg -i source.jpg -map_metadata -1 -q:v 3 sortie.jpg` fait l'affaire pour compresser et retirer les métadonnées EXIF (utile pour la géolocalisation embarquée par les téléphones).
- **Fond du site** : la teinte beige du fond (`--paper` / `--paper-dark` / `--paper-deep` dans `assets/css/style.css`) est en cours d'arbitrage.

## Notes techniques

- Aucune dépendance externe hormis les polices Google Fonts (Fraunces, EB Garamond, Special Elite), chargées via CDN dans `style.css`.
- Aucun backend : le RSVP renvoie vers un formulaire externe (Google Forms ou équivalent) plutôt qu'un vrai envoi de données.
- Le site respecte `prefers-reduced-motion` et le focus clavier est visible partout.
- Responsive du mobile (menu ☰) au desktop.
- Les liens « Ouvrir dans Google Maps » (`infos.html`) pointent déjà vers les vraies adresses.
- Zoom au clic sur toutes les photos (lightbox intégrée, sans dépendance).
- `<meta name="robots" content="noindex, nofollow">` sur chaque page + `robots.txt` : le site reste accessible à quiconque a le lien/QR code, mais n'apparaît pas dans les résultats de recherche.
