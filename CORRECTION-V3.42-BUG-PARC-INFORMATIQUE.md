# HABATECH CONTROL V3.42 — Correction navigation mobile

## Problème corrigé
Le menu « Parc informatique & réseau » ne disposait pas d'une entrée dans `viewNames`. Au clic, le code activait la vue puis tentait de lire `viewNames['it-assets'][0]`, ce qui provoquait une erreur JavaScript. La fermeture du menu latéral n'était donc pas exécutée et le panneau restait superposé au contenu.

## Corrections
- Ajout des métadonnées de titre et sous-titre pour `it-assets`.
- Repli du menu latéral après sélection d'une rubrique.
- Fermeture du menu mobile lors d'un clic à l'extérieur ou avec Échap.
- Repli sécurisé si une vue n'a pas de métadonnées.

## Préservation
Aucune modification des données Firestore, de l'authentification ou des règles Firebase.

## Vérifications
- Syntaxe JavaScript vérifiée avec `node --check`.
- Archive ZIP reconstruite.
- Tests navigateur mobile et Firebase réel à effectuer après déploiement.
