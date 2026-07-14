# 00 — Note de convergence v0.1 : corrections à apporter au corpus

/ Statut : proposition de convergence, non appliquée. Ce document ne modifie aucun autre fichier ; il liste les modifications à porter dans `Spec/`, dans le texte `Final/` et dans les deux journaux de décisions. /

## Ce que cette note est

Trois relectures adversariales indépendantes ont stress-testé la spécification v0 (`Spec/`) : l'audit interne, un second rapport tiers centré sur les contrats de code, un troisième centré sur l'arbitrage factuel. Cette note les réconcilie en un seul plan de correction. Elle tranche les désaccords entre revues par vérification sur sources primaires (code Belenios 3.3.0 lu ligne à ligne, PDF officiels, dépôts et changelogs, textes réglementaires), et distingue partout **ce qui est vérifié** de **ce qui reste à trancher par le fondateur**.

Le verdict commun aux trois revues : la direction d'architecture est saine et ne demande pas de refonte, mais la spec n'est **pas encore fidèle au texte** ni prête pour une gouvernance réelle. Deux causes : des contrats techniques (identité, autorisation, vote) faux ou incomplets dès la v0, et l'absence du cœur du modèle, la démocratie hybride. Cette note corrige les deux.

Ordre de lecture : l'architecture de la démocratie hybride (§2) d'abord, parce que c'est le manque structurant ; puis les corrections de contrats (§3) ; puis les briques (§4) ; puis le plan fichier par fichier (§5) et les décisions à consigner (§6).

---

## 1. Arbitrages factuels retenus (base de toutes les corrections)

Chaque ligne est établie par une source primaire réellement ouverte. Les valeurs datent du 14 juillet 2026 et doivent être réinterrogées au moment des choix d'implémentation.

| Sujet | Conclusion retenue |
|---|---|
| **Lien personne ↔ bulletin (Belenios)** | La garantie de Spec/01 et 05 est **fausse**. À chaque dépôt, le serveur persiste `Extended_record` (login → credential) et `Credential_mapping` (credential → hash du bulletin) dans `web_persist.ml` ; le PDF officiel de classification des données le classe « Very sensitive ». **L'opérateur du serveur Belenios, seul, relie une personne à son bulletin chiffré ; l'autorité de credentials n'est pas dans le verrou.** Les trustees n'ajoutent que la lecture du contenu. |
| **Client OIDC de Belenios** | Incompatible tel quel avec dn-id. `web_auth_oidc.ml` (3.3.0) : ni PKCE, ni nonce, pas de validation d'`id_token`, scope `openid profile email` câblé, **email préféré au `sub`**. Notre politique « PKCE uniquement, jamais d'email, pseudonyme pairwise » est contredite par le consommateur principal. |
| **node-oidc-provider / pairwise** | Depuis 9.4.1 (août 2025), l'implémentation par défaut de `pairwiseIdentifier` a été retirée. dn-id **doit fournir sa propre fonction pairwise** (HMAC sector+account) — ce qui, opportunément, lui permet de pré-calculer les `sub` et de pré-provisionner la liste électorale Belenios. |
| **Cast-as-intended** | Belenios ne le fournit pas, et le dit (caveats.pdf, abstract). Le numéro de suivi prouve l'inclusion du bulletin **chiffré**, pas sa correspondance au choix affiché. Le bulletin board peut équivoquer (caveats §2) : la parade est la surveillance active pendant le scrutin, pas l'ancrage a posteriori. |
| **Audit Belenios** | « Aucun audit externe » est **inexact** : Quarkslab a évalué la v1.19 dans une campagne CSPN/ANSSI (SSTIC 2024), sans certification finale. Aucun audit indépendant public de la branche 3.x n'a été trouvé. |
| **Échelle Belenios** | La limite de 2 500 est celle du service public mutualisé, pas du moteur. Mais l'analyse officielle vise ~2 000 votants, enjeu modéré, scrutin reportable. Aucune élection unique à échelle nationale démontrée. |
| **Credentials externes Belenios** | Stables depuis 3.2 (avril 2026) : jeunes, sans déploiement public de production démontré, hypothèse de non-compromission du serveur pendant le setup. Spike indispensable. |
| **belenios_jslib** | Exécutable global js_of_ocaml, `.mli` vide, pas d'API npm ni de stabilité annoncée ; 4.0 en préparation avec formats incompatibles (Web API v7). Épingler 3.3, tester le contrat, ne pas attendre 4.0. |
| **Belenios / porteur** | Développement, maintenance et support portés par la société **VCAST depuis décembre 2024** (l'instance académique LORIA/CNRS/Inria subsiste). Bus factor réel : Stéphane Glondu reste central (~81 % des commits). Un contrat VCAST aide, ne résout pas le bus factor. |
| **Semaphore / PSE** | « Orphelin » est **trop fort**. L'Ethereum Foundation a restructuré (fermeture de PSE, 23 juin 2026) ; la page projet annonce une **maintenance corrective sans développement fonctionnel actif** ; 4.14.3 publiée après la restructuration. C'est un **risque de maintenance, pas un bloquant**. Financement/gouvernance futurs non documentés. |
| **Artefacts SNARK Semaphore** | Téléchargés à l'exécution depuis un registre externe (@zk-kit/artifacts/unpkg) sans garantie d'intégrité. Auto-hébergement + épinglage par hash obligatoires si Semaphore est retenu. |
| **EUDI en TypeScript** | Les bibliothèques officielles EUDI sont **Kotlin/Swift** (pas TypeScript). Candidats TS existants (pré-1.0, à isoler derrière un adaptateur) : oid4vc-ts, dcql-ts, sd-jwt-js, EUDIPLO (OpenWallet Foundation). Aucun n'équivaut à une implémentation EUDI certifiée. |
| **crypto-primitives-ts (Poste suisse)** | Existe, active, Apache-2.0, **mais** son README dit qu'elle ne transpose pas tous les algorithmes et **ne fournit pas de mixnet Bayer-Groth**. Utile au booth et aux tests ; ne valide pas une phase 3 « tout TypeScript ». |
| **Transparence (Tessera)** | Pertinent, mais un log seul peut présenter des branches divergentes. Il faut preuves d'inclusion, checkpoints **cosignés par des témoins indépendants** et gossip (protocole C2SP tlog-witness). OpenTimestamps ne vient qu'après ce socle. Rekor vise surtout la provenance logicielle. |
| **Taler / réglementation** | Risque AMLR correctement remonté : la branche générale de l'art. 79 (« increased obfuscation of transactions ») vise les établissements financiers, dont un exchange Taler européen ; l'exclusion du considérant 160 est écrite pour les crypto-actifs auto-hébergés, pas la monnaie électronique ; application 10 juillet 2027. Taler Operations AG **n'est pas supervisé par la FINMA** (affiliation OAR type VQF plausible mais non confirmée en source primaire). Financement NGI TALER : fin novembre 2026, sans successeur annoncé. Hors MVP, mais S002 à requalifier. |
| **Incident de Bâle (8 mars 2026)** | Réel, mais concernait le système de la **Poste suisse**, pas Belenios : 2 048 voix non déchiffrables (défaillance de manipulation des clés USB de la cérémonie). Leçon directement applicable : runbook, répétition, sauvegarde des parts de clés. |

---

## 2. L'architecture de la démocratie hybride (le manque structurant)

### 2.1 Le diagnostic

dn-agora ne modélise aujourd'hui qu'un seul versant du modèle : proposition → débat → vote direct. Or la thèse du texte n'est pas le plébiscite permanent, c'est l'**hybridation** : les représentants tirés au sort font l'essentiel du travail législatif (2.2, 3.2, 4.1), et les Citoyens gardent la main par le **recours** (3.3, période probatoire et seuil de 1 %) et par le **RIC** (3.4). Ce que la spec ne réalise pas :

- le **tirage au sort vérifiable**, pourtant promesse explicite du Code (« tout Citoyen peut rejouer le calcul », 3.2) ;
- les **mandats** et le renouvellement fractionné (25 %/an, 4.1) ;
- la **commission d'étude** et son dossier public (3.3) ;
- le **recours citoyen** qui transforme un vote de représentants en vote direct (3.3) ;
- la **machine à états du RIC** (double seuil, fenêtre, carence, choix texte/commission, droit de réponse, limite de soutiens, 3.4) ;
- le routage de conformité par la Cour et la **double majorité** internationale (3.3, 4.1).

Sans cette architecture, le MVP démontre « on peut voter », pas « les représentants décident et les Citoyens peuvent reprendre la main ». C'est la moitié qui porte le message.

### 2.2 Le modèle de données proposé (dn-agora)

On introduit, au-dessus du couple Espace/Processus existant, quatre objets de premier plan et un objet transversal. Ils sont **spécifiés dès la v0** ; deux seulement sont **implémentés au MVP** (§2.4).

```
Espace (juridiction, commune, communauté)
  ├── Organe          : chambre / commission / instance, avec composition et mandat
  │     └── Siège     : mandat daté (début, fin, mode de désignation, statut)
  ├── Désignation     : un tirage au sort ou une élection, avec sa graine d'aléa vérifiable
  ├── Processus       : une votation (proposition → étude → vote → exécution)   [existant]
  │     └── Recours   : période probatoire + compteur de soutiens → bascule en vote direct
  └── Initiative RIC  : machine à états à quatre formes (§2.5)
```

- **Organe** : porte la nature (Chambre des Représentants, commission d'étude, commission de surveillance, jury, Cour), la règle de composition (tirage parmi tous / parmi volontaires / liste d'experts / élection) et la règle de mandat (durée, renouvellement fractionné, non-cumul). C'est l'objet qui manquait pour représenter « qui décide quoi ».
- **Siège** : un mandat individuel daté, rattaché à un Citoyen (par pseudonyme de scope), avec son mode de désignation et son statut (actif, révoqué, démissionnaire, expiré). Rend le renouvellement fractionné et la révocation exécutables.
- **Désignation** : l'acte de tirage au sort ou d'élection, portant la **graine d'aléa publiquement vérifiable** et l'algorithme d'échantillonnage publié. Un observateur rejoue le calcul (§2.3).
- **Recours** : l'objet qui réalise la démocratie hybride au sens strict. Un Processus voté par un Organe (représentants) entre en période probatoire ; un compteur de soutiens vérifiables ; au seuil, bascule automatique en vote direct de tous les Citoyens. Non-rétroactivité par défaut (3.3).
- **Initiative RIC** : §2.5.

### 2.3 Le tirage au sort vérifiable (brique MVP n°1)

C'est petit, spectaculaire, et c'est une promesse littérale de 3.2. Spécification :

- **Source d'aléa** : une balise d'aléa publique, vérifiable et non biaisable (piste : drand / League of Entropy, à confirmer au spike ; repli : aléa dérivé d'un ancrage public déjà présent dans l'architecture). Le choix doit garantir qu'aucun opérateur ne connaît l'aléa avant de figer la liste des éligibles (engagement préalable de l'ensemble source, puis révélation de l'aléa).
- **Algorithme** : échantillonnage déterministe publié (tri par `HMAC(aléa, pseudonyme_éligible)`, sélection des k premiers), rejouable par quiconque à partir de la liste des éligibles (pseudonymes de scope) et de l'aléa.
- **Publication** : liste des éligibles (pseudonymes), graine d'aléa, sortie, dans le journal de transparence (§4.4). « Truquer un tirage revient à truquer un calcul public » devient vrai.
- **Usage immédiat** au dogfooding : tirer les relecteurs d'une décision, les membres d'une commission d'étude interne, un panel de test.

### 2.4 Ce qui entre au MVP et ce qui est différé

**Implémenté au MVP** (le cœur hybride minimal) :
1. Le **tirage au sort vérifiable** (§2.3).
2. Le **gabarit « décision représentative avec recours »** : une décision prise par un organe restreint (au dogfooding : les mainteneurs) entre en période probatoire ; au seuil de soutiens, elle bascule en vote direct de tous les membres. Implémentable avec les briques déjà prévues (compteur de soutiens + scrutin Belenios). C'est le « challenge citoyen » qui définit l'hybridation.

**Spécifié en v0, implémenté après le MVP** : Organes multiples et mandats complets, commissions permanentes, renouvellement fractionné automatique, Cour et routage de conformité, Sénat et double majorité internationale, RIC révocatoire lié aux Sièges.

### 2.5 La machine à états du RIC (spécifiée en v0)

Le RIC cesse d'être « un type et quatre gabarits ». Machine à états explicite, tous seuils/délais en paramètres de juridiction (jamais de constantes codées) :

```
Proposition (débat ouvert, sans limite de temps)
   │  atteint le premier seuil (réf. 0,1 % des Citoyens)
   ▼
Collecte (fenêtre datée fixée par la Constitution)
   │  atteint le seuil de déclenchement dans la fenêtre (réf. 1 %)
   ▼
Aiguillage (choix des soutiens) ─► soit vote direct du texte tel quel
   │                              └► soit commission d'étude puis vote
   ▼
Vote → Résultat → (le cas échéant) Exécution
```

Contraintes portées par la machine, pas par la configuration d'espace :
- **Quatre formes** : législatif, abrogatoire, constitutionnel (limité à sa Constitution), révocatoire (rattaché à un Siège).
- **Carence** : un sujet rejeté n'est pas reproposable avant un délai (réf. 2 ans / 5 ans constitutionnel), sauf fait nouveau constaté par la Cour.
- **Droit de réponse** du représentant visé par un RIC révocatoire, intégré au dossier ; un seul RIC révocatoire par mandat sauf condamnation.
- **Budget de soutiens simultanés** par Citoyen (anti-signatures automatisées). Contrainte délicate avec le pseudonymat : elle exige de relier les soutiens d'un même Citoyen, ce que l'unlinkability interdit. Solution retenue à spécifier : **nullifieurs à budget** (rate-limiting nullifiers) plutôt que publication de pseudonymes stables (qui créerait un graphe politique). Question ouverte de phase 2.

### 2.6 Vote blanc, dépouillement, cérémonie

À ajouter à Spec/03, car ce sont des promesses nommées du texte absentes de la spec :
- **Vote blanc** compté ; au-delà d'un seuil de juridiction, retour automatique en délibération (nouvelle commission d'étude).
- **Délai de dépouillement réel** : les résultats ne sont pas « immédiats » (3.3 à nuancer), ils suivent la cérémonie de déchiffrement des trustees.
- **Cérémonie des trustees** : runbook écrit, répétition générale, sauvegarde des parts de clés, procédure de perte (leçon de Bâle). Critère de sortie de l'étape vote.

---

## 3. Corrections des contrats v0

### 3.1 Secret du vote : réécrire le modèle réel

Remplacer, dans Spec/01 (« ce que l'architecture rend impossible ou visible ») et Spec/05 (« corrélation identité ↔ bulletin »), la thèse fausse des trois périmètres par le modèle réel :

- **Attribution personne → bulletin chiffré** : détenue par le **serveur Belenios** (via `Extended_record` + `Credential_mapping`), alimentée par le login que dn-id fournit. Un seul périmètre suffit à l'attribution.
- **Lecture du contenu** : exige en plus le **quorum de trustees**.
- **Rôle réel d'agora-credauth** : éligibilité et anti-bourrage, **pas** le secret.

Parades, désormais organisationnelles et non plus architecturales :
1. **Séparation opérationnelle** : l'instance Belenios et dn-id ne sont pas opérés par les mêmes personnes ni sous le même toit (aujourd'hui monorepo, CI, secrets, Compose communs : la séparation D036 est logique, pas démontrée).
2. **Purge** des enregistrements `Extended_record`/`Credential_mapping` après scrutin (à outiller ou négocier avec VCAST), ou remplacement du login réel par un pseudonyme de scope à usage unique côté dn-id, pour que le serveur ne stocke jamais qu'un identifiant non réattribuable.
3. **Retirer** toute formulation « aucun couplage » / « exige de compromettre les trois » (contraire à D074 et faux).

### 3.2 Contrat OIDC dn-id ↔ Belenios

Trancher au spike M0, trois options par ordre de préférence :
1. **Patch upstream (VCAST)** : PKCE + nonce + `sub` configurable comme identifiant. La contribution amont la plus utile ; à porter dans le contrat de support.
2. **Profil dérogatoire audité** : tolérer l'absence de PKCE sur ce client confidentiel serveur-à-serveur (risque moindre que pour un client public), documenté dans le modèle de menace.
3. **Pseudonyme technique** : dn-id fournit à Belenios un `email` de la forme `<pseudonyme-scope>@vote.invalid` et aucun email réel, pour neutraliser la préférence email → identité. dn-id calcule sa propre fonction pairwise (obligatoire depuis 9.4.1) et pré-provisionne la liste électorale avec ces pseudonymes.

### 3.3 Invariants Citoyen/Résident non abaissables

Le mapping action → niveau « configuré par espace » (Spec/02, Spec/03) est trop libre : il peut techniquement autoriser un Résident à voter. Corriger :
- **Planchers constitutionnels non abaissables** : voter, soutenir un RIC, être tiré au sort = niveau 2 (Citoyen), toujours. La configuration d'espace ne peut que **durcir** (exiger davantage), jamais assouplir.
- **Granularité** du modèle d'identité : séparer `assurance_level`, `resident_of`, `citizen_of`, `juridiction`, validité, et la **photographie électorale** (qui était éligible à l'instant T du scrutin). « Identité vérifiée » ne prouve ni la résidence ni la juridiction.
- **Débat** : niveau 1 requis par défaut pour commenter dans un processus officiel ; le niveau 0 lit et suit, séparé des contributions humaines vérifiées (protège l'actif « intégrité du débat » et la synthèse IA).
- **Type de compte « agent IA »** dans dn-id (D077) : une intervention est rattachée à une identité humaine vérifiée, pseudonyme, anonyme, ou déclarée IA. Peu coûteux maintenant, pénible après.

### 3.4 Statut préconstituant du dogfooding

Le niveau 2 attribué à la main (D108 non encore outillé) ne fait pas des « Citoyens ». Corriger le vocabulaire, pas la valeur : la cohorte de dogfooding est une **cohorte préconstituante** ; ses votes sont des **décisions de gouvernance du projet** (légitimes comme gouvernance associative), pas des actes de citoyenneté ; le mot « Citoyen » est réservé à l'après-référentiel d'examen. Pas besoin de rendre les votes « consultatifs » : il suffit de ne pas les présenter pour ce qu'ils ne sont pas.

### 3.5 Identité custodiale : tenir la promesse « dès le premier jour » ou l'assumer

Le dn-id du MVP (compte serveur, credentials détenus par le serveur, récupération par courriel) est le modèle que 7.4 décrit comme repoussoir. Deux conséquences de sécurité à porter en v0, quel que soit le calendrier ZK :
- **Passkeys obligatoires au niveau 2** (pas « en option »), gel des actions politiques pendant le délai de contestation d'une récupération, ré-enrôlement fort et recours.
- **Assumer l'écart par écrit** : soit amender 7.4 (« dès le premier jour » → « architecture posée dès le premier jour, garantie custodiale au MVP, auto-souveraineté en phase 2 »), soit ajouter à Spec/02 une note d'écart explicite.

---

## 4. Modèle de menace et briques : décisions révisées

### 4.1 Compléter le modèle de menace (Spec/05)

Trois menaces absentes qui changent des choix de v0 :
- **Chaîne d'approvisionnement npm** (premier vecteur d'une petite équipe TS) : dépendances minimales, lockfiles + provenance, épinglage par hash (dont les artefacts SNARK de Semaphore, auto-hébergés), registre/cache contrôlé, builds hermétiques, SBOM, revue des mises à jour. Builds reproductibles promus de « visés » à **exigence** pour la chaîne de vote.
- **dn-id comme point de défaillance unique de la disponibilité du vote** : Belenios délègue l'authentification par OIDC, et 3.3 a supprimé l'auth par mot de passe des votants ; dn-id en panne = scrutin bloqué. Définir SLO/RTO, prolongation automatique de la fenêtre de vote, procédure de secours.
- **Compte administrateur** (« la moitié du travail réel » selon la spec, et le chemin d'attaque le plus court) : séparation des comptes, MFA, journal, sauvegardes.

Et deux parades à durcir : **équivocation du bulletin board** (moniteurs multi-vues indépendants pendant le scrutin, cf. §4.4) ; **cérémonie des trustees** (runbook + répétition, §2.6).

### 4.2 Semaphore : requalifié, à sécuriser ou reporter (révise S001)

Semaphore n'est pas orphelin, mais en maintenance corrective sans développement actif, audit V4 interne, artefacts SNARK téléchargés sans garantie d'intégrité. Il n'est **pas sur le chemin critique de la valeur du MVP**. Décision proposée : **reporter le livrable DUDH hors du MVP**, ou, si conservé, vendorer et geler la version, auto-héberger et épingler les artefacts, budgétiser la maintenance, et reformuler honnêtement le compteur (« unicité et anonymat vérifiables, sincérité de l'enrôlement auditée » — Semaphore ne prouve ni l'humanité ni l'honnêteté du gestionnaire de groupe, qui reste dn-id).

### 4.3 IAM : arbitrage Keycloak vs node-oidc-provider (nouvelle décision)

node-oidc-provider ne fournit que le protocole ; WebAuthn, gestion des authenticators, OTP, recovery codes, reset sécurisé, console de compte, anti-énumération sont à écrire — 4 à 6 mois-homme de code de sécurité critique absents de l'estimation. Keycloak 26.7 (Apache-2.0, certifié OpenID, passkeys/MFA/récupération/pairwise mapper natifs, précédents gouvernementaux réels : USP autrichien 2 M+ utilisateurs, CERN, login.gov) les fournit éprouvés.

**Position recommandée, à valider par un spike comparatif en M0** : **Keycloak comme moteur d'authentification, dn-id conservé en TypeScript comme service de statuts et de credentials** (Citoyen/Résident, examen, révocation, politique de pseudonymes, fonction pairwise, émission d'attestations), consommant Keycloak par OIDC/SCIM. Ce n'est pas un abandon de S007 : le cœur différenciant reste natif ; seule la plomberie d'authentification est déléguée. Coût assumé : personnalisation Keycloak en Java/FreeMarker (à limiter aux thèmes et flux standards), ~1,25 Go RAM/pod, upgrades réguliers.

### 4.4 Transparence : journal cosigné avant ancrage (précise S009)

OpenTimestamps prouve l'antériorité, pas la non-équivocation. Ajouter un **journal de transparence** (Tessera) pour le tableau d'affichage, le journal d'audit, les soutiens RIC et les tirages au sort, **avec** : preuves d'inclusion remises à chaque soutien/bulletin, checkpoints **cosignés par des témoins indépendants** et gossip (protocole C2SP tlog-witness). Un log seul peut brancher ; ce sont les témoins qui ferment l'équivocation. OpenTimestamps reste, en complément, comme ancrage d'antériorité à coût nul, sur plusieurs calendriers. Rekor écarté (provenance logicielle, pas registre civique).

### 4.5 EUDI en TypeScript et dn-verify

- Remplacer, dans Spec/02 et le chemin de construction, « bibliothèques EUDI (2027) » par : **enrôlement EUDI via un adaptateur remplaçable**, candidats TS pré-1.0 (oid4vc-ts, dcql-ts, sd-jwt-js, EUDIPLO) pour spike et phase 2, sans prétendre à une implémentation certifiée. Le verifier EUDI de référence sert d'oracle de tests, jamais en production.
- **dn-verify orchestre d'abord le vérificateur officiel Belenios** (`belenios-tool`) et publie des artefacts reproductibles ; un port TypeScript par la même équipe n'est ni indépendant ni automatiquement plus sûr. dn-verify sort du chemin critique du critère de l'étape vote (le vérificateur officiel tient ce rôle) tout en gardant sa valeur de police d'assurance.

### 4.6 Outillage adopté

- **promptfoo** (MIT) pour le corpus d'évaluation de l'IA de synthèse (biais, positions minoritaires omises, citations fausses, injection), exécuté en CI isolée (ses hooks exécutent du code non sandboxé : configs traitées comme du code de confiance). Réalise le minimum D075/D106 (pluralité en cible, contestation, évaluation) aujourd'hui absent de Spec/03.
- **Polis** en sidecar via son mécanisme `xid` (identifiants opaques injectés par l'intégrateur, l'identité réelle ne transite pas) pour la cartographie d'opinions ; dn-agora reste maître des droits et des phases.
- **tttc-light-js** rétrogradé « s'inspirer / forker » : couplage documenté à Firebase, GCS, Pub/Sub, Redis, non enfichable en l'état. Reste la meilleure référence conceptuelle Apache-2.0 TS.
- **Your Priorities** (MIT) et **MOSIP** (enrôlement : double contrôle, adjudication, recours) : s'inspirer, pas intégrer.

---

## 5. Plan de modification, fichier par fichier

### Texte `Final/` (écarts à assumer, pas à masquer)
- **3.3** : nuancer « chaque Citoyen peut vérifier que son vote a bien été enregistré tel qu'il l'a exprimé » (le suivi prouve l'inclusion du chiffré, pas la correspondance au choix) ; nuancer « résultats immédiats » (cérémonie de dépouillement) ; corriger la référence « Belenios (INRIA) » (VCAST depuis fin 2024) et « Vocdoni sur blockchain dédiée » (zkRollup, Vochain abandonnée).
- **7.4** : « dès le premier jour » (identité auto-souveraine) → formulation d'écart ; requalifier « le vote est enregistré sur la blockchain » et « smart contracts » en cohérence avec l'ancrage réel (ou ajouter la note de correspondance doctrinale, ci-dessous).
- Passe transverse : traquer les formulations absolues résiduelles (« aucun couplage », « rejouable », « impossible ») au regard de D074.

### `Spec/01-architecture.md`
- Réécrire « ce que l'architecture rend impossible ou visible » avec le modèle réel du secret du vote (§3.1).
- Ajouter une **section « correspondance doctrinale »** : pourquoi ancrage + journal cosigné + preuves cryptographiques réalisent la promesse fonctionnelle « blockchain » du texte, et où la spec s'écarte volontairement (identité custodiale au MVP, RIC à recours plutôt que smart contract).
- Pile technique : intégrer l'arbitrage IAM (§4.3) et le journal de transparence (§4.4).

### `Spec/02-dn-id.md`
- Invariants non abaissables + granularité (assurance/résidence/juridiction/photographie électorale) + type « agent IA » (§3.3).
- Passkeys obligatoires niveau 2, gel post-récupération (§3.5).
- Remplacer « bibliothèques EUDI » par l'adaptateur remplaçable (§4.5) ; noter la fonction pairwise à fournir (9.4.1).
- Note d'écart identité custodiale ; corriger la typo « 30 jours ».

### `Spec/03-dn-agora.md`
- Intégrer l'architecture hybride (§2) : objets Organe/Siège/Désignation/Recours, tirage au sort vérifiable, machine à états RIC, gabarit « décision représentative avec recours ».
- Ajouter vote blanc + retour en délibération, délai de dépouillement, cérémonie des trustees (§2.6).
- Débat : niveau 1 par défaut, séparation niveau 0 (§3.3).
- IA : exigences D075/D106 minimales + corpus promptfoo ; Polis en sidecar via xid (§4.6).

### `Spec/05-modele-de-menace.md`
- Réécrire « corrélation identité ↔ bulletin » (§3.1).
- Ajouter npm/CI, disponibilité dn-id, compte admin, équivocation multi-vues, cérémonie trustees (§4.1).
- Retirer les formulations absolues.

### `Spec/04-dn-pay.md`
- Requalifier l'exposition AMLR (branche générale art. 79 comme exposition principale ; considérant 160 inapplicable à la monnaie électronique) ; « pas de supervision FINMA », affiliation VQF non confirmée ; consigner la falaise de financement NGI TALER (nov. 2026). Hors MVP.

### `Spec/06-mvp.md`
- Ajouter au périmètre : tirage au sort vérifiable + gabarit décision-avec-recours (§2.4) ; retirer/reporter Semaphore-DUDH du chemin critique (§4.2).
- Ajouter un **jalon M0** : entité juridique, DPIA et flux de données (le MVP collecte des pièces d'identité), modèle de menace « acteur interne malveillant » (Fondation/IdP/Belenios/CI/trustees), spikes bloquants (Belenios OIDC/credauth/jslib/revote/archive/monitoring/cérémonie ; IAM Keycloak vs node-oidc-provider ; délibération).
- Réaligner l'estimation : 6-9 mois est incompatible avec le périmètre (la propre recherche du projet donne 6-12 mois pour la seule plateforme civique) ; soit 9-12 mois, soit périmètre resserré (traduction et amendements réduits, dn-verify après l'étape vote).
- Critères de sortie : ajouter la démonstration du recours (une décision de représentants basculée en vote direct par soutiens).

---

## 6. Décisions à consigner (journal `Spec/DECISIONS.md`)

Propositions d'entrées, à valider par le fondateur :

- **S010 — Architecture de la démocratie hybride.** dn-agora modélise Organe/Siège/Désignation/Recours en plus de Processus. MVP : tirage au sort vérifiable + gabarit « décision représentative avec recours ». Le reste (mandats complets, commissions, Cour, Sénat, double majorité) spécifié en v0, implémenté après.
- **S011 — Secret du vote : modèle réel corrigé.** L'attribution personne→bulletin chiffré est détenue par le serveur Belenios seul ; parade organisationnelle (séparation d'exploitation + purge/pseudonyme de scope à usage unique), pas architecturale. Retrait des formulations « aucun couplage ».
- **S012 — Contrat OIDC Belenios.** Patch upstream visé (PKCE/nonce/sub), profil dérogatoire audité en repli, pseudonyme technique `@vote.invalid` comme filet ; dn-id fournit sa fonction pairwise et pré-provisionne la liste électorale.
- **S013 — Invariants Citoyen/Résident non abaissables** et granularité d'identité ; type de compte « agent IA ».
- **S014 — Statut préconstituant du dogfooding** (pas « Citoyen » sans examen).
- **S015 — IAM sur brique éprouvée.** Keycloak moteur d'authentification, dn-id service de statuts/credentials, à confirmer par spike M0. Révise l'implicite « tout natif » de S007 aux frontières IAM.
- **S016 — Journal de transparence cosigné** (Tessera + témoins C2SP) pour tableau d'affichage, soutiens RIC, tirages ; OpenTimestamps en ancrage d'antériorité complémentaire. Précise S009.
- **S017 — Semaphore requalifié** : hors chemin critique ; si conservé, vendoring + gel + artefacts auto-hébergés et épinglés. Révise S001.
- **S018 — EUDI via adaptateur remplaçable** (candidats TS pré-1.0), pas d'implémentation certifiée au MVP. Précise S007.
- **S019 — dn-verify orchestre d'abord `belenios-tool`** ; port TS non prioritaire.
- **S020 — Requalification réglementaire Taler** (exposition art. 79, pas de supervision FINMA, falaise de financement). Révise S002. Hors MVP.
- **S021 — Jalon M0** (juridique/DPIA/flux de données/spikes) préalable au code produit.

Côté texte, ces corrections appellent aussi des entrées dans le journal racine `DECISIONS.md` (au moins : nuance cast-as-intended en 3.3, écart identité custodiale en 7.4, rafraîchissement des références).

---

## 7. Ce qui reste à trancher par le fondateur

Décisions qui ne relèvent pas de la vérification mais de l'arbitrage :
1. **IAM** : accepter une dépendance Keycloak (Java) au cœur de dn-id, ou payer le coût d'un IAM natif (et l'audit qui va avec) ? (§4.3)
2. **Semaphore/DUDH** : reporter le geste ZK public hors MVP, ou le garder au prix du vendoring et de la maintenance ? (§4.2)
3. **Périmètre/estimation** : allonger à 9-12 mois, ou resserrer le périmètre ? (§5)
4. **Écarts texte** : amender le texte (3.3, 7.4), ou ajouter une note de correspondance doctrinale et laisser le texte tel quel ? (§5)
5. **Contrat VCAST** : engager la relation de support et la contribution upstream OIDC avant M3 ? (§1, §3.2)

## 8. Verdict de convergence

Ni « architecture à refaire », ni « corrections cosmétiques puis code ». La spec est **prête pour des spikes jetables et non contraignants dès maintenant** ; **prête pour le code produit après** correction des contrats identité/autorisation/Belenios, ajout de l'architecture hybride et complétion du modèle de menace ; **pas prête pour une décision présentée comme gouvernance réelle** avant audit de composition, trustees indépendants, processus constitutionnel minimal et pilote externe à faible enjeu.

La timebox de correction documentaire (une à deux semaines) suffit à réécrire ces documents et à cadrer les spikes. Elle ne suffit pas à *démontrer* les garanties, obtenir une réponse VCAST, conduire une DPIA sérieuse ou préparer une revue externe : c'est une timebox de décision, pas une preuve de fermeture des risques.
