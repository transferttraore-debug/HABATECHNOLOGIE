# HABATECH CONTROL V3.37 — Parc informatique et réseau

## Nouveau module
- Nouvelle rubrique d'administration « Parc informatique & réseau ».
- Inventaire des ordinateurs fixes/portables, stations de travail, serveurs, routeurs, switches, points d'accès Wi-Fi, pare-feu, modems/ONT, baies, câblage, imprimantes, onduleurs, écrans, périphériques, stockage et accessoires.
- Fiches avec désignation, catégorie, marque, modèle, code inventaire, numéro de série, site, emplacement, technicien responsable, quantité, état physique, statut, date/coût d'achat, fin de garantie et notes non sensibles.
- Indicateurs : matériels référencés, en service, en maintenance et valeur d'achat estimée.
- Création, modification et suppression depuis le panneau d'administration.
- Enregistrement dans Firestore `it_assets` et prise en charge du mode local.
- Inclusion des fiches locales dans l'outil de synchronisation protégé (les documents cloud existants sont ignorés).

## Sécurité Firestore
- Collection `it_assets` réservée aux administrateurs.
- Liste blanche des champs et validation des valeurs numériques/statuts.
- Aucun mot de passe, clé Wi-Fi, clé API ou secret d'administration ne doit être enregistré dans les fiches.

## Déploiement
Le fichier `firestore.rules` doit être publié avec l'application avant d'utiliser le nouveau module dans Firebase. Les règles de production ne changent pas tant que le déploiement des règles n'a pas été lancé.
