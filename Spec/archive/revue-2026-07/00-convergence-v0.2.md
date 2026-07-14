# 00 — Convergence v0.2 : base de révision du corpus

**Date :** 14 juillet 2026  
**Statut :** base de travail unique ; ratifications du 14 juillet 2026 transcrites dans les journaux (D116, D117 au journal racine ; S010, S012, S013, S016 à S023 dans `Spec/DECISIONS.md`) ; P-S011, P-S014 et P-S015 en attente de spike  
**Portée :** modifications à apporter à `CLAUDE.md`, à `Final/`, aux journaux de décisions, à `Spec/` et au chemin de construction  
**Supersède comme base de travail :** [`00-convergence-v0.1.md`](00-convergence-v0.1.md) et [`PROPOSITION-DE-CONVERGENCE-2026-07.md`](PROPOSITION-DE-CONVERGENCE-2026-07.md)  
**Effet immédiat :** aucun document normatif n'est modifié par cette note ; les documents de la revue croisée sont archivés dans le [même répertoire](./)

Cette v0.2 fusionne les trois passes adversariales résumées dans `00-convergence-v0.1.md` et la révision indépendante sourcée. Elle ne juxtapose pas leurs conclusions : lorsqu'elles divergent, elle retient la formulation établie par les sources primaires, classe l'incertitude comme telle et laisse les choix doctrinaux au décideur. `REVISION-2026-07.md` (inachevé) reste un apport de revue consulté en amont, archivé au même endroit ; il n'est ni remplacé ni rendu normatif par la présente fusion.

## Résumé exécutif

La direction générale de la spécification reste défendable : trois produits séparés, identité commune, Belenios plutôt qu'une cryptographie électorale maison, IA hors de la chaîne de décision, paiement hors du MVP et limites explicitement reconnues. Elle n'est toutefois **pas prête pour le code produit** ni pour une décision présentée comme gouvernance publique réelle.

Six chantiers conditionnent la v0 :

1. Le modèle de confidentialité de Belenios est faux dans `Spec/01` et `Spec/05`. Belenios conserve le lien `login OIDC -> credential -> bulletin chiffré`. Le rôle de l'autorité de credentials est l'éligibilité et l'anti-bourrage, pas une troisième serrure nécessaire au secret.
2. Le client OIDC de Belenios 3.3 est incompatible avec le contrat prévu pour `dn-id` : email demandé et préféré, absence de PKCE et de nonce, claims DN ignorés. L'intégration doit être démontrée et corrigée avant de figer l'IAM.
3. L'architecture technique ne représente pas le coeur du modèle : la démocratie hybride. Elle sait organiser un débat puis un vote direct, mais pas tirer les représentants, gérer leurs mandats, instruire une décision, ouvrir une période probatoire ni déclencher automatiquement un recours citoyen.
4. Les droits politiques ne sont pas des invariants : la configuration d'un espace peut aujourd'hui abaisser le niveau requis. Il faut séparer assurance d'identité, résidence, citoyenneté, juridiction et photographie électorale, puis imposer des planchers constitutionnels non abaissables.
5. Le modèle de menace ne couvre pas encore correctement la disponibilité de l'IdP, la récupération de compte, la chaîne d'approvisionnement, l'administration, l'équivocation du tableau public, les cérémonies de trustees ni les flux de données personnelles.
6. Le plan mélange démonstration, code produit et montée en assurance. Il doit commencer par un M0 de décisions et de spikes, puis livrer une tranche hybride verticale avant les fonctions différables.

La recommandation est donc : **autoriser immédiatement des spikes jetables M0, puis ouvrir chaque flux de code produit après son gate propre**. Les spikes Belenios, IAM et transparence ne bloquent que les flux qui en dépendent. Semaphore, EUDI, un booth personnalisé, un vérificateur TypeScript indépendant et Taler ne doivent pas bloquer le noyau institutionnel.

## 0. Méthode et niveaux de certitude

Le document emploie quatre statuts :

- **Confirmé** : affirmation vérifiée dans une source primaire ouverte ou dans le corpus local.
- **Réfuté** : affirmation contredite par une source primaire ; l'absence de preuve seule relève de « non établi ».
- **Non établi** : information plausible mais non démontrée par les sources primaires examinées.
- **Décision proposée** : choix d'architecture ou de doctrine ; ce n'est pas un fait.

Les notes de `Spec/recherche/` restent des instantanés datés. Elles ne doivent pas être réécrites silencieusement : les corrections iront dans un errata daté et dans une nouvelle version du chemin de construction.

Les règles de fusion sont les suivantes :

1. une conclusion factuelle conserve sa source primaire et sa date de vérification ;
2. une absence trouvée dans un périmètre de recherche ne devient jamais une preuve d'inexistence ;
3. les identifiants `P-S…` restent des propositions et ne sont pas copiés dans `Spec/DECISIONS.md` avant ratification ;
4. les exigences institutionnelles de la section 2 cadrent le futur `Spec/07-institutions.md`, qui deviendra leur propriétaire normatif après validation ;
5. une formulation plus prudente remplace toute promesse absolue que l'architecture ne démontre pas ;
6. chaque URL citée est rouverte au moment de sa transcription dans un document normatif (règle D115) ; pour Belenios, le dépôt officiel est le GitLab VCAST (gitlab.com/vcast.vote/belenios, miroir GitHub glondu/belenios), les liens gitlab.inria.fr étant à remplacer à cette occasion.

Les principes fonctionnels utilisés comme critères sont la souveraineté des Citoyens et la démocratie hybride ([2.2](<../../../Final/02. Les principes fondamentaux/2.2. La démocratie hybride.md>)), le tirage au sort et la rotation ([3.2](<../../../Final/03. Les Citoyens/3.2. La représentation.md>)), le vote et le recours ([3.3](<../../../Final/03. Les Citoyens/3.3. Le vote.md>)), le RIC ([3.4](<../../../Final/03. Les Citoyens/3.4. Le RIC.md>)), ainsi que D074, D105, D106, D108 et D112 ([décisions doctrinales](../../../DECISIONS.md)).

## 1. Arbitrage factuel qui commande la révision

### 1.1 Belenios : données détenues et secret réel

**Confirmé.** Dans le tag 3.3.0, Belenios persiste un `Extended_record` reliant le login authentifié au credential et un `Credential_mapping` reliant le credential au hash du bulletin. Sa propre classification décrit cette base interne comme permettant d'établir un lien entre un votant et son bulletin chiffré, et la classe « Very sensitive » ([code 3.3.0](https://gitlab.inria.fr/belenios/belenios/-/blob/3.3.0/src/web/server/common/web_persist.ml#L467-578), [classification officielle](https://www.belenios.org/data-Belenios-en.pdf)).

La garantie doit être écrite selon deux configurations différentes :

| Configuration | Ce que Belenios peut relier seul | Réattribution civile | Accès au choix en clair |
|---|---|---|---|
| Belenios 3.3 actuel avec email réel | Email, credential et bulletin chiffré | Directe par l'email | Exige en plus l'accès aux clés de déchiffrement ou une rupture de la cryptographie |
| Cible DN avec alias opaque borné au scrutin | Alias, credential et bulletin chiffré | Exige la table de correspondance de `dn-id` ou une autre corrélation, notamment par métadonnées | Exige encore l'accès au seuil de clés effectivement configuré ou une rupture de la cryptographie |

**Réfuté.** Relier le login ou alias présenté à Belenios à son bulletin chiffré n'exige pas de compromettre `agora-credauth` ni les trustees. Avec un email réel, l'attribution civile est directe ; avec un alias opaque, elle exige normalement une réattribution par `dn-id`, sans exclure une corrélation probabiliste par IP, horaires ou journaux. `agora-credauth` assure l'éligibilité et l'anti-bourrage, pas le secret. Les trustees protègent le contenu seulement si un vrai seuil externe est configuré ; la spec ne doit pas présumer ce quorum sans le démontrer.

**Décision proposée.** Aucun email réel n'est envoyé à Belenios. L'identifiant exposé est au minimum pairwise et, pour éviter la liaison entre scrutins, idéalement propre au scrutin ; cette capacité reste à démontrer. `dn-id` et Belenios sont exploités par des équipes, comptes, secrets et machines administratives distincts lors d'un scrutin réel. La suppression des mappings privés après la période de contestation devient une exigence de rétention à démontrer au spike ; elle n'est pas présumée disponible aujourd'hui.

### 1.2 Belenios : contrat OIDC incompatible

**Confirmé.** Le client OIDC 3.3 demande `openid profile email`, choisit l'email avant `sub`, n'implémente ni PKCE, ni nonce, ni `code_verifier`, et récupère l'identité par UserInfo plutôt que par validation d'un ID Token ([code OIDC 3.3.0](https://gitlab.inria.fr/belenios/belenios/-/blob/3.3.0/src/web/server/common/web_auth_oidc.ml)). Le `pairwiseIdentifier` par défaut a par ailleurs été retiré de `node-oidc-provider` 9.4.1 ; un déploiement qui le veut doit fournir sa propre fonction, dont la construction exacte reste à concevoir et auditer ([changelog officiel](https://github.com/panva/node-oidc-provider/blob/main/CHANGELOG.md)).

Deux exigences ne sont pas dérogeables : aucun email réel n'est exposé et l'identité authentifiée est liée à l'émetteur et au client par un profil OIDC/OAuth explicitement validé ([OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html#IDTokenValidation)). Un alias synthétique corrige la fuite d'identité ; il ne corrige ni une validation de token absente, ni un mauvais lien entre ID Token et UserInfo.

L'ordre de traitement proposé est :

1. patch amont chez VCAST : PKCE S256, nonce, préférence configurable pour `sub`, suppression de la dépendance à l'email et validation explicite de l'ID Token et du contrat ;
2. si le patch tarde, profil de compatibilité ou passerelle bornée qui valide le contrat et normalise l'identifiant ; seule l'absence temporaire de PKCE peut être soumise à dérogation pour ce client web confidentiel, après revue ;
3. l'email synthétique `<alias-scrutin>@vote.invalid`, différent pour chaque scrutin, n'est qu'un repli de confidentialité à date d'expiration ; jamais l'adresse réelle.

Le pré-provisionnement de la liste avec des `sub` pairwise ou des alias propres au scrutin est une hypothèse plausible, pas encore une intégration démontrée. La stabilité attendue, le cycle de vie, l'absence de collision, la validation de `iss`/client/expiration et le lien entre les réponses OIDC et UserInfo font partie du spike.

### 1.3 Belenios : propriétés du vote et domaine d'emploi

**Confirmé.** Belenios ne fournit pas de propriété cast-as-intended et ne possède pas un bulletin board cohérent par construction. Un serveur malveillant peut présenter des vues différentes ; la documentation demande des auditeurs actifs ([caveats officiels, avril 2025](https://www.belenios.org/caveats.pdf), [instructions de vérification](https://www.belenios.org/instructions.html)).

La spécification et le texte doivent employer les propriétés séparément :

| Propriété | MVP Belenios connecté | Limite ou parade |
|---|---|---|
| Éligibilité et anti-double-comptage | `dn-id` + snapshot + credauth + contrôles Belenios | L'unicité humaine dépend de l'enrôlement ; Belenios ne la prouve pas |
| Recorded-as-cast | Disponible si le votant conserve son tracker et le compare à une vue indépendante | Ne prouve pas que le terminal a chiffré le choix affiché ; une vue contrôlée par le même serveur ne suffit pas |
| Cast-as-intended | Non | Environnements supervisés d'abord ; second canal seulement comme cible future |
| Tallied-as-recorded | Preuves Belenios et vérificateur officiel | Vérification active et archivage requis ; l'outil officiel n'est pas une implémentation indépendante |
| Secret de l'association | Partiel | Corrélation décrite en 1.1, séparation opérationnelle et rétention minimale |
| Résistance à la coercition | Modérée par re-vote | Ne rend pas la coercition impossible |
| Cohérence du tableau public | Non native | Moniteurs indépendants, reçus, journal témoigné et procédure d'incident |

Le service public indique un domaine d'environ 2 000 électeurs, à enjeu modéré et pour un scrutin reportable ; sa limite de 2 500 n'est pas démontrée comme une limite dure du moteur ([analyse de sécurité](https://www.belenios.org/analyse-secu.pdf), [service public](https://vote.belenios.org/v3/)). C'est adapté au dogfooding et à un pilote faible enjeu, pas une preuve de passage à l'échelle nationale.

Une campagne externe CSPN sur Belenios 1.19 a été menée sans certification finale ; aucune évaluation indépendante publique de la branche 3.x n'a été trouvée ([retour SSTIC 2024](https://www.sstic.org/media/SSTIC2024/SSTIC-actes/belenios_the_certification_campaign/SSTIC2024-Article-belenios_the_certification_campaign-bossuat_brocas_kovacs_gaudry_glondu_cortier.pdf)). Cela ne réfute pas la qualité du protocole ; cela interdit de présenter la version retenue comme auditée indépendamment.

### 1.4 Belenios : gouvernance et intégrabilité

**Confirmé.** Depuis décembre 2024, VCAST porte le développement et la maintenance commerciale, tandis que l'instance académique continue séparément ([annonce VCAST](https://www.belenios.net/), [équipe](https://www.belenios.org/aboutus.html)). L'expression « Belenios (INRIA) » est périmée ; « Belenios n'est plus académique » serait également trop absolu.

`belenios_jslib` est un artefact js_of_ocaml utilisé par le booth officiel, pas une API publique versionnée sur npm. La branche 4.0 prépare des ruptures de formats et l'API v7 ([changelog amont](https://gitlab.inria.fr/belenios/belenios/-/blob/master/CHANGES.md)). L'autorité de credentials externe, disponible dans la série 3.2, est une interface récente et centrale pour DN ([protocole amont](https://gitlab.inria.fr/belenios/belenios/-/blob/3.3.0/doc/cred.md)). Aucun déploiement public de production n'a été établi dans cette revue ; son protocole suppose notamment de protéger le serveur pendant le setup. Le plan doit donc verrouiller un tag, tester ces deux contrats de bout en bout et conserver le booth officiel comme mode de repli. Un contrat VCAST peut réduire le risque de support ; il ne supprime pas la concentration de connaissance amont.

### 1.5 Semaphore : correction d'un diagnostic trop fort

**Non établi.** Les sources primaires examinées ne permettent pas d'écrire « PSE a fermé » ni « Semaphore est orphelin ». L'Ethereum Foundation annonce une restructuration et 54 départs, pas la fermeture de PSE ([annonce EF, 23 juin 2026](https://blog.ethereum.org/2026/06/23/ef-structure)).

**Confirmé.** La page PSE décrit Semaphore comme suivi pour les corrections, sans développement fonctionnel actif ; le dépôt n'est pas archivé et la version 4.14.3 a été publiée le 8 juillet ([statut PSE](https://pse.dev/projects/semaphore), [release 4.14.3](https://github.com/semaphore-protocol/semaphore/releases/tag/v4.14.3)). La V4 a une revue interne PSE ; l'audit externe publié concerne la V3 ([documentation des audits](https://docs.semaphore.pse.dev/)). La génération des preuves dépend d'artefacts récupérés hors du paquet, ce qui impose contrôle d'intégrité et auto-hébergement ([code de génération](https://github.com/semaphore-protocol/semaphore/blob/main/packages/proof/src/generate-proof.ts), [registre d'artefacts](https://github.com/privacy-ethereum/snark-artifacts)).

**Décision proposée.** Qualifier Semaphore de primitive en maintenance corrective dont la pérennité active n'est pas garantie. Sortir la signature DUDH du chemin critique ; si elle revient, vendoriser circuits et artefacts, vérifier leurs hashes, interdire le téléchargement à l'exécution, nommer un mainteneur interne et budgéter la reprise.

### 1.6 EUDI, BBS et pile TypeScript

**Confirmé.** Les bibliothèques client de l'implémentation de référence EUDI examinées sont Kotlin/JVM et Swift, par exemple [OpenID4VP Kotlin](https://github.com/eu-digital-identity-wallet/eudi-lib-jvm-openid4vp-kt) et le [wallet kit iOS](https://github.com/eu-digital-identity-wallet/eudi-lib-ios-wallet-kit). Leurs propres README les qualifient encore de versions initiales impropres à un usage de production sans ingénierie supplémentaire. Des briques TypeScript existent à l'OpenWallet Foundation : [oid4vc-ts](https://github.com/openwallet-foundation-labs/oid4vc-ts), [dcql-ts](https://github.com/openwallet-foundation-labs/dcql-ts), [sd-jwt-js](https://github.com/openwallet-foundation/sd-jwt-js) et [EUDIPLO](https://github.com/openwallet-foundation/eudiplo). Elles offrent un chemin d'expérimentation, mais leur jeunesse et leurs API pré-1.0 ne permettent pas de les présenter comme équivalent de référence certifié.

Le draft BBS v10 porte une échéance au 12 juillet 2026 et n'est pas un RFC au 14 juillet ; le datatracker le conserve comme document actif du groupe de recherche ([IRTF/CFRG](https://datatracker.ietf.org/doc/draft-irtf-cfrg-bbs-signatures/)). Aucun SDK BBS# de production n'a été vérifié dans cette passe. BBS/BBS# ne doit donc pas être figé dans l'architecture de phase 2 ; l'interface d'identité doit pouvoir remplacer le format de credential.

Le projet TypeScript de primitives Swiss Post est actif et Apache-2.0, mais son README limite explicitement son périmètre à une partie des primitives client. Il ne contient ni protocole complet, ni DKG, ni mixnet Bayer-Groth ([dépôt officiel](https://gitlab.com/swisspost-evoting/crypto-primitives/crypto-primitives-ts)). C'est une source de conventions et de vecteurs de tests, pas la preuve qu'une phase 3 entièrement TypeScript est prête.

### 1.7 IAM : Keycloak mérite l'arbitrage, pas l'adoption implicite

**Confirmé.** Keycloak 26.7 fournit OIDC/SAML, gestion de compte et d'administration, WebAuthn/passkeys, MFA, récupération et mapper pairwise ([release 26.7](https://www.keycloak.org/2026/07/keycloak-2670-released), [guide d'administration](https://www.keycloak.org/docs/26.7.0/server_admin/)). Le [registre de certification OpenID](https://openid.net/certification/certified-openid-connect-implementations-2/) ne permet pas d'attribuer automatiquement une certification propre à cette version.

**Décision proposée.** Le candidat privilégié est Keycloak pour les sessions, authenticators, passkeys, MFA et récupération technique. `dn-id` reste le service métier TypeScript des statuts, juridictions, examens, credentials, pseudonymes et snapshots. Un spike comparatif doit mesurer cette option contre un IAM natif complet ; comparer uniquement les langages fausserait l'arbitrage.

Les chiffrages « 4 à 6 mois-homme » pour l'IAM natif et « 1,25 Go par pod » pour Keycloak, présents dans la v0.1, ne sont pas conservés comme faits : ils n'étaient pas adossés à une mesure locale reproductible. Ils deviennent des métriques du spike.

### 1.8 Transparence : journal, témoins et antériorité sont trois fonctions

**Confirmé.** Tessera fournit un journal append-only à tuiles, checkpoints, preuves d'inclusion et de cohérence. Les témoins cosignent des checkpoints selon le protocole C2SP ([Tessera](https://github.com/transparency-dev/tessera), [tlog-witness](https://github.com/C2SP/C2SP/blob/main/tlog-witness.md)). OpenTimestamps établit l'antériorité d'un digest ; il ne détecte pas à lui seul deux vues concurrentes ([OpenTimestamps](https://opentimestamps.org/)).

La parade à expérimenter est :

1. le service métier produit un événement et un reçu signé ;
2. l'événement reçoit une preuve d'inclusion dans un journal ;
3. plusieurs témoins administrativement indépendants, dotés d'une mémoire anti-fork, cosignent les checkpoints selon une politique de quorum et d'intersection publiée ;
4. des moniteurs et clients appliquent une règle commune de checkpoint minimal accepté et échangent ces checkpoints par gossip ;
5. les checkpoints sont ensuite ancrés pour l'antériorité.

Limites à écrire : un journal ne prouve pas qu'une requête censurée avant admission a existé ; un reçu d'acceptation ou de rejet est nécessaire. Il ne prouve pas non plus que chaque soutien correspond à un humain éligible distinct. Des témoins sans indépendance réelle ne constituent pas un contre-pouvoir, et des quorums disjoints peuvent encore accepter des branches différentes si la politique d'intersection est mal conçue. Tessera reste un candidat technique à valider, pas une décision doctrinale.

Le journal civique ne publie ni identité, ni pseudonyme politique stable, ni contenu privé. **Candidat à expérimenter sous P-S014, pas architecture ratifiée :** pour les soutiens, publier une racine Merkle par campagne et lot temporel, accompagnée du nombre accepté ; chaque auteur conserve en privé reçu, nonce et preuve de feuille. Le spike doit fixer séparation de domaine, canonicalisation, taille/délai des lots et preuves de rejet. Ce batching réduit le graphe temporel public sans l'abolir et ne transforme toujours pas l'enrôlement en fait cryptographiquement prouvé. Il détecte mieux les suppressions que les ajouts inventés : avant une gouvernance publique, il faudra une autorisation de soutien vérifiable ou une cosignature indépendante liée à l'éligibilité. Au dogfooding, ce risque ne peut être accepté que comme risque borné de déclenchement indu d'un scrutin, jamais comme preuve d'un seuil citoyen sincère.

Pour Belenios, le journal ne remplace pas les moniteurs : ceux-ci doivent capturer en direct les états du bulletin board et y publier leurs digests. Une vue ciblée uniquement vers un votant peut encore échapper aux moniteurs ; les trackers et signalements des votants complètent la détection.

### 1.9 Taler : cible conditionnelle, hors MVP

**Confirmé.** L'action Horizon Europe 101135475 identifiée court jusqu'au 30 novembre 2026. Cette échéance est un risque de continuité du financement de consortium, pas la preuve de l'arrêt de GNU Taler ([CORDIS](https://cordis.europa.eu/project/id/101135475)). Les paquets npm publiés sont figés depuis 2021 ; toute intégration passe par une compilation depuis git.taler.net, avec une API en évolution rapide.

L'article 79 de l'AMLR contient une branche générale visant les comptes permettant l'anonymisation ou une obfuscation accrue et s'applique à partir du 10 juillet 2027 ([règlement 2024/1624](https://eur-lex.europa.eu/legal-content/FR/ALL/?uri=CELEX%3A32024R1624)). Il constitue l'exposition juridique principale identifiée, mais son application exacte dépend de la qualification de l'instrument et de l'opérateur. Taler Operations indique ne pas être supervisée par la FINMA ([site officiel](https://www.taler-ops.ch/en/)). Les procédures VQF décrites par la documentation de déploiement ne suffisent pas à démontrer une affiliation ou une qualification réglementaire précise ([documentation Taler](https://docs.taler.net/deployments/tops.html)).

**Décision proposée.** Maintenir Taler comme candidat cible, sans l'appeler conformité réglementaire acquise. Exiger avant `dn-pay` un avis juridique sur l'art. 79, la qualification monétaire, l'opérateur, les licences et la continuité de maintenance.

### 1.10 RGPD et disponibilité

**Réfuté.** `dn-id` ne sera pas le seul détenteur de données personnelles. Un pseudonyme réattribuable, les IP, horaires, données de participation, mapping privé de Belenios et textes envoyés au fournisseur d'IA sont susceptibles d'être des données personnelles au sens de l'article 4 et du considérant 26. Débats, soutiens et métadonnées de participation peuvent en outre révéler des opinions politiques, catégorie particulière visée par l'article 9 ([RGPD](https://eur-lex.europa.eu/eli/reg/2016/679/oj/fra)).

La v0 exige donc diagrammes de flux, finalités, bases et exceptions applicables, durées, rôles de responsable/sous-traitant, minimisation chez le fournisseur IA, transferts, droits, procédure d'incident et DPIA initiale avant données réelles. La DPIA est réévaluée avant M3 et M5 ; une consultation préalable est instruite si un risque résiduel élevé subsiste. `dn-id` est aussi sur le chemin de disponibilité du vote OIDC : aucune dérogation faible ne doit être improvisée pendant une panne. La règle constitutionnelle doit prévoir suspension ou prolongation publique selon des seuils de disponibilité préétablis.

### 1.11 Opportunités d'accélération consolidées

| Brique | Verdict | Usage proposé et fausse économie évitée |
|---|---|---|
| Keycloak | **Réutiliser si le spike valide** | Déléguer sessions, passkeys, MFA, récupération technique et OIDC ; ne pas lui confier les statuts politiques. Réécrire ces fonctions en TypeScript n'est pas une accélération. |
| drand | **Réutiliser après spike** | Source d'aléa candidate du tirage MVP, dans le protocole borné de 2.5. Ne résout ni l'intégrité du pool, ni les recours, ni la disponibilité. |
| Tessera + témoins C2SP | **Réutiliser après spike** | Journal institutionnel et digests des moniteurs. Un tlog sans témoins indépendants ni gossip donne une fausse impression de non-équivocation. |
| Pile OWF TypeScript | **Réutiliser derrière un adaptateur, phase 2** | Accélère OpenID4VCI/VP sans service JVM obligatoire ; API et interopérabilité doivent rester remplaçables. |
| [Promptfoo](https://github.com/promptfoo/promptfoo) | **Réutiliser** | Harnais d'évaluation et de red team pour les synthèses IA. Corpus DN versionné, exécution en CI isolée et résultats conservés ; hooks et configurations sont traités comme du code de confiance, pas comme des données inertes. L'outil ne définit pas les critères politiques. |
| [Your Priorities](https://github.com/CitizensFoundation/your-priorities-app) | **Réutiliser sélectivement** | Étudier ses composants et patterns de code de débat, modération et administration. Ne pas importer sa politique configurable comme autorité constitutionnelle DN. |
| [tttc-light-js](https://github.com/AIObjectives/tttc-light-js) | **S'inspirer ; forker seulement après chiffrage** | Pipeline de cartographie des positions pertinent, mais le README dépend de Firebase Auth, GCS, Redis et Google Pub/Sub. Ce n'est pas une brique enfichable dans l'infrastructure DN. |
| [Polis](https://github.com/compdemocracy/polis) | **S'inspirer ou sidecar expérimental** | Utile pour cartographier des groupes d'opinion ; un test de sidecar doit utiliser un `xid` opaque et interdire le transit de l'identité réelle. Ne remplace ni le dossier contradictoire, ni les identités, ni la machine institutionnelle. |
| [MOSIP](https://github.com/mosip) | **S'inspirer, ne pas intégrer au MVP** | Reprendre les patterns d'enrôlement supervisé, adjudication, audit et recours. Une plateforme nationale d'identité et ses dépendances biométriques seraient disproportionnées pour `dn-id`. |
| Swiss Post `crypto-primitives-ts` | **S'inspirer** | Conventions et vecteurs de tests client ; éviter de le présenter comme SDK électoral complet ou transfert automatique de l'évaluation Swiss Post. |
| [Decidim](https://github.com/decidim/decidim) | **S'inspirer et réévaluer les reprises ciblées** | Ses espaces, autorisations, propositions et administrations sont une carrière de patterns. Adopter tout le socle Rails ne fournit ni les garanties Belenios, ni les invariants hybrides et déplace le coût vers l'intégration. |
| Semaphore | **Réutiliser sous conditions, hors noyau** | Signature DUDH seulement avec artefacts maîtrisés et propriétaire interne. La preuve porte sur l'appartenance au groupe et l'unicité par scope/nullifier sous les hypothèses du circuit ; elle ne prouve ni l'humanité ni la sincérité du groupe. L'inclure dans M1 serait une fausse dépendance critique. |

Le choix « TypeScript partout » n'est donc pas confirmé. TypeScript est cohérent pour le métier et l'interface ; les frontières IAM, vote, journal et cryptographie doivent privilégier le composant le mieux éprouvé, avec un contrat vérifiable.

### 1.12 Ce qui reste non établi au 14 juillet 2026

- l'acceptation d'un patch OIDC par VCAST, le contenu d'un contrat de support et la possibilité de purger proprement les mappings privés ;
- un déploiement public de production du protocole d'autorité de credentials externe retenu par DN ;
- une échelle Belenios démontrée au-delà du domaine documenté, ou un audit indépendant public de la branche 3.x ;
- une équipe et un financement pluriannuels nommés pour Semaphore, sans que cela permette de dire le projet abandonné ;
- un SDK BBS# de production, son statut IPR et la primitive de credential qui sera réellement disponible en phase 2 ;
- la qualification réglementaire exacte de Taler et la continuité de son financement après l'action Horizon identifiée ;
- le coût total Keycloak contre IAM natif dans l'environnement de l'équipe ;
- l'indépendance administrative des futurs trustees, moniteurs et témoins ; elle dépendra d'accords humains, pas du choix de logiciel.

## 2. Architecture cible de la démocratie hybride

### 2.1 Principe directeur

La démocratie hybride n'est ni un quatrième produit, ni un gabarit de sondage. C'est la machine institutionnelle de `dn-agora` : les organes traitent le quotidien, tandis que les Citoyens peuvent reprendre la main par recours ou RIC. Cette symétrie est le coeur de [2.2](<../../../Final/02. Les principes fondamentaux/2.2. La démocratie hybride.md>) et de [3.3](<../../../Final/03. Les Citoyens/3.3. Le vote.md>). La section en donne un **squelette cible consolidé**, pas encore une machine normative complète : les branches, autorités, délais et recours signalés comme ouverts doivent être fermés dans `Spec/07-institutions.md`.

```text
IAM (arbitrage P-S015)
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

Le MVP démontre deux capacités, et seulement deux, de cette architecture institutionnelle :

1. **tirage vérifiable** d'une commission parmi les Membres votants du projet, avec snapshot contestable, ronde future, remplaçants ordonnés et bundle rejouable ;
2. **acte représentatif avec recours** : un organe du projet adopte une règle réelle, une période probatoire s'ouvre, le seuil de soutiens déclenche automatiquement un scrutin direct et le résultat confirme, abroge pour l'avenir ou renvoie à l'étude.

Les mandats nationaux complets, la Cour réelle, les quatre formes de RIC en production, les tirages stratifiés et la double majorité restent spécifiés comme cible mais hors MVP. Le démonstrateur prouve ainsi « les représentants traitent le quotidien et les membres peuvent reprendre la main », pas seulement « la plateforme sait voter ».

La présente section fixe les **exigences d'architecture** à reporter dans `Spec/07-institutions.md` ; elle ne doit pas devenir une deuxième spécification normative. Après ratification, `07` sera l'unique propriétaire des schémas, encodages, algorithmes et machines à états exécutables. À sa publication, la présente section sera réduite à un renvoi daté : deux machines à états concurrentes ne doivent jamais coexister.

La base transactionnelle reste l'autorité d'exécution au MVP. Chaque transition politique critique écrit dans la même transaction un événement append-only via un outbox. L'état institutionnel (`committed_at`) et l'état de publicité (`publicly_witnessed_at`) sont deux dimensions distinctes ; la politique dit explicitement à quel instant naît l'effet juridique. Tant que l'événement n'a pas de preuve d'inclusion et de checkpoint accepté, sa publicité est `PENDING_PUBLICATION` : il n'est ni effacé, ni présenté comme publiquement final. Pour une transition politique critique, la voie dégradée se limite à `PAUSED`, prolongation ou annulation ; elle ne permet ni entrée en vigueur, ni exécution, ni ouverture d'un scrutin non témoigné. Quorum, timeout et bascule vers des témoins préengagés sont automatiques. Sous l'hypothèse que l'intersection de tout quorum accepté contient au moins un témoin honnête, des témoins hostiles isolés n'affectent que la disponibilité ; une coalition satisfaisant la politique d'acceptation reste une compromission du système. Cela évite d'imposer un event sourcing intégral tout en rendant une suppression ou une réécriture détectable une fois le checkpoint observé.

### 2.2 Objets de domaine

Le nouveau document d'architecture institutionnelle doit définir au minimum :

- `Jurisdiction`, `ConstitutionalPolicyVersion`, `DecisionRule`, `ActClassification`, `InstitutionalBody`, `Seat`, `Mandate` ;
- `Principal`, `CivicCredential`, `CredentialStatusOverlay`, `EligibilitySnapshot`, `EligibilityPool` ;
- `SortitionManifest`, `SortitionProofBundle`, `Selection`, `Alternate`, `Exemption`, `ConflictDisclosure` ;
- `Proposal`, `ProposalRevision`, `PreliminaryRoutingReview`, `FinalConstitutionalReview`, `RepresentativeVote`, `RepresentativeDecision` ;
- `StudyCommission`, `StudyDossier`, `MinorityOpinion` ;
- `ProbationPeriod`, `CitizenChallenge`, `RICCampaign`, `SupportCampaign`, `Support`, `Cooldown`, `SubjectIdentity` ;
- `DirectBallot`, `Result`, `ExecutionRecord`, `ProcedureHold`, `ProceduralAppeal`, `OversightCase` ;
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

`dn:level` peut rester un claim dérivé de compatibilité. La photographie électorale est référencée par le processus ; elle ne doit pas devenir un claim OIDC mutable envoyé à chaque service. Chaque snapshot est propre à une juridiction, une action et une version de politique. Un overlay signé, motivé, daté et contestable distingue compromission d'authenticator, perte juridique de statut, décès et suspension provisoire. L'autorisation précise si elle exige simultanément présence dans le snapshot et credential courant valide ; l'IdP ne peut pas réécrire silencieusement la photographie historique. La règle du processus précise aussi si le vote direct utilise le snapshot du soutien ou un nouveau snapshot à l'ouverture du scrutin.

Les planchers non abaissables sont :

| Action | Minimum constitutionnel |
|---|---|
| Lire un contenu public | Aucun compte |
| Commenter dans un espace informel | Configurable |
| Contribuer comme humain à une délibération officielle | Principal `HUMAN`, résidence valide et assurance humaine vérifiée équivalente au niveau 1, sauf règle plus stricte |
| Proposer ou soutenir un RIC/recours | Citoyen valide dans la photographie applicable |
| Voter | Citoyen valide dans la photographie applicable |
| Entrer dans un pool de tirage civique | Citoyen valide ; volontariat ou qualification selon le rôle |
| Gouvernance du projet avant D108 | Membre votant du projet, jamais présenté comme Citoyen DN |
| IA déclarée | Débattre selon politique ; jamais soutenir, voter, être tirée ou signer une décision humaine |

Un espace peut durcir un plancher, jamais l'abaisser. Le niveau 0 lit, suit et peut contribuer seulement dans les espaces informels qui l'autorisent ; il n'alimente pas comme humain vérifié la synthèse d'un processus officiel. Une modification de ces invariants suit le processus constitutionnel et une release auditée du Code ; ce n'est pas une option d'administration.

### 2.4 Invariants institutionnels

1. Toute action politique est évaluée contre une photographie d'éligibilité datée, immuable et propre au processus.
2. Texte, juridiction, politique, paramètres, dénominateur, délais, majorité, seuil du blanc et algorithme sont figés avant collecte ou scrutin.
3. L'adoption d'un changement constitutionnel exige toujours un vote citoyen direct qualifié ; une proposition irrecevable peut être rejetée par décision motivée, publiée et contestable.
4. Tout acte normatif représentatif défini par la politique constitutionnelle est exposé à une période probatoire et au recours ; les actes purement opérationnels n'y entrent pas automatiquement. `ActClassification` utilise des catégories fermées et une qualification contestable afin qu'un organe ne puisse pas étiqueter une norme comme opérationnelle.
5. Le franchissement d'un seuil crée une transition déterministe due. Aucun administrateur ni signataire humain ne peut la bloquer ou la déclencher prématurément. Un échec technique produit un état d'échec visible et la règle de reprise prépubliée.
6. La Cour qualifie procédure, identité du sujet et juridiction ; elle ne tranche pas l'opportunité. Ses motifs de rejet sont procéduraux et exhaustifs. Une incompatibilité avec la Constitution courante reroute vers la voie constitutionnelle au lieu de neutraliser le fond. Correction, reroutage, délai et appel sont des transitions publiées.
7. Une suspension a un motif fermé, une signature humaine, une durée maximale, une publication et une voie de recours. Les motifs techniques doivent être rattachés à une violation d'intégrité procédurale prévue par la doctrine.
8. Une IA n'autorise aucune transition. Une transition est soit déterministe selon la politique épinglée, soit autorisée par l'organe humain compétent et traçable.
9. Refus, exemption, conflit ou remplacement ne modifient jamais rétroactivement un tirage et n'autorisent aucun nouveau tirage de convenance.
10. Au niveau international, voix individuelles et juridictions satisfont séparément leur règle de majorité.
11. Les changements fonctionnels du Code suivent le processus législatif. Un correctif de sécurité urgent reste en attente de ratification ; un refus déclenche un rollback sûr ou, si celui-ci est impossible, une mesure compensatoire préspécifiée et publiquement suivie.
12. Toute demande effectivement traitée reçoit un accusé signé d'acceptation ou de rejet. La cible rend aussi la non-réponse contestable par une requête client signée et horodatée auprès d'un ingress indépendant ; son absence au MVP est une limite explicite. Toute transition acceptée vise une preuve d'inclusion ; l'absence de publication à l'échéance devient un incident visible.
13. L'horloge autoritative, les bornes inclusives des fenêtres et l'ordre transactionnel au franchissement d'un seuil sont définis avant ouverture.
14. Le dogfooding emploie `Membre votant du projet`, jamais `Citoyen`, même lorsque ses décisions sont réellement contraignantes pour le projet.

### 2.5 Tirage au sort vérifiable

Le texte impose deux pools civiques : tous les Citoyens pour certaines fonctions de contrôle et les volontaires pour les mandats longs ; les rôles spécialisés ajoutent une source `QUALIFIED` dont les critères restent publics. Les modes minimaux sont donc `ALL_CITIZENS`, `VOLUNTEERS` et `QUALIFIED`. Une élection est un autre mode de désignation, pas un pool. Le calcul doit rester rejouable et le renouvellement fractionné ([3.2](<../../../Final/03. Les Citoyens/3.2. La représentation.md>)).

#### Manifeste figé avant l'aléa

`SortitionManifest` publie et fait témoigner avant le tirage : juridiction, institution, rôle, type de pool, règle d'éligibilité, racine et effectif du snapshot, nombre de sièges et remplaçants, éventuelles strates, algorithme/version, `chain_hash` drand, ronde future exacte, règles d'acceptation, exemptions, conflits et procédure de panne. Toute mutation post-engagement est un incident visible ; elle n'autorise jamais l'opérateur à choisir un autre aléa après observation.

#### Photographie éligible

1. `dn-id` produit pour ce tirage des handles opaques uniques, non choisis par les personnes et jamais réutilisés. Leur dérivation doit être déterministe à partir d'un secret d'epoch engagé avant le manifeste et d'un identifiant déjà figé, afin d'interdire le grinding candidat par candidat après prédiction de l'aléa. Si le MVP ne démontre pas cette propriété, il documente explicitement l'hypothèse de non-collusion entre registre et quorum drand.
2. La liste canonique des handles opaques, son effectif et sa racine sont signés et publiés ; l'engagement ne publie aucune identité civile.
3. Chaque personne incluse reçoit une preuve de sa propre inclusion. Toute demande d'inclusion ou contestation reçoit une décision signée. Une personne qui se considère omise dispose d'une voie de recours ; une simple racine Merkle ne prouve pas à elle seule toutes les exclusions.
4. Une fenêtre de contestation se ferme avant la ronde future.
5. Le registre et un auditeur indépendant cosignent le snapshot après les recours.

Cette procédure détecte certaines omissions ; elle ne prouve pas cryptographiquement que le registre contient tous les vrais Citoyens. L'admission et le recours restent des fonctions institutionnelles.

#### Aléa et sélection

drand fournit une valeur publique issue d'une signature BLS à seuil. Son modèle documente qu'un quorum peut prédire des valeurs futures sans les modifier et qu'un déni de service peut arrêter la chaîne ; les clients doivent épingler le `chain_hash` et vérifier les signatures ([cryptographie](https://docs.drand.love/docs/cryptography/), [modèle de sécurité](https://docs.drand.love/docs/security-model/), [guide développeur](https://docs.drand.love/developer/), [League of Entropy](https://drand.love/loe/)).

Le profil candidat v1 ci-dessous doit être figé dans `Spec/07`, accompagné d'encodages et de vecteurs de test, avant toute implémentation produit. Il n'est pas interchangeable avec la variante HMAC esquissée dans la v0.1 : une seule construction sera ratifiée.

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

Au MVP, aucun fallback d'aléa : si la ronde exacte n'est pas disponible, le système attend selon la règle inscrite dans le manifeste et n'utilise ni `latest`, ni une ronde choisie par l'opérateur. Un futur mécanisme de secours ne sera admissible que si ses sources, son combinateur et un fait d'activation objectivement vérifiable ont été engagés avant la ronde. Toute impossibilité permanente ouvre un incident et une décision indépendante ; elle ne permet ni de choisir une valeur déjà observée, ni de relancer jusqu'à obtenir une composition jugée favorable.

#### Remplacements et rotation

```text
PLANNED -> ELIGIBILITY_REVIEW -> SNAPSHOT_LOCKED
        -> BEACON_PENDING -> DRAWN -> ACCEPTANCE_REVIEW
                                      | accepted + appeal window closed -> SEATED
                                      | signed refusal
                                      | adjudicated exemption/conflict + appeal closed
                                      v
                               NEXT_ORDERED_ALTERNATE
                                      | reserves exhausted -> SUPPLEMENTAL_DRAW_DUE
```

Il n'y a pas de nouveau tirage de convenance. Refus, exemption, conflit et décision d'inéligibilité sont signés ; les motifs publics sont minimisés, la preuve complète reste auditable et une fenêtre d'appel précède l'installation du remplaçant. Le prochain remplaçant de la même liste achève le mandat en cours. Si les réserves sont épuisées, un tirage supplémentaire distinct ne porte que sur les sièges vacants. Pour une rotation de 25 % par an, chaque cohorte a son manifeste et ses réserves ; les autres cohortes restent en place. L'interdiction d'un second mandat au même poste est vérifiée lors de la construction du pool.

Le bundle publié contient manifeste, snapshot, preuve drand, seed, scores, ordre, sélection et réserves. Deux vérificateurs séparément écrits doivent reproduire le résultat avant un usage institutionnel externe. Cette preuve établit le calcul à partir du snapshot ; elle ne prouve ni l'exhaustivité du pool, ni l'honnêteté du registre.

### 2.6 Mandats et rotation

```text
PLANNED -> SELECTED -> ACCEPTED -> ACTIVE
ACTIVE -> SUSPENDED -> ACTIVE | REVOKED | EXPIRED
ACTIVE -> RESIGNED | REVOKED | EXPIRED
```

Le `Mandate` référence un siège, un tirage ou une élection, une date de début, une date de fin et la cohorte de rotation. Un siège n'a au plus qu'un mandat actif et un mandat au plus qu'un titulaire actif. Autorité, motifs, durée et recours sont définis séparément pour suspension et révocation. Un remplaçant ordonné achève le mandat existant ; il n'obtient pas un nouveau mandat complet. Un RIC révocatoire accepté termine le mandat selon la politique épinglée et appelle le prochain remplaçant admissible. Le renouvellement fractionné agit sur des cohortes de sièges, jamais sur l'organe entier en une seule opération.

### 2.7 Commission d'étude et dossier

```text
PLANNED -> SORTITION -> SEATED -> STUDY
        -> DOSSIER_FROZEN -> PUBLIC_READING -> DISSOLVED
```

Le dossier contient texte versionné, sources, auditions, conflits d'intérêts, analyse d'impact, avis majoritaire, opinions minoritaires, productions IA avec provenance et signatures humaines. Une durée minimale de lecture publique précède la décision. Une nouvelle version substantielle du texte impose une nouvelle validation du dossier ou un retour explicite à l'étude.

Les commissions permanentes recommandent et surveillent ; elles ne disposent pas d'une transition de décision. La commission temporaire n'ouvre pas elle-même le scrutin.

### 2.8 Décision représentative avec recours

```text
DRAFT -> JURISDICTION_REVIEW -> STUDY -> DOSSIER_FROZEN
      -> FINAL_CONSTITUTIONAL_REVIEW
           | constitutional route -> DIRECT_BALLOT_REQUIRED
           | ordinary route -> REPRESENTATIVE_VOTE

REPRESENTATIVE_VOTE
  | rejected under pinned quorum/majority rule -> REJECTED -> CLOSED
  | no decision (tie, invalid quorum) -> RETURN_TO_STUDY | CLOSED
  | adopted normative -> ADOPTED_NORMATIVE

ADOPTED_NORMATIVE -> PENDING_PUBLICATION -> IN_FORCE_PROBATIONARY
                   -> CHALLENGE_OPEN(snapshot, threshold, deadline)
                      | threshold not reached at deadline -> FINAL
                      | threshold reached -> DIRECT_BALLOT_DUE

DIRECT_BALLOT_DUE -> PREPARING(preparation_deadline)
                  | preparation failure -> BALLOT_PREPARATION_FAILED
                  | prepared -> OPEN -> TALLY
                      | yes/no result        -> CONFIRMED | REPEALED_PROSPECTIVELY
                      | blank over threshold -> RETURN_TO_STUDY
                      | invalid ceremony     -> CANCELLED_TO_RERUN
```

Le recours épingle une photographie à son ouverture et convertit le pourcentage constitutionnel en nombre absolu. Les retraits antérieurs au seuil sont journalisés ; le soutien qui franchit le seuil écrit `DIRECT_BALLOT_DUE` dans la même transaction, puis la campagne est gelée et publiée. Cette transition ne dépend d'aucune signature humaine discrétionnaire. Une panne peut retarder la création du scrutin, mais produit `BALLOT_PREPARATION_FAILED`, une échéance publique et la procédure prépubliée de prolongation, reprise ou annulation.

La politique constitutionnelle précise si le corps habilité à voter est le snapshot du recours ou un nouveau snapshot figé à l'ouverture du scrutin ; ce choix n'est jamais implicite. La décision normative représentative reste en vigueur pendant la période probatoire. Une abrogation vaut pour l'avenir, sauf décision directe expresse conforme au droit applicable. L'effet d'un vote blanc au-dessus du seuil — maintien provisoire, suspension ou caducité pendant la nouvelle étude — reste un arbitrage doctrinal à fermer avant la spec normative.

### 2.9 Machine à états du RIC

```text
DRAFT_DELIBERATION
  -> PRE_SUPPORT_COLLECTION(threshold_rule_1)
       | reached -> FIRST_THRESHOLD_REACHED
  -> PREQUALIFICATION(type, jurisdiction, subject_identity, waiting_period)
       | rejected -> PROCEDURAL_APPEAL -> CLOSED | PREQUALIFIED
  -> FORMAL_SUPPORT_WINDOW(text, snapshot_2, absolute_threshold_2, deadline)
       | missed -> EXPIRED
       | reached -> QUALIFIED
  -> ROUTE_SELECTION
       | DIRECT_TEXT -> CONTRADICTORY_DOSSIER_FROZEN
       | STUDY_COMMISSION -> DOSSIER_FROZEN
  -> FINAL_PROCEDURAL_REVIEW
       | correction required -> ROUTE_SELECTION
       | rerouted -> CONSTITUTIONAL_ROUTE | OTHER_JURISDICTION
       | rejected -> PROCEDURAL_APPEAL -> CLOSED | FINAL_PROCEDURAL_REVIEW
       | timeout -> PROCEDURAL_DELAY_INCIDENT
       | cleared -> DIRECT_BALLOT
  -> DIRECT_BALLOT
       | ADOPTED -> EXECUTION -> CLOSED
       | REJECTED -> COOLDOWN
       | BLANK_THRESHOLD -> STUDY_COMMISSION -> DOSSIER_FROZEN
       | INVALID -> CANCELLED_TO_RERUN(incident_policy)
```

Les formes législative, abrogatoire, constitutionnelle et révocatoire sont des politiques du même workflow. Elles fixent seuil, majorité, carence et cible juridique. `SubjectIdentity` empêche de contourner la carence par simple reformulation ; sa qualification par la Cour est motivée et contestable. Le choix texte direct/commission est attaché au soutien ; l'égalité suit une règle prépubliée. Même la voie directe impose texte figé, contradiction et délai minimal de lecture. Le révocatoire inclut droit de réponse, limite par mandat, effet sur le siège et appel du prochain remplaçant. Le fait nouveau permettant de lever une carence est un avis motivé et contestable.

Le premier seuil soulève un choix non résolu : une phase sans limite de temps ne peut pas utiliser naïvement un snapshot éternel. `Spec/07` devra fixer une règle de dénominateur et d'epoch, ainsi que le sort des pré-soutiens entre deux photographies. La collecte formelle utilise ensuite un snapshot et un seuil absolu figés. Un RIC expiré est archivé ; sa reprise ou son clonage suit une règle explicite et ne contourne pas la carence.

Le budget simultané de soutiens reste une exigence cible. Recommandation pour le MVP : ne pas l'implémenter tant qu'une liaison temporaire côté `dn-id` et son coût de vie privée, ou une primitive privée remplaçable, n'ont pas été ratifiés. Les nullifieurs budgétés restent une piste de phase 2 ; ils ne sont ni une solution retenue, ni une raison de figer Semaphore ou BBS.

Chaque demande traitée reçoit un reçu signé d'acceptation ou de rejet. Pour rendre visible une non-réponse, la cible exige une requête signée par le client, horodatable auprès d'un ingress ou témoin indépendant, puis une preuve de délai dépassé. Sans cet ingress au MVP, la censure avant reçu reste une limite explicite. Chaque soutien accepté reçoit ensuite une preuve d'inclusion dans le lot de sa campagne ; la racine du lot et son effectif sont journalisés, pas le pseudonyme. Les retraits antérieurs au seuil suivent une politique épinglée ; `QUALIFIED` devient irréversible dès le franchissement. Cela détecte une suppression après acceptation ; cela ne prouve ni la sincérité publique de chaque identité, ni l'absence d'engagements inventés par un opérateur compromis. Le compteur MVP doit être décrit comme « engagements acceptés et journalisés, enrôlement audité », pas comme vérité cryptographique complète.

### 2.10 Contrôle, exécution et échelles

La Commission de surveillance peut poser une suspension procédurale bornée pour des motifs fermés rattachés à l'intégrité de la procédure : rupture de preuve, panne au-delà du seuil, conflit non traité, incohérence de vues ou violation de politique. Elle ne réécrit pas le résultat.

```text
REQUESTED -> REJECTED | EFFECTIVE
EFFECTIVE -> INDEPENDENT_REVIEW
           -> LIFTED | CONFIRMED_UNTIL(deadline) -> LIFTED | EXPIRED
```

Toute suspension est signée, publiée, limitée dans le temps et appelable devant une autorité distincte de celle qui l'a demandée. La politique précise si chaque échéance est gelée ou prolongée. Un état expiré ne se prolonge pas silencieusement.

La Cour constitutionnelle route le dossier vers la bonne juridiction, impose la procédure renforcée et statue sur les recours de procédure. Un avis effectif est signé par un humain identifié ; une IA peut préparer l'analyse mais ne tranche pas.

L'exécutif reçoit un `ExecutionRecord`, publie calendrier, actes et indicateurs, sans pouvoir modifier le texte adopté. Le retard devient un événement contestable.

La gouvernance du Code distingue la classification avant action :

```text
CLASSIFICATION -> TECHNICAL_PATH | LEGISLATIVE_PATH
urgence technique -> DEPLOYED_PENDING_RATIFICATION
                  -> RATIFIED | SAFE_ROLLBACK
                  -> COMPENSATING_MEASURE_PENDING_RATIFICATION
                       -> RATIFIED_REPLACEMENT | CONTROLLED_SHUTDOWN
```

Une autorité et un recours indépendants qualifient `ActClassification` ; le chemin technique ne permet pas de faire passer une modification fonctionnelle pour un correctif. Une mesure compensatoire n'est admise que lorsqu'un rollback sûr est techniquement impossible ; elle reste publiée, bornée et en attente d'une correction durable ratifiée ou d'un arrêt contrôlé.

La double majorité internationale est modélisée dès maintenant mais hors MVP : résultat individuel et résultat par juridiction sont calculés séparément selon la politique épinglée. Les petites cellules et métadonnées peuvent révéler des préférences ; un seuil de publication et une revue vie privée sont requis avant déploiement.

## 3. Décisions proposées à ratifier

Les identifiants `P-S…` signifient **proposition**. Ils ne doivent entrer dans `Spec/DECISIONS.md` qu'après arbitrage. Par défaut, le fondateur décide après avis technique ; une proposition conditionnée par un spike ne peut être ratifiée définitivement qu'avec le rapport, les artefacts et les critères de sortie associés. Après acceptation, `P-S012` devient `S012` ; après rejet, le numéro reste réservé à la traçabilité sans décision active. Le journal conserve statut, décideur, preuve examinée et date. Les décisions doctrinales racine recevront les prochains numéros libres vérifiés au moment de l'édition ; le présent document n'en préalloue aucun.

**État au 14 juillet 2026 :** S010 (volet descriptif), S012, S013, S016, S017, S018, S019, S020, S021, S022 et S023 sont ratifiés et transcrits dans `Spec/DECISIONS.md` ; les arbitrages doctrinaux sont consignés en D116 et D117 (journal racine). P-S011, P-S014 et P-S015 sont adoptés comme hypothèses de travail, leurs spikes M0-B autorisés (ordre : IAM, tirage, Belenios/journal ; contact VCAST immédiat) ; ratification définitive sur rapport.

### P-S010 — Garanties Belenios bornées

Distinguer alias Belenios -> bulletin chiffré, réattribution civile, accès au contenu, recorded-as-cast, cast-as-intended et tallied-as-recorded. Séparer les opérateurs de `dn-id` et Belenios ; configurer un vrai seuil de trustees ; négocier et tester la rétention/purge ; requalifier credauth en autorité d'éligibilité.

### P-S011 — Profil Belenios verrouillé et spike d'intégration

Verrouiller Belenios 3.3 pour le spike. Tester de bout en bout OIDC/UserInfo, fonction pairwise, alias propre au scrutin et pré-provisionnement, credauth, jslib, re-vote, archive, vérificateur, rétention et panne IdP. Patch amont préféré ; passerelle de compatibilité auditée en repli. Seule l'absence temporaire de PKCE peut être soumise à dérogation ; l'email synthétique propre au scrutin n'est qu'une protection de confidentialité. Conserver le booth officiel.

### P-S012 — Autorisation constitutionnelle

Séparer assurance, résidence, citoyenneté, appartenance au projet et validité. Les actions politiques reposent sur une photographie immuable et des planchers qu'un espace ne peut qu'augmenter.

### P-S013 — Démocratie hybride dans le MVP

Ajouter un module `institutions` dans `dn-agora`, spécifié dans `Spec/07-institutions.md`. Livrer au MVP un tirage vérifiable et un acte normatif d'organe avec période probatoire, soutien et déclenchement direct automatique. La ratification de P-S013 porte sur ces deux capacités. `07` doit fermer séparément le squelette cible du RIC, des mandats, commissions, contrôles et doubles majorités avant que ces fonctions soient qualifiées de complètement modélisées.

### P-S014 — Transparence en couches

Journal append-only, reçus d'acceptation/rejet, preuves d'inclusion, politique d'intersection des témoins, checkpoints cosignés, mémoire anti-fork, gossip et moniteurs pour la cohérence ; OpenTimestamps seulement pour l'antériorité. Tessera est un candidat remplaçable, pas une dépendance doctrinale.

### P-S015 — Frontière IAM

Comparer Keycloak à un IAM natif sur sécurité, fonctionnalités, exploitation, personnalisation et coût complet. Hypothèse privilégiée : Keycloak authentifie ; `dn-id` demeure l'autorité métier.

### P-S016 — Vie privée et disponibilité comme gate

DPIA, qualification des données d'opinion, cartographie des flux, rétention, minimisation IA et rôles juridiques avant identités réelles, puis réévaluation avant M3/M5. Au moins un authenticator résistant au phishing est obligatoire pour les actions politiques — passkey ou équivalent accessible — avec récupération suivie d'un gel et d'une ré-identification. Procédure publique de suspension/prolongation en cas de panne IdP.

### P-S017 — TypeScript par défaut, pas comme frontière de confiance

TypeScript reste le langage de l'interface, de l'orchestration et du métier. IAM, moteur de vote, journal ou cryptographie peuvent être polyglottes lorsqu'une brique éprouvée réduit le risque. Dépendances minimales, lockfiles, cache contrôlé, builds hermétiques, SBOM, provenance et revue à deux personnes pour la chaîne de vote.

### P-S018 — Semaphore conditionnel

Sortir la signature DUDH du chemin critique. Si elle est livrée : version gelée, circuits et artefacts auto-hébergés et hashés, aucun téléchargement à l'exécution, audit accepté, mainteneur et budget. L'artefact signé épingle une version précise du texte de la DUDH par son hash canonique : un compteur n'agrège jamais des signatures de versions différentes du texte. Formulation : appartenance au groupe, unicité par scope/nullifier et anonymat au sein de ce groupe sous les hypothèses du circuit ; sincérité du groupe auditée, pas prouvée par Semaphore.

### P-S019 — Dogfooding sans usurpation du terme Citoyen

Employer `Membre votant du projet`. La cohorte peut être décrite politiquement comme préconstituante, mais ce terme ne devient ni un claim ni une citoyenneté. Les décisions sont réellement contraignantes pour la gouvernance du projet, pas pour une collectivité publique. Le terme Citoyen DN est réservé à l'après-référentiel et examen prévus par D108.

### P-S020 — IA déclarée, évaluée et contestable

Créer un principal IA avec opérateur, modèle, version et délégation. Versionner prompts et sources, conserver les opinions minoritaires, évaluer biais, omissions, citations et injections, et offrir une contestation humaine. L'IA n'autorise ni ne signe aucune transition politique.

### P-S021 — Vérification progressive

`dn-verify` orchestre d'abord `belenios-tool`, archive les artefacts et expose leur résultat. Ce wrapper n'est **pas une deuxième implémentation indépendante**. Un port TypeScript ne devient une seconde preuve qu'après vecteurs croisés, indépendance de code et revue externe.

### P-S022 — Taler conditionnel et hors MVP

Maintenir GNU Taler comme candidat de paiement cible. Avis AMLR/e-money, opérateur, financement, intégration et pérennité sont des gates de la phase paiement.

### P-S023 — EUDI via un adaptateur remplaçable

Ne pas prétendre qu'il existe des bibliothèques EUDI TypeScript officielles équivalentes aux références Kotlin/Swift. Expérimenter la pile OWF TypeScript derrière un port interne stable, utiliser les implémentations de référence comme oracles d'interopérabilité et ne retenir aucune API pré-1.0 comme frontière durable.

### Gates de ratification

| Propositions | Statut au 2026-07-14 | Décideur | Preuve minimale attendue |
|---|---|---|---|
| `P-S010`, `P-S011` | S010 ratifié (volet descriptif) ; spike P-S011 autorisé | Fondateur après revue sécurité | Volet opérationnel de S010 et ratification de S011 : rapport et artefacts du spike Belenios, réponse VCAST, inventaire des données et test de rétention |
| `P-S012`, `P-S013`, `P-S019` | Ratifiées (S012, S013, S019) | Fondateur après validation doctrinale | Machines à états et vecteurs de tirage relus lors de l'écriture de `Spec/07` |
| `P-S014` | Spike autorisé (hypothèse Tessera + témoins C2SP) | Fondateur après revue sécurité/exploitation | Fork détecté, politique de témoins, timeout et reprise testés |
| `P-S015` | Spike autorisé (hypothèse Keycloak + dn-id métier) | Fondateur après comparatif IAM | Parcours passkey/récupération/alias, coût d'exploitation et surface de personnalisation mesurés |
| `P-S016`, `P-S017` | Ratifiées (S016, S017) | Fondateur avec relecteurs sécurité/RGPD | Preuves du gate à produire : DPIA, modèle de menace, SBOM, build et runbooks acceptés |
| `P-S018`, `P-S022`, `P-S023` | Ratifiées (S018, S022, S023) | Fondateur à la phase concernée | Conditions de chaque décision vérifiées à la phase concernée |
| `P-S020`, `P-S021` | Ratifiées (S020, S021) | Fondateur | Corpus IA et comportement de `dn-verify` démontrés avant leur flux respectif |

### Décisions doctrinales, consignées en D116 et D117

1. **Propriétés du vote par phases :** consigné le 2026-07-14 (D117) : le texte distingue inclusion, correspondance au choix, décompte, secret et coercition ; le MVP ne prétend pas fournir cast-as-intended.
2. **Neutralité du registre :** tranché le 2026-07-14 (D116), en deux volets : pour le vote et le registre civique, remplacer la blockchain littérale par les propriétés exigées (registre public, preuves, cohérence, témoins, antériorité et recours), avec blockchain possible comme ancrage ; pour la monnaie (CCDC du chapitre 5), conserver la blockchain littérale, qui y est réellement l'architecture cible. Cela résout la contradiction S005/S009 sans faire d'une technologie la doctrine ni amputer le message monétaire.
3. **Membre du projet distinct du Citoyen :** consigné le 2026-07-14 (D117, S019) : aucune cohorte cooptée ne reçoit le statut doctrinal de Citoyen.
4. **Démocratie hybride indivisible :** consigné le 2026-07-14 (D117) : une plateforme DN doit représenter la décision institutionnelle et la reprise en main directe ; un simple parcours proposition-débat-vote est insuffisant.
5. **Transition d'identité assumée :** consigné le 2026-07-14 (D117) : compte custodial et récupération centralisée peuvent servir un démonstrateur, à condition d'être nommés comme transition, bornés et incompatibles avec une promesse de souveraineté « dès le premier jour ».
6. **Périmètre de la probation :** tranché le 2026-07-14 (D116) : les actes normatifs désignés par catégories fermées de la Constitution, qualification contestable devant la Cour ; pas les décisions opérationnelles d'un organe.
7. **Effet du vote blanc sur un acte provisoire :** tranché le 2026-07-14 (D116) : maintien en vigueur borné par un délai constitutionnel d'étude, puis retour obligatoire au vote direct.
8. **Budget de soutiens RIC :** tranché le 2026-07-14 (D116) : exigence cible hors MVP, aucun compteur nominatif même transitoire ; réintroduction conditionnée à une primitive préservant l'unlinkability.

### Correspondance avec la numérotation v0.1

La v0.1 attribuait déjà `S010` à `S021` sans préfixe de proposition, avec un ordre différent. Ces identifiants ne sont pas repris. La correspondance sémantique est : architecture hybride v0.1 -> `P-S013` ; secret Belenios -> `P-S010` ; OIDC -> `P-S011` ; invariants -> `P-S012` ; dogfooding -> `P-S019` ; IAM -> `P-S015` ; transparence -> `P-S014` ; Semaphore -> `P-S018` ; EUDI -> `P-S023` ; vérification -> `P-S021` ; Taler -> `P-S022`. Le jalon M0 relève du plan, pas d'une décision technique autonome.

## 4. Modifications à apporter au corpus

### 4.1 Texte fonctionnel et doctrine

| Document | Modification proposée | Critère d'acceptation |
|---|---|---|
| `CLAUDE.md` | Ajouter `Membre votant du projet`, photographie électorale, mandat, commission et recours au lexique. Poser la démocratie hybride comme invariant. Remplacer les impossibilités absolues par détection, contestation et récupération. **Si la neutralité du registre est ratifiée**, mettre aussi à jour la définition `Blockchain`. | Aucun dogfooding n'appelle Citoyen un membre coopté ; aucune propriété technique absolue. |
| `Final/La Démocratie Numérique en 5 minutes.md` | Conserver la vision et séparer cible et transition. **Si la neutralité est ratifiée**, décrire un registre public cryptographiquement vérifiable plutôt qu'une blockchain qui « sécurise » à elle seule ; sinon conserver une variante littérale explicitement distincte du MVP. | Ni cast-as-intended, ni anonymat absolu, ni incorruptibilité magique ne sont promis au MVP. |
| `Final/02. Les principes fondamentaux/2.2. La démocratie hybride.md` | Renforcer le chemin représentant -> période probatoire -> vote direct. **Si la neutralité est ratifiée**, remplacer « Internet + blockchain rendent possible » par les propriétés : identité éligible, registre cohérent, preuves, témoins et recours. | Le coeur hybride est visible avant la technologie ; deux variantes éditoriales subsistent jusqu'à l'arbitrage du registre. |
| `Final/02. Les principes fondamentaux/2.3. La technologie au service des Citoyens.md` et `2.4. L'incorruptibilité par conception.md` | Distinguer architecture cible, compte custodial de transition et données pseudonymes encore personnelles. | La cible souveraine n'est pas attribuée au MVP centralisé. |
| `Final/03. Les Citoyens/3.1. Qu'est-ce qu'un Citoyen.md` | Ajouter juridiction, validité, recours d'enrôlement et distinction Membre/Citoyen. | Le statut politique ne se réduit pas à une preuve documentaire ni à `dn:level`. |
| `Final/03. Les Citoyens/3.2. La représentation.md` | Préciser snapshot contestable, ronde future, algorithme versionné, remplaçants ordonnés et absence de nouveau tirage de convenance. | Un tiers peut rejouer le tirage ; l'intégrité du pool reste honnêtement qualifiée. |
| `Final/03. Les Citoyens/3.3. Le vote.md` | Corriger la phrase « enregistré tel qu'exprimé » : tracker = inclusion du chiffré sous vérification active. Résultat après cérémonie, pas immédiatement. Actualiser les références : Belenios porté par VCAST depuis décembre 2024, chiffre d'élections revérifié, Vocdoni sans blockchain dédiée (zkRollup). Garder phases, papier, blanc, recours et vote constitutionnel. | Les propriétés du tableau 1.3 sont nommées séparément. |
| `Final/03. Les Citoyens/3.4. Le RIC.md` | Distinguer journalisation des soutiens, unicité, sincérité de l'enrôlement et unlinkability. Faire du budget de soutiens un choix de conception ouvert. Clarifier le dénominateur du premier seuil pendant une délibération sans limite de temps et l'identité d'un « même sujet ». | Le compteur opérateur seul n'est pas appelé publiquement vérifiable ; les deux seuils ont une sémantique temporelle exécutable. |
| `Final/03. Les Citoyens/3.5. L'IA et le Citoyen.md` | Ajouter le principal IA déclaré, son opérateur, la provenance et le recours contre une synthèse. | Chaque intervention est classée humain ou IA ; aucune IA ne vote. |
| `Final/04. Les institutions/4.1` à `4.6` | Relier les promesses aux objets techniques : mandats/rotation, exécution et suivi, contrôle humain, suspension bornée, double majorité, gouvernance du Code. Qualifier les incidents techniques comme atteintes procédurales sans élargir silencieusement les motifs de suspension. | Chaque institution a un objet ou une machine à états dans la spec cible ; aucun nouveau pouvoir n'est créé par la technique seule. |
| `Final/07. La transition/7.4. Les applications à construire.md` et `7.6. L'émergence des institutions.md` | Séparer explicitement cible et démonstrateur. Remplacer blockchain/smart contracts littéraux si la décision de neutralité est ratifiée. Renommer la cohorte fondatrice. | Les promesses « souverain dès le premier jour » ne contredisent plus une identité custodiale. |
| `DECISIONS.md` | Conserver D074, D105, D106, D108 et D112. Consigner chacun des huit arbitrages doctrinaux ci-dessus une fois tranché, sous les prochains numéros libres vérifiés au moment de l'édition. | Chaque modification doctrinale de `Final/` renvoie à une décision ratifiée ; une question ouverte n'est pas enregistrée comme choix acquis. |

### 4.2 Spécification technique

| Document | Modification proposée | Critère d'acceptation |
|---|---|---|
| `Spec/README.md` | Remplacer « suffisamment précise pour démarrer » par « prête pour les spikes M0 ; code produit après gates ». Ajouter `07-institutions.md` et une matrice cible/MVP. | Aucun lecteur ne confond vision cible et propriétés livrées. |
| `Spec/DECISIONS.md` | Transcrire seulement les propositions ratifiées sous `S010…S023`, avec date, statut, décideur, preuve examinée et décisions remplacées. Réserver sans activer les numéros rejetés. | Les alternatives écartées et preuves du spike sont liées ; aucun `P-S` n'apparaît comme décision acquise. |
| `Spec/01-architecture.md` | Refaire frontières de confiance et flux de données. Retirer la séparation fausse « données personnelles dans dn-id / pseudonymes non personnels ailleurs » et la justification par l'article 10 de la DUDH. Ajouter IAM, Belenios, trustees, journal/témoins, IA et module institutions. Corriger secret et OTS. Ajouter une correspondance doctrine/cible/MVP pour blockchain, identité custodiale, RIC et propriétés du vote. | Matrice « donnée / détenteur / corrélable / durée / opérateur / base légale » ; aucun écart doctrinal silencieux. |
| `Spec/02-dn-id.md` | Retirer « dn-id seul détenteur » et la justification erronée par l'article 10 de la DUDH ; corriger la matrice de données. Introduire `principal_type`, assurance, `resident_of`, `citizen_of`, `member_of`, validité et snapshots par juridiction/action/politique. Planchers non abaissables. Authenticator politique résistant au phishing et récupération avec gel/ré-enrôlement. Alias Belenios borné, EUDI derrière un adaptateur, Semaphore conditionnel. Corriger la typo « 30 jours » de la matrice de données. | Un principal uniquement Résident ne peut exercer une action citoyenne ; aucune récupération ne rend immédiatement un compte politique actif. |
| `Spec/03-dn-agora.md` | Garder délibération, UI, soutiens et intégration du scrutin ; renvoyer la machine institutionnelle à 07. Exiger `HUMAN` + résidence + assurance minimale pour le débat officiel, avec voie IA déclarée séparée. Ajouter vote blanc, reçus acceptés/rejetés, IA contestable et vrai flow Belenios/OIDC/credauth/trustees. | Les acteurs, délais et échecs sont testables ; le tracker n'est pas cast-as-intended ; 03 et 07 n'ont pas deux machines concurrentes. |
| Nouveau `Spec/07-institutions.md` | Numérotation additive : le document vient après le plan existant mais devient le propriétaire normatif du domaine institutionnel. Transformer la section 2 en objets, invariants, horloge, snapshots, machines à états, protocole de tirage, contrôles et profils MVP/cible. Module de `dn-agora`, pas quatrième produit. | Tirage, mandat, commission, recours représentatif, RIC, suspension et gouvernance du Code ont des contrats, événements, permissions et critères d'acceptation ; la section 2 de la présente note est réduite à un renvoi daté vers 07. |
| `Spec/04-dn-pay.md` | Requalifier Taler comme cible conditionnelle. Retirer toute certitude VQF/FINMA/e-money non sourcée ; poser art. 79, opérateur et continuité comme gates. Consigner la dépendance d'intégration : paquets npm figés depuis 2021, build depuis git. | Aucun développement paiement avant avis et opérateur. |
| `Spec/05-modele-de-menace.md` | Ajouter mapping Belenios, OIDC/IdP, récupération, npm/CI, admin, tlog/témoins, équivocation, cérémonie trustees, corrélation de métadonnées, fournisseur IA et censure avant reçu. | Chaque menace a actif, attaquant, hypothèse, détection, reprise, résidu et test. |
| `Spec/06-mvp.md` | Introduire M0, tranche hybride verticale et dogfooding continu. Retirer Semaphore, booth personnalisé et vérificateur TS indépendant du chemin critique. Placer journal minimal, moniteurs, trustees et revue de composition avant M3. Recalculer l'estimation après M0. | Aucun scrutin engageant avant gates ; le MVP démontre la reprise en main, pas seulement le vote. |
| `Spec/recherche/` | Préserver les quatre tours. Ajouter un errata 2026-07 puis un chemin de construction v2 ; marquer le chemin actuel comme supersédé après validation. | Toute correction est datée, sourcée et ne réécrit pas l'historique. |

## 5. Plan MVP révisé

### Chemin critique interne à M0

M0 n'est pas un préalable monolithique : chaque livrable ne bloque que le gate qui en dépend. Pour une équipe de 1 à 3 personnes, l'ordre de marche est :

1. **débloque M1** : ratification doctrinale (M0-A), spike IAM, DPIA initiale et cartographie des flux ;
2. **débloque M2** : profil de tirage verrouillé avec ses deux vérificateurs, corpus d'évaluation IA ;
3. **ne bloque que M3** : spike Belenios complet, contact VCAST, journal/témoins, runbooks de scrutin.

Le reste de M0-C (supply chain, comptes, sauvegardes, courriels) accompagne la première ligne de code produit, quel que soit le flux. Mener M0 en série en ferait un projet de deux à trois mois : chaque ligne se ferme séparément et M1 démarre dès que la sienne l'est.

### M0-A — Doctrine et contrats

- ratifier les décisions doctrinales indispensables et formuler les propositions techniques avec leurs critères de preuve ;
- figer le vocabulaire Membre/Résident/Citoyen/IA ;
- écrire les invariants et la matrice cible/MVP ;
- choisir ce que « registre public » signifie, sans ambiguïté blockchain.

### M0-B — Spikes jetables

- Belenios 3.3 complet : OIDC/UserInfo, fonction pairwise, alias propre au scrutin et liste pré-provisionnée, credauth, jslib, booth officiel, re-vote, archive, vérificateur, mappings, rétention, trustees externes à seuil réel, panne IdP et vues divergentes ;
- contact VCAST : patch OIDC, feuille de route 4.0, politique de sécurité, support et purge ;
- Keycloak contre IAM natif, sur un parcours passkey/récupération/pseudonyme ;
- journal minimal avec politique de quorum/intersection, au moins deux opérateurs de témoins réellement indépendants pour le spike, preuve d'inclusion, fork simulé, gossip et ancrage ;
- protocole drand et bundle de tirage reproduit par deux petits vérificateurs.

Les spikes peuvent être jetés. Ils réduisent le risque ; ils ne deviennent pas le produit par inertie.

### M0-C — Juridique, sécurité et exploitation

- entité responsable, DPIA, flux, rétention et contrat du fournisseur IA ;
- modèle de menace révisé, politique supply chain, comptes administrateurs, secrets, sauvegardes et releases ;
- runbooks : panne IdP, incident de bulletin board, prolongation/annulation, cérémonie trustees, sauvegarde et récupération des parts ;
- plan de séparation : responsables et accès administratifs distincts pour `dn-id`, Belenios et trustees avant M3 ; organisations juridiquement indépendantes et témoins externes renforcés avant le pilote M5 ;
- courriels transactionnels : délivrabilité, anti-abus et suivi, car la récupération de compte et les notifications en dépendent ;
- relecteurs externes nommés et budgétés (sécurité, RGPD) pour tenir les revues des gates : un gate revu par la seule équipe est réputé non tenu.

### M0-D — Arbitrage et estimation

- publier les rapports de spikes, artefacts, mesures, limites et avis M0-C ;
- accepter, amender ou rejeter les propositions structurantes ; classer les autres comme différées, puis transcrire les seules propositions ratifiées sous leur identifiant `S…` correspondant ;
- recalculer périmètre, équipe, dépendances et estimation ;
- ouvrir séparément les gates M1, M2 et M3 ci-dessous.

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
- IA de synthèse évaluée sur corpus, avec sources, minorités et contestation ;
- accessibilité critique et voie non numérique testées avant toute décision engageante.

### M3 — Tranche hybride

- revue externe ciblée de la composition OIDC/Belenios/credauth/trustees comme gate d'entrée ;
- DPIA et registre des flux mis à jour pour le parcours réellement déployé ;
- responsables, comptes d'administration, secrets et postes d'exploitation distincts pour `dn-id`, Belenios et trustees ;
- journal minimal et moniteurs actifs, politique de témoins acceptée, fork simulé détecté ;
- cérémonie des trustees répétée, parts sauvegardées et opérateurs externes désignés ;
- un organe du projet adopte un acte normatif réel pour le projet ;
- période probatoire, soutiens avec reçus et seuil absolu ;
- franchissement déclenchant un scrutin sur la version Belenios verrouillée ou patchée, avec booth officiel comme mode de repli ;
- vérification officielle, cérémonie trustees, publication et résultat ;
- confirmation, abrogation prospective ou retour à l'étude selon le résultat.

### M4 — Durcissement et répétition

- augmentation de l'indépendance et de la capacité du journal, des témoins et du monitoring continu ;
- audit d'accessibilité élargi et tests adversariaux ;
- revue externe élargie du modèle de menace, des opérations et de la composition ;
- exercice de reconstruction de Belenios depuis sources et sauvegardes ;
- pilote interne répété avec opérateurs séparés.

### M5 — Pilote externe faible enjeu

Seulement après mise à jour de la DPIA et des gates, avec exploitation séparée de `dn-id` et Belenios, trustees/témoins extérieurs, et un partenaire dont le scrutin est reportable, une voie alternative et des règles d'incident acceptées. Le passage à un enjeu public contraignant exige une nouvelle décision ; le MVP ne constitue pas cette preuve.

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

### Gates par flux

Le code produit ne démarre pas en un bloc :

1. **Domaine et autorisation :** invariants doctrinaux, `S012`, `S013` et `S019` ratifiés ; machines MVP et vocabulaire fermés.
2. **Identité réelle :** IAM, récupération et gel politique choisis ; DPIA initiale, flux et modèle de menace acceptés.
3. **Tirage :** protocole verrouillé, risque de pool documenté, ronde/panne définies et deux vérificateurs reproduisent les vecteurs.
4. **IA :** `S020` ratifiée, corpus et critères de contestation approuvés avant intégration du fournisseur.
5. **Vote engageant M3 :** `S010`, `S011`, `S014`, `S016`, `S017` et `S021` ratifiés ; parcours OIDC/credauth/Belenios validé selon le profil de sécurité, sans email réel ; journal et moniteurs opérationnels ; revue externe ciblée ; `dn-id`, Belenios et trustees sous accès administratifs distincts ; cérémonie et runbooks exécutés ; accessibilité critique et voie non numérique testées.

Les propositions différées `P-S018`, `P-S022` et `P-S023` n'empêchent pas le noyau. Une proposition rejetée n'est jamais appelée `S…` et son numéro reste réservé dans cette v0.2 pour préserver la traçabilité.

### Tests d'autorisation et d'état

- un principal dont la seule qualité politique est Résident ne peut voter, soutenir un RIC/recours ou entrer dans un pool civique réservé aux Citoyens ;
- un compte niveau 0 et un principal IA ne sont jamais comptés comme contributions humaines vérifiées d'un processus officiel ;
- une configuration d'espace ne peut abaisser un plancher ;
- la requalification d'un acte normatif en opérationnel suit les catégories fermées et reste contestable ;
- politique et snapshot ne changent pas rétroactivement ;
- aucun administrateur ne saute un état, ne change un seuil ni ne bloque silencieusement une transition due ;
- une transition `PENDING_PUBLICATION` ne permet pas de démarrer silencieusement un état dépendant ; timeout et reprise suivent la politique publiée ;
- adoption constitutionnelle toujours directe ; seuil du blanc renvoyé à l'étude avec l'effet provisoire ratifié ;
- franchissement concurrent d'un seuil ne produit qu'un scrutin ;
- aucune sortie IA ni signature humaine discrétionnaire ne peut empêcher une transition de seuil due ;
- snapshots du recours et du vote direct suivent explicitement la règle choisie ; bornes temporelles et événements reçus à l'échéance donnent le même résultat sur deux implémentations ;
- enrôlement accepté, rejeté, révoqué et contesté suit le workflow signé ; une récupération n'efface ni l'historique ni le gel politique.

### Tests de tirage

- signature drand, chain hash et ronde vérifiés ;
- toute modification postérieure du manifeste ou du snapshot est détectée, invalide le bundle et ouvre un incident sans autoriser un re-tirage opportuniste ;
- deux implémentations reproduisent seed, ordre, sélection et réserves ;
- refus et exemptions prennent le prochain rang sans re-tirage ;
- arrêt drand suit la règle prépubliée et ne permet aucun choix opérateur.

### Tests Belenios et opérations

- aucun email réel dans claims, UserInfo, logs, listes ou archives ; alias différents entre deux scrutins ;
- émetteur, client, redirect URI, état, expiration et lien ID Token/UserInfo validés selon le profil retenu ; aucune simple substitution d'alias ne fait réussir ce test ;
- mappings privés inventoriés, durée et purge testées ;
- re-vote, panne IdP, reprise, archive et vérification officielle ;
- deux moniteurs reçoivent des vues différentes et déclenchent l'incident ;
- runbook trustees répété, parts sauvegardées et quorum restauré ;
- configuration effective du seuil inspectée ; aucun trustee serveur implicite ne réduit silencieusement la séparation revendiquée ;
- booth officiel utilisable si l'intégration UI casse.

L'incident de Bâle-Ville de mars 2026 concernait Swiss Post, pas Belenios : 2 048 votes électroniques n'ont pas pu être déchiffrés après un problème opérationnel de supports de clés. Il sert de leçon de cérémonie, sans être présenté comme une faille de Belenios ([communiqué officiel](https://www.bs.ch/medienmitteilungen/2026-e-voting-basel-stadt-gibt-analyse-zu-den-umstaenden-und-ursachen-des-vorfalls-bei-der-abstimmung-vom-8-maerz-2026-auftrag)).

### Tests de transparence et supply chain

- preuve d'inclusion et de cohérence, mémoire anti-fork, quorums intersectants, checkpoint cosigné, témoin indisponible et fork/gossip ;
- requête acceptée mais non incluse détectée à l'échéance ; rejet signé et contestable ;
- non-réponse démontrable via l'ingress indépendant cible, ou consignée comme limite explicite du MVP ; ajout frauduleux simulé et risque de déclenchement indu documenté ;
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

### Bloquants par gate

1. **Avant le métier institutionnel :** ratifier l'architecture hybride, ses invariants, le vocabulaire et ses deux capacités MVP ; rendre les droits non abaissables et fondés sur juridiction/snapshot.
2. **Avant identités réelles :** choisir la frontière IAM, fermer récupération/gel politique et accepter la DPIA initiale et les flux.
3. **Avant le tirage produit :** verrouiller snapshot, dérivation des handles, ronde, panne et vecteurs indépendants.
4. **Avant le vote engageant :** corriger le modèle de confiance Belenios dans 01/03/05, démontrer OIDC sans email réel selon le profil de sécurité, puis rendre journal, moniteurs, trustees, séparation et runbooks opérationnels.
5. **Avant chaque release de confiance :** appliquer la politique supply chain, comptes administrateurs, provenance, sauvegardes et reprise.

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

### Questions doctrinales : tranchées le 14 juillet 2026 (consignées en D116 et S018)

1. La doctrine exige-t-elle une blockchain littérale, ou les propriétés de registre vérifiable et témoigné ? **Tranché (D116) : arbitrage scindé : propriétés neutres pour le vote et le registre civique, blockchain possible comme ancrage ; blockchain littérale conservée pour la CCDC du chapitre 5, où elle est réellement l'architecture cible.**
2. Quels actes représentatifs entrent obligatoirement en période probatoire ? **Tranché (D116) : les actes normatifs désignés par catégories fermées de la Constitution, qualification contestable devant la Cour ; les opérations courantes restent sous le contrôle ordinaire (RIC abrogatoire, surveillance).**
3. Que devient un acte provisoire si le vote blanc impose un retour à l'étude : maintien, suspension ou caducité ? **Tranché (D116) : maintien en vigueur borné : la nouvelle étude a un délai constitutionnel maximal, au terme duquel la question revient obligatoirement au vote direct.**
4. Le budget simultané de soutiens RIC accepte-t-il une liaison transitoire côté `dn-id` ? **Tranché (D116) : non : exigence cible hors MVP, aucun compteur nominatif même transitoire ; réintroduction en phase 2 seulement avec une primitive préservant l'unlinkability (piste : nullifieurs à budget).**
5. La signature DUDH/Semaphore reste-t-elle un livrable MVP ? **Tranché (S018) : hors chemin critique ; livrable opportuniste après M3 si les conditions P-S018 sont toutes remplies.**
6. Comment le premier seuil du RIC calcule-t-il son dénominateur pendant une délibération sans limite de temps ? **Tranché (D116) : évaluation par époques contre le corps citoyen courant ; pré-soutiens à durée de validité constitutionnelle renouvelable ; seuls comptent les soutiens valides d'auteurs encore Citoyens à l'époque d'évaluation.**

### À trancher sur preuve pendant M0

1. VCAST accepte-t-elle le patch OIDC, documente-t-elle la rétention et propose-t-elle un support compatible avec l'auto-hébergement ?
2. Keycloak réduit-il effectivement le coût total dans l'environnement de l'équipe ?
3. Qui opérera indépendamment `dn-id`, Belenios, trustees, moniteurs et témoins à M3 puis au pilote ?
4. Quelle règle publique suspend ou prolonge un scrutin lors d'une panne d'identité ou d'une divergence de vues ?
5. Quelle durée de conservation des mappings Belenios est juridiquement et techniquement nécessaire ?
6. Quel est le premier partenaire externe dont les enjeux sont compatibles avec le domaine d'emploi de Belenios ?

## Conclusion franche

La spécification est **prête à lancer M0**, c'est-à-dire les arbitrages, les prototypes d'intégration et la conformité. Elle n'est **pas prête à lancer l'implémentation du MVP comme produit**.

Ce n'est pas une demande de refonte générale. Les frontières en trois produits et la délégation de la cryptographie électorale restent utiles. La correction nécessaire porte sur le coeur : garanties Belenios honnêtes, contrat d'identité démontré, autorisation constitutionnelle, architecture de démocratie hybride, transparence en direct et exploitation réelle.

Les cinq actions à accomplir avant le lancement coordonné du code produit M1-M3 sont :

1. ratifier les invariants et le vocabulaire, y compris Membre distinct de Citoyen ;
2. exécuter le spike Belenios/OIDC/credauth de bout en bout et obtenir la position de VCAST ;
3. écrire `Spec/07-institutions.md` à partir de la section 2, avec tirage et recours représentatif au MVP ;
4. choisir la frontière IAM après spike Keycloak/natif et fermer la récupération politique ;
5. tenir M0-D : accepter le nouveau modèle de menace et la DPIA, ratifier les décisions étayées et ouvrir chaque gate de code séparément.
