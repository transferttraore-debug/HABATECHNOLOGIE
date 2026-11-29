# HABATECH CONTROL V3.2 — sans Cloud Functions

Plus de plan Blaze, de clé de service, de Node ni de ligne de commande : tout se fait dans la console Firebase.
Les rôles sont stockés dans Firestore (collections `admins` et `users`) au lieu de custom claims.

## Installation (une seule fois, environ 10 minutes)
1. Console Firebase > **Authentication** > Méthode de connexion : activer **E-mail/Mot de passe**.
2. **Firestore Database** : créer la base si ce n'est pas fait.
3. Firestore > onglet **Règles** : coller tout le contenu de `firestore.rules`, puis **Publier**.
4. Authentication > Utilisateurs > **Ajouter un utilisateur** : votre e-mail et mot de passe. Copier son **UID**.
5. Firestore > **Démarrer une collection** : ID `admins`, ID du document = **votre UID**, un champ `name` (texte) = votre nom.
6. Ouvrir `/control/` et vous connecter : vous êtes administrateur.

## Créer un client ou un technicien
Utilisateurs & clients > Ajouter un profil : nom, e-mail, rôle, mot de passe initial (8 caractères minimum). Le compte et le profil sont créés directement depuis votre navigateur. Au premier accès, le titulaire doit choisir son mot de passe personnel.
Transmettez le mot de passe initial par un canal sûr.

## Utilisation
- Admin : équipements, applications, tickets (bouton « Gérer » pour affecter un technicien), utilisateurs, journal.
- Client : ses équipements et ses tickets seulement.
- Technicien : les équipements et tickets qui lui sont affectés (état et résolution modifiables).

## Limites assumées de cette version
- Le changement du mot de passe initial est demandé par l'interface mais n'est pas imposé par le serveur.
- Pour suspendre un compte : Firestore > `users/{uid}` > champ `status` = `Suspendu` (ses données deviennent inaccessibles). Pour le supprimer définitivement, supprimez aussi l'utilisateur dans Authentication.
- Un administrateur supplémentaire s'ajoute à la main : créer le compte dans Authentication, puis un document `admins/{uid}` dans Firestore.
- L'accès aux règles repose sur 1 à 3 lectures Firestore supplémentaires par requête (rôle); sans impact notable à petite échelle.
- Dans Google Cloud, restreignez la clé API Web à votre domaine Vercel.

## Tests des règles (facultatif)
`cd tests && npm install && npm test` (Java requis). Vérifie admin, client A/B, technicien, compte suspendu et compte sans profil.
