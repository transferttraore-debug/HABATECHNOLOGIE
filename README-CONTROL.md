# HABATECH CONTROL — V2 Gestion des comptes multi-accès

## Nouveautés
- Création des comptes clients et techniciens depuis le panneau administrateur.
- Création Auth sécurisée via Firebase Cloud Function callable et Firebase Admin SDK.
- Attribution serveur du custom claim `role: client` ou `role: technician`.
- Création automatique du profil Firestore `users/{uid}`.
- Journalisation de la création de compte dans `events`.
- Affectation facultative d'un UID technicien aux équipements caméra et Starlink.
- Profils lisibles par leur propriétaire et par l'administrateur; écriture des profils interdite depuis le navigateur.

## Prérequis Firebase
1. Créer un projet Firebase et activer Authentication > Email/Password.
2. Créer la base Firestore.
3. Renseigner la configuration web dans `control/index.html`.
4. Installer Firebase CLI et se connecter: `npm install -g firebase-tools` puis `firebase login`.
5. Associer le projet: `firebase use --add`.
6. Déployer les règles et fonctions: `firebase deploy --only firestore:rules,functions`.

**Facturation :** le déploiement de Cloud Functions nécessite généralement le plan Firebase/Google Cloud Blaze (facturation à l'usage et compte de facturation associé). Vérifier les conditions et quotas Google avant activation. Les règles Firestore seules ne créent pas de comptes Authentication.

## Créer le premier administrateur
1. Créer manuellement le compte administrateur dans Firebase Authentication (email/mot de passe).
2. Télécharger une clé de compte de service depuis les paramètres du projet Firebase > Comptes de service. Garder ce fichier uniquement sur un ordinateur de confiance; ne jamais le placer dans le site ou dans GitHub.
3. Installer les dépendances dans `functions`: `cd functions && npm install`.
4. Depuis la racine du projet, exécuter (adapter le chemin de la clé):
   `GOOGLE_APPLICATION_CREDENTIALS="./service-account.json" node scripts/set-admin-claim.js admin@votre-domaine.com`
5. Se déconnecter puis se reconnecter dans HABATECH CONTROL.

## Créer un client ou un technicien
Dans Utilisateurs & clients > Ajouter un profil, saisir le nom, l'email, le téléphone, le rôle et un mot de passe initial de 8 caractères minimum. Le compte Auth et le profil Firestore sont créés par la fonction. Transmettre le mot de passe initial au titulaire par un canal sûr; prévoir son changement immédiat. Ne pas le transmettre dans un ticket ou un journal public.

## Affecter un équipement
Dans le formulaire caméra ou Starlink, renseigner `UID Firebase du client propriétaire`. Pour une intervention technicien, renseigner également `UID du technicien affecté`. Ces UID sont visibles dans le répertoire des comptes.

## Important
- La fonction de création de comptes ne permet pas de créer un nouvel administrateur depuis l'interface. L'élévation admin est réservée à la procédure locale Admin SDK.
- `enforceAppCheck` est initialement désactivé pour faciliter le premier déploiement. Activer et configurer Firebase App Check avant une mise en production publique.
- Les flux RTSP, les identifiants caméra et les secrets Starlink ne doivent jamais être exposés dans le navigateur.
- Les mots de passe temporaires ne sont pas envoyés automatiquement par email/SMS dans cette version.
- Après création, le titulaire est redirigé vers un écran obligatoire de changement du mot de passe temporaire. Le profil Firestore est ensuite marqué comme mis à jour par une fonction serveur.


## V2.9 — corrections de l'audit
- Formulaire public : transfert préparé vers WhatsApp HABATECH (+224 627 541 925). Le client doit confirmer l'envoi dans WhatsApp; le site ne prétend plus qu'un message a été envoyé sans transmission.
- Carrousel d'accueil : défilement automatique supprimé; navigation manuelle conservée.
- Effets de frappe, particules et animations d'apparition neutralisés dans la page publique.
- Panneau : changement obligatoire du mot de passe temporaire pour les comptes clients et techniciens.
- Fonction de création de compte : suppression compensatoire du profil Firestore et du compte Auth en cas d'échec partiel.
- Règles Firestore : validation renforcée des champs de création de caméra, Starlink et tickets; droits par rôle conservés.
- Fichiers sensibles de compte de service exclus de Git.
- Cache Vercel des assets ajusté car les noms de fichiers ne sont pas versionnés par hash.

## À terminer avant mise en production
- Renseigner les six paramètres Firebase web dans `control/index.html`.
- Déployer les règles et les Cloud Functions sur le projet réel.
- Configurer App Check et seulement ensuite activer `enforceAppCheck: true` dans les fonctions.
- Tester avec de vrais comptes administrateur, client et technicien; les tests statiques ne remplacent pas ces essais.
- Les états des caméras/Starlink restent « À connecter » jusqu'à l'installation de passerelles réelles; aucun flux vidéo ni télémétrie Starlink n'est simulé.
