# HABATECH CONTROL — Préparation Starlink multi-comptes (V3.23)

## Ce que cette version prépare
- Chaque site Starlink possède son propre libellé de compte et son e-mail d'identification.
- Chaque site choisit indépendamment son mode d'accès : passerelle locale sécurisée, API officielle ou identification seulement.
- `credentialVaultRef` ne contient qu'une référence vers un coffre de secrets ; aucun mot de passe, jeton ou secret n'est stocké dans Firestore.
- Les données de télémétrie et l'état opérationnel restent « À connecter » tant qu'une source authentifiée n'a pas transmis de mesures réelles.

## Pour chacun des quatre comptes
1. Confirmer que l'antenne/Terminal ID est visible dans le compte Starlink du client.
2. Si le client dispose de l'accès API éligible, créer un service account dans CE compte Starlink, puis conserver ses secrets dans un coffre sécurisé. Starlink indique que l'accès API est destiné aux revendeurs autorisés et aux clients Enterprise ou grands comptes Business ; la Telemetry API est réservée aux Premium Business et Enterprise.
3. Sinon, installer un agent sur un appareil toujours allumé du réseau local de cette antenne. L'API locale officielle documentée utilise gRPC : antenne `192.168.100.1:9200`, routeur Starlink généralement `192.168.1.1:9000`. L'agent doit transmettre les mesures vers HABATECH par une connexion sortante HTTPS authentifiée.
4. Attribuer un identifiant de passerelle unique à chaque site et vérifier l'identité de la passerelle avant d'accepter ses mesures.
5. Ne jamais ouvrir les ports gRPC Starlink directement sur Internet et ne jamais saisir le mot de passe Starlink dans le formulaire HABATECH.

## Limite de cette version
V3.23 prépare le registre multi-comptes et les champs de configuration. Elle ne crée pas les service accounts Starlink, ne déploie pas les agents sur les quatre réseaux et ne reçoit pas encore de télémétrie réelle. Ces opérations exigent les autorisations de chaque client, les secrets conservés côté serveur/coffre et le déploiement des passerelles.

## Références officielles / techniques
- Starlink — configuration et authentification API : https://starlink.com/al/support/article/c3be63c6-a7a3-c054-cbb3-2602fac52ccb
- Starlink — Telemetry API et éligibilité : https://starlink.com/en-bq/support/article/90109cc2-c7ec-31ff-d160-0a87f16ef759
- API locale officielle Starlink : https://github.com/SpaceExplorationTechnologies/enterprise-api/tree/master/device-api
