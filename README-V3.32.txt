HABATECH CONTROL — V3.32 (correctifs de fiabilisation Phase 1)

Base : HABATECH_CONTROL_V3_31_PHASE1.zip

CORRECTIONS APPLIQUEES
1. Migration V3.31 : migrationDone n'est plus positionné avant les opérations Firestore.
   Le marqueur de fin n'est activé qu'après la réussite du parcours complet.
2. Reprise après échec : une erreur pendant la migration ne bloque plus définitivement
   les tentatives suivantes. Les lots restent atomiques par équipement ; les équipements
   déjà migrés sont ignorés lors d'une nouvelle tentative lorsqu'ils sont conformes.
3. Concurrence : les appels simultanés à migrateAssets partagent la même promesse afin
   d'éviter le lancement de migrations concurrentes dans la même page.
4. Chargement privé : l'ordre est corrigé. La migration s'exécute avant loadPrivateMap,
   puis les configurations privées sont relues et fusionnées immédiatement dans les lignes.
5. Résilience UI : une erreur de lecture des configurations privées est journalisée et
   ne bloque pas le chargement des données publiques du tableau de bord.

VALIDATIONS EFFECTUEES
- Analyse syntaxique Node.js des scripts JavaScript inline de index.html et control/index.html : OK.
- Contrôle de présence des fichiers de règles, configuration Firebase et suite de tests : OK.
- Les tests automatisés Firestore n'ont PAS été exécutés : Firebase CLI et dépendances
  de test absents de l'environnement au moment de la validation.
- Aucun déploiement Firebase/Vercel n'a été effectué.

LIMITES NON TRAITEES DANS CETTE PHASE
- La collecte réelle des heartbeats (Cloud Functions / passerelle) reste à développer.
- Les intégrations API Starlink et caméras ne sont pas activées par ces correctifs.
- Le plafond de 500 documents de l'écouteur device_status reste à traiter dans une
  évolution dédiée avec pagination/écouteurs ciblés.

SECURITE ET SAUVEGARDE
- Les règles Firestore V3.31 et les données/configurations Firebase ne sont pas modifiées.
- L'archive V3.31 d'origine reste intacte ; cette version est une copie de travail corrigée.
- Ne pas déployer en production avant exécution des tests Firestore dans un environnement
  avec Firebase CLI et validation sur le projet de préproduction.
