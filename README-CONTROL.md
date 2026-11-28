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
3. La configuration Web du projet `habatechnolgie` est déjà renseignée dans `control/index.html`.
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
- Après création, le titulaire doit changer son mot de passe; le contrôle applicatif de ce changement forcé sera ajouté dans une prochaine itération.


## Configuration du projet HABATECH déjà intégrée
- Firebase project ID: `habatechnolgie`
- Auth domain: `habatechnolgie.firebaseapp.com`
- Storage bucket: `habatechnolgie.firebasestorage.app`
- Le fichier `.firebaserc` cible ce projet pour les commandes Firebase CLI.
- La clé API Web est une configuration publique d'application; restreindre son usage dans Google Cloud aux domaines HABATECH et aux API Firebase nécessaires. Ne jamais publier une clé privée Admin SDK ou un fichier de compte de service.
- L'intégration de la configuration ne déploie pas les règles ni les Cloud Functions et ne crée pas le compte administrateur.
