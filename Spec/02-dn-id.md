# 02 : dn-id, le service d'identité

`dn-id` est l'autorité métier de l'identité DN. Il porte l'assurance, les statuts, leur juridiction et leur validité, les photographies électorales, les pseudonymes et les décisions d'enrôlement. L'IAM technique reste en arbitrage sous P-S015 : hypothèse Keycloak retenue, spike en cours.

## Modèle conceptuel ratifié

Le statut politique ne se réduit pas à un niveau numérique (S012).

```text
Principal
  principal_type: HUMAN | DECLARED_AI | SERVICE
  assurance_level: 0..n
  resident_of: [JurisdictionStatus]
  citizen_of:  [JurisdictionStatus]
  member_of:   [MembershipStatus]
  credentials: [CivicCredential]
  authenticators: [Authenticator]
```

```text
JurisdictionStatus
  jurisdiction_id
  valid_from
  valid_until
  status: PENDING | VALID | SUSPENDED | REVOKED | EXPIRED
  decision_id

MembershipStatus
  organization_id
  jurisdiction_id: optionnel
  valid_from
  valid_until
  status: PENDING | VALID | SUSPENDED | REVOKED | EXPIRED
  decision_id
```

- `HUMAN` désigne une personne dont le niveau d'assurance et les statuts sont établis séparément.
- `DECLARED_AI` désigne une IA avec opérateur, modèle, version et délégation. Elle ne peut ni soutenir, ni voter, ni entrer dans un pool civique, ni signer une décision humaine (S020).
- `SERVICE` désigne un principal technique à permissions fermées. Il n'hérite d'aucun droit humain.
- `assurance_level` mesure la force de l'enrôlement et de l'authentification. Il ne confère seul aucun statut politique.
- `resident_of`, `citizen_of` et `member_of` sont multivalués, juridictionnels et bornés dans le temps.
- `Membre votant du projet` est une appartenance à l'organisation avant D108. Le statut de Citoyen suit le référentiel et l'enrôlement prévus par D108 (S019, D117).

`dn:level` subsiste seulement comme claim dérivé de compatibilité. Sa dérivation est documentée et testée à partir de l'assurance et des statuts valides. Aucune règle d'autorisation constitutionnelle ne s'appuie uniquement sur ce claim.

## Credentials et décisions d'enrôlement

Un `CivicCredential` atteste un fait vérifié, référence sa juridiction, sa période de validité, sa décision d'émission et son statut révocable. Le format interne du MVP reste derrière un port stable afin de ne pas figer un schéma de credential de phase 2.

Le workflow d'enrôlement du MVP est humain :

```text
SUBMITTED -> UNDER_REVIEW -> ACCEPTED | REJECTED
REJECTED -> APPEALED -> ACCEPTED | CONFIRMED_REJECTED
ACCEPTED -> VALID -> SUSPENDED | REVOKED | EXPIRED
```

Chaque décision est signée, motivée et datée. Les rejets et cas ambigus reçoivent une seconde revue. Le recours reste ouvert selon une durée publiée. La preuve documentaire établit une identité et une juridiction ; elle ne prouve pas à elle seule une citoyenneté.

L'unicité humaine repose sur l'enrôlement audité, les contrôles de doublons et le recours. Aucun compteur ou circuit ne transforme cette sincérité en fait cryptographiquement prouvé.

## Photographies électorales et overlays

Chaque action politique référence une `EligibilitySnapshot` propre à une juridiction, une action et une version de politique.

```text
EligibilitySnapshot
  snapshot_id
  jurisdiction_id
  action_type
  policy_version_id
  valid_at
  member_count
  canonical_root
  signed_by
  contested_until
```

La photographie est immuable après clôture des recours. Elle ne devient pas un claim OIDC mutable envoyé à tous les services. Une personne incluse reçoit une preuve de sa propre inclusion. Une omission alléguée reçoit une décision signée et contestable.

Un `CredentialStatusOverlay` signé, motivé et daté distingue compromission d'authenticator, perte juridique de statut, décès et suspension provisoire. La politique du processus précise si l'action exige à la fois présence dans la photographie et credential courant valide. L'IAM ne réécrit jamais silencieusement une photographie historique.

## Planchers non abaissables

| Action | Minimum constitutionnel |
|---|---|
| Lire un contenu public | Aucun compte |
| Commenter dans un espace informel | Configurable |
| Contribuer comme humain à une délibération officielle | `HUMAN`, résidence valide et assurance humaine vérifiée équivalente au niveau 1, sauf règle plus stricte |
| Proposer ou soutenir un RIC ou un recours | Citoyen valide dans la photographie applicable |
| Voter | Citoyen valide dans la photographie applicable |
| Entrer dans un pool de tirage civique | Citoyen valide ; volontariat ou qualification selon le rôle |
| Gouvernance du projet avant D108 | Membre votant du projet dans la photographie applicable |
| Intervention IA déclarée | Politique dédiée ; jamais comptée comme contribution humaine vérifiée et aucun droit politique humain |

Un espace peut ajouter des exigences au plancher constitutionnel. Seuls le processus constitutionnel et une release auditée du Code modifient ces invariants.

## Authentification, récupération et disponibilité

- Le niveau 2 exige au moins une passkey enregistrée et vérifiée. Les parcours d'accessibilité sont testés sans abaisser la résistance au phishing exigée par S016.
- Les actions politiques exigent une authentification récente conforme à la politique épinglée.
- Une récupération technique ne réactive jamais immédiatement les droits politiques. Elle produit `POLITICAL_ACTIONS_FROZEN`, notifie les canaux existants et conserve l'historique.
- La levée du gel exige un ré-enrôlement fort, une décision signée et la fermeture du délai de contestation défini par la politique.
- La perte d'une graine de pseudonymat peut rendre les pseudonymes irrécupérables. Les statuts civiques se réattestent séparément.
- Pendant une panne d'IdP, aucune dérogation faible n'est créée. Le scrutin suit la règle publique de suspension, prolongation ou annulation fixée avant son ouverture.

## OIDC et pseudonymes

`dn-id` fournit le contrat OIDC aux applications. Le flux normal utilise authorization code, PKCE S256, `state`, `nonce`, validation de l'émetteur, du client, des redirections, des expirations et du lien entre ID Token et UserInfo.

Depuis `node-oidc-provider` 9.4.1, le comportement pairwise n'est pas présumé. L'adaptateur `dn-id` fournit explicitement la fonction `pairwiseIdentifier` :

```ts
pairwiseIdentifier(ctx, accountId, client): Promise<string>
```

Cette fonction appelle le service métier de pseudonymes de `dn-id`. Sa construction, sa séparation de domaine, sa gestion des collisions et ses vecteurs sont arrêtés après le spike IAM. Les tests prouvent qu'un identifiant n'est pas corrélable entre clients. Pour Belenios, P-S011 doit en plus démontrer un alias opaque propre au scrutin, stable pendant ce scrutin et différent entre deux scrutins. P-S011 est une hypothèse retenue, spike en cours.

Claims minimaux :

- `sub` pairwise fourni par la fonction ci-dessus ;
- `dn:principal_type` ;
- `dn:assurance_level` ;
- `dn:level`, dérivé de compatibilité ;
- références minimales de statut nécessaires à l'action, jamais une photographie électorale complète.

Aucun email réel n'est transmis à Belenios. Un éventuel email synthétique propre au scrutin n'est qu'un repli temporaire du spike, à date d'expiration ; il ne corrige pas à lui seul le contrat OIDC.

## EUDI par adaptateur remplaçable

L'intégration EUDI suit S023. Un port interne stable isole OpenID4VCI et OpenID4VP du modèle métier. Les implémentations de référence Kotlin et Swift servent d'oracles d'interopérabilité en test. La pile TypeScript de l'OpenWallet Foundation reste expérimentale derrière l'adaptateur. Aucune API pré-1.0, ni aucun format BBS ou BBS#, ne devient une frontière durable.

## Pseudonymat cryptographique et Semaphore

La cible conserve une graine secrète côté titulaire et des pseudonymes dérivés par contexte, prouvés valides sans identifiant global. Le choix de primitive reste remplaçable.

La signature DUDH par Semaphore est conditionnelle et hors chemin critique (S018). Elle n'est livrée que si la version est gelée, les circuits et artefacts sont auto-hébergés et vérifiés par hash, aucun téléchargement n'a lieu à l'exécution, un mainteneur et un budget existent et l'audit accepté couvre la version retenue.

Le signal lie obligatoirement `dudh_canonical_hash`, le hash canonique d'une version précise du texte. La procédure de canonicalisation, le hash attendu et ses vecteurs de test sont publiés avant ouverture. Des signatures de versions différentes ne sont jamais agrégées. La preuve porte sur l'appartenance au groupe, l'unicité par scope et nullifier et l'anonymat au sein du groupe sous les hypothèses du circuit. La sincérité de l'effectif repose sur l'audit de l'enrôlement.

## Matrice de données

| Donnée | Détenteur | Durée et règle |
|---|---|---|
| Courriel et authenticator | IAM ou `dn-id` selon P-S015 | Vie du compte ; journaux de sécurité bornés par la DPIA |
| Pièces d'identité | `dn-id`, transit et revue chiffrés | 30 jours maximum après décision, sauf conservation plus courte ou gel motivé pour un recours selon la politique publiée |
| Décision d'enrôlement, assurance, statut, juridiction et validité | `dn-id` | Vie du credential et archive probatoire selon durée légale documentée |
| Donnée de dédoublonnage minimisée | `dn-id` | Durée strictement nécessaire à l'unicité et aux recours, fixée dans la DPIA |
| Photographie électorale, racine et preuve individuelle | `dn-id`, puis service du processus | Processus, contestation et archive minimisée selon politique |
| Overlay de statut | `dn-id` et service autorisé | Jusqu'à clôture du processus et de ses recours, puis archive motivée selon politique |
| Graine de pseudonymat | Client uniquement | Jusqu'à rotation ou perte par le titulaire |
| Pseudonyme pairwise ou alias de scrutin | Application destinataire ; table de correspondance côté `dn-id` au MVP | Durée du compte applicatif ou du scrutin ; purge testée pour le mapping Belenios |
| Alias, credential et bulletin chiffré | Belenios | Durée privée jusqu'à la fin de contestation puis purge démontrée ; archive publique minimisée selon politique |
| Texte et métadonnées de participation | `dn-agora`, parfois fournisseur IA | Durée par finalité, modération, contestation et contrat ; données d'opinion qualifiées dans la DPIA |

Les données personnelles sont donc réparties entre plusieurs détenteurs. La cartographie complète et les bases légales sont définies dans 01 et validées par la DPIA avant toute identité réelle.
