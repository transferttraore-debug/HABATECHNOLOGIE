# HABATECH CONTROL V2.9 — rapport d'audit et de corrections

Date : 28 novembre 2026
Base examinée : archive HABATECH_CONTROL_MULTI_ACCES_V2-7-CARROUSEL-LARGE.zip

## Corrections intégrées

1. **Site public**
   - Carrousel d'accueil : défilement automatique retiré; commandes manuelles et gestes tactiles conservés.
   - Effet de frappe retiré; titre stable.
   - Canvas de particules maintenu désactivé et masqué.
   - Effets d'apparition/transitions du contenu neutralisés.
   - Formulaire de contact : suppression du faux message de succès temporisé. Les données sont désormais préparées dans un message WhatsApp vers le numéro HABATECH (+224 627 541 925). Le visiteur doit encore confirmer l'envoi dans WhatsApp; aucun envoi serveur n'est prétendu.

2. **Panneau de contrôle**
   - Comptes clients et techniciens ayant `mustChangePassword=true` sont dirigés vers un écran obligatoire de changement de mot de passe.
   - Après changement via Firebase Authentication, une fonction callable marque le profil comme mis à jour.
   - Le bouton de création de ticket est masqué aux techniciens, car les règles Firestore ne leur accordent pas ce droit.
   - Les autorisations restent contrôlées par les custom claims et les règles Firestore; le masquage UI n'est pas utilisé comme mécanisme de sécurité.

3. **Cloud Functions**
   - Validation de la taille et du format des champs d'entrée.
   - En cas d'échec partiel de création de compte, tentative de suppression du profil Firestore et du compte Authentication créés.
   - Ajout de `completeHabatechPasswordChange`, limité à l'utilisateur authentifié lui-même.

4. **Firestore et dépôt**
   - Règles plus strictes sur les champs obligatoires des caméras, sites Starlink et tickets.
   - Mise à jour/droits techniciens limités aux tickets affectés et à quelques champs.
   - Ajout d'exclusions Git pour fichiers `.env`, clés de comptes de service et dépendances.
   - Cache des assets Vercel ajusté : les fichiers actuels ne sont pas nommés par hash, donc `immutable` pendant un an était inadapté.

## Vérifications statiques exécutées

- Syntaxe JavaScript validée avec Node.js pour le site public, le panneau, les Cloud Functions et le script d'attribution admin.
- Aucun identifiant HTML dupliqué détecté dans `index.html` et `control/index.html`.
- Toutes les références locales `src` et `href` inspectées dans ces deux pages pointent vers des fichiers présents dans l'archive.
- Structure de l'archive conservée; les assets et GIF publicitaires sont conservés.

## Éléments non vérifiables sans le projet Firebase et ses identifiants

- Connexion réelle Firebase Authentication et autorisations de comptes.
- Déploiement et exécution des Cloud Functions.
- Exécution effective des règles Firestore dans l'émulateur ou le projet distant.
- Envoi WhatsApp après validation par le visiteur.
- Tests de navigateur sur appareils physiques.
- Mesures réelles Starlink et flux vidéo des caméras : ils nécessitent des passerelles/connecteurs dédiés non fournis dans cette archive.

## Actions obligatoires avant production

1. Renseigner les six valeurs de configuration Firebase dans `control/index.html`.
2. Déployer `firestore.rules` et les Cloud Functions depuis le projet Firebase correct.
3. Vérifier le plan de facturation requis pour Cloud Functions.
4. Configurer Firebase App Check. `enforceAppCheck` reste à `false` dans les fonctions pour éviter de bloquer l'application tant que le fournisseur App Check n'est pas configuré; l'activer ensuite.
5. Tester au minimum un compte admin, un client et un technicien : connexion, visibilité, lecture des données, création ticket client, affectation technicien et changement du mot de passe temporaire.
6. Ne jamais publier de clé de compte de service dans GitHub, le site web ou l'archive publique.

## Limite importante

Cette archive est une version corrigée du code source, pas un déploiement effectué sur GitHub, Vercel ou Firebase. Aucune clé, aucun secret et aucune donnée Firebase réelle n'ont été inventés ou ajoutés.
