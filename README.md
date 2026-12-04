# HABATECH CONTROL — démarrage

Cette version ajoute un espace privé à `/control` sans remplacer la page vitrine `index.html`.

## Ce qui est prêt dans cette première livraison

- Interface adaptative mobile / ordinateur.
- Écran de connexion Firebase Authentication (e-mail / mot de passe).
- Vérification d'un custom claim `admin=true`.
- Rubriques Caméras Dahua, Antennes Starlink, Applications, Journal et Configuration.
- Enregistrement des actifs dans Firestore.
- Statuts initiaux `À CONNECTER` : aucune donnée matérielle n'est inventée.
- Règles Firestore strictes et refus par défaut.
- Les identifiants des caméras et Starlink ne sont pas stockés dans cette interface.

## Déploiement GitHub + Vercel

1. Envoyez tout le contenu du dossier du projet à la racine du dépôt GitHub.
2. Vercel : importez le dépôt existant. Framework = Other, Build Command vide, Output Directory `.`.
3. Le tableau de bord sera disponible à `https://votre-domaine/control/`.

## Configuration Firebase nécessaire

1. Créez un projet Firebase et une application Web.
2. Activez Authentication > Email/Password.
3. Créez Firestore en mode production.
4. Copiez la configuration Web Firebase dans `control/index.html`, dans l'objet `firebaseConfig`.
5. Déployez les règles : `firebase deploy --only firestore:rules`.
6. Créez le compte administrateur dans Firebase Authentication.
7. Attribuez-lui le custom claim `admin: true` via un environnement serveur de confiance (Firebase Admin SDK). Ne jamais attribuer ce rôle depuis le navigateur.
8. Reconnectez-vous. Le compte sans claim `admin=true` sera refusé.

La configuration Firebase Web n'est pas un secret. La sécurité repose sur les règles Firestore et les custom claims. Ne publiez jamais de clés privées de service account.

## Connecteurs matériels — phase suivante

### Dahua
- Inventorier le modèle NVR/caméra et versions firmware.
- Activer ONVIF / comptes opérateur dédiés si le modèle le permet.
- Installer une passerelle sur le réseau du site.
- La passerelle lit les flux localement et expose un flux navigateur sécurisé (WebRTC/HLS) et des événements via HTTPS.
- Ne jamais exposer RTSP, ports NVR ou identifiants directement à Internet.

### Starlink
- Créer un identifiant interne par antenne/site/client.
- Déployer un agent de collecte sur le réseau local du site, ou intégrer une API officiellement disponible et autorisée pour l'équipement.
- Remonter état, latence, débit, obstruction et horodatage vers un endpoint HTTPS authentifié.
- Le tableau ne montre pas encore ces métriques tant que le connecteur n'est pas installé.

### Applications
- Enregistrer les URL HTTPS, dépôt GitHub et hébergement.
- Pour une vraie vérification de disponibilité, créer un endpoint backend/cron sécurisé qui interroge les URL et écrit les résultats dans Firestore.
- Les vérifications depuis le navigateur sont évitées pour ne pas être bloquées par CORS ni exposer de secrets.

## Limitation actuelle

La page `/control` est une première base fonctionnelle de gestion des inventaires et d'authentification, pas encore un système de vidéo live ni une collecte Starlink opérationnelle. Les connecteurs et l'attribution du rôle admin nécessitent une configuration serveur. Ne pas considérer les équipements comme en ligne avant réception de télémétrie authentifiée.


## Comptes clients et tickets (module préparé)

- Un administrateur se connecte avec le custom claim `admin: true`.
- Un client se connecte avec le custom claim `role: "client"`.
- Les documents `cameras`, `starlink_sites` et `tickets` doivent contenir `ownerUid` égal à l'UID Firebase du propriétaire.
- Les clients peuvent lire uniquement leurs caméras, leurs sites Starlink et leurs tickets, et créer leurs propres tickets.
- Les clients ne peuvent ni ajouter des équipements, ni modifier leurs statuts, ni voir les applications ou les journaux administrateur.
- L'administrateur peut créer les équipements en indiquant l'UID Firebase du client propriétaire.
- Les tickets clients sont créés avec le statut `Ouvert`. La modification et la clôture restent réservées à l'administrateur dans cette première version.

### Création du compte client
Créer le compte dans Firebase Authentication, puis attribuer depuis un environnement serveur de confiance le custom claim `role: "client"`. Ne jamais permettre à un utilisateur de choisir son rôle depuis le navigateur. Associer ensuite ses équipements au même UID Firebase dans le champ `ownerUid`.

### À compléter avant production
- Développer un écran administrateur de création/invitation des clients et d'attribution des équipements.
- Ajouter la réponse aux tickets, les pièces jointes et les notifications.
- Déployer et tester les règles avec des comptes distincts (administrateur, client A, client B).
- Mettre en place les connecteurs matériels et les flux vidéo sécurisés.

Le site vitrine est à la racine; le portail privé est dans `control/`.


Voir `ARCHITECTURE-HABATECH.md` pour l’architecture multi-accès et `README-CONTROL.md` pour la configuration Firebase.


## Version V2.9 — audit et corrections
Consulter `README-CONTROL.md` pour les prérequis Firebase, les étapes de déploiement, les corrections de sécurité et les limites fonctionnelles à valider avant production.


> **V3.2** : le panneau `/control` n'utilise plus de Cloud Functions ni de custom claims. Voir `README-CONTROL.md` pour l'installation actuelle (les sections ci-dessus sur les claims sont obsolètes).


## V3.44 — Désactivation de la vitrine
La racine du domaine redirige vers `/control/`. La page vitrine historique est exclue du déploiement Firebase. Voir `CORRECTION-V3.44-SUPPRESSION-VITRINE.md`.
