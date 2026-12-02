# Déploiement HABATECH CONTROL sur Firebase Hosting

## Projet Firebase configuré
- Project ID : `habatechnolgie` (repris de `firebaseConfig` dans `control/index.html`).
- Hébergement : Firebase Hosting, racine du dépôt (`index.html`) et panneau `/control/`.
- Données et authentification : Firebase Authentication + Cloud Firestore.
- Règles Firestore : `firestore.rules`.

## Pré-requis
1. Installer Node.js puis Firebase CLI : `npm install -g firebase-tools`.
2. Ouvrir une session : `firebase login`.
3. Vérifier le projet : `firebase use`. Le projet sélectionné doit être `habatechnolgie`.
4. Dans Firebase Console, vérifier que Authentication (Email/Mot de passe) est activé et que Firestore existe.
5. Ajouter le domaine Firebase Hosting (`*.web.app`) aux domaines autorisés de Firebase Authentication.

## Déploiement
Depuis ce dossier :

```bash
firebase deploy --only hosting,firestore:rules
```

Pour publier uniquement le site :

```bash
firebase deploy --only hosting
```

Firebase Hosting publiera la page publique à `/` et le panneau de contrôle à `/control/`. Après le premier déploiement, associer le domaine personnalisé dans Firebase Console > Hosting > Ajouter un domaine, puis suivre les enregistrements DNS fournis par Firebase. Ne modifiez pas les DNS avant que Firebase affiche les valeurs exactes.

## Limites connues — forfait Spark
- Firebase Hosting, Authentication et Firestore peuvent être utilisés dans les quotas gratuits du forfait Spark. Les quotas dépassés peuvent entraîner une suspension du service concerné jusqu'au cycle suivant.
- Cloud Storage for Firebase nécessite désormais le forfait Blaze : les fichiers/photos ne sont donc pas activés dans cette version Spark.
- Cloud Functions nécessite le forfait Blaze : les fonctions serveur de télémétrie, création sécurisée de comptes et automatisations ne sont pas déployables sur Spark. Ne remplacez pas ces fonctions par des écritures sensibles depuis le navigateur.
- Aucun déploiement réel n'a été lancé depuis cet environnement : il faut vous connecter à votre compte Firebase et exécuter les commandes ci-dessus.

## Vercel / Netlify
Le fichier de déploiement Vercel a été retiré. Firebase Hosting est la cible de publication. Les champs Vercel/Netlify éventuellement présents dans les fiches d'applications sont conservés comme anciennes métadonnées pour ne pas perdre les informations déjà saisies ; ils ne pilotent pas le déploiement.
