# Rapport de correction — HABATECH CONTROL V3.32

## Périmètre
Correctifs ciblés sur la migration V3.31 et l'ordre de chargement des configurations privées. L'archive V3.31 originale n'a pas été modifiée.

## Défauts corrigés
- `migrationDone` était positionné avant les opérations Firestore : un échec empêchait toute nouvelle tentative dans la session. Il est maintenant positionné uniquement après la réussite complète.
- Les migrations partielles peuvent être reprises au prochain chargement ; chaque équipement est traité dans un batch atomique et les éléments déjà conformes sont ignorés.
- Les appels concurrents à la migration dans une même page partagent une promesse.
- `loadPrivateMap()` était appelé avant la migration : les champs déplacés pouvaient rester absents de l'interface jusqu'au prochain rafraîchissement. L'ordre est maintenant migration puis relecture.
- Une erreur de lecture privée ne bloque plus l'affichage des données publiques.

## Contrôles
- `node --check` sur les scripts inline de `index.html` et `control/index.html` : réussi.
- Présence de `firestore.rules`, `firebase.json` et `tests/rules.test.js` : confirmée.
- Tests Firebase Emulator : non exécutés, car Firebase CLI et dépendances absents de l'environnement.

## Risques restants
- Le flux heartbeat/backend de confiance n'est pas livré dans cette phase.
- La surveillance réelle Starlink/caméras reste non opérationnelle tant que les passerelles et fonctions serveur ne sont pas déployées.
- L'écouteur `device_status` conserve sa limite de 500 documents.
- Aucun déploiement ni test sur le projet Firebase réel n'a été effectué.

## Recommandation
Valider d'abord les 31 tests de règles Firestore avec l'émulateur, puis effectuer un essai de migration sur un projet de préproduction avec une sauvegarde préalable.
