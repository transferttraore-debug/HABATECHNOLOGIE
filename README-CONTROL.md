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


## Acces local de demonstration (V3.2 LOCAL)
- Identifiant : `admin@habatech.local`
- Mot de passe : `Admin2081@`
- L'acces local ouvre l'interface sans authentification Firebase.
- Ce mode est en consultation uniquement : les donnees cloud et les ecritures Firestore ne sont pas disponibles hors connexion.
- Pour les fonctions Firebase, utilisez le compte administrateur cloud habituel avec Internet.
- Ne deployez pas cet identifiant/mot de passe de demonstration sur un site public : il est integre au code cote navigateur.
- Pour tester depuis un dossier local, utilisez un serveur HTTP local (par exemple `python -m http.server`) puis ouvrez `http://localhost:8000/control/`.


## V3.3 — Module enrichi
- Le mode local conserve maintenant dans le navigateur les équipements, sites Starlink, applications, profils locaux, tickets et événements.
- Ajout local : création de caméras, antennes, applications, tickets et profils de démonstration.
- Gestion locale : modification et suppression des équipements/applications, suivi et suppression des tickets.
- Les données locales restent sur le navigateur/appareil utilisé. Elles ne sont pas automatiquement synchronisées vers Firebase.
- Le mode Firebase conserve ses opérations cloud ; les boutons Modifier/Supprimer sont disponibles pour les actifs lorsque les règles l'autorisent.
- Les profils créés en mode local sont des profils de démonstration, pas des comptes Firebase Authentication.


## V3.4 — Fonctionnalités de gestion ajoutées
- Facturation : création de factures en GNF, saisie des montants payés, calcul du solde et état de paiement.
- Planning : planification des interventions, site/client, technicien, date, priorité et état.
- Rapports : exports CSV des factures, interventions et tickets ; rapport imprimable pouvant être enregistré en PDF.
- Les modules sont disponibles en mode local (stockage navigateur) et en mode Firebase (collections `invoices` et `interventions`).
- Les règles Firestore ajoutées réservent ces deux collections aux administrateurs.
- Pour activer les nouveaux modules en cloud, publier le fichier `firestore.rules` mis à jour dans la console Firebase.
- Les factures et rapports sont des outils de suivi : aucun paiement en ligne, reçu fiscal certifié ou envoi SMS/WhatsApp automatique n'est intégré.


## V3.5 — Synchronisation locale vers Firebase
- Ajout d'un transfert manuel et unidirectionnel des caméras, sites Starlink, applications, tickets, factures et interventions du navigateur vers Firestore.
- Réservé à une session authentifiée avec un compte administrateur Firebase ; le compte local de démonstration ne peut pas lancer la synchronisation.
- Les documents déjà existants sont ignorés afin de ne pas écraser les données cloud. Les profils utilisateurs locaux et les événements locaux ne sont pas transférés.
- Les éléments sont importés avec l'UID de l'administrateur connecté pour satisfaire les règles Firestore. Les propriétaires locaux non reconnus sont marqués `local-unassigned` et doivent être réaffectés à un vrai compte client si nécessaire.
- Synchronisation manuelle appareil → Firebase uniquement ; aucun téléchargement cloud → appareil ni synchronisation automatique en arrière-plan.


## V3.6 — Supervision visuelle
Les listes Caméras et Starlink affichent maintenant des vignettes réalistes des équipements. Les visuels sont illustratifs ; les badges d’état et dates restent liés aux champs `status` et `lastSeen` réellement enregistrés. Aucun statut en ligne ni aucune métrique réseau n’est simulé.

### V3.9 — Rapports professionnels
- Centre de rapports modernisé et adapté aux écrans mobiles.
- Rapport A4 imprimable avec synthèse financière, taux d'encaissement, factures échues, interventions, tickets, répartitions par état et points de vigilance.
- Exports CSV des factures, interventions et tickets conservés.
- Pour obtenir un PDF : Rapports & analyses → Générer le rapport PDF → Enregistrer au format PDF dans la fenêtre d'impression.

## V3.10 — Connexion et enrôlement des équipements
- Le périmètre de supervision est désormais Starlink + caméras multi-marques ; les démonstrations MikroTik et Wi-Fi ont été retirées.
- Formulaire caméra : fabricant, modèle, numéro de série/QR, identifiant P2P/cloud, méthode ONVIF/RTSP/connecteur, IP/DNS, port et identifiant de passerelle.
- Formulaire Starlink : identifiant interne, numéro de série du kit, Terminal ID/UTID, méthode de supervision et identifiant de connecteur.
- Les règles Firestore autorisent les champs d'identification et de connexion non secrets.
- Aucun mot de passe d'équipement ou secret API n'est demandé ni enregistré dans Firestore.
- Cette version prépare l'enrôlement ; le connecteur distant et le service backend de télémétrie restent à déployer. Un équipement reste « À CONNECTER » jusqu'à réception d'une mesure réelle et authentifiée.
- Voir `NOTES-V3.10-CONNEXION-EQUIPEMENTS.txt` avant déploiement.

## Sites Web & hébergements (V3.11)
- Chaque site peut maintenant conserver son domaine, URL publique, hébergeur, formule, panneau de gestion, email et identifiant de connexion, renouvellement, coût, devise, DNS, expiration SSL, support et dépôt Git.
- Les mots de passe ne doivent jamais être saisis dans l'application ni dans Firestore. Utilisez un gestionnaire de mots de passe externe et renseignez uniquement sa référence dans « Référence du coffre ».
- Publiez le `firestore.rules` fourni avec cette version pour appliquer les champs autorisés et les validations.
- Cette fiche centralise les informations, mais ne se connecte pas encore aux API des hébergeurs et ne vérifie pas automatiquement les renouvellements.


V3.12 — Comptes associés Firebase, GitHub, Vercel et Netlify : voir NOTES-V3.12-COMPTES-PLATEFORMES.txt. Ne jamais saisir de secrets ou tokens dans Firestore.

## V3.24 — Statut Starlink simplifié

Affichage vert/rouge uniquement sur télémétrie authentifiée, avec gris « Non vérifié » ou « Signal absent » dans les autres cas. Voir `CONNECTEUR-STARLINK-STATUT-V3.24.md`. Cette version ne déploie pas encore les passerelles Starlink.
