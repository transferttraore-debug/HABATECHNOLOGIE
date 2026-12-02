# HABATECH CONTROL V3.35 — Synchronisation et sauvegarde

- Conservation de Firebase Authentication et du rôle admin existants.
- Ajout d’un export JSON des données locales avant synchronisation.
- Précontrôle du volume de données locales avant envoi.
- Synchronisation toujours à sens unique appareil → Firestore.
- Les documents déjà présents dans Firestore sont ignorés et jamais écrasés.
- Correction de l’attribution de `ownerUid` aux équipements, tickets et applications importés : UID Firebase de l’administrateur connecté.
- Ajout de `createdAt` aux tickets importés pour assurer leur compatibilité avec le tri et les règles Firestore.
- Affichage de la progression par collection.

## Validation

La syntaxe JavaScript et l’intégrité ZIP sont contrôlées localement. Les règles Firestore et l’authentification doivent encore être validées dans le projet Firebase réel avant toute publication. Aucun déploiement distant n’est effectué par cette archive.
