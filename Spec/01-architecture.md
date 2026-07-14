# 01 : Architecture d'ensemble

## Trois produits, une identité, une machine institutionnelle

L'architecture conserve trois produits séparés (S003). Le module `institutions` de la démocratie hybride appartient à `dn-agora` et son propriétaire documentaire est [07-institutions.md](07-institutions.md) (S013, D117).

```text
IAM, frontière en arbitrage P-S015
  | authentification, passkeys, sessions, récupération technique
  v
dn-id
  | assurance, statuts, juridictions, pseudonymes, snapshots
  +---------------------------> dn-pay, hors MVP
  v
dn-agora / institutions
  | propositions, dossiers, mandats, décisions, recours, RIC
  +----> Belenios + credauth + trustees
  +----> moteur de tirage + vérificateurs + drand
  +----> journal + témoins + moniteurs
  +----> fournisseur IA, artefacts consultatifs
```

- `dn-id` est l'autorité métier de l'assurance, des statuts, des juridictions, des pseudonymes et des photographies électorales. Il ne détient pas tous les éléments susceptibles d'être des données personnelles.
- `dn-agora` orchestre la délibération et la machine institutionnelle. Il délègue la cryptographie des scrutins à Belenios.
- `dn-pay` porte la cible GNU Taler. Il reste hors MVP et conditionné par S022.
- `dn-verify` orchestre d'abord le vérificateur officiel Belenios et archive ses résultats. Ce wrapper n'est pas une seconde implémentation indépendante (S021).

## Frontières de confiance du scrutin

Le modèle distingue deux corrélations réelles (S010) :

1. **Attribution du bulletin chiffré.** Belenios conserve le lien entre le login ou alias, le credential et le bulletin chiffré. Avec un alias opaque propre au scrutin, la réattribution civile exige normalement la table de `dn-id` ou une autre corrélation, notamment par métadonnées. L'opérateur Belenios peut déjà attribuer un bulletin chiffré à l'alias qu'il a reçu.
2. **Accès au contenu.** Relier cet alias au choix en clair exige en plus le quorum de trustees effectivement configuré, ou une rupture de la cryptographie. La configuration du seuil est inspectée et répétée en cérémonie avant M3.

`agora-credauth` contrôle l'éligibilité et l'anti-bourrage. Il ne constitue pas une serrure supplémentaire nécessaire au secret du bulletin. `dn-id`, Belenios et les trustees utilisent des équipes, comptes, secrets, postes et accès administratifs distincts à M3. L'indépendance juridique est renforcée avant M5.

La cible n'envoie jamais d'adresse réelle à Belenios. Le spike P-S011 doit démontrer le profil OIDC, l'alias propre au scrutin, le pré-provisionnement, la rétention et la purge. P-S011 reste une hypothèse retenue, spike en cours.

## Transparence et effet institutionnel

La base transactionnelle est l'autorité d'exécution au MVP. Toute transition politique critique écrit dans la même transaction son état et un événement append-only via un outbox. `committed_at` et `publicly_witnessed_at` sont deux dimensions distinctes. La politique épinglée dit quand naît l'effet juridique.

Le journal de transparence doit fournir reçus signés, preuves d'inclusion et de cohérence, checkpoints, témoins administrativement indépendants, mémoire anti-fork, politique de quorums intersectants, gossip et moniteurs. OpenTimestamps ne fournit que l'antériorité d'un digest. Il ne détecte pas seul deux vues concurrentes.

P-S014 est une hypothèse retenue, spike en cours : Tessera est le candidat remplaçable pour le journal et C2SP le protocole candidat pour les témoins. Aucun de ces choix n'est une architecture ratifiée avant le rapport de spike.

D118 fixe l'architecture cible du registre électoral : ses empreintes, ses preuves et son historique sont ancrés sur une blockchain publique. Le MVP conserve un registre public simplifié afin de concentrer la démonstration sur la démocratie hybride et la vérification du vote. Les garanties d'éligibilité, d'inclusion, de décompte, de secret, de cohérence et de recours restent distinctes de l'ancrage.

Une transition critique en attente de preuve d'inclusion reste `PENDING_PUBLICATION`. La voie dégradée autorise seulement `PAUSED`, une prolongation ou une annulation suivant une règle prépubliée. Elle n'autorise ni entrée en vigueur silencieuse, ni exécution, ni ouverture d'un scrutin non témoigné.

## Correspondance doctrinale

| Domaine | Propriétés cibles | Profil MVP |
|---|---|---|
| Vote | Éligibilité, inclusion du bulletin chiffré, correspondance au choix, décompte, secret de l'association, résistance à la coercition et recours, nommés séparément ; registre électoral ancré sur une blockchain publique | Belenios fournit recorded-as-cast sous vérification active et tallied-as-recorded avec son vérificateur officiel. Il ne fournit pas cast-as-intended. Un registre public simplifié, les moniteurs, trackers, trustees et runbooks complètent le dispositif (D105, D117, D118, S010, S021). |
| Registre civique | Registre public, preuves cryptographiques, cohérence, témoins indépendants, antériorité et recours | Journal témoigné sous P-S014. Une blockchain peut servir d'ancrage, elle n'est pas la doctrine (D116). |
| Identité | Portefeuille souverain et credentials remplaçables | Compte custodial avec récupération centralisée, explicitement transitoire et suivi d'un gel politique (D117, S016). |
| Démocratie hybride | Mandats, commissions, décisions d'organe, recours, quatre formes de RIC, contrôle et échelles | Tirage vérifiable et acte normatif d'organe avec période probatoire puis vote direct (S013). |
| Monnaie | CCDC sur blockchain littérale | Hors MVP. La blockchain demeure l'architecture cible du chapitre 5 (D116). |

## Principes transversaux

1. **Code public et releases vérifiables.** Dépôts publics, licences de S004, signatures de release et procédures de reproduction.
2. **Chaîne d'approvisionnement traitée comme frontière de confiance.** Dépendances minimales, versions et lockfiles figés, cache contrôlé, builds hermétiques, SBOM, provenance des sources et artefacts, hashes vérifiés, aucune ressource cryptographique téléchargée à l'exécution et revue à deux personnes pour la chaîne de vote (S017).
3. **Minimisation et qualification des données.** Pseudonymes réattribuables, IP, horaires, participation politique, mappings Belenios et textes transmis à l'IA peuvent être des données personnelles, parfois d'opinion. La DPIA, les bases, rôles, durées, transferts et droits sont un gate avant données réelles (S016).
4. **IA consultative et contestable.** L'IA instruit, calcule et propose. Elle n'autorise ni ne signe une transition. Modèle, version, opérateur, délégation, prompt, sources et contestations sont traçables (S020, D106).
5. **Dégradation bornée.** Une dépendance indisponible produit un état public et une reprise préspécifiée. Aucune dérogation faible d'identité n'est improvisée pendant un scrutin.
6. **Horloge et politique épinglées.** Bornes inclusives, ordre transactionnel, seuils, délais, dénominateurs et version de politique sont fixés avant l'ouverture d'un processus.

## Pile technique

| Couche | Choix ou statut | Justification et limite |
|---|---|---|
| Services métier et interface | TypeScript, Node.js LTS, Fastify, React, PostgreSQL | TypeScript reste le langage par défaut du métier. Les frontières de confiance suivent S017. |
| IAM | P-S015 : hypothèse Keycloak pour sessions, passkeys, MFA et récupération ; `dn-id` reste l'autorité métier TypeScript | Hypothèse retenue, spike en cours. L'IAM natif reste l'alternative comparée. |
| OIDC métier | Adaptateur `dn-id` et fonction `pairwiseIdentifier` fournie explicitement avec `node-oidc-provider` version 9.4.1 ou ultérieure | Le comportement pairwise n'est pas présumé natif. Le profil Belenios est démontré sous P-S011. |
| Vote | Belenios 3.3 verrouillé pour le spike ; booth officiel en repli | `belenios_jslib` est un artefact interne du booth officiel, sans API publique versionnée. Un booth personnalisé reste hors chemin critique. |
| Vérification du vote | `belenios-tool` orchestré par `dn-verify` | Vérificateur officiel d'abord ; seconde implémentation TypeScript hors chemin critique (S021). |
| Journal | P-S014 : Tessera et témoins C2SP candidats ; OpenTimestamps pour l'antériorité | Hypothèse retenue, spike en cours. Fork, quorum, timeout, gossip et reprise doivent être testés. |
| Tirage | drand, manifeste et deux vérificateurs séparés | Le beacon ne prouve pas l'intégrité du pool. Profil détaillé dans 07. |
| Credentials | Format interne remplaçable ; EUDI derrière un port stable | Les références EUDI sont Kotlin/Swift ; la pile TypeScript OWF reste expérimentale et pré-1.0 (S023). |
| IA | Adaptateur fournisseur, corpus et harnais d'évaluation isolé | Le corpus et les critères précèdent l'intégration au flux (S020). |
| Déploiement | Compose au démonstrateur, cible réévaluée après M0-D | Les accès administratifs et les rôles restent séparés même si l'exploitation physique est encore partagée. |

## Matrice de données

Les durées et bases exactes sont arrêtées dans la DPIA avant toute identité réelle. Toute case « à qualifier » bloque les données réelles jusqu'au gate correspondant.

| Donnée | Détenteur | Corrélable avec | Durée cible | Opérateur | Base légale ou gate |
|---|---|---|---|---|---|
| Courriel, authenticator, événements de récupération | IAM et `dn-id` selon frontière P-S015 | Identité civile, sessions, gel politique | Vie du compte plus journal de sécurité borné | Équipe identité | Finalité, art. 6 et durées à qualifier dans la DPIA |
| Pièces d'enrôlement et décision | `dn-id` | Identité civile, statut, juridiction | Pièces purgées après décision et recours selon durée publiée ; décision conservée selon obligation | Équipe identité, relecteur habilité | Art. 6 et, selon la donnée, art. 9 à qualifier ; recours requis |
| Statuts, assurance et appartenance | `dn-id` | Identité civile, juridictions, validité | Vie du credential et archive de preuve bornée | Équipe identité | Finalité politique et base à qualifier dans la DPIA |
| Snapshot et handle de processus | `dn-id`, puis service destinataire | Processus, éligibilité ; réattribution possible par `dn-id` | Processus, contestation et archive publique minimisée | Identité et institution, accès séparés | Base et rétention épinglées avant processus |
| Alias Belenios, credential et bulletin chiffré | Belenios | Alias, scrutin, horaires, IP ; identité via `dn-id` ou métadonnées | Mappings privés jusqu'à la fin de contestation puis purge démontrée ; archive publique selon politique | Équipe Belenios séparée | Base du scrutin, information et rétention à qualifier |
| Parts et traces de cérémonie | Trustees et archive de scrutin | Trustee, scrutin, résultat agrégé | Parts jusqu'au dépouillement et reprise ; destruction attestée ensuite | Quorum de trustees | Mission du scrutin et procédure publiée |
| Soutien, reçu privé et lot public | `dn-agora`, auteur, journal | Campagne, temps ; identité côté autorisation | Fenêtre, recours et archive minimisée selon politique | Agora et témoins séparés | Donnée d'opinion potentielle, art. 9 et exception à qualifier |
| Débats et métadonnées | `dn-agora` | Pseudonyme, opinions, horaires, IP | Selon finalité, modération, recours et droit applicable | Équipe Agora | Art. 6 et art. 9 à qualifier ; contenu public distinct des métadonnées |
| Prompts, sources, textes et sorties | `dn-agora` et fournisseur IA | Auteur ou pseudonyme si non minimisé | Entrées minimisées ; durée et transferts contractuels bornés | Agora et sous-traitant IA | Contrat, transferts, art. 6/9 et DPIA avant flux réel |
| Checkpoints, preuves et reçus publics | Journal, témoins, moniteurs | Événement public ; aucun identifiant stable publié | Append-only selon politique constitutionnelle | Opérateurs administrativement distincts | Registre public prévu par la politique ; qualification juridique préalable |
| Transactions de paiement futures | `dn-pay`, exchange Taler | KYC côté entrée/sortie, commerçant, opération ; jamais pseudonyme Agora | Hors MVP, à fixer au gate S022 | Opérateur de paiement à identifier | Avis juridique AMLR et qualification monétaire obligatoires |
