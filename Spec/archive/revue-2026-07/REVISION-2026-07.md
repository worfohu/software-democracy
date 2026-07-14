# Plan de révision de la spec v0 — synthèse des revues croisées

2026-07-14. Ce document consolide trois revues adversariales indépendantes de la spécification technique (deux rapports complets et un rapport d'arbitrage croisé), dont toutes les affirmations de code ont été vérifiées sur sources primaires (code Belenios 3.3.0 lu au fichier près, PDF officiels belenios.org, changelogs, dépôts). Il ne modifie aucun document existant : il propose les décisions à ratifier (S010 à S020), les modifications document par document, et le contenu du nouveau document `07-institutions.md` qui intègre l'architecture de la démocratie hybride.

**Statut : proposition soumise au fondateur.** Une fois les décisions ratifiées, chaque section « Modifications » devient un chantier d'édition mécanique.

---

## 1. Les faits consolidés qui commandent la révision

Verdicts d'arbitrage entre les revues, après vérification contradictoire :

1. **Confidentialité du vote : la garantie « trois périmètres » de la spec est fausse.** Le serveur Belenios persiste à chaque dépôt le lien login authentifié → credential → hash du bulletin (`web_persist.ml`, enregistrements `Extended_record` et `Credential_mapping` ; classification officielle des données : « internal database, that can be used to establish a link between a voter and her/his encrypted ballot », classée « Very sensitive »). L'attribution d'un bulletin chiffré à une personne exige donc dn-id + le serveur Belenios ; le quorum de trustees n'est nécessaire que pour en exposer le contenu. L'autorité de credentials externe protège l'éligibilité et l'anti-bourrage, pas le secret.
2. **Le client OIDC de Belenios 3.3 contredit le contrat dn-id.** Ni PKCE ni nonce, pas de validation de l'id_token, scope `openid profile email` câblé, email préféré au `sub` comme identifiant du votant (`web_auth_oidc.ml`). Par ailleurs node-oidc-provider ≥ 9.4.1 n'a plus d'implémentation par défaut de `pairwiseIdentifier` : dn-id doit fournir la sienne, ce qui permet en retour de pré-calculer les `sub` pairwise et de pré-provisionner la liste électorale.
3. **Cast-as-intended : absent de Belenios, et reconnu par Belenios.** Le caveats.pdf officiel l'écrit (« nor cast-as-intended ») et documente le bulletin board comme une simple page web servie par le serveur de vote, capable de présenter des vues incohérentes ; la sécurité suppose des auditeurs actifs pendant le scrutin. Le cadrage d'usage officiel : environ 2 000 votants, enjeu modéré, scrutin reportable. Audit externe : une campagne CSPN (Quarkslab, version 1.19, publiée à SSTIC 2024) sans certification finale ; rien de public sur la branche 3.x.
4. **Belenios est porté par la société VCAST depuis décembre 2024** (Stéphane Glondu : ~81 % des commits ; l'instance académique continue en parallèle). Le protocole d'autorité de credentials externe est stable depuis la 3.2.0 (avril 2026) seulement. `belenios_jslib` n'est pas une API publique (pas de paquet npm, pas de documentation, interface vide) et la 4.0 annonce des ruptures (formats, API v7).
5. **Semaphore : risque de maintenance, pas brique morte.** L'Ethereum Foundation a restructuré (23 juin 2026) et PSE annonce une maintenance corrective sans développement fonctionnel ; le projet publie encore (v4.14.3 du 8 juillet). L'audit V4 est interne à PSE (seul l'audit V3 est externe, Veridise) et les artefacts SNARK sont téléchargés à l'exécution sans garantie d'intégrité : vendoring, hashes épinglés et auto-hébergement sont des préalables à tout usage.
6. **EUDI : les bibliothèques de référence sont Kotlin/Swift uniquement.** Les équivalents TypeScript existent hors implémentation de référence (oid4vc-ts, sd-jwt-js, dcql-ts, EUDIPLO à l'OpenWallet Foundation) mais sont pré-1.0. BBS : draft IRTF expiré le 12 juillet 2026 sans successeur ; BBS# sans aucune implémentation publiée ; statut IPR non vérifié.
7. **Taler (hors MVP) : l'exposition juridique principale est la branche générale de l'art. 79 AMLR** (« any account otherwise allowing for the anonymisation... or increased obfuscation of transactions », verbatim vérifié), applicable au 10 juillet 2027 ; l'exclusion du considérant 160 est rédigée pour les wallets de crypto-actifs, pas pour la monnaie électronique ; la qualification e-money est une auto-qualification du projet ; l'affiliation VQF de Taler Operations AG n'est pas confirmée en source primaire ; le financement NGI TALER s'achève en novembre 2026 sans successeur annoncé ; les paquets npm sont figés depuis 2021.
8. **OpenTimestamps prouve l'antériorité, pas la non-équivocation.** Un journal de transparence (Tessera) n'est probant qu'avec preuves d'inclusion, checkpoints cosignés et témoins indépendants (protocole C2SP tlog-witness). Les deux mécanismes sont complémentaires.
9. **RGPD : « dn-id est le seul détenteur de données personnelles » est faux.** Pseudonymes réattribuables, IP, horodatages, lien login→bulletin chez Belenios, contenus de débat transmis au fournisseur d'IA : autant de données personnelles au sens de l'art. 4 et du considérant 26.
10. **Fonctionnel : la démocratie hybride n'a pas d'architecture.** Le cœur du modèle (les représentants tirés au sort font l'essentiel du travail, les Citoyens gardent la main par le recours) n'existe ni dans le modèle de données ni dans les gabarits de dn-agora. Le tirage au sort vérifiable (3.2), le recours citoyen avec période probatoire (3.3), la commission d'étude et son dossier (3.3), la machine à états complète du RIC (3.4), le vote blanc et son seuil (3.3) sont absents. Les invariants Citoyen/Résident sont abaissables par configuration d'espace. Leçon opérationnelle de Bâle-Ville (mars 2026, système de la Poste suisse) : la cérémonie des clés est le maillon faible d'un scrutin réel.
11. **Le crypto-primitives-ts de la Poste suisse (Apache 2.0, actif) ne transpose pas tous les algorithmes** et ne contient pas le mixnet Bayer-Groth : utile pour le booth et les tests, il ne valide pas à lui seul une phase 3 en TypeScript.

---

## 2. Décisions proposées (S010 à S020, à ratifier dans `Spec/DECISIONS.md`)

### S010 — Modèle de confidentialité du vote corrigé (deux périmètres, pas trois)
La spec cesse d'affirmer que relier un vote à un votant exige de compromettre dn-id, credauth et les trustees. Modèle corrigé : l'**attribution** d'un bulletin chiffré exige dn-id ou l'opérateur du serveur Belenios (qui détient le lien login→credential→bulletin) ; le **contenu** exige en plus le quorum de trustees. Parades : dn-id et l'instance Belenios opérés par des personnes distinctes dès le premier scrutin réel (séparation opérationnelle, pas seulement logicielle : comptes, secrets et accès machine distincts) ; purge documentée des enregistrements d'association après la période de contestation d'un scrutin (à négocier upstream ou à outiller) ; le rôle d'agora-credauth est requalifié : éligibilité et anti-bourrage.

### S011 — Contrat OIDC dn-id ↔ Belenios
Trois options instruites au spike M0, dans cet ordre de préférence : (1) patch contribué à VCAST (PKCE + nonce + priorité `sub` configurable), (2) profil dérogatoire documenté et audité pour ce seul client confidentiel serveur-à-serveur, (3) email pseudonyme technique par votant. Dans tous les cas : dn-id implémente sa propre fonction `pairwiseIdentifier` (obligatoire depuis node-oidc-provider 9.4.1) et pré-provisionne la liste électorale avec les `sub` pairwise du client Belenios ; aucun email réel ne transite vers Belenios.

### S012 — L'architecture de la démocratie hybride entre dans la spec (nouveau document 07)
La démocratie hybride est le cœur du texte et devient un engagement d'architecture : un nouveau document `Spec/07-institutions.md` (contenu en section 4 ci-dessous) modélise organes, mandats, tirage au sort vérifiable, processus représentatif avec recours, commission d'étude, routage de conformité, double majorité. **Deux briques sont implémentées dès le MVP** : le tirage au sort vérifiable (aléa public rejouable) et le gabarit « décision d'organe avec recours » (période probatoire, seuil de soutiens, déclenchement automatique du vote direct). Le MVP démontre ainsi la thèse du texte : les représentants décident, les Citoyens peuvent reprendre la main.

### S013 — Invariants constitutionnels et granularité de l'identité
Le mapping action → niveau reste configurable par espace, mais sous des **planchers non abaissables** inscrits dans le Code : voter, soutenir un RIC ou un recours, être tiré au sort exigent le niveau Citoyen, toujours et partout ; un espace peut durcir, jamais assouplir. Le modèle de claims est affiné : `dn:level` est complété par le niveau d'assurance de la vérification, la juridiction de résidence et de citoyenneté, la validité, et la notion de **photographie électorale** (qui était éligible à l'ouverture du scrutin). Un type de compte « agent IA déclaré » est ajouté au modèle dès la v0 (D077).

### S014 — Statut du dogfooding : cohorte fondatrice, pas Citoyens
Pendant le dogfooding, le niveau 2 attribué manuellement s'appelle « membre votant du projet » (cohorte fondatrice), jamais « Citoyen » : le terme est réservé à l'après-référentiel d'examen (D108). Les décisions prises sont des décisions de gouvernance du projet, réelles et engageantes pour le projet, et présentées comme telles ; aucune communication ne les présente comme une gouvernance civique. Les paramètres institutionnels adoptés pendant cette période sont re-ratifiables une fois l'examen en place.

### S015 — Arbitrage IAM par spike comparatif
Le coût complet du plan actuel (node-oidc-provider = protocole seul ; enregistrement WebAuthn, gestion des authenticators, récupération, anti-énumération, console de compte : plusieurs mois-homme de code de sécurité critique) est mis en balance avec Keycloak (Apache-2.0, certifié OpenID, passkeys/MFA/récupération/pairwise natifs, précédents gouvernementaux, ~1,25 Go RAM par pod, personnalisation en Java). Option recommandée à valider par spike M0 : **Keycloak comme moteur d'authentification, dn-id conservé en TypeScript comme service de statuts et de credentials** (Citoyen/Résident, examen, révocation, politique de pseudonymes), consommant Keycloak par OIDC. S007 n'est pas renversé : le cœur différenciant reste natif.

### S016 — Journal de transparence avec témoins, puis ancrage
Le registre public du système (tableau de bord des scrutins, journal d'audit, soutiens aux RIC et aux recours) est porté par un journal de transparence append-only (piste Tessera) avec preuves d'inclusion, checkpoints cosignés et témoins indépendants (protocole C2SP tlog-witness). Chaque soutien à un RIC reçoit une preuve d'inclusion : la censure d'un soutien devient détectable par son auteur dès le MVP. Les pseudonymes stables ne sont **pas** publiés (un graphe public des soutiens politiques serait un actif de surveillance) : le journal contient des engagements (commitments), pas des identifiants. OpenTimestamps demeure comme ancrage d'antériorité, en aval du journal (S009 amendé) : plusieurs calendriers, preuves conservées avec l'archive. La surveillance en direct du bulletin board Belenios par au moins deux moniteurs indépendants pendant tout scrutin réel devient une exigence de procédure.

### S017 — Semaphore déclassé du chemin critique
La signature de la DUDH (S001) est conservée comme objectif mais sort du chemin critique du MVP. Conditions de réintégration : artefacts SNARK auto-hébergés et épinglés par hash (jamais de téléchargement à l'exécution), version vendorée et gelée, budget de maintenance explicite, et formulation honnête du livrable (« unicité et anonymat des signatures vérifiables ; la sincérité de l'effectif du groupe repose sur l'audit de l'enrôlement »). Si ces conditions coûtent trop cher en phase 1, le livrable glisse en phase 2 sans autre impact.

### S018 — Sécurité de la chaîne d'approvisionnement et des opérations
Nouveau principe transversal dans 01 et nouvelle section dans 05 : politique de dépendances minimales, lockfiles avec provenance et hashes, registre/cache npm contrôlé, builds hermétiques et reproductibles pour la chaîne de vote (exigence M3, plus « visé »), SBOM publié, séparation des comptes (admin plateforme, CI, production), signatures de releases, journal d'accès administrateur. Le compte administrateur et la CI sont traités comme des chemins d'attaque de premier rang du modèle de menace.

### S019 — Conformité RGPD en jalon M0
Avant toute collecte de pièces d'identité : DPIA, diagramme des flux de données (incluant Belenios et le fournisseur d'IA), finalités, durées de rétention, rôles responsable/sous-traitant, entité juridique responsable de traitement. La phrase « dn-id est le seul détenteur de données personnelles » est retirée partout et remplacée par la matrice réelle. La disponibilité de dn-id devient un actif du modèle de menace (une panne d'OIDC bloque les nouveaux votes) : SLO, procédure de prolongation de scrutin, mode de secours arbitré.

### S020 — Périmètre et jalons du MVP recalibrés
Le MVP est réorganisé en tranche verticale (section 5) : M0 décisions/juridique/spikes, puis un parcours complet unique (proposition → débat → étude → vote Belenios → publication → recours) avant toute généralisation. L'estimation est portée à 9-12 mois pour 1-3 devs, ou le périmètre est réduit (traduction et amendements reportés ; Semaphore conditionnel, cf. S017). dn-verify commence par orchestrer le vérificateur officiel Belenios et publier des artefacts reproductibles ; le port TypeScript indépendant vient ensuite. Le critère de sortie M3 devient : un scrutin réel vérifié par **deux** implémentations (belenios-tool et dn-verify) et un exercice de reconstruction de l'instance Belenios depuis les sources sans aide upstream. Un runbook de cérémonie des trustees (avec répétition et sauvegarde des parts) est un livrable M3 (leçon de Bâle-Ville).

---

## 3. Modifications document par document

### `Spec/01-architecture.md`
- **Réécrire la section « Ce que cette architecture rend impossible ou visible »** selon S010 : retirer la triple compromission ; distinguer attribution (dn-id / serveur Belenios) et contenu (quorum de trustees) ; ajouter la parade organisationnelle et la purge.
- Ajouter un **principe transversal n°6 « Chaîne d'approvisionnement et opérations »** (S018).
- Ajouter une courte section « **Correspondance doctrinale** » : comment ancrage + journal de transparence + preuves réalisent la promesse fonctionnelle du texte (« enregistré sur la blockchain », « smart contracts ») pendant la transition, et ce qui resterait à faire pour une chaîne dédiée (phase ultérieure). Cet écart est assumé par écrit au lieu d'être implicite.
- Pile technique : ligne OIDC remplacée par « arbitrage S015 en cours (Keycloak vs node-oidc-provider) » ; ajouter Tessera/journal de transparence ; noter que belenios_jslib n'est pas une API publique (version verrouillée, tests de contrat, mode dégradé = booth officiel Belenios).
- Table des contenus : ajouter `07-institutions.md`.

### `Spec/02-dn-id.md`
- Claims enrichis (S013) : niveau d'assurance, `dn:resident_of`, `dn:citizen_of`, validité, photographie électorale ; type de compte « agent IA déclaré ».
- Pseudonymat : préciser que `pairwiseIdentifier` est implémenté par dn-id (plus de défaut fourni depuis node-oidc-provider 9.4.1) et sert au pré-provisionnement des listes électorales Belenios (S011).
- Sécurité du compte : passkeys **obligatoires** au niveau 2 (plus « en option ») ; gel des actions politiques pendant le délai de contestation d'une récupération de compte ; ré-enrôlement fort après récupération pour le niveau 2.
- RGPD : retirer « seul détenteur de données personnelles » ; renvoyer à la matrice de flux (S019). Corriger la typo « (« 30 jours) ».
- Phase 2 : remplacer « bibliothèques EUDI » par « pile OpenID4VC TypeScript (oid4vc-ts, sd-jwt-js ; EUDIPLO en candidat), les bibliothèques de référence EUDI restant l'oracle d'interopérabilité » ; conditionner le calendrier BBS/BBS# (draft expiré, pas d'implémentation, IPR à vérifier).

### `Spec/03-dn-agora.md`
- **Invariants** : encadré « planchers constitutionnels non abaissables » (S013) au-dessus du mapping par espace ; niveau 1 minimum par défaut pour commenter dans un processus officiel (le niveau 0 lit et suit).
- **RIC : spécifier la machine à états complète** (section 4.3 ci-dessous) au lieu de « quatre gabarits » : double seuil, fenêtre de collecte, choix texte direct/commission, carence avec exception, droit de réponse (révocatoire), budget de soutiens simultanés (MVP : applicable côté plateforme ; cible ZK : question ouverte, piste rate-limiting nullifiers).
- **Soutiens vérifiables dès le MVP** : chaque soutien inscrit au journal de transparence avec preuve d'inclusion remise au soutien (S016), sans pseudonyme public.
- **Vote blanc** : comptage et seuil de retour en délibération (paramètre), avec le déclenchement d'une nouvelle phase d'étude.
- **Vérification individuelle reformulée** : le numéro de suivi prouve l'enregistrement du bulletin chiffré (recorded-as-cast), pas la correspondance au choix affiché (cast-as-intended, absent de Belenios et documenté comme tel dans l'UI) ; les codes de retour restent hors de portée du MVP (inchangé).
- **Dépouillement** : décrire la cérémonie réelle des trustees (délai non immédiat, runbook, répétition, sauvegarde des parts).
- **IA** : « rejouable » requalifié en « traçable » (modèle hébergé mutable) ; ajouter le corpus d'évaluation continu (piste promptfoo, configs traitées comme du code, CI isolée) couvrant biais, omission de positions minoritaires, citations fausses, injection ; pluralité de modèles maintenue en cible (D075).
- Renvoyer au document 07 pour le tirage au sort et le gabarit « décision d'organe avec recours ».

### `Spec/04-dn-pay.md`
- Point réglementaire réécrit : la branche générale de l'art. 79 est l'exposition principale (l'argument « monnaie électronique » n'échappe qu'à la clause « coins ») ; considérant 160 inapplicable ; qualification e-money = auto-qualification non validée ; « affiliation VQF » remplacée par « opération légale en francs suisses revendiquée, hors supervision FINMA, affiliation OAR non confirmée en source primaire ».
- Ajouter les risques de dépendance : fin du financement NGI TALER en novembre 2026 sans successeur annoncé ; intégration par build depuis git (paquets npm figés depuis 2021).

### `Spec/05-modele-de-menace.md`
- **Corriger « Corrélation identité ↔ bulletin »** selon S010 (c'est la correction la plus importante du document).
- Ajouter cinq menaces : compromission de la chaîne d'approvisionnement (npm, CI, artefacts SNARK) ; indisponibilité de dn-id pendant un scrutin (SLO, prolongation) ; prise de compte par récupération courriel (gel politique) ; équivocation du bulletin board (moniteurs actifs + journal à témoins, S016) ; capture de l'opérateur IA (déjà esquissée, à relier au corpus d'évaluation).
- Compléter « Ce que le MVP n'atteint pas » : pas de cast-as-intended (limite Belenios documentée) ; soutiens RIC vérifiables par preuve d'inclusion mais effectif du groupe DUDH reposant sur l'audit de l'enrôlement ; séparation des périmètres logique tant que l'exploitation n'est pas répartie entre personnes distinctes.
- Cérémonie des trustees : menace opérationnelle propre (précédent Bâle-Ville, mars 2026), parade = runbook, répétition, sauvegarde des parts, seuil k-parmi-n testé en conditions réelles.

### `Spec/06-mvp.md`
- Nouveau jalon **M0** (décisions S010-S019, DPIA, entité juridique, base de sécurité) et **M0bis** (spikes : Belenios 3.3 complet incluant OIDC/credauth/jslib/revote/archive/monitoring/panne ; IAM comparatif ; journal de transparence minimal).
- Jalons M1-M5 réorganisés en tranche verticale (section 5) ; dogfooding continu dès M2 sur les décisions de projet (S014) ; ajout des deux briques « démocratie hybride » (S012) au périmètre.
- Périmètre : traduction et amendements reportés ; Semaphore conditionnel (S017) ; dn-verify = orchestration de belenios-tool d'abord.
- Critères de sortie ajustés (S020) : vérification par deux implémentations, exercice de reconstruction, runbook trustees exécuté, et « une décision d'organe challengée par recours et tranchée par vote direct » (la démonstration de la démocratie hybride).
- Estimation : 9-12 mois, ou périmètre réduit à due proportion.

### `Spec/README.md`
- Table des contenus : ajouter 07 ; correspondance avec le texte : ajouter 2.2/3.2 (démocratie hybride, tirage au sort) → 07 ; 3.3 (recours) → 07.

### Corpus `Final/` (passe d'auteur, séparée et légère)
À traiter comme des propositions au fil de la passe de consolidation, pas comme des corrections mécaniques :
- 3.3 « chaque Citoyen peut vérifier que son vote a bien été enregistré tel qu'il l'a exprimé » : reformuler vers ce que le système garantit par phases (enregistrement vérifiable dès le début ; vérification du contenu par canal séparé comme cible conditionnée, cohérent avec D105).
- 3.3 « résultats disponibles immédiatement » : « dès la fin de la cérémonie de dépouillement ».
- 3.3 références : Belenios attribué à INRIA (désormais développé par VCAST, l'instance académique demeure) ; Vocdoni « blockchain dédiée » périmé (zkRollup sur Ethereum).
- 7.4 : les formulations « enregistré sur la blockchain » et « smart contracts » peuvent rester si la section « Correspondance doctrinale » de Spec/01 les assume ; sinon, glisser vers le vocabulaire de D074 (« journal public infalsifiable sans trace, ancré sur des chaînes publiques »).
- Vocabulaire du dogfooding (S014) dans toute communication publique du projet.

---

## 4. Contenu proposé du nouveau document `Spec/07-institutions.md`

Objet : donner une architecture à la démocratie hybride (2.2, 3.2, 3.3) et aux objets institutionnels du texte. Trois horizons : modèle de données posé en v0, deux briques implémentées au MVP, le reste en engagement d'architecture.

### 4.1 