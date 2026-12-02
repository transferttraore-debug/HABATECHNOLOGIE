> **Remplacé par `MODELE-DONNEES-STATUT.md` (V3.31).** Le contrat ci-dessous (champs sur `starlink_sites`) n'est plus lu par l'interface.

# Contrat du statut Starlink — V3.24

## But
Un seul indicateur par site : vert (en ligne), rouge (hors ligne confirmé), gris (non vérifié / signal absent).

## Données affichées
Le client HABATECH n'accepte le statut vert/rouge que si le document `starlink_sites/{siteId}` contient simultanément :

```json
{
  "status": "online",
  "telemetryVerified": true,
  "statusSource": "trusted_gateway",
  "lastHeartbeatAt": "Firestore Timestamp"
}
```

Pour un état hors ligne confirmé, `status` vaut `offline`. `lastHeartbeatAt` doit dater de moins de 180 secondes. Si le heartbeat est absent ou trop ancien, l'interface affiche gris « SIGNAL ABSENT », pas rouge : une perte de communication avec la passerelle ne prouve pas que l'antenne est hors ligne.

## Sécurité et limites
- Ces champs doivent être écrits exclusivement par un backend de confiance (Firebase Cloud Functions / serveur utilisant Admin SDK), après authentification de la passerelle ou validation de l'API autorisée.
- Ne jamais faire confiance à un champ `online` envoyé directement par un navigateur ou un formulaire.
- Aucun mot de passe Starlink, token ou secret ne doit être stocké dans le document Firestore.
- V3.24 ne déploie pas le connecteur et ne rend pas Hôtel Manden en ligne automatiquement. Le statut reste gris jusqu'au déploiement et à la première télémétrie validée.
