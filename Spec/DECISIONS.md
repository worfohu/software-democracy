# Journal de décisions — Spécification technique et applications DN

Décisions du chantier applicatif. Le journal du texte reste dans `DECISIONS.md` à la racine.

---

## 2026-07-07 — Arbitrages fondateur (brainstorm étape 2)

### S001 — Pseudonymat : architecture dès la v0, implémentation en phase 2
Le service d'identité est conçu dès la v0 autour du modèle credential + pseudonymes dérivés (le modèle de données et les API le supportent nativement). L'implémentation ZK complète vient en phase 2. Premier usage ZK symbolique livré tôt : la signature anonyme mais unique de la DUDH via Semaphore.

### S002 — GNU Taler adopté comme couche de paiement de la DN
Taler est la couche de paiement officielle de l'architecture cible : adossée à du fiat pendant la transition, à la CCDC à terme (l'exchange Taler devient le pont entre la monnaie citoyenne et l'usage quotidien confidentiel). Le modèle "anonymat taxable" incarne la doctrine monétaire DN. Statut AMLR à tester juridiquement (monnaie électronique, pas crypto-actif ; question interprétative documentée dans Spec/recherche/tour-3bis).

### S003 — Architecture en trois produits, une identité
Trois produits distincts : (1) Identité (portefeuille de credentials du Citoyen/Résident), (2) Votation/délibération, (3) Paiement. Une seule couche d'identité DN, protocoles ouverts entre les produits. Conforme à la décision D036 du texte (séparation politique/économique).

### S004 — Licences
AGPL-3.0 pour les applications, Apache 2.0 pour les bibliothèques et SDK (adoption maximale des protocoles).

### S005 — Vote : ancrage blockchain du tableau d'affichage
Le MVP de votation repose sur un noyau cryptographique éprouvé (piste Belenios, à confirmer par le dossier de décision S007) avec ancrage périodique du tableau d'affichage sur une chaîne publique : la falsification devient publiquement détectable, la doctrine blockchain du texte est honorée sans dépendance crypto-native.

### S006 — Premier terrain : ouvert
Dogfooding d'abord (le projet se gouverne avec ses outils : signatures DUDH, votations internes). Premier pilote non tranché : communauté transnationale type network state ou commune pilote. Pas de contacts activables à ce jour. Décision reportée après le MVP.

### S007 — Chemin de construction : natif + Belenios connecté (validé 2026-07-14)
Décision fondateur sur dossier (`Spec/recherche/2026-07-chemin-de-construction.md`) :
- **Réécrire en natif (TypeScript)** : le service d'identité DN (credential Résident/Citoyen, fournisseur OIDC, architecture pseudonymat) et l'application de votation/délibération avec synthèse IA. Plus le vérificateur indépendant Belenios.
- **Reprendre (concepts, pas le code)** : le modèle autorisation-par-action de Decidim, la spécification mathématique de la Poste suisse (Apache 2.0) comme référence du protocole cible, la receipt-freeness de MACI pour la phase 3.
- **Connecter (services autonomes)** : Belenios auto-hébergé comme moteur cryptographique de scrutin (API admin + OIDC + autorité de credentials externe + booth DN sur belenios_jslib), Semaphore (signature DUDH), Taler (paiement, phase ultérieure), bibliothèques EUDI (enrôlement, 2027).
- **Écarté** : Decidim comme socle (au mieux un connecteur d'identité DN plus tard, comme canal de diffusion), fork de Belenios, réimplémentation immédiate du protocole (réservée à la phase 3, déclenchée par l'échelle, jamais sans audit externe).

## 2026-07-14 — Décisions de spécification v0

### S008 — Noms techniques
`dn-id` (identité), `dn-agora` (votation/délibération), `dn-pay` (paiement). Monorepo `dn-platform`. Noms de marque publics à trancher plus tard.

### S009 — Ancrage du tableau d'affichage
Le tableau d'affichage de chaque scrutin (bulletins chiffrés, événements) est condensé en arbre de Merkle et ancré périodiquement via OpenTimestamps (Bitcoin) : falsification publiquement détectable, coût nul, aucune dépendance crypto-native. Réévaluable en phase 2 (chaîne dédiée ou Ethereum).

## 2026-07-14 — Ratifications issues de la note de convergence v0.2

**Statut commun :** décisions ratifiées le 14 juillet 2026.  
**Décideur :** fondateur.  
**Preuves examinées :** faits vérifiés de la section 1, architecture de la section 2 et statut des propositions de la section 3 de la note de convergence v0.2 ; corrections sourcées dans `recherche/2026-07-errata.md` ; arbitrages doctrinaux D116 et D117.  
**Relations avec les décisions antérieures :** chaque titre ou corps de décision indique la proposition ratifiée et, le cas échéant, la décision précisée ou révisée. Les numéros P-S011, P-S014 et P-S015 restent réservés aux hypothèses décrites en fin de journal.

### S018 — Signature DUDH hors chemin critique (ratifie P-S018 ; précise S001)
La signature anonyme de la DUDH sort des critères de sortie et des gates du MVP. Livrable opportuniste après M3, seulement si toutes les conditions sont remplies : version de Semaphore gelée et vendorée, circuits et artefacts SNARK auto-hébergés et épinglés par hash (aucun téléchargement à l'exécution), mainteneur interne nommé, budget de maintenance, texte de la DUDH épinglé par hash canonique, formulation honnête du livrable (unicité et anonymat des signatures vérifiables ; la sincérité de l'effectif du groupe repose sur l'audit de l'enrôlement). À défaut, glisse en phase 2 sans autre impact. Arbitrage doctrinal consigné en D116 (journal racine).

### S010 — Modèle de confidentialité du vote corrigé (ratifie le volet descriptif de P-S010)
Constat de code établi (Belenios 3.3.0, `web_persist.ml` ; classification officielle des données Belenios) : le serveur de vote persiste le lien login authentifié → credential → hash du bulletin chiffré. Le modèle de la spec est corrigé : l'**attribution** d'un bulletin chiffré à une personne exige dn-id ou l'opérateur du serveur Belenios ; le **contenu** exige en plus le quorum de trustees ; agora-credauth est requalifié en autorité d'éligibilité et d'anti-bourrage. Les formulations « aucun couplage » et « triple compromission » sont retirées de 01 et 05. Le volet opérationnel (purge des mappings testée, vrai seuil de trustees, exploitation séparée dn-id/Belenios) reste une preuve du gate M3.

### S012 — Autorisation constitutionnelle (ratifie P-S012)
Le modèle d'autorisation distingue le type de principal (humain / IA déclarée / service), le niveau d'assurance, la résidence, la citoyenneté et l'appartenance par juridiction avec validité, et la photographie électorale immuable par processus. Planchers non abaissables : voter, soutenir un RIC ou un recours, être tiré au sort exigent un Citoyen valide dans la photographie applicable ; un espace peut durcir, jamais assouplir ; la modification des invariants suit le processus constitutionnel, pas l'administration. `dn:level` devient un claim dérivé de compatibilité.

### S013 — Démocratie hybride dans le MVP (ratifie P-S013)
dn-agora gagne un module `institutions`, spécifié dans `Spec/07-institutions.md`. Le MVP livre deux capacités : le tirage au sort vérifiable (manifeste figé avant l'aléa, drand, bundle rejouable) et l'acte représentatif avec recours (période probatoire, seuil de soutiens, scrutin direct automatique). Mandats complets, commissions, Cour, quatre formes de RIC en production et double majorité restent spécifiés comme cible, hors MVP.

### S016 — Vie privée et disponibilité comme gate (ratifie P-S016)
Aucune identité réelle avant DPIA initiale, cartographie des flux (Belenios et fournisseur IA inclus), qualification des données d'opinion (art. 9 RGPD), durées et rôles juridiques ; réévaluation avant M3 et M5. Authenticator résistant au phishing obligatoire pour les actions politiques (passkey ou équivalent accessible) ; toute récupération de compte entraîne gel des actions politiques puis ré-identification. Panne d'IdP pendant un scrutin : suspension ou prolongation selon une règle publique préétablie.

### S017 — TypeScript par défaut, pas comme frontière de confiance (ratifie P-S017 ; précise S007)
TypeScript reste le langage de l'interface, de l'orchestration et du métier. Aux frontières de confiance (IAM, moteur de vote, journal, cryptographie), le composant le mieux éprouvé l'emporte, même polyglotte. Politique de chaîne d'approvisionnement : dépendances minimales, lockfiles et provenance, cache contrôlé, builds hermétiques, SBOM, revue à deux personnes (au besoin externe) pour la chaîne de vote.

### S019 — Vocabulaire du dogfooding (ratifie P-S019)
La cohorte cooptée d'avant D108 s'appelle « Membre votant du projet », jamais « Citoyen ». Ses décisions sont réelles et engageantes pour la gouvernance du projet, présentées comme telles ; les paramètres institutionnels adoptés pendant cette période sont re-ratifiables une fois l'examen en place. Pendant doctrinal en D117.

### S020 — IA déclarée, évaluée et contestable (ratifie P-S020)
Principal IA avec opérateur, modèle, version et délégation ; prompts et sources versionnés ; opinions minoritaires conservées dans les synthèses ; corpus d'évaluation (biais, omissions de positions minoritaires, citations, injection ; harnais promptfoo en CI isolée) approuvé avant toute intégration du fournisseur au flux ; contestation humaine avec correction publiée. Une IA n'autorise ni ne signe aucune transition politique. La pluralité de modèles reste la cible (D075).

### S021 — Vérification progressive (ratifie P-S021)
dn-verify orchestre le vérificateur officiel Belenios, archive les artefacts et publie les résultats. Ce wrapper n'est pas une seconde implémentation indépendante ; un port TypeScript ne le deviendra qu'après vecteurs croisés, indépendance de code réelle et revue externe.

### S022 — Taler conditionnel et hors MVP (ratifie P-S022 ; révise S002)
GNU Taler reste le candidat de paiement cible, sans conformité réglementaire présumée. Gates de la phase paiement : avis juridique sur l'art. 79 AMLR (la branche générale sur l'obfuscation des transactions est l'exposition principale), qualification monétaire validée par une autorité, opérateur identifié (pas de supervision FINMA ; affiliation OAR non confirmée en source primaire), continuité de financement (NGI TALER s'achève en novembre 2026 sans successeur annoncé) et d'intégration (paquets npm figés depuis 2021, build depuis git).

### S023 — EUDI via un adaptateur remplaçable (ratifie P-S023 ; précise S007)
L'enrôlement EUDI passe par un port interne stable ; la pile TypeScript de l'OpenWallet Foundation (oid4vc-ts, sd-jwt-js, dcql-ts, EUDIPLO), pré-1.0, s'expérimente derrière ce port ; les implémentations de référence (Kotlin/Swift) servent d'oracles d'interopérabilité en test, jamais en production. Aucune API pré-1.0 ne devient une frontière durable ; le format de credential de phase 2 (BBS/BBS#) reste remplaçable.

### Hypothèses adoptées, spikes autorisés (P-S011, P-S014, P-S015)
**Statut commun : hypothèse retenue, spike en cours ; ratification définitive en attente du rapport et de ses artefacts.**

Ratification définitive sur rapport de spike (artefacts et critères de sortie, cf. gates de la note de convergence). Hypothèses privilégiées adoptées : Belenios 3.3 verrouillé avec patch amont préféré (PKCE, nonce, priorité au `sub` ; passerelle auditée en repli ; jamais d'email réel) ; journal append-only à témoins cosignés (Tessera candidat, protocole C2SP) ; Keycloak comme moteur d'authentification avec dn-id en autorité métier TypeScript. Ordre du chemin critique : IAM (débloque M1), tirage (M2), Belenios et journal (M3). Contact VCAST engagé sans attendre.

<!-- Prochaines décisions ici -->
