# HABATECH CONTROL V3.36 — Synchronisation protégée

Cette version conserve la configuration Firebase et l'authentification existantes.

## Changements
- Export JSON local proposé avant toute synchronisation.
- Synchronisation bloquée tant que l'export de sauvegarde n'a pas été déclenché dans la session.
- Création des documents locaux via transaction Firestore : si l'identifiant existe déjà dans le cloud, le document est ignoré sans écrasement, y compris en cas de synchronisations concurrentes.
- Pour les équipements, la transaction crée le document public, ajoute les champs privés uniquement si nécessaire et ne remplace pas un document `device_status` déjà existant.
- Les champs privés déjà présents dans Firestore ont priorité sur les valeurs locales.
- Progression et compteurs conservés dans l'interface.

## Limites de validation
- Syntaxe JavaScript vérifiée avec Node.js.
- JSON Firebase et intégrité ZIP à vérifier localement avant déploiement.
- Les tests de règles Firestore avec émulateur et les essais sur le projet Firebase réel doivent encore être exécutés.
- Le téléchargement déclenché par le navigateur ne prouve pas que l'utilisateur a effectivement conservé le fichier : vérifier la présence du JSON avant de continuer.
- Aucun déploiement distant ni aucune modification de la base Firebase réelle n'est effectué par cette archive.
