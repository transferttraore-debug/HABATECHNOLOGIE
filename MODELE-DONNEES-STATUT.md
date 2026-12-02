# Modèle de données du statut — V3.31 (contrat pour le backend de la phase 2)

## Principe
L'interface lit l'état mesuré dans `device_status`. Elle ignore tout champ d'état porté par `cameras` ou `starlink_sites`. Seul un processus utilisant l'**Admin SDK** (Cloud Function) écrit les champs de mesure ; les règles Firestore l'interdisent à tout client, y compris l'administrateur.

## `device_status/{kind}_{assetId}`
`kind` = `starlink` ou `camera` ; `assetId` = identifiant du document d'équipement. Exemple : `starlink_Ab12Cd34...`.

| Champ | Écrit par | Description |
|---|---|---|
| `assetType` | admin (souche) | `starlink` ou `camera` |
| `ownerUid` | admin (souche) | Copie du propriétaire ; sert au filtrage des lectures client |
| `assignedTo` | admin (souche) | Copie du technicien affecté (facultatif) |
| `accessUpdatedAt` | admin (souche) | Horodatage serveur du dernier changement de routage |
| `reportedState` | **serveur** | `online`, `offline` ou `degraded` |
| `source` | **serveur** | `trusted_gateway` ou `starlink_api` (toute autre valeur est ignorée par l'interface) |
| `gatewayId` | **serveur** | Passerelle ayant émis la mesure |
| `receivedAt` | **serveur** | Horodatage serveur de réception ; **fait foi** pour la fraîcheur |
| `observedAt` | **serveur** | Heure de l'appareil (informatif) |
| `seq` | **serveur** | Compteur croissant (anti-rejeu) |
| `agentVersion` | **serveur** | Version de l'agent |
| `stateChangedAt` | **serveur** | Dernier changement de `reportedState` |
| `metrics` | **serveur** | `{ latencyMs, downMbps, upMbps, obstructionPct, uptimeS, alerts[] }` |

Le serveur écrit en `merge` et ne modifie jamais `ownerUid` / `assignedTo` : il les lit sur la souche.

### Règle d'affichage appliquée par l'interface
1. `reportedState` valide, `source` reconnue et `receivedAt` de moins de 180 s : vert (`online`), rouge (`offline`) ou orange (`degraded`).
2. Mesure valide mais plus ancienne : déclaration manuelle non expirée si elle existe, sinon gris « SIGNAL ABSENT ».
3. Aucune mesure : déclaration manuelle non expirée, sinon gris « NON VÉRIFIÉ » (« À CONNECTER » pour les caméras).

Fréquence d'écriture recommandée : une mesure toutes les 60 s au plus et à chaque changement d'état, afin de rester sous le seuil de 180 s avec marge.

## `{cameras|starlink_sites}/{id}/private/config` (admin seulement)
- Starlink : `starlinkAccountName`, `starlinkAccountEmail`, `accessMode`, `connectionMethod`, `credentialVaultRef`, `gatewayId`.
- Caméra : `connectionMethod`, `connectionHost`, `connectionPort`, `cloudDeviceId`, `gatewayId`.
- Aucun mot de passe, jeton ou clé : uniquement des références.

## `gateways/{gatewayId}` (lecture admin, écriture serveur)
`label`, `siteIds[]`, `uplinkModel` (`starlink_only` ou `has_backup`), `createdAt`, `revokedAt`, `lastSeenAt`, `agentVersion`.

## `gateway_secrets/{gatewayId}` (aucun accès client)
`keyHash`, `createdAt`, `rotatedAt`. La clé en clair n'est jamais stockée.

## Migration automatique
À la première connexion administrateur de la session, l'interface : déplace les champs internes vers `private/config`, supprime les anciens champs d'état (`telemetryVerified`, `statusSource`, `lastHeartbeatAt`, `statusUpdatedAt`, `statusUpdatedBy`) et crée la souche `device_status` de chaque équipement. Une entrée est ajoutée au journal. Les règles exigent ce nettoyage avant toute autre modification d'un ancien document.
