# HABATECH CONTROL — V3.44
## Désactivation de la vitrine publique

### Modifications
- La racine `/` redirige désormais vers `/control/` (Firebase Hosting et Vercel).
- L'ancienne page vitrine `index.html` est conservée dans l'archive source pour traçabilité, mais exclue du déploiement Firebase.
- L'accès direct à `/index.html` redirige également vers `/control/`.
- Le portail `control/index.html` et les modules existants sont conservés.
- Aucun fichier de règles Firestore, configuration Firebase Authentication ou donnée applicative n'a été modifié.

### Vérifications statiques
- JSON `firebase.json` : valide.
- JSON `vercel.json` : valide.
- Cible `/control/` : fichier `control/index.html` présent.
- Ancienne vitrine : conservée dans le ZIP mais exclue du déploiement Firebase via `hosting.ignore`.

### Déploiement
Déployer cette archive sur l'hébergement réellement utilisé. Pour Firebase Hosting : `firebase deploy --only hosting`.
Après déploiement, tester le domaine racine en navigation privée et vérifier la redirection vers `/control/`.

### Limites
Aucun déploiement distant ni test navigateur de production n'a été exécuté depuis cet environnement. La redirection ne remplace pas l'authentification Firebase : le portail doit continuer à protéger les données par Authentication et les règles Firestore.
