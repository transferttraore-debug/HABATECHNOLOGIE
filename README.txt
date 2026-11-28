# HABATECH — Site vitrine

Site statique HTML/CSS/JavaScript prêt pour GitHub et Vercel.

## Structure

- `index.html` : page d'accueil avec carrousel de 6 diapositives.
- `assets/` : images WebP et GIF publicitaires.
- `vercel.json` : en-têtes de cache pour les ressources statiques.
- `.gitignore` : fichiers locaux à ne pas versionner.

## Déploiement avec GitHub + Vercel

1. Créez un dépôt GitHub, par exemple `habatech-site`.
2. Téléversez **tout le contenu de ce dossier** à la racine du dépôt : `index.html`, `assets/`, `vercel.json`, `.gitignore` et `README.md`.
3. Sur Vercel, choisissez **Add New → Project**.
4. Importez le dépôt GitHub `habatech-site` et autorisez l'accès au dépôt si demandé.
5. Dans les paramètres de construction :
   - Framework Preset : **Other**
   - Root Directory : `./`
   - Build Command : laisser vide
   - Output Directory : `./`
   - Install Command : laisser vide
6. Cliquez sur **Deploy**.

Vercel servira directement `index.html`. À chaque nouveau `git push` sur la branche connectée, Vercel pourra redéployer le site automatiquement.

## Test local

Ouvrez `index.html` dans un navigateur. Pour un test fidèle des chemins d'assets, servez le dossier avec un petit serveur HTTP local plutôt que d'ouvrir le fichier directement.

## Important

- Ne déplacez pas `assets/` : les chemins de toutes les images et des GIF en dépendent.
- Les GIF publicitaires sont dans `assets/animations/`.
- Le formulaire de contact présent dans le site simule actuellement une confirmation côté navigateur. Il doit être connecté à un service de formulaire ou à un backend pour recevoir réellement les messages.
- Avant de connecter un domaine personnalisé, vérifiez le site sur l'URL Vercel fournie.
