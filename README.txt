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


V3.7 — Centre de démonstration : simulations locales Starlink, Dahua, MikroTik et Wi-Fi. Les valeurs sont fictives, clairement identifiées et ne sont jamais enregistrées dans Firebase. Voir NOTES-V3.7-DEMONSTRATIONS.txt.

V3.10 — Enrôlement à distance des antennes Starlink et caméras multi-marques. Champs d’identification et de connexion non secrets, règles Firestore adaptées, retrait des démonstrations MikroTik/Wi-Fi. Voir NOTES-V3.10-CONNEXION-EQUIPEMENTS.txt. Cette version prépare l’enrôlement mais n’inclut pas encore le connecteur distant ni la télémétrie réelle.


V3.13 — COMPRESSEUR D’IMAGES
Nouvelle rubrique d’administration pour optimiser localement plusieurs images en WebP, JPEG ou PNG. Le traitement se fait dans le navigateur : aucune image n’est envoyée à Firebase. Voir NOTES-V3.13-COMPRESSEUR-IMAGES.txt pour les formats pris en charge et les limites.

V3.15 — Bandeau de consentement cookies avec accepter/refuser/personnaliser, préférences réouvrables et complément à la politique de confidentialité. Voir NOTES-V3.15-COOKIES.txt.

VERSION 3.17 — SECURITE FIREBASE
Voir NOTES-V3.17-SECURITE-FIREBASE.txt pour les règles renforcées, la procédure de création de l'administrateur et les limites de validation.
Le mode local de démonstration est désactivé par défaut. Les factures et interventions conservent désormais leur statut métier lors de l'enregistrement Firebase.

V3.18 : correction des chemins d’images et intégration embarquée des visuels d’équipement pour fiabiliser leur affichage sur mobile.


V3.19 — Accès local : sur localhost/127.0.0.1, le mode démo est activé. Sur un domaine public, Firebase reste obligatoire. Voir NOTES-V3.19-MODE-LOCAL.txt.
