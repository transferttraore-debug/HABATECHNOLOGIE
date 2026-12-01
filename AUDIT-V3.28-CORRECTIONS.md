# Audit et corrections V3.28

## Corrections
- Menu latéral : pied de menu replacé dans le flux flex. Il ne recouvre plus les dernières rubriques et défile avec le menu, sur ordinateur comme sur mobile.
- Starlink : l'état manuel « Non vérifié » est désormais explicitement affiché comme manuel et en gris.
- Journal Firestore : autorisation du champ `targetId` dans la liste blanche des événements, utilisé par la journalisation des changements d'état Starlink.

## Vérifications
- Contrôle de l'intégrité de l'archive ZIP.
- Vérification syntaxique des scripts JavaScript embarqués.
- Les règles Firestore ont été relues et ajustées ; leur déploiement sur le projet Firebase reste à effectuer séparément.
- Les tests avec émulateur Firestore et les tests de bout en bout sur le site Vercel n'ont pas été exécutés dans cet environnement.
