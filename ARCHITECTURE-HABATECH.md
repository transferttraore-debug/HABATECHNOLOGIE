# Architecture HABATECH CONTROL — multi-accès

## Choix confirmés
- Caméras : marque inconnue au départ, prise en charge multi-marques avec fabricant et modèle libres.
- Starlink : plusieurs antennes et plusieurs sites.
- Activités : toutes les activités HABATECH.
- Accès : multi-utilisateurs avec rôles administrateur, technicien et client.

## Couches
1. Interface web responsive : `/control` pour l'exploitation et le portail client.
2. Authentification : Firebase Authentication email/mot de passe.
3. Données : Cloud Firestore avec cloisonnement par UID propriétaire et affectation technicien.
4. Fichiers : Firebase Storage (à activer pour photos, rapports et pièces jointes).
5. Connecteurs : passerelle locale sécurisée pour caméras/NVR et agent local/API autorisée pour Starlink.
6. Automatisation : backend de confiance pour custom claims, notifications, vérifications et collecte télémétrique.

## Rôles
- Administrateur : gestion globale, utilisateurs, équipements, applications, tickets et journal.
- Technicien : consultation des actifs et tickets explicitement affectés (`assignedTo`).
- Client : consultation de ses actifs (`ownerUid`) et création/suivi de ses tickets.

## Collections Firestore
- `users` : profils utilisateurs et rôle descriptif (ne donne pas les droits à lui seul).
- `cameras` : équipements vidéo, marque, modèle, type, site, `ownerUid`, `assignedTo`, statut et horodatage.
- `starlink_sites` : antennes/sites, identifiant interne, plan, localisation, `ownerUid`, `assignedTo`.
- `applications` : projets, catégorie métier, URL, hébergement, dépôt.
- `tickets` : demande, priorité, statut, propriétaire, technicien affecté, historique à développer.
- `events` : événements techniques écrits uniquement par un connecteur serveur de confiance.

## Sécurité et limites
Les droits de connexion sont contrôlés par custom claims Firebase posés côté serveur avec Firebase Admin SDK. Le formulaire de profil n'accorde pas de privilèges. Ne jamais enregistrer de mot de passe Starlink/caméra dans Firestore ni exposer RTSP directement au navigateur. Les états matériels restent « à connecter » tant que des mesures authentifiées ne sont pas reçues.

## Déploiement
Configurer `firebaseConfig` dans `control/index.html`, activer Email/Mot de passe dans Authentication, publier `firestore.rules`, puis créer les claims depuis un environnement de confiance. Tester avec trois comptes distincts avant ouverture aux clients.


## V2 — Gestion des comptes multi-accès
La création des comptes client/technicien est confiée à une Cloud Function callable protégée par le custom claim `admin`. La fonction crée l'utilisateur Authentication, pose le rôle personnalisé, crée `users/{uid}` et journalise l'opération. Les profils ne sont jamais modifiables depuis le client web. Le premier administrateur est provisionné hors navigateur via Firebase Admin SDK.
