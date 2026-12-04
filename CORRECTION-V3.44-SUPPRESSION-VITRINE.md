# HABATECH CONTROL — V3.44
## Configuration validée : vitrine publique + portail privé

### Comportement attendu
- `/` : affiche la vitrine publique `index.html`.
- `/control/` : affiche l'application HABATECH CONTROL (`control/index.html`).
- L'authentification de l'application reste gérée par Firebase Authentication (email/mot de passe).

### Publication Firebase
- `firebase.json` utilise `"public": "."` : la racine du projet est publiée.
- `index.html` est présent à la racine et n'est pas exclu par `hosting.ignore` : la vitrine est publiée.
- `control/index.html` est présent dans le dossier `control` : le portail est publié séparément.
- Aucune redirection de `/` vers `/control/` n'est définie dans `firebase.json`.

### Limites et précautions
- Cette archive ne contient pas de `vercel.json`. La configuration Vercel n'est donc pas explicitement définie dans cette livraison.
- La présence des fichiers et la validité de la configuration ne prouvent pas qu'un déploiement distant a été effectué.
- Tester après publication : `/`, `/control/`, puis la connexion Firebase avec un compte autorisé.
- Ne pas modifier les règles Firestore ni les données Firebase pour ce changement d'affichage.
