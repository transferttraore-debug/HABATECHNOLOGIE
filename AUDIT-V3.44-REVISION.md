# Audit de révision — HABATECH CONTROL V3.44 VITRINE PUBLIQUE

Date : 2026-12-04

## Résultat
L'archive ZIP est lisible et son contrôle d'intégrité ne signale pas d'erreur. Elle contient bien `index.html`, `control/index.html` et `firebase.json`.

## Vérifications statiques
1. `firebase.json` publie le dossier racine (`public: "."`).
2. `index.html` est présent à la racine et n'est pas ignoré par la configuration Firebase : il constitue donc la page d'accueil publique attendue.
3. `control/index.html` est présent et contient le flux de connexion Firebase Email/Mot de passe ainsi qu'un observateur d'état d'authentification.
4. Aucune redirection de la racine vers `/control/` n'est configurée dans `firebase.json`.
5. Le fichier `CORRECTION-V3.44-SUPPRESSION-VITRINE.md` de la livraison précédente décrivait à tort la suppression de la vitrine. Il a été corrigé dans cette révision.
6. Aucun `vercel.json` n'est présent : aucune règle Vercel dédiée n'a pu être auditée.

## Réserve
Audit statique de l'archive uniquement. Aucun accès au projet Firebase distant, aucun déploiement et aucun test navigateur sur le domaine en production n'ont été effectués.

## Tests à effectuer après déploiement
- Ouvrir le domaine racine en navigation privée : la vitrine doit apparaître.
- Ouvrir `/control/` : le portail de gestion doit apparaître.
- Vérifier qu'un utilisateur non connecté reste sur l'écran de connexion.
- Tester la connexion avec un compte Firebase autorisé.
