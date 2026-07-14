# Proposition indépendante de convergence — juillet 2026

**Date :** 14 juillet 2026  
**Statut :** proposition non normative, soumise à arbitrage  
**Portée :** modifications à apporter au corpus `Final/`, aux décisions, à `Spec/` et au chemin de construction  
**Relation avec les autres travaux :** `REVISION-2026-07.md` a été consulté, mais le présent document est une révision indépendante. Il ne le complète pas ligne à ligne et corrige plusieurs de ses affirmations lorsque les sources primaires ne les établissent pas.

## Résumé exécutif

La direction générale de la spécification reste défendable : trois produits séparés, identité commune, Belenios plutôt qu'une cryptographie électorale maison, IA hors de la chaîne de décision, paiement hors du MVP et limites explicitement reconnues. Elle n'est toutefois **pas prête pour le code produit**.

Quatre corrections conditionnent la v0 :

1. Le modèle de confidentialité de Belenios est faux dans `Spec/01` et `Spec/05`. Belenios conserve le lien `login OIDC -> credential -> bulletin chiffré`. Le rôle de l'autorité de credentials est l'éligibilité et l'anti-bourrage, pas une troisième serrure nécessaire au secret.
2. Le client OIDC de Belenios 3.3 est incompatible avec le contrat prévu pour `dn-id` : email demandé et préféré, absence de PKCE et de nonce, claims DN ignorés. L'intégration doit être démontrée et corrigée avant de figer l'IAM.
3. L'architecture technique ne représente pas le coeur du modèle : la démocratie hybride. Elle sait organiser un débat puis un vote direct, mais pas tirer les représentants, gérer leurs mandats, instruire une décision, ouvrir une période probatoire ni déclencher automatiquement un recours citoyen.
4. Les droits politiques ne sont pas des invariants : la configuration d'un espace peut aujourd'hui abaisser le niveau requis. Il faut séparer assurance d'identité, résidence, citoyenneté, juridiction et photographie électorale, puis imposer des planchers constitutionnels non abaissables.

La recommandation est donc : **autoriser immédiatement des spikes jetables M0, mais suspendre le développement du produit jusqu'à la ratification des décisions proposées et aux résultats des spikes Belenios/IAM/transparence**. Semaphore, EUDI et Taler ne doivent pas bloquer ce noyau.

## 0. Méthode et niveaux de certitude

Le document emploie quatre statuts :

- **Confirmé** : affirmation vérifiée dans une source primaire ouverte ou dans le corpus local.
- **Réfuté** : affirmation contredite par une source primaire.
- **Non établi** : information plausible mais non démontrée par les sources primaires examinées.
- **Décision proposée** : choix d'architecture ou de doctrine ; ce n'est pas un fait.

Les notes de `Spec/recherche/` restent des instantanés datés. Elles ne doivent pas être réécrites silencieusement : les corrections iront dans un errata daté et dans une nouvelle version du chemin de construction.

Les principes fonctionnels utilisés comme critères sont la souveraineté des Citoyens et la démocratie hybride ([2.2](<../Final/02. Les principes fondamentaux/2.2. La démocratie hybride.md>)), le tirage au sort et la rotation ([3.2](<../Final/03. Les Citoyens/3.2. La représentation.md>)), le vote et le recours ([3.3](<../Final/03. Les Citoyens/3.3. Le vote.md>)), le RIC ([3.4](<../Final/03. Les Citoyens/3.4. Le RIC.md>)), ainsi que D074, D105, D106, D108 et D112 ([décisions doctrinales](../DECISIONS.md)).

## 1. Arbitrage factuel qui commande la révision

### 1.1 Belenios : données détenues et secret réel

**Confirmé.** Dans le tag 3.3.0, Belenios persiste un `Extended_record` reliant le login authentifié au credential et un `Credential_mapping` reliant le credential au hash du bulletin. Sa propre classification décrit cette base interne comme permettant d'établir un lien entre un votant et son bulletin chiffré, et la classe « Very sensitive » ([code 3.3.0](https://gitlab.inria.fr/belenios/belenios/-/blob/3.3.0/src/web/server/common/web_persist.ml#L467-578), [classification officielle](https://www.belenios.org/data-Belenios-en.pdf)).

La garantie doit être écrite selon deux configurations différentes :

| Configuration | Ce que Belenios peut relier seul | Corrélation civile | Accès au choix en clair |
|---|---|---|---|
| Belenios 3.3 actuel avec email réel | Email, credential et bulletin chiffré | Directe par l'email | Exige en plus la compromission du quorum de trustees ou de la cryptographie |
| Cible DN avec `sub` pairwise opaque | Handle propre au client, credential et bulletin chiffré | Exige la corrélation avec `dn-id` | Exige encore le quorum de trustees ou la cryptographie |

**Réfuté.** Relier un bulletin à son votant n'exige pas nécessairement de compromettre `dn-id`, `agora-credauth` et les trustees. `agora-credauth` n'est pas dans le verrou de confidentialité. Les trustees protègent le contenu, pas l'association conservée par le serveur.

**Décision proposée.** Aucun email réel n'est envoyé à Belenios. `dn-id` et Belenios sont exploités par des équipes, comptes, secrets et machines administratives distincts lors d'un scrutin réel. La suppression des mappings privés après la période de contestation devient une exigence de rétention à démontrer au spike ; elle n'est pas présumée disponible aujourd'hui.

### 1.2 Belenios : contrat OIDC incompatible

**Confirmé.** Le client OIDC 3.3 demande `openid profile email`, choisit l'email avant `sub`, et n'implémente ni PKCE, ni nonce, ni `code_verifier` ([code OIDC 3.3.0](https://gitlab.inria.fr/belenios/belenios/-/blob/3.3.0/src/web/server/common/web_auth_oidc.ml)). Le `pairwiseIdentifier` par défaut a par ailleurs été retiré de `node-oidc-provider` 9.4.1 ; un déploiement qui le veut doit fournir sa propre fonction ([changelog officiel](https://github.com/panva/node-oidc-provider/blob/main/CHANGELOG.md)).

L'ordre de traitement proposé est :

1. patch amont chez VCAST : PKCE S256, nonce, préférence configurable pour `sub`, suppression de la dépendance à l'email et validation explicite du contrat ;
2. si le patch tarde, dérogation temporaire documentée pour ce client confidentiel, après revue de composition ;
3. en dernier recours et avec date d'expiration, email synthétique `<sub-pairwise>@vote.invalid` ; jamais l'adresse réelle.

Le pré-provisionnement de la liste avec les `sub` pairwise est une hypothèse plausible, pas encore une intégration démontrée. Il fait partie du spike.

### 1.3 Belenios : propriétés du vote et domaine d'emploi

**Confirmé.** Belenios ne fournit pas de propriété cast-as-intended et ne possède pas un bulletin board cohérent par construction. Un serveur malveillant peut présenter des vues différentes ; la documentation demande des auditeurs actifs ([caveats officiels, avril 2025](https://www.belenios.org/caveats.pdf), [instructions de vérification](https://www.belenios.org/instructions.html)).

La spécification et le texte doivent employer les propriétés séparément :

| Propriété | MVP Belenios connecté | Limite ou parade |
|---|---|---|
| Éligibilité et unicité | `dn-id` + snapshot + credauth + contrôles Belenios | L'intégrité du registre reste à auditer |
| Recorded-as-cast | Oui, le tracker permet de vérifier l'inclusion du bulletin chiffré | Ne prouve pas que le terminal a chiffré le choix affiché |
| Cast-as-intended | Non | Environnements supervisés d'abord ; second canal seulement comme cible future |
| Tallied-as-recorded | Preuves Belenios et vérificateur officiel | Vérification active et archivage requis |
| Secret de l'association | Partiel | Corrélation décrite en 1.1, séparation opérationnelle et rétention minimale |
| Résistance à la coercition | Modérée par re-vote | Ne rend pas la coercition impossible |
| Cohérence du tableau public | Non native | Moniteurs indépendants, reçus, journal témoigné et procédure d'incident |

Le service public indique un domaine d'environ 2 000 électeurs, à enjeu modéré et pour un scrutin reportable ; sa limite de 2 500 n'est pas démontrée comme une limite dure du moteur ([analyse de sécurité](https://www.belenios.org/analyse-secu.pdf), [service public](https://vote.belenios.org/v3/)). C'est adapté au dogfooding et à un pilote faible enjeu, pas une preuve de passage à l'échelle nationale.

Une campagne externe CSPN sur Belenios 1.19 a été menée sans certification finale ; aucune évaluation indépendante publique de la branche 3.x n'a été trouvée ([retour SSTIC 2024](https://www.sstic.org/media/SSTIC2024/SSTIC-actes/belenios_the_certification_campaign/SSTIC2024-Article-belenios_the_certification_campaign-bossuat_brocas_kovacs_gaudry_glondu_cortier.pdf)). Cela ne réfute pas la qualité du protocole ; cela interdit de présenter la version retenue comme auditée indépendamment.

### 1.4 Belenios : gouvernance et intégrabilité

**Confirmé.** Depuis décembre 2024, VCAST porte le développement et la maintenance commerciale, tandis que l'instance académique continue séparément ([annonce VCAST](https://www.belenios.net/), [équipe](https://www.belenios.org/aboutus.html)). L'expression « Belenios (INRIA) » est périmée ; « Belenios n'est plus académique » serait également trop absolu.

`belenios_jslib` est un artefact js_of_ocaml utilisé par le booth officiel, pas une API publique versionnée sur npm. La branche 4.0 prépare des ruptures de formats et l'API v7 ([changelog amont](https://gitlab.inria.fr/belenios/belenios/-/blob/master/CHANGES.md)). Le plan doit donc verrouiller un tag, ajouter des tests de contrat et conserver le booth officiel comme mode de repli. Un contrat VCAST peut réduire le risque de support ; il ne supprime pas le bus factor si le développeur principal reste la même personne.

### 1.5 Semaphore : correction d'un diagnostic trop fort

**Réfuté faute de preuve.** Les sources primaires examinées ne permettent pas d'écrire « PSE a fermé » ni « Semaphore est orphelin ». L'Ethereum Foundation annonce une restructuration et 54 départs, pas la fermeture de PSE ([annonce EF, 23 juin 2026](https://blog.ethereum.org/2026/06/23/ef-structure)).

**Confirmé.** La page PSE décrit Semaphore comme suivi pour les corrections, sans développement fonctionnel actif ; le dépôt n'est pas archivé et la version 4.14.3 a été publiée le 8 juillet ([statut PSE](https://pse.dev/projects/semaphore), [release 4.14.3](https://github.com/semaphore-protocol/semaphore/releases/tag/v4.14.3)). La V4 a une revue interne PSE ; l'audit externe publié concerne la V3 ([documentation des audits](https://docs.semaphore.pse.dev/)). La génération des preuves dépend d'artefacts récupérés hors du paquet, ce qui impose contrôle d'intégrité et auto-hébergement ([code de génération](https://github.com/semaphore-protocol/semaphore/blob/main/packages/proof/src/generate-proof.ts), [registre d'artefacts](https://github.com/privacy-ethereum/snark-artifacts)).

**Décision proposée.** Qualifier Semaphore de primitive en maintenance corrective dont la pérennité active n'est pas garantie. Sortir la signature DUDH du chemin critique ; si elle revient, vendoriser circuits et artefacts, vérifier leurs hashes, interdire le téléchargement à l'exécution, nommer un mainteneur interne et budgéter la reprise.

### 1.6 EUDI, BBS et pile TypeScript

**Confirmé.** Les bibliothèques client de l'implémentation de référence EUDI examinées sont Kotlin/JVM et Swift, par exemple [OpenID4VP Kotlin](https://github.com/eu-digital-identity-wallet/eudi-lib-jvm-openid4vp-kt) et le [wallet kit iOS](https://github.com/eu-digital-identity-wallet/eudi-lib-ios-wallet-kit). Leurs propres README les qualifient encore de versions initiales impropres à un usage de production sans ingénierie supplémentaire. Des briques TypeScript existent à l'OpenWallet Foundation : [oid4vc-ts](https://github.com/openwallet-foundation-labs/oid4vc-ts), [dcql-ts](https://github.com/openwallet-foundation-labs/dcql-ts), [sd-jwt-js](https://github.com/openwallet-foundation/sd-jwt-js) et [EUDIPLO](https://github.com/openwallet-foundation/eudiplo). Elles offrent un chemin d'expérimentation, mais leur jeunesse et leurs API pré-1.0 ne permettent pas de les présenter comme équivalent de référence certifié.

Le draft BBS v10 porte une échéance au 12 juillet 2026 et n'est pas un RFC au 14 juillet ; le datatracker le conserve comme document actif du groupe de recherche ([IRTF/CFRG](https://datatracker.ietf.org/doc/draft-irtf-cfrg-bbs-signatures/)). Aucun SDK BBS# de production n'a été vérifié dans cette passe. BBS/BBS# ne doit donc pas être figé dans l'architecture de phase 2 ; l'interface d'identité doit pouvoir remplacer le format de credential.

Le projet TypeScript de primitives Swiss Post est actif et Apache-2.0, mais son README limite explicitement son périmètre à une partie des primitives client. Il ne contient ni protocole complet, ni DKG, ni mixnet Bayer-Groth ([dépôt officiel](https://gitlab.com/swisspost-evoting/crypto-primitives/crypto-primitives-ts)). C'est une source de conventions et de vecteurs de tests, pas la preuve qu'une phase 3 entièrement TypeScript est prête.

### 1.7 IAM : Keycloak mérite l'arbitrage, pas l'adoption implicite

**Confirmé.** Keycloak 26.7 fournit OIDC/SAML, gestion de compte et d'administration, WebAuthn/passkeys, MFA, récupération et mapper pairwise ([release 26.7](https://www.keycloak.org/2026/07/keycloak-2670-released), [guide d'administration](https://www.keycloak.org/docs/26.7.0/server_admin/)). Le [registre de certification OpenID](https://openid.net/certification/certified-openid-connect-implementations-2/) ne permet pas d'attribuer automatiquement une certification propre à cette version.

**Décision proposée.** Le candidat privilégié est Keycloak pour les sessions, authenticators, passkeys, MFA et récupération technique. `dn-id` reste le service métier TypeScript des statuts, juridictions, examens, credentials, pseudonymes et snapshots. Un spike comparatif doit mesurer cette option contre un IAM natif complet ; comparer uniquement les langages fausserait l'arbitrage.

### 1.8 Transparence : journal, témoins et antériorité sont trois fonctions

**Confirmé.** Tessera fournit un journal append-only à tuiles, checkpoints, preuves d'inclusion et de cohérence. Les témoins cosignent des checkpoints selon le protocole C2SP ([Tessera](https://github.com/transparency-dev/tessera), [tlog-witness](https://github.com/C2SP/C2SP/blob/main/tlog-witness.md)). OpenTimestamps établit l'antériorité d'un digest ; il ne détecte pas à lui seul deux vues concurrentes ([OpenTimestamps](https://opentimestamps.org/)).

La parade complète est :

1. le service métier produit un événement et un reçu signé ;
2. l'événement reçoit une preuve d'inclusion dans un journal ;
3. plusieurs témoins administrativement indépendants cosignent les checkpoints ;
4. des moniteurs et clients comparent ou échangent ces checkpoints ;
5. les checkpoints sont ensuite ancrés pour l'antériorité.

Limites à écrire : un journal ne prouve pas qu'une requête censurée avant admission a existé ; un reçu d'acceptation ou de rejet est nécessaire. Il ne prouve pas non plus que chaque soutien correspond à un humain éligible distinct. Enfin, des témoins sans indépendance réelle ne constituent pas un contre-pouvoir.

Le journal civique ne publie ni identité, ni pseudonyme politique stable, ni contenu privé. Pour les soutiens, la cible MVP est une racine Merkle par campagne et par lot temporel, accompagnée du nombre accepté ; chaque auteur conserve en privé son reçu, son nonce et sa preuve de feuille. Le journal reçoit la racine du lot. Ce batching réduit le graphe temporel public sans l'abolir et ne transforme toujours pas l'enrôlement en fait cryptographiquement prouvé.

Pour Belenios, le journal ne remplace pas les moniteurs : ceux-ci doivent capturer en direct les états du bulletin board et y publier leurs digests. Une vue ciblée uniquement vers un votant peut encore échapper aux moniteurs ; les trackers et signalements des votants complètent la détection.

### 1.9 Taler : cible conditionnelle, hors MVP

**Confirmé.** L'action Horizon Europe 101135475 identifiée court jusqu'au 30 novembre 2026. Cette échéance est un risque de continuité du financement de consortium, pas la preuve de l'arrêt de GNU Taler ([CORDIS](https://cordis.europa.eu/project/id/101135475)).

L'article 79 de l'AMLR contient une branche générale visant les comptes permettant l'anonymisation ou une obfuscation accrue et s'applique à partir du 10 juillet 2027 ([règlement 2024/1624](https://eur-lex.europa.eu/legal-content/FR/ALL/?uri=CELEX%3A32024R1624)). Taler Operations indique ne pas être supervisée par la FINMA ([site officiel](https://www.taler-ops.ch/en/)). Les procédures VQF décrites par la documentation de déploiement ne suffisent pas à démontrer une affiliation ou une qualification réglementaire précise ([documentation Taler](https://docs.taler.net/deployments/tops.html)).

**Décision proposée.** Maintenir Taler comme candidat cible, sans l'appeler conformité réglementaire acquise. Exiger avant `dn-pay` un avis juridique sur l'art. 79, la qualification monétaire, l'opérateur, les licences et la continuité de maintenance.

### 1.10 RGPD et disponibilité

**Réfuté.** `dn-id` ne sera pas le seul détenteur de données personnelles. Un pseudonyme réattribuable, les IP, horaires, données de participation, mapping privé de Belenios et textes envoyés au fournisseur d'IA sont susceptibles d'être des données personnelles au sens de l'article 4 et du considérant 26 ([RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra)).

La v0 exige donc diagrammes de flux, finalités, bases légales, durées, rôles de responsable/sous-traitant, transferts, droits, procédure d'incident et DPIA. `dn-id` est aussi sur le chemin de disponibilité du vote OIDC : aucune dérogation faible ne doit être improvisée pendant une panne. La règle constitutionnelle doit prévoir suspension ou prolongation publique selon des seuils de disponibilité préétablis.

### 1.11 Opportunités d'accélération consolidées

| Brique | Verdict | Usage proposé et fausse économie évitée |
|---|---|---|
| Keycloak | **Réutiliser si le spike valide** | Déléguer sessions, passkeys, MFA, récupération technique et OIDC ; ne pas lui confier les statuts politiques. Réécrire ces fonctions en TypeScript n'est pas une accélération. |
| drand | **Réutiliser** | Source d'aléa du tirage MVP, dans le protocole borné de 2.5. Ne résout ni l'intégrité du pool, ni les recours. |
| Tessera + témoins C2SP | **Réutiliser après spike** | Journal institutionnel et digests des moniteurs. Un tlog sans témoins indépendants ni gossip donne une fausse impression de non-équivocation. |
| Pile OWF TypeScript | **Réutiliser derrière un adaptateur, phase 2** | Accélère OpenID4VCI/VP sans service JVM obligatoire ; API et interopérabilité doivent rester remplaçables. |
| [Promptfoo](https://github.com/promptfoo/promptfoo) | **Réutiliser** | Harnais d'évaluation et de red team pour les synthèses IA. Corpus DN versionné, exécution en CI isolée et résultats conservés ; l'outil ne définit pas les critères politiques. |
| [Your Priorities](https://github.com/CitizensFoundation/your-priorities-app) | **Réutiliser sélectivement** | Étudier ses SDK, composants de débat, modération et patterns d'administration. Ne pas importer sa politique configurable comme autorité constitutionnelle DN. |
| [tttc-light-js](https://github.com/AIObjectives/tttc-light-js) | **S'inspirer ; forker seulement après chiffrage** | Pipeline de cartographie des positions pertinent, mais le README dépend de Firebase Auth, GCS, Redis et Google Pub/Sub. Ce n'est pas une brique enfichable dans l'infrastructure DN. |
| [Polis](https://github.com/compdemocracy/polis) | **S'inspirer ou sidecar expérimental** | Utile pour cartographier des groupes d'opinion ; ne remplace ni le dossier contradictoire, ni les identités, ni la machine institutionnelle. |
| [MOSIP](https://github.com/mosip) | **S'inspirer, ne pas intégrer au MVP** | Reprendre les patterns d'enrôlement supervisé, adjudication, audit et recours. Une plateforme nationale d'identité et ses dépendances biométriques seraient disproportionnées pour `dn-id`. |
| Swiss Post `crypto-primitives-ts` | **S'inspirer** | Conventions et vecteurs de tests client ; éviter de le présenter comme SDK électoral complet ou transfert automatique de l'évaluation Swiss Post. |
| [Decidim](https://github.com/decidim/decidim) | **S'inspirer et réévaluer les reprises ciblées** | Ses espaces, autorisations, propositions et administrations sont une carrière de patterns. Adopter tout le socle Rails ne fournit ni les garanties Belenios, ni les invariants hybrides et déplace le coût vers l'intégration. |
| Semaphore | **Réutiliser sous conditions, hors noyau** | Signature DUDH seulement avec artefacts maîtrisés et propriétaire interne. L'inclure dans M1 serait une fausse dépendance critique. |

Le choix « TypeScript partout » n'est donc pas confirmé. TypeScript est cohérent pour le métier et l'interface ; les frontières IAM, vote, journal et cryptographie doivent privilégier le composant le mieux éprouvé, avec un contrat vérifiable.

### 1.12 Ce qui reste non établi au 14 juillet 2026

- l'acceptation d'un patch OIDC par VCAST, le contenu d'un contrat de support et la possibilité de purger proprement les mappings privés ;
- une échelle Belenios démontrée au-delà du domaine documenté, ou un audit indépendant public de la branche 3.x ;
- une équipe et un financement pluriannuels nommés pour Semaphore, sans que cela permette de dire le projet abandonné ;
- un SDK BBS# de production, son statut IPR et la primitive de credential qui sera réellement disponible en phase 2 ;
- la qualification réglementaire exacte de Taler et la continuité de son financement après l'action Horizon identifiée ;
- le coût total Keycloak contre IAM natif dans l'environnement de l'équipe ;
- l'indépendance administrative des futurs trustees, moniteurs et témoins ; elle dépendra d'accords humains, pas du choix de logiciel.

## 2. Architecture cible de la démocratie hybride

### 2.1 Principe directeur

La démocratie hybride n'est ni un quatrième produit, ni un gabarit de sondage. C'est la machine institutionnelle de `dn-agora` : les organes traitent le quotidien, tandis que les Citoyens peuvent reprendre la main par recours ou RIC. Cette symétrie est le coeur de [2.2](<../Final/02. Les principes fondamentaux/2.2. La démocratie hybride.md>) et de [3.3](<../Final/03. Les Citoyens/3.3. Le vote.md>).

```text
IAM éprouvé
  | authentification, passkeys, sessions
  v
dn-id
  | assurance, statuts, juridictions, pseudonymes, snapshots
  v
dn-agora / institutions
  | propositions, mandats, commissions, politiques, recours, RIC
  +----> moteur de tirage + vérificateur ----> drand
  +----> Belenios + trustees ---------------> scrutin direct
  +----> journal de transparence -----------> témoins / moniteurs / OTS
  +----> fournisseur IA --------------------> artefacts consultatifs
```

La base transactionnelle reste l'autorité d'exécution au MVP. Chaque transition politique critique écrit dans la même transaction un événement append-only via un outbox. Cet événement n'est pas une preuve immuable tant qu'il reste dans le seul périmètre opérateur ; la transition n'est déclarée publiquement finalisée qu'après inclusion dans le journal et checkpoint témoigné. Cela évite d'imposer un event sourcing intégral tout en rendant une suppression ou une réécriture détectable une fois le checkpoint observé. Une panne peut encore retarder le processus : D074 exige de le reconnaître et de prévoir le recours, pas de promettre l'impossibilité.

### 2.2 Objets de domaine

Le nouveau document d'architecture institutionnelle doit définir au minimum :

- `Jurisdiction`, `ConstitutionalPolicyVersion`, `Institution`, `Seat`, `Mandate` ;
- `Principal`, `CivicCredential`, `EligibilitySnapshot`, `EligibilityPool` ;
- `SortitionManifest`, `SortitionProof`, `Selection`, `Alternate`, `Exemption` ;
- `Proposal`, `ProposalRevision`, `ConstitutionalReview`, `RepresentativeDecision` ;
- `StudyCommission`, `StudyDossier`, `MinorityOpinion`, `ConflictDisclosure` ;
- `ProbationPeriod`, `CitizenChallenge`, `RICCampaign`, `Support` ;
- `DirectBallot`, `Result`, `ExecutionRecord`, `Appeal`, `OversightCase` ;
- `InstitutionalEvent`, `SignedReceipt`, `TransparencyCheckpoint`.

`ConstitutionalPolicyVersion` contient les seuils, délais, dénominateurs, règles de majorité, seuil du blanc, types de RIC, durées de mandat, rotation, règles de carence, budget de soutiens et motifs fermés de suspension. Chaque processus épingle une version avant son ouverture ; une modification ultérieure n'est jamais rétroactive.

### 2.3 Identité et autorisation constitutionnelle

Le claim unique `dn:level` ne suffit pas. Le modèle métier distingue :

```text
principal_type: HUMAN | DECLARED_AI | SERVICE
assurance_level: 0..n
resident_of: [jurisdiction_id, valid_from, valid_until, status]
citizen_of:  [jurisdiction_id, valid_from, valid_until, status]
member_of:   [organization_id, valid_from, valid_until, status]
```

`dn:level` peut rester un claim dérivé de compatibilité. La photographie électorale est référencée par le processus ; elle ne doit pas devenir un claim OIDC mutable envoyé à chaque service.

Les planchers non abaissables sont :

| Action | Minimum constitutionnel |
|---|---|
| Lire un contenu public | Aucun compte |
| Commenter dans un espace informel | Configurable |
| Participer à une délibération officielle | Résident valide de la juridiction, sauf règle plus stricte |
| Proposer ou soutenir un RIC/recours | Citoyen valide dans la photographie applicable |
| Voter | Citoyen valide dans la photographie applicable |
| Entrer dans un pool de tirage civique | Citoyen valide ; volontariat ou qualification selon le rôle |
| Gouvernance du projet avant D108 | Membre votant du projet, jamais présenté comme Citoyen DN |
| IA déclarée | Débattre selon politique ; jamais soutenir, voter, être tirée ou signer une décision humaine |

Un espace peut durcir un plancher, jamais l'abaisser. Une modification de ces invariants suit le processus constitutionnel et une release auditée du Code ; ce n'est pas une option d'administration.

### 2.4 Invariants institutionnels

1. Toute action politique est évaluée contre une photographie d'éligibilité datée et immuable.
2. Texte, juridiction, paramètres, dénominateur, majorité et algorithme sont figés avant collecte ou scrutin.
3. Une proposition constitutionnelle se termine toujours par un vote citoyen direct qualifié.
4. Une décision représentative ordinaire est toujours exposée à une période probatoire et au recours.
5. Le franchissement du seuil est une transition déterministe ; l'administrateur ne peut ni la bloquer silencieusement, ni la déclencher prématurément.
6. La Cour qualifie conformité, procédure et juridiction ; elle ne tranche pas l'opportunité et ne peut faire disparaître une initiative.
7. Une suspension a un motif fermé, une signature humaine, une durée maximale, une publication et une voie de recours.
8. Une IA produit des analyses ; un humain autorisé signe tout avis ou changement d'état juridiquement effectif.
9. Refus, exemption, conflit ou remplacement ne modifient jamais rétroactivement un tirage.
10. Au niveau international, voix individuelles et juridictions satisfont séparément leur règle de majorité.
11. Les changements fonctionnels du Code suivent le processus législatif. Un correctif de sécurité urgent reste en attente de ratification et revient en arrière s'il n'est pas ratifié dans le délai doctrinal.
12. Tous les événements critiques produisent un reçu et une preuve d'inclusion ; l'absence de publication à l'échéance devient un incident visible.

### 2.5 Tirage au sort vérifiable

Le texte impose deux pools : tous les Citoyens pour certaines fonctions de contrôle, volontaires pour les mandats longs, ainsi qu'un calcul rejouable et un renouvellement fractionné ([3.2](<../Final/03. Les Citoyens/3.2. La représentation.md>)).

#### Manifeste figé avant l'aléa

`SortitionManifest` publie avant le tirage : juridiction, institution, rôle, type de pool, règle d'éligibilité, racine et effectif du snapshot, nombre de sièges et remplaçants, éventuelles strates, algorithme/version, `chain_hash` drand, ronde future exacte, règles d'acceptation, exemptions et conflits. Une modification annule la cérémonie ; l'opérateur ne choisit jamais une nouvelle valeur après avoir vu l'aléa.

#### Photographie éligible

1. `dn-id` produit pour ce tirage des handles aléatoires uniques, non choisis par les personnes.
2. La liste canonique des handles opaques, son effectif et sa racine sont signés et publiés.
3. Chaque personne incluse reçoit une preuve de sa propre inclusion. Une personne qui se considère omise reçoit une décision d'éligibilité signée et une voie de recours ; une simple racine Merkle ne prouve pas à elle seule toutes les exclusions.
4. Une fenêtre de contestation se ferme avant la ronde future.
5. Le registre et un auditeur indépendant cosignent le snapshot après les recours.

Cette procédure détecte certaines omissions ; elle ne prouve pas cryptographiquement que le registre contient tous les vrais Citoyens. L'admission et le recours restent des fonctions institutionnelles.

#### Aléa et sélection

drand fournit une valeur publique issue d'une signature BLS à seuil. Son modèle documente qu'un quorum peut prédire des valeurs futures sans les modifier et qu'un déni de service peut arrêter la chaîne ; les clients doivent épingler le `chain_hash` et vérifier les signatures ([cryptographie](https://docs.drand.love/docs/cryptography/), [modèle de sécurité](https://docs.drand.love/docs/security-model/), [guide développeur](https://docs.drand.love/developer/), [League of Entropy](https://drand.love/loe/)).

Après vérification de la signature de la ronde :

```text
seed = SHA-256(
  "dn-sortition-v1" ||
  manifest_hash || snapshot_root || drand_chain_hash || round || randomness
)

score(handle) = SHA-256("dn-candidate-v1" || seed || handle)
```

Les encodages sont de longueur fixe ou canoniques. Les handles sont triés par score croissant, puis par handle en cas de collision. Les premiers remplissent les sièges ; les suivants forment une liste ordonnée de remplaçants. Cette méthode évite le biais d'un modulo. Les formats JSON hashés suivent une canonicalisation définie, par exemple [RFC 8785](https://www.rfc-editor.org/rfc/rfc8785.html).

Le MVP reste non stratifié. Des quotas multidimensionnels augmentent les risques de fuite et nécessitent un algorithme séparé et audité.

Si la ronde exacte n'est pas disponible, le système attend jusqu'à l'échéance inscrite dans le manifeste ; il ne substitue ni `latest`, ni une ronde choisie par l'opérateur. À l'échéance, la cérémonie est publiquement annulée et recommence avec un nouveau manifeste, ou utilise une chaîne de secours seulement si celle-ci et sa règle d'activation étaient prépubliées.

#### Remplacements et rotation

```text
PLANNED -> ELIGIBILITY_REVIEW -> SNAPSHOT_LOCKED
        -> BEACON_PENDING -> DRAWN -> ACCEPTANCE -> SEATED
                                      | refusal/exemption/conflict
                                      v
                               NEXT_ORDERED_ALTERNATE
```

Il n'y a pas de nouveau tirage de convenance. Le prochain remplaçant de la même liste achève le mandat en cours. Pour une rotation de 25 % par an, chaque cohorte a son manifeste et ses réserves ; les autres cohortes restent en place. L'interdiction d'un second mandat au même poste est vérifiée lors de la construction du pool.

Le bundle publié contient manifeste, snapshot, preuve drand, seed, scores, ordre, sélection et réserves. Deux vérificateurs séparément écrits doivent reproduire le résultat avant un usage institutionnel externe.

### 2.6 Commission d'étude et dossier

```text
PLANNED -> SORTITION -> SEATED -> STUDY
        -> DOSSIER_FROZEN -> PUBLISHED -> DISSOLVED
```

Le dossier contient texte versionné, sources, auditions, conflits d'intérêts, analyse d'impact, avis majoritaire, opinions minoritaires, productions IA avec provenance et signatures humaines. Une nouvelle version substantielle du texte impose une nouvelle validation du dossier ou un retour explicite à l'étude.

Les commissions permanentes recommandent et surveillent ; elles ne disposent pas d'une transition de décision. La commission temporaire n'ouvre pas elle-même le scrutin.

### 2.7 Décision représentative avec recours

```text
DRAFT -> JURISDICTION_REVIEW -> STUDY -> DOSSIER_FROZEN
      -> HUMAN_CONSTITUTIONAL_REVIEW -> REPRESENTATIVE_VOTE

REJECTED -> CLOSED

ADOPTED -> IN_FORCE_PROBATIONARY
           | challenge threshold not reached at deadline -> FINAL
           | challenge threshold reached
           v
         DIRECT_BALLOT_PREPARATION -> OPEN -> TALLY
           | yes/no result       -> CONFIRMED | REPEALED_PROSPECTIVELY
           | blank over threshold -> RETURN_TO_STUDY
           | invalid ceremony     -> CANCELLED_TO_RERUN

CONSTITUTIONAL -> DIRECT_BALLOT_REQUIRED
```

Le recours épingle la photographie à l'ouverture et convertit le pourcentage constitutionnel en nombre absolu. Les retraits antérieurs au seuil sont journalisés ; le soutien qui franchit le seuil écrit une transition irréversible dans la même transaction, puis la campagne est gelée et publiée. Une panne peut retarder la création du scrutin, mais l'échéance manquée et l'état dû sont publiquement observables.

La décision représentative reste en vigueur pendant la période probatoire. Une abrogation vaut pour l'avenir, sauf décision directe expresse conforme au droit applicable.

### 2.8 Machine à états du RIC

```text
DRAFT_DELIBERATION
  -> FIRST_THRESHOLD_REACHED
  -> PREQUALIFICATION(type, jurisdiction, target, waiting_period)
  -> COLLECTION_WINDOW(text, snapshot, absolute_threshold, deadline)
       | missed -> EXPIRED
       | reached -> QUALIFIED
  -> ROUTE_SELECTION
       | DIRECT_TEXT
       | STUDY_COMMISSION -> DOSSIER_FROZEN
  -> FINAL_PROCEDURAL_REVIEW
  -> DIRECT_BALLOT
       | ADOPTED -> EXECUTION -> COOLDOWN
       | REJECTED -> COOLDOWN
       | BLANK_THRESHOLD -> RETURN_TO_STUDY
       | INVALID -> CANCELLED_TO_RERUN
```

Les formes législative, abrogatoire, constitutionnelle et révocatoire sont des politiques du même workflow. Elles fixent seuil, majorité, carence et cible. Le choix texte direct/commission est attaché au soutien ; l'égalité suit une règle prépubliée. Le révocatoire inclut droit de réponse et limite par mandat. Le fait nouveau permettant de lever une carence est un avis motivé et contestable.

Au MVP, le budget de soutiens simultanés implique une liaison côté `dn-id` avec pseudonyme limité à la juridiction et au type d'action. Ce compromis doit être affiché : il ne fournit pas l'unlinkability cible. Une primitive de rate limiting ou nullifieur budgété sera réévaluée en phase 2, sans figer Semaphore ou BBS aujourd'hui.

Chaque soutien accepté reçoit un reçu signé et une preuve d'inclusion dans le lot de sa campagne ; la racine du lot et son effectif sont journalisés, pas le pseudonyme. Cela détecte une suppression après acceptation ; cela ne prouve ni l'exhaustivité des demandes censurées avant reçu, ni la sincérité publique de chaque identité, ni l'absence d'engagements inventés par un opérateur compromis. Le compteur MVP doit être décrit comme « engagements acceptés et journalisés, enrôlement audité », pas comme vérité cryptographique complète.

### 2.9 Contrôle, exécution et échelles

La Commission de surveillance peut poser une suspension procédurale bornée pour des motifs fermés : rupture de preuve, panne au-delà du seuil, conflit non traité, incohérence de vues ou violation de politique. Elle ne réécrit pas le résultat. Toute suspension est signée, publiée et appelable.

La Cour constitutionnelle route le dossier vers la bonne juridiction, impose la procédure renforcée et statue sur les recours de procédure. Un avis effectif est signé par un humain identifié ; une IA peut préparer l'analyse mais ne tranche pas.

L'exécutif reçoit un `ExecutionRecord`, publie calendrier, actes et indicateurs, sans pouvoir modifier le texte adopté. Le retard devient un événement contestable.

La double majorité internationale est modélisée dès maintenant mais hors MVP : résultat individuel et résultat par juridiction sont calculés séparément selon la politique épinglée. Les petites cellules et métadonnées peuvent révéler des préférences ; un seuil de publication et une revue vie privée sont requis avant déploiement.

## 3. Décisions proposées à ratifier

Les identifiants `P-S…` signifient **proposition**. Ils ne doivent entrer dans `Spec/DECISIONS.md` qu'après arbitrage. Les décisions doctrinales racine recevront les prochains numéros disponibles après D115 ; le présent document n'en préalloue aucun.

### P-S010 — Garanties Belenios bornées

Distinguer attribution du bulletin chiffré, accès au contenu, recorded-as-cast, cast-as-intended et tallied-as-recorded. Séparer les opérateurs de `dn-id` et Belenios ; négocier et tester la rétention/purge ; requalifier credauth en autorité d'éligibilité.

### P-S011 — Profil Belenios verrouillé et spike d'intégration

Pinner Belenios 3.3 pour le spike. Tester de bout en bout OIDC, pré-provisionnement pairwise, credauth, jslib, re-vote, archive, vérificateur, rétention et panne IdP. Patch amont préféré, exception temporaire bornée, email synthétique en dernier recours. Conserver le booth officiel.

### P-S012 — Autorisation constitutionnelle

Séparer assurance, résidence, citoyenneté, appartenance au projet et validité. Les actions politiques reposent sur une photographie immuable et des planchers qu'un espace ne peut qu'augmenter.

### P-S013 — Démocratie hybride dans le MVP

Ajouter un module `institutions` dans `dn-agora`. Livrer au MVP un tirage vérifiable et une décision d'organe avec période probatoire, soutien et déclenchement direct automatique. Modéliser le RIC complet, les mandats, commissions, contrôles et doubles majorités même lorsqu'ils restent hors MVP.

### P-S014 — Transparence en couches

Journal append-only, preuves d'inclusion, checkpoints cosignés, témoins et moniteurs pour la cohérence ; OpenTimestamps seulement pour l'antériorité. Tessera est un candidat remplaçable, pas une dépendance doctrinale.

### P-S015 — Frontière IAM

Comparer Keycloak à un IAM natif sur sécurité, fonctionnalités, exploitation, personnalisation et coût complet. Hypothèse privilégiée : Keycloak authentifie ; `dn-id` demeure l'autorité métier.

### P-S016 — Privacy et disponibilité comme gate

DPIA, cartographie des flux, rétention et rôles juridiques avant identités réelles. Au moins un authenticator résistant au phishing est obligatoire pour les actions politiques — passkey ou équivalent accessible — avec récupération suivie d'un gel et d'une ré-identification. Procédure publique de suspension/prolongation en cas de panne IdP.

### P-S017 — TypeScript par défaut, pas comme frontière de confiance

TypeScript reste le langage de l'interface, de l'orchestration et du métier. IAM, moteur de vote, journal ou cryptographie peuvent être polyglottes lorsqu'une brique éprouvée réduit le risque. Dépendances minimales, lockfiles, cache contrôlé, builds hermétiques, SBOM, provenance et revue à deux personnes pour la chaîne de vote.

### P-S018 — Semaphore conditionnel

Sortir la signature DUDH du chemin critique. Si elle est livrée : version gelée, artefacts auto-hébergés et hashés, audit accepté, mainteneur et budget. Formulation : unicité et anonymat relativement à un groupe ; sincérité du groupe auditée, pas prouvée par Semaphore.

### P-S019 — Dogfooding sans usurpation du terme Citoyen

Employer `Membre votant du projet`. Les décisions sont réellement contraignantes pour la gouvernance du projet, pas pour une collectivité publique. Le terme Citoyen DN est réservé à l'après-référentiel et examen prévus par D108.

### P-S020 — IA déclarée, évaluée et contestable

Créer un principal IA avec opérateur, modèle, version et délégation. Versionner prompts et sources, conserver les opinions minoritaires, évaluer biais, omissions, citations et injections, et offrir une contestation humaine. L'IA ne signe aucune transition politique.

### P-S021 — Vérification progressive

`dn-verify` orchestre d'abord `belenios-tool`, archive les artefacts et expose leur résultat. Ce wrapper n'est **pas une deuxième implémentation indépendante**. Un port TypeScript ne devient une seconde preuve qu'après vecteurs croisés, indépendance de code et revue externe.

### P-S022 — Taler conditionnel et hors MVP

Maintenir GNU Taler comme candidat de paiement cible. Avis AMLR/e-money, opérateur, financement, intégration et pérennité sont des gates de la phase paiement.

### Décisions doctrinales à ajouter, numéros à allouer

1. **Propriétés du vote par phases :** le texte distingue inclusion, correspondance au choix, décompte, secret et coercition ; le MVP ne prétend pas fournir cast-as-intended.
2. **Neutralité du registre :** recommander de remplacer la blockchain littérale par les propriétés exigées — registre public, preuves, cohérence, témoins, antériorité et recours — avec blockchain possible comme ancrage. Cela résout la contradiction S005/S009 sans faire d'une technologie la doctrine.
3. **Membre du projet distinct du Citoyen :** aucune cohorte cooptée ne reçoit le statut doctrinal de Citoyen.
4. **Démocratie hybride indivisible :** une plateforme DN doit représenter la décision institutionnelle et la reprise en main directe ; un simple parcours proposition-débat-vote est insuffisant.
5. **Transition d'identité assumée :** compte custodial et récupération centralisée peuvent servir un démonstrateur, à condition d'être nommés comme transition, bornés et incompatibles avec une promesse de souveraineté « dès le premier jour ».

## 4. Modifications à apporter au corpus

### 4.1 Texte fonctionnel et doctrine

| Document | Modification proposée | Critère d'acceptation |
|---|---|---|
| `CLAUDE.md` | Ajouter `Membre votant du projet`, photographie électorale, mandat, commission et recours au lexique. Poser la démocratie hybride comme invariant. Remplacer les impossibilités absolues par détection, contestation et récupération. | Aucun dogfooding n'appelle Citoyen un membre coopté ; aucune propriété technique absolue. |
| `Final/La Démocratie Numérique en 5 minutes.md` | Conserver la vision, mais décrire un registre public cryptographiquement vérifiable plutôt qu'une blockchain qui « sécurise » à elle seule. Séparer cible et transition. | Ni cast-as-intended, ni anonymat absolu, ni incorruptibilité magique ne sont promis au MVP. |
| `Final/02.2` | Remplacer « Internet + blockchain rendent possible » par les propriétés : identité éligible, registre cohérent, preuves, témoins et recours. Renforcer le chemin représentant -> période probatoire -> vote direct. | Le coeur hybride est visible avant la technologie. |
| `Final/02.3` et `2.4` | Distinguer architecture cible, compte custodial de transition et données pseudonymes encore personnelles. | La cible souveraine n'est pas attribuée au MVP centralisé. |
| `Final/03.1` | Ajouter juridiction, validité, recours d'enrôlement et distinction Membre/Citoyen. | Le statut politique ne se réduit pas à une preuve documentaire ni à `dn:level`. |
| `Final/03.2` | Préciser snapshot contestable, ronde future, algorithme versionné, remplaçants ordonnés et absence de nouveau tirage de convenance. | Un tiers peut rejouer le tirage ; l'intégrité du pool reste honnêtement qualifiée. |
| `Final/03.3` | Corriger la phrase « enregistré tel qu'exprimé » : tracker = inclusion du chiffré. Résultat après cérémonie, pas immédiatement. Actualiser Belenios/VCAST et Vocdoni. Garder phases, papier, blanc, recours et vote constitutionnel. | Les cinq propriétés du tableau 1.3 sont nommées séparément. |
| `Final/03.4` | Distinguer journalisation des soutiens, unicité, sincérité de l'enrôlement et unlinkability. Faire du budget de soutiens un choix de conception ouvert. | Le compteur opérateur seul n'est pas appelé publiquement vérifiable. |
| `Final/03.5` | Ajouter le principal IA déclaré, son opérateur, la provenance et le recours contre une synthèse. | Chaque intervention est classée humain ou IA ; aucune IA ne vote. |
| `Final/04.1`, `4.3`, `4.4`, `4.5`, `4.6` | Relier les promesses aux objets techniques : mandats/rotation, contrôle humain, suspension bornée, double majorité, gouvernance du Code. | Chaque institution a un objet ou une machine à états dans la spec cible. |
| `Final/07.4` et `7.6` | Séparer explicitement cible et démonstrateur. Remplacer blockchain/smart contracts littéraux si la décision de neutralité est ratifiée. Renommer la cohorte fondatrice. | Les promesses « souverain dès le premier jour » ne contredisent plus une identité custodiale. |
| `DECISIONS.md` | Conserver D074, D105, D106, D108 et D112. Ajouter les cinq arbitrages doctrinaux ci-dessus avec les prochains numéros libres après D115. | Chaque modification doctrinale de `Final/` renvoie à une décision ratifiée. |

### 4.2 Spécification technique

| Document | Modification proposée | Critère d'acceptation |
|---|---|---|
| `Spec/README.md` | Remplacer « suffisamment précise pour démarrer » par « prête pour les spikes M0 ; code produit après gates ». Ajouter `07-institutions.md` et une matrice cible/MVP. | Aucun lecteur ne confond vision cible et propriétés livrées. |
| `Spec/DECISIONS.md` | Ajouter seulement les P-S010 à P-S022 ratifiées, avec date, statut et décisions remplacées. | Les alternatives écartées et preuves du spike sont liées. |
| `Spec/01-architecture.md` | Refaire frontières de confiance et flux de données. Ajouter IAM, Belenios, trustees, journal/témoins, IA et module institutions. Corriger secret et OTS. | Matrice « donnée / détenteur / corrélable / durée / opérateur / base légale ». |
| `Spec/02-dn-id.md` | Introduire `principal_type`, assurance, `resident_of`, `citizen_of`, `member_of`, validité et snapshots. Planchers non abaissables. Authenticator politique résistant au phishing et récupération avec gel/ré-enrôlement. Profil pairwise Belenios. EUDI derrière un adaptateur. Semaphore conditionnel. | Un Résident ne peut jamais voter, soutenir ou être tiré par simple configuration. |
| `Spec/03-dn-agora.md` | Séparer délibération, processus institutionnel et scrutin. Ajouter vote blanc, RIC complet, reçus de soutien, IA contestable et vrai flow Belenios. Renvoyer à 07. | Les états, acteurs, délais et échecs sont testables ; le tracker n'est pas cast-as-intended. |
| Nouveau `Spec/07-institutions.md` | Transformer la section 2 du présent document en spécification normative : objets, invariants, machines à états, protocole de tirage, contrôles et profils MVP/cible. Module de `dn-agora`, pas quatrième produit. | Tirage et recours représentatif ont des contrats, événements, permissions et critères d'acceptation. |
| `Spec/04-dn-pay.md` | Requalifier Taler comme cible conditionnelle. Retirer toute certitude VQF/FINMA/e-money non sourcée ; poser art. 79, opérateur et continuité comme gates. | Aucun développement paiement avant avis et opérateur. |
| `Spec/05-modele-de-menace.md` | Ajouter mapping Belenios, OIDC/IdP, récupération, npm/CI, admin, tlog/témoins, équivocation, cérémonie trustees, corrélation de métadonnées, fournisseur IA et censure avant reçu. | Chaque menace a actif, attaquant, hypothèse, détection, reprise, résidu et test. |
| `Spec/06-mvp.md` | Introduire M0, tranche hybride verticale et dogfooding continu. Retirer Semaphore, booth personnalisé et vérificateur TS indépendant du chemin critique. Recalculer l'estimation après M0. | Aucun scrutin engageant avant gates ; le MVP démontre la reprise en main, pas seulement le vote. |
| `Spec/recherche/` | Préserver les quatre tours. Ajouter un errata 2026-07 puis un chemin de construction v2 ; marquer le chemin actuel comme supersédé après validation. | Toute correction est datée, sourcée et ne réécrit pas l'historique. |

## 5. Plan MVP révisé

### M0-A — Doctrine et contrats

- ratifier les décisions doctrinales et techniques ;
- figer le vocabulaire Membre/Résident/Citoyen/IA ;
- écrire les invariants et la matrice cible/MVP ;
- choisir ce que « registre public » signifie, sans ambiguïté blockchain.

### M0-B — Spikes jetables

- Belenios 3.3 complet : OIDC, pairwise et liste pré-provisionnée, credauth, jslib, booth officiel, re-vote, archive, vérificateur, mappings, rétention, panne IdP et vues divergentes ;
- contact VCAST : patch OIDC, feuille de route 4.0, politique de sécurité, support et purge ;
- Keycloak contre IAM natif, sur un parcours passkey/récupération/pseudonyme ;
- journal minimal avec deux témoins réellement indépendants, preuve d'inclusion, fork simulé et ancrage ;
- protocole drand et bundle de tirage reproduit par deux petits vérificateurs.

Les spikes peuvent être jetés. Ils réduisent le risque ; ils ne deviennent pas le produit par inertie.

### M0-C — Juridique, sécurité et exploitation

- entité responsable, DPIA, flux, rétention et contrat du fournisseur IA ;
- modèle de menace révisé, politique supply chain, comptes administrateurs, secrets, sauvegardes et releases ;
- runbooks : panne IdP, incident de bulletin board, prolongation/annulation, cérémonie trustees, sauvegarde et récupération des parts ;
- responsables distincts pour identité, Belenios, trustees et témoins, au moins lors du pilote.

### M1 — Identité et politique

- IAM retenu, authenticator résistant au phishing et récupération ;
- attributs juridictionnels, planchers constitutionnels, snapshots et preuves individuelles ;
- enrôlement humain manuel au MVP : décision signée, seconde revue des rejets et cas ambigus, échantillonnage d'audit et recours ;
- principal IA et journal d'autorisation ;
- première photographie des Membres du projet, sans l'appeler corps citoyen.

### M2 — Délibération et tirage

- proposition, versions, débat officiel et dossier ;
- tirage vérifiable d'une commission interne avec ronde future et remplaçants ;
- dogfooding sur une vraie étude du projet ;
- IA de synthèse évaluée sur corpus, avec sources, minorités et contestation.

### M3 — Tranche hybride

- revue externe ciblée de la composition OIDC/Belenios/credauth/trustees comme gate d'entrée ;
- un organe du projet adopte une décision réelle ;
- période probatoire, soutiens avec reçus et seuil absolu ;
- franchissement déclenchant un scrutin Belenios stock ;
- vérification officielle, cérémonie trustees, publication et résultat ;
- confirmation, abrogation prospective ou retour à l'étude selon le résultat.

### M4 — Durcissement

- journal témoigné et monitoring continu ;
- audit d'accessibilité et tests adversariaux ;
- revue externe élargie du modèle de menace, des opérations et de la composition ;
- exercice de reconstruction de Belenios depuis sources et sauvegardes ;
- pilote interne répété avec opérateurs séparés.

### M5 — Pilote externe faible enjeu

Seulement après les gates, avec un partenaire dont le scrutin est reportable, une voie alternative et des règles d'incident acceptées. Le passage à un enjeu public contraignant exige une nouvelle décision ; le MVP ne constitue pas cette preuve.

### Ce qui sort du chemin critique

- signature DUDH/Semaphore ;
- EUDI et credentials ZK ;
- `dn-pay`/Taler ;
- booth DN personnalisé ;
- seconde implémentation complète du vérificateur Belenios ;
- stratification complexe des tirages et double majorité internationale ;
- traduction étendue et amendements sophistiqués si le délai l'exige.

L'ancienne estimation de 6 à 9 mois doit être retirée : elle précède la découverte des contrats d'intégration et de l'architecture hybride. M0 doit produire une estimation par équipe et périmètre. `9-12 mois` peut servir d'hypothèse de planification prudente pour le périmètre élargi, pas de nouvel engagement avant les spikes.

## 6. Gates et stratégie de tests

### Gate avant code produit

Le code produit commence lorsque :

1. les invariants doctrinaux et P-S010 à P-S017 sont arbitrés ;
2. le parcours OIDC/credauth/Belenios fonctionne sans email réel sur la version verrouillée ;
3. IAM, récupération et gel politique sont choisis ;
4. DPIA, modèle de menace et séparation opérationnelle sont acceptés ;
5. le protocole de transparence a détecté un fork simulé ;
6. le tirage a des vecteurs reproductibles et une règle de panne drand.

Avant le premier scrutin engageant pour le projet s'ajoutent la revue externe ciblée de composition et la répétition de la cérémonie des trustees.

### Tests d'autorisation et d'état

- un Résident ne peut jamais voter, soutenir un RIC/recours ou entrer dans un pool civique ;
- une configuration d'espace ne peut abaisser un plancher ;
- politique et snapshot ne changent pas rétroactivement ;
- aucun administrateur ne saute un état, ne change un seuil ni ne bloque silencieusement une transition due ;
- vote constitutionnel toujours direct ; seuil du blanc toujours renvoyé à l'étude ;
- franchissement concurrent d'un seuil ne produit qu'un scrutin ;
- enrôlement accepté, rejeté, révoqué et contesté suit le workflow signé ; une récupération n'efface ni l'historique ni le gel politique.

### Tests de tirage

- signature drand, chain hash et ronde vérifiés ;
- toute modification postérieure du manifeste ou du snapshot invalide le bundle ;
- deux implémentations reproduisent seed, ordre, sélection et réserves ;
- refus et exemptions prennent le prochain rang sans re-tirage ;
- arrêt drand suit la règle prépubliée et ne permet aucun choix opérateur.

### Tests Belenios et opérations

- aucun email réel dans claims, logs, listes ou archives ;
- mappings privés inventoriés, durée et purge testées ;
- re-vote, panne IdP, reprise, archive et vérification officielle ;
- deux moniteurs reçoivent des vues différentes et déclenchent l'incident ;
- runbook trustees répété, parts sauvegardées et quorum restauré ;
- booth officiel utilisable si l'intégration UI casse.

L'incident de Bâle-Ville de mars 2026 concernait Swiss Post, pas Belenios : 2 048 votes électroniques n'ont pas pu être déchiffrés après un problème opérationnel de supports de clés. Il sert de leçon de cérémonie, sans être présenté comme une faille de Belenios ([communiqué officiel](https://www.bs.ch/medienmitteilungen/2026-e-voting-basel-stadt-gibt-analyse-zu-den-umstaenden-und-ursachen-des-vorfalls-bei-der-abstimmung-vom-8-maerz-2026-auftrag)).

### Tests de transparence et supply chain

- preuve d'inclusion et de cohérence, checkpoint cosigné, témoin indisponible et fork/gossip ;
- requête acceptée mais non incluse détectée à l'échéance ; rejet signé et contestable ;
- build reproductible, SBOM, hashes d'artefacts, dépendance compromise simulée ;
- aucune ressource cryptographique téléchargée à l'exécution ;
- promotion de release et modification de politique revues par deux personnes.

### Tests IA et expérience

- omissions de positions minoritaires, citations inexistantes, biais de cadrage et injection de prompt ;
- conservation du texte source et provenance du modèle/prompt ;
- contestation humaine et publication d'une correction ;
- fournisseur indisponible ou compromis sans blocage du vote ;
- accessibilité clavier, lecteur d'écran, faible littératie et voie non numérique.

## 7. Priorités consolidées

### Bloquants avant code produit

1. Corriger le modèle de confiance et de données de Belenios dans 01/03/05.
2. Démontrer le contrat OIDC sans email réel, avec version et fallback verrouillés.
3. Ratifier l'architecture hybride, ses invariants et ses deux capacités MVP.
4. Rendre les droits Citoyen/Résident non abaissables et fondés sur juridiction/snapshot.
5. Choisir la frontière IAM et intégrer récupération, passkeys et gel politique.
6. Compléter le modèle RGPD, supply chain, disponibilité et exploitation.

### Importants avant premier scrutin engageant

1. Journal témoigné, moniteurs Belenios, règles de fork et reçus de soutien.
2. Runbook trustees répété et opérateurs réellement séparés.
3. Évaluation IA, principal déclaré et recours humain.
4. Vocabulaire honnête du dogfooding et estimation recalculée.
5. Revue externe de la composition, pas seulement des composants.

### Différables sans affaiblir la démonstration centrale

1. Semaphore et signature DUDH.
2. EUDI/BBS/BBS#.
3. Taler et `dn-pay`.
4. Booth personnalisé et vérificateur TypeScript indépendant.
5. Institutions nationales complètes, double majorité et tirages stratifiés.

## 8. Questions d'arbitrage restantes

1. La doctrine exige-t-elle une blockchain littérale, ou les propriétés de registre vérifiable et témoigné ? La seconde formulation est recommandée.
2. VCAST accepte-t-elle le patch OIDC, documente-t-elle la rétention et propose-t-elle un support compatible avec l'auto-hébergement ?
3. Keycloak réduit-il effectivement le coût total dans l'environnement de l'équipe ?
4. Qui opérera indépendamment `dn-id`, Belenios, trustees, moniteurs et témoins au pilote ?
5. Quelle règle publique suspend ou prolonge un scrutin lors d'une panne d'identité ou d'une divergence de vues ?
6. Quelle durée de conservation des mappings Belenios est juridiquement et techniquement nécessaire ?
7. Le budget de soutiens RIC accepte-t-il la liaison transitoire du MVP, ou doit-il sortir du MVP ?
8. Quel est le premier partenaire externe dont les enjeux sont compatibles avec le domaine d'emploi de Belenios ?

## Conclusion franche

La spécification est **prête à lancer M0**, c'est-à-dire les arbitrages, les prototypes d'intégration et la conformité. Elle n'est **pas prête à lancer l'implémentation du MVP comme produit**.

Ce n'est pas une demande de refonte générale. Les frontières en trois produits et la délégation de la cryptographie électorale restent utiles. La correction nécessaire porte sur le coeur : garanties Belenios honnêtes, contrat d'identité démontré, autorisation constitutionnelle, architecture de démocratie hybride, transparence en direct et exploitation réelle.

Les cinq actions à accomplir avant la première ligne de code produit sont :

1. ratifier les invariants et le vocabulaire, y compris Membre distinct de Citoyen ;
2. exécuter le spike Belenios/OIDC/credauth de bout en bout et obtenir la position de VCAST ;
3. écrire `Spec/07-institutions.md` à partir de la section 2, avec tirage et recours représentatif au MVP ;
4. choisir la frontière IAM après spike Keycloak/natif et fermer la récupération politique ;
5. accepter le nouveau modèle de menace, la DPIA, le journal témoigné et les runbooks avant le développement métier.
