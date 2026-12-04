# HABATECH V3.45 — Responsive grands écrans

## Changements
- Vitrine publique : largeur utile adaptée aux écrans 1440 px, Full HD, 2K et 4K.
- Portail CONTROL : grille latérale fluide, contenu principal flexible et cartes/tableaux sans débordement horizontal global.
- Ajustements typographiques et espacements progressifs sur les grands écrans.
- Conservation des points de rupture mobiles existants et ajout de garde-fous pour les formats intermédiaires.

## Contrôles effectués
- Vérification de la présence des deux entrées : `index.html` (vitrine) et `control/index.html` (application).
- Vérification de la présence des nouvelles règles CSS et de la fermeture des blocs `style`.
- Les tests visuels dans de vrais navigateurs et le déploiement en production restent à effectuer.

## Déploiement
Publier l'archive complète sur l'hébergement habituel. Ne pas remplacer les règles Firestore ni les données Firebase pour cette mise à jour CSS.
