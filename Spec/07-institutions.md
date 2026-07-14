# 07 : Institutions et démocratie hybride

**v0 : exigences d'architecture ratifiées (S012, S013, D116, D117). Spécification normative détaillée (schémas, encodages, algorithmes figés, vecteurs de test) à venir : chantier dédié.**

Ce document transfère le squelette institutionnel ratifié lors de la convergence de juillet 2026. Il fixe les objets, invariants, états et profils attendus. Il ne fige pas encore les schémas sérialisés, encodages cryptographiques, algorithmes définitifs ni vecteurs de test. Ces éléments appartiennent au chantier normatif dédié.

## Principe directeur

La démocratie hybride forme la machine institutionnelle de `dn-agora` : les organes traitent le quotidien, tandis que les Citoyens reprennent la main par recours ou RIC. Elle appartient au produit existant et dépasse le parcours proposition, débat, vote (D117).

```text
IAM, arbitrage P-S015
  | authentification, passkeys, sessions
  v
dn-id
  | assurance, statuts, juridictions, pseudonymes, snapshots
  v
dn-agora / institutions
  | propositions, mandats, commissions, politiques, recours, RIC
  +----> moteur de tirage + vérificateurs ----> drand
  +----> Belenios + trustees ----------------> scrutin direct
  +----> journal de transparence ------------> témoins / moniteurs / OTS
  +----> fournisseur IA ---------------------> artefacts consultatifs
```

Le MVP démontre deux capacités :

1. le tirage vérifiable d'une commission parmi les Membres votants du projet, avec snapshot contestable, ronde future, remplaçants ordonnés et bundle vérifiable ;
2. un acte représentatif avec recours : un organe du projet adopte une règle réelle, une période probatoire s'ouvre, le seuil de soutiens déclenche automatiquement un scrutin direct et le résultat confirme, abroge pour l'avenir ou renvoie à l'étude.

Les mandats nationaux complets, la Cour réelle, les quatre formes de RIC en production, les tirages stratifiés et la double majorité restent dans la cible, hors MVP.

La base transactionnelle reste l'autorité d'exécution au MVP. Chaque transition politique critique écrit dans la même transaction un événement append-only via un outbox. `committed_at` et `publicly_witnessed_at` restent distincts. La politique épinglée dit quand naît l'effet juridique.

Tant qu'un événement n'a pas de preuve d'inclusion et de checkpoint accepté, sa publicité reste `PENDING_PUBLICATION`. Pour une transition critique, la voie dégradée autorise `PAUSED`, une prolongation ou une annulation. Elle n'autorise ni entrée en vigueur, ni exécution, ni ouverture d'un scrutin non témoigné. Quorum, timeout et bascule vers des témoins préengagés suivent une règle automatique. P-S014 reste une hypothèse retenue, spike en cours.

Dans l'architecture cible définie par D118, les empreintes, les preuves et l'historique du registre électoral sont ancrés sur une blockchain publique. Le MVP utilise le registre public simplifié décrit dans 01 et 03.

## Objets de domaine

Le chantier normatif définit au minimum :

- `Jurisdiction`, `ConstitutionalPolicyVersion`, `DecisionRule`, `ActClassification`, `InstitutionalBody`, `Seat`, `Mandate` ;
- `Principal`, `CivicCredential`, `CredentialStatusOverlay`, `EligibilitySnapshot`, `EligibilityPool` ;
- `SortitionManifest`, `SortitionProofBundle`, `Selection`, `Alternate`, `Exemption`, `ConflictDisclosure` ;
- `Proposal`, `ProposalRevision`, `PreliminaryRoutingReview`, `FinalConstitutionalReview`, `RepresentativeVote`, `RepresentativeDecision` ;
- `StudyCommission`, `StudyDossier`, `MinorityOpinion` ;
- `ProbationPeriod`, `CitizenChallenge`, `RICCampaign`, `SupportCampaign`, `Support`, `Cooldown`, `SubjectIdentity` ;
- `DirectBallot`, `Result`, `ExecutionRecord`, `ProcedureHold`, `ProceduralAppeal`, `OversightCase` ;
- `InstitutionalEvent`, `SignedReceipt`, `TransparencyCheckpoint`.

`ConstitutionalPolicyVersion` contient seuils, délais, dénominateurs, règles de majorité, seuil du blanc, types de RIC, durées de mandat, rotation, règles de carence, budget de soutiens et motifs fermés de suspension. Chaque processus épingle une version avant son ouverture. Une modification ultérieure n'est pas rétroactive.

## Identité et autorisation constitutionnelle

Le claim `dn:level` ne suffit pas. Le modèle métier distingue :

```text
principal_type: HUMAN | DECLARED_AI | SERVICE
assurance_level: 0..n
resident_of: [jurisdiction_id, valid_from, valid_until, status]
citizen_of:  [jurisdiction_id, valid_from, valid_until, status]
member_of:   [organization_id, valid_from, valid_until, status]
```

`dn:level` reste un claim dérivé de compatibilité. Le processus référence la photographie électorale. Les claims OIDC envoyés aux services se limitent aux informations minimales prévues. Chaque snapshot est propre à une juridiction, une action et une version de politique.

Un overlay signé, motivé, daté et contestable distingue compromission d'authenticator, perte juridique de statut, décès et suspension provisoire. L'autorisation précise si elle exige simultanément présence dans le snapshot et credential courant valide. L'IdP ne réécrit jamais la photographie historique. La règle précise aussi si le vote direct utilise le snapshot du soutien ou un nouveau snapshot à l'ouverture du scrutin.

### Planchers non abaissables

| Action | Minimum constitutionnel |
|---|---|
| Lire un contenu public | Aucun compte |
| Commenter dans un espace informel | Configurable |
| Contribuer comme humain à une délibération officielle | `HUMAN`, résidence valide et assurance humaine vérifiée équivalente au niveau 1, sauf règle plus stricte |
| Proposer ou soutenir un RIC ou un recours | Citoyen valide dans la photographie applicable |
| Voter | Citoyen valide dans la photographie applicable |
| Entrer dans un pool de tirage civique | Citoyen valide ; volontariat ou qualification selon le rôle |
| Gouvernance du projet avant D108 | Membre votant du projet, jamais présenté comme Citoyen DN |
| IA déclarée | Débattre selon politique ; jamais soutenir, voter, être tirée ou signer une décision humaine |

Un espace durcit un plancher, jamais ne l'abaisse. Le niveau 0 lit, suit et contribue seulement dans les espaces informels qui l'autorisent. Il n'alimente pas comme humain vérifié la synthèse d'un processus officiel. Une modification de ces invariants suit le processus constitutionnel et une release auditée du Code.

## Invariants institutionnels

1. Toute action politique est évaluée contre une photographie d'éligibilité datée, immuable et propre au processus.
2. Texte, juridiction, politique, paramètres, dénominateur, délais, majorité, seuil du blanc et algorithme sont figés avant collecte ou scrutin.
3. L'adoption d'un changement constitutionnel exige toujours un vote citoyen direct qualifié. Une proposition irrecevable reçoit une décision motivée, publiée et contestable.
4. Une chambre soumet directement aux Citoyens les décisions dont l'importance, la portée ou la nouveauté appelle une légitimité directe. Tout acte normatif qu'elle adopte elle-même et qui appartient aux catégories fermées de la Constitution entre en période probatoire et s'expose au recours. Les actes opérationnels n'y entrent pas automatiquement. `ActClassification` reste contestable devant la Cour (D116).
5. Le franchissement d'un seuil crée une transition déterministe due. Un administrateur ou une signature discrétionnaire ne peut ni la bloquer, ni la déclencher trop tôt. Un échec technique produit un état visible et la règle de reprise prépubliée.
6. La Cour qualifie procédure, identité du sujet et juridiction. Elle ne tranche pas l'opportunité. Ses motifs de rejet sont procéduraux et exhaustifs. Une incompatibilité constitutionnelle reroute vers la voie constitutionnelle. Correction, reroutage, délai et appel sont publiés.
7. Une suspension a un motif fermé, une signature humaine, une durée maximale, une publication et une voie de recours. Un motif technique est rattaché à une atteinte procédurale prévue.
8. Une IA n'autorise aucune transition. Une transition est déterministe selon la politique épinglée ou autorisée par l'organe humain compétent et traçable.
9. Refus, exemption, conflit ou remplacement ne modifient pas rétroactivement un tirage et n'autorisent aucun nouveau tirage de convenance.
10. Au niveau international, voix individuelles et juridictions satisfont séparément leur règle de majorité.
11. Les changements fonctionnels du Code suivent le processus législatif. Un correctif urgent reste en attente de ratification. Un refus déclenche un rollback sûr ou une mesure compensatoire préspécifiée et suivie.
12. Toute demande traitée reçoit un accusé signé d'acceptation ou de rejet. La cible rend aussi la non-réponse contestable par une requête client signée et horodatée auprès d'un ingress indépendant. Son absence au MVP reste une limite explicite.
13. L'horloge autoritative, les bornes inclusives des fenêtres et l'ordre transactionnel au franchissement d'un seuil sont définis avant ouverture.
14. Le dogfooding emploie `Membre votant du projet`, jamais `Citoyen`, même lorsque ses décisions engagent réellement le projet.

## Tirage au sort vérifiable

Les pools cibles sont `ALL_CITIZENS`, `VOLUNTEERS` et `QUALIFIED`. Une élection relève d'un mode de désignation distinct. Le calcul reste vérifiable et le renouvellement fractionné.

### Manifeste figé avant l'aléa

`SortitionManifest` publie et fait témoigner avant le tirage : juridiction, institution, rôle, type de pool, règle d'éligibilité, racine et effectif du snapshot, nombre de sièges et de remplaçants, strates éventuelles, algorithme et version, `chain_hash` drand, ronde future exacte, règles d'acceptation, exemptions, conflits et procédure de panne.

Toute mutation après engagement ouvre un incident. Elle ne permet pas à l'opérateur de choisir un autre aléa après observation.

### Photographie éligible

1. `dn-id` produit des handles opaques uniques, non choisis par les personnes et non réutilisés. Leur dérivation est déterministe à partir d'un secret d'époque engagé avant le manifeste et d'un identifiant déjà figé. Si le MVP ne démontre pas cette propriété, il publie l'hypothèse de non-collusion entre registre et quorum drand.
2. La liste canonique des handles, son effectif et sa racine sont signés et publiés sans identité civile.
3. Chaque personne incluse reçoit une preuve de sa propre inclusion. Toute demande ou contestation reçoit une décision signée et une voie de recours.
4. La fenêtre de contestation se ferme avant la ronde future.
5. Le registre et un auditeur indépendant cosignent le snapshot après les recours.

Cette procédure détecte certaines omissions. Elle ne prouve pas cryptographiquement que le registre contient toutes les personnes légitimement éligibles. Admission et recours restent des fonctions institutionnelles.

### Aléa et sélection

drand fournit une valeur publique issue d'une signature BLS à seuil. Un quorum peut prédire des valeurs futures sans les modifier et un déni de service peut arrêter la chaîne. Les clients épinglent le `chain_hash` et vérifient les signatures.

Le profil candidat ci-dessous est transféré comme exigence à figer. Il ne devient normatif qu'avec ses encodages, sa canonicalisation et ses vecteurs de test dans le chantier dédié.

```text
seed = SHA-256(
  "dn-sortition-v1" ||
  manifest_hash || snapshot_root || drand_chain_hash || round || randomness
)

score(handle) = SHA-256("dn-candidate-v1" || seed || handle)
```

Les encodages sont de longueur fixe ou canoniques. Les handles sont triés par score croissant, puis par handle en cas de collision. Les premiers remplissent les sièges ; les suivants forment la liste ordonnée des remplaçants. Les formats JSON hashés suivent une canonicalisation publiée.

Le MVP reste non stratifié. Aucun fallback d'aléa n'y est admis. Si la ronde exacte n'est pas disponible, le système attend selon la règle du manifeste. Il n'utilise ni `latest`, ni une ronde choisie par l'opérateur. Une indisponibilité permanente ouvre un incident et une décision indépendante, sans relance opportuniste.

Sources primaires du profil à figer : [cryptographie drand](https://docs.drand.love/docs/cryptography/), [modèle de sécurité drand](https://docs.drand.love/docs/security-model/), [guide développeur drand](https://docs.drand.love/developer/), [League of Entropy](https://drand.love/loe/) et [RFC 8785 pour la canonicalisation JSON](https://www.rfc-editor.org/rfc/rfc8785.html).

### Remplacements et rotation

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

Refus, exemption, conflit et inéligibilité sont signés. Les motifs publics sont minimisés ; la preuve complète reste auditable et une fenêtre d'appel précède le remplacement. Le prochain remplaçant de la liste achève le mandat. Si les réserves sont épuisées, un tirage supplémentaire distinct ne porte que sur les sièges vacants.

Pour une rotation de 25 % par an, chaque cohorte possède son manifeste et ses réserves. Les autres cohortes restent en place. L'interdiction d'un second mandat au même poste est vérifiée lors de la construction du pool.

Le bundle publié contient manifeste, snapshot, preuve drand, seed, scores, ordre, sélection et réserves. Deux vérificateurs écrits séparément reproduisent le résultat avant un usage institutionnel externe. La preuve établit le calcul depuis le snapshot. L'exhaustivité du pool repose sur l'enrôlement et les recours.

## Mandats et rotation

```text
PLANNED -> SELECTED -> ACCEPTED -> ACTIVE
ACTIVE -> SUSPENDED -> ACTIVE | REVOKED | EXPIRED
ACTIVE -> RESIGNED | REVOKED | EXPIRED
```

Le `Mandate` référence siège, mode de désignation, date de début, date de fin et cohorte. Un siège possède au plus un mandat actif et un mandat au plus un titulaire actif. Autorité, motifs, durée et recours sont définis séparément pour suspension et révocation.

Un remplaçant ordonné achève le mandat existant. Un RIC révocatoire accepté termine le mandat selon la politique épinglée et appelle le prochain remplaçant admissible. Le renouvellement fractionné agit sur des cohortes de sièges et préserve la continuité du reste de l'organe.

## Commission d'étude et dossier

```text
PLANNED -> SORTITION -> SEATED -> STUDY
        -> DOSSIER_FROZEN -> PUBLIC_READING -> DISSOLVED
```

Le dossier contient texte versionné, sources, auditions, conflits d'intérêts, analyse d'impact, avis majoritaire, opinions minoritaires, productions IA avec provenance et signatures humaines. Une durée minimale de lecture publique précède la décision. Une nouvelle version substantielle impose une nouvelle validation ou un retour explicite à l'étude.

Les commissions permanentes recommandent et surveillent. Elles ne disposent pas d'une transition de décision. Une commission temporaire n'ouvre pas elle-même le scrutin.

## Décision représentative avec recours

```text
DRAFT -> JURISDICTION_REVIEW -> STUDY -> DOSSIER_FROZEN
      -> FINAL_CONSTITUTIONAL_REVIEW
           | constitutional route -> DIRECT_BALLOT_REQUIRED
           | ordinary route -> CHAMBER_ROUTE_SELECTION

CHAMBER_ROUTE_SELECTION
  | direct referral -> DIRECT_BALLOT_REQUIRED
  | chamber decision -> REPRESENTATIVE_VOTE

REPRESENTATIVE_VOTE
  | rejected under pinned quorum/majority rule -> REJECTED -> CLOSED
  | no decision -> RETURN_TO_STUDY | CLOSED
  | adopted normative -> ADOPTED_NORMATIVE

ADOPTED_NORMATIVE -> PENDING_PUBLICATION -> IN_FORCE_PROBATIONARY
                   -> CHALLENGE_OPEN(snapshot, threshold, deadline)
                      | threshold not reached at deadline -> FINAL
                      | threshold reached -> DIRECT_BALLOT_DUE

DIRECT_BALLOT_DUE -> PREPARING(preparation_deadline)
                  | preparation failure -> BALLOT_PREPARATION_FAILED
                  | prepared -> OPEN -> TALLY
                      | yes/no result        -> CONFIRMED | REPEALED_PROSPECTIVELY
                      | blank over threshold -> RETURN_TO_STUDY_BOUNDED
                      | invalid ceremony     -> CANCELLED_TO_RERUN

RETURN_TO_STUDY_BOUNDED
  -> IN_FORCE_UNTIL(constitutional_deadline)
  -> DIRECT_BALLOT_REQUIRED
```

La chambre compétente peut ouvrir directement `DIRECT_BALLOT_REQUIRED` selon la politique épinglée. Cette voie est recommandée pour les grandes orientations et publie la décision de saisine, le texte, la photographie et la règle de vote avant l'ouverture.

Le recours épingle une photographie à son ouverture et convertit le pourcentage en nombre absolu. Les retraits antérieurs au seuil sont journalisés. Le soutien qui franchit le seuil écrit `DIRECT_BALLOT_DUE` dans la même transaction, puis la campagne est gelée et publiée. Cette transition ne dépend d'aucune signature humaine discrétionnaire.

Une panne retarde la préparation mais produit `BALLOT_PREPARATION_FAILED`, une échéance publique et la procédure prépubliée de prolongation, reprise ou annulation. La politique précise si le vote direct utilise le snapshot du recours ou un nouveau snapshot.

La décision représentative reste en vigueur pendant la période probatoire. Une abrogation vaut pour l'avenir, sauf décision directe expresse conforme au droit. Si le blanc dépasse son seuil, l'acte reste applicable pendant une nouvelle étude bornée par un délai constitutionnel maximal, puis revient obligatoirement au vote direct (D116).

## Machine à états du RIC

```text
DRAFT_DELIBERATION
  -> PRE_SUPPORT_COLLECTION(epoch_rule, expiring_supports)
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

Les formes législative, abrogatoire, constitutionnelle et révocatoire sont des politiques du même workflow. Elles fixent seuil, majorité, carence et cible juridique. `SubjectIdentity` empêche le contournement de la carence par reformulation. Sa qualification est motivée et contestable.

Le choix texte direct ou commission est attaché au soutien. L'égalité suit une règle prépubliée. Même la voie directe impose texte figé, contradiction et délai minimal de lecture. Le révocatoire inclut droit de réponse, limite par mandat, effet sur le siège et appel du prochain remplaçant. Le fait nouveau qui lève une carence reçoit un avis motivé et contestable.

### Premier seuil par époques

Le premier seuil est évalué par époques contre le corps citoyen courant (D116). La Constitution Nationale fixe :

- la durée de l'époque ;
- la photographie et le dénominateur applicables ;
- la durée de validité des pré-soutiens ;
- le geste de renouvellement ;
- la règle selon laquelle seuls comptent les soutiens encore valides d'auteurs encore Citoyens à l'époque d'évaluation.

La phase de proposition demeure sans limite de temps, mais elle mesure une mobilisation vivante. La collecte formelle utilise ensuite un snapshot et un seuil absolu figés. Un RIC expiré est archivé ; reprise ou clonage suit une règle qui ne contourne pas la carence.

### Budget de soutiens

Le budget simultané de soutiens reste une exigence cible hors MVP (D116). Aucun compteur nominatif d'engagements politiques n'est construit, même pendant la transition. Une réintroduction exige une primitive préservant l'unlinkability. Les nullifieurs à budget restent une piste à valider.

### Reçus et sincérité du compteur

Chaque demande traitée reçoit un reçu signé d'acceptation ou de rejet. La cible rend la non-réponse visible par une requête client signée et horodatable auprès d'un ingress indépendant. Sans cet ingress, la censure avant reçu reste une limite du MVP.

Sous P-S014, hypothèse retenue, spike en cours, chaque soutien accepté reçoit une preuve d'inclusion dans un lot de campagne. Racine et effectif du lot sont journalisés. Le pseudonyme reste absent du journal public. Les retraits suivent la politique épinglée ; `QUALIFIED` devient irréversible au franchissement.

Ce mécanisme détecte une suppression après acceptation. Il ne prouve ni la sincérité publique de chaque identité, ni l'absence d'engagements ajoutés par un opérateur compromis. Le compteur MVP se nomme « engagements acceptés et journalisés, enrôlement audité ».

## Contrôle, exécution et échelles

La Commission de surveillance pose une suspension procédurale bornée pour des motifs fermés liés à l'intégrité : rupture de preuve, panne au-delà du seuil, conflit non traité, incohérence de vues ou violation de politique. Elle ne réécrit pas le résultat.

```text
REQUESTED -> REJECTED | EFFECTIVE
EFFECTIVE -> INDEPENDENT_REVIEW
           -> LIFTED | CONFIRMED_UNTIL(deadline) -> LIFTED | EXPIRED
```

Toute suspension est signée, publiée, limitée et appelable devant une autorité distincte. La politique précise si les échéances sont gelées ou prolongées. Un état expiré ne se prolonge pas silencieusement.

La Cour route le dossier vers la bonne juridiction, impose la procédure renforcée et statue sur les recours de procédure. Un avis effectif est signé par un humain identifié. Une IA prépare éventuellement l'analyse, elle ne tranche pas.

L'exécutif reçoit un `ExecutionRecord` et publie calendrier, actes et indicateurs sans modifier le texte adopté. Le retard devient un événement contestable.

### Gouvernance du Code

```text
CLASSIFICATION -> TECHNICAL_PATH | LEGISLATIVE_PATH
urgence technique -> DEPLOYED_PENDING_RATIFICATION
                  -> RATIFIED | SAFE_ROLLBACK
                  -> COMPENSATING_MEASURE_PENDING_RATIFICATION
                       -> RATIFIED_REPLACEMENT | CONTROLLED_SHUTDOWN
```

Une autorité et un recours indépendants qualifient `ActClassification`. Le chemin technique ne fait pas passer une modification fonctionnelle pour un correctif. Une mesure compensatoire n'est admise que si le rollback sûr n'est pas réalisable ; elle reste publiée, bornée et en attente d'une solution ratifiée ou d'un arrêt contrôlé.

La double majorité internationale est modélisée dans la cible, hors MVP. Résultat individuel et résultat par juridiction sont calculés séparément selon la politique épinglée. Les petites cellules et métadonnées font l'objet d'un seuil de publication et d'une revue de vie privée.

## Profils et critères d'acceptation

| Domaine | MVP | Cible | Critère avant implémentation du domaine |
|---|---|---|---|
| Tirage | Pool non stratifié de Membres votants du projet | Pools civiques, qualifications et strates auditées | Encodages et vecteurs figés ; deux vérificateurs reproduisent le bundle |
| Mandats | Objets nécessaires à la commission et à l'organe du projet | Mandats complets, rotation et révocatoire | Permissions, événements, suspension et recours définis |
| Commission | Une commission interne tirée et un dossier réel | Commissions temporaires et permanentes | Dossier, minorités, lecture et dissolution testables |
| Recours représentatif | Un acte normatif du projet, période probatoire et scrutin direct | Catégories constitutionnelles à toutes les échelles | Seuil concurrent, vote blanc borné, panne et effets juridiques testés |
| RIC | Squelette cible seulement | Quatre formes en production | Époques, `SubjectIdentity`, carence, permissions et appels figés |
| Contrôle | Gel procédural du pilote selon runbook | Commission et Cour réelles | Motifs fermés, durée, autorité distincte et appel |
| Code | Classification et ratification des urgences du projet | Processus législatif complet | Rollback ou mesure compensatoire préspécifiés |
| Échelles | Hors MVP | Double majorité et protection des petites cellules | Deux calculs séparés et revue vie privée |

Le chantier normatif détaillé doit fermer, pour chaque transition, événement, acteur autorisé, précondition, horloge, erreur, reprise et vecteur de test. La présente v0 n'autorise pas à inventer ces détails pendant l'implémentation.
