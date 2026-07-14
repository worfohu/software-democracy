# 06 : Périmètre du MVP

Le MVP démontre une tranche verticale de démocratie hybride : une identité et une photographie autorisent une délibération réelle, une commission est tirée de façon vérifiable, un organe adopte un acte normatif du projet, un recours franchit son seuil, puis un vote direct tranche. Le dogfooding commence en M2 et continue à chaque jalon.

Il démontre deux capacités institutionnelles (S013) :

1. un tirage vérifiable parmi les Membres votants du projet, avec snapshot contestable, ronde future, remplaçants ordonnés et bundle vérifiable ;
2. un acte représentatif avec recours, période probatoire, soutiens, déclenchement automatique et scrutin direct.

Les mandats nationaux complets, la Cour réelle, les quatre formes de RIC en production, les tirages stratifiés et la double majorité restent dans l'architecture cible de 07, hors MVP.

## M0 n'est pas un bloc

Chaque livrable M0 ouvre seulement le flux qui en dépend.

| Chemin critique | Livrables qui ouvrent le gate | Jalon débloqué |
|---|---|---|
| Identité et politique | M0-A, spike IAM P-S015, DPIA initiale et cartographie des flux | M1 |
| Tirage et IA | Profil de tirage verrouillé, deux vérificateurs sur les vecteurs, corpus et critères IA approuvés | M2 |
| Vote et transparence | Spike Belenios P-S011, position VCAST, spike journal P-S014, moniteurs, trustees et runbooks | M3 |
| Socle commun | Supply chain, comptes, secrets, sauvegardes, courriels et relecteurs externes | Accompagne la première ligne de code produit de chaque flux |

M1 démarre dès que son gate est tenu. M2 et M3 n'attendent pas la fermeture de travaux M0 sans lien avec leur risque propre.

## M0-A : doctrine et contrats

- appliquer D116 et D117 ainsi que S010, S012, S013 et S016 à S023 ;
- réserver `Citoyen` à l'après-D108 et employer `Membre votant du projet` pendant le dogfooding ;
- figer les invariants, les photographies, les planchers et la matrice cible/MVP ;
- nommer séparément les propriétés du vote ;
- confirmer que la blockchain publique est la cible de l'ancrage du registre électoral, que le MVP utilise un registre simplifié et que la blockchain littérale reste la cible de la CCDC (D118) ;
- publier les contrats MVP de 07 sans développer sa spécification normative complète.

## M0-B : spikes jetables

- **IAM, P-S015 :** comparer Keycloak et IAM natif sur passkeys, récupération, gel politique, pseudonymes, exploitation, personnalisation et coût complet. Hypothèse Keycloak retenue, spike en cours.
- **Tirage :** verrouiller manifeste, snapshot, handles, ronde drand, panne et bundle ; deux petits vérificateurs reproduisent les vecteurs.
- **Belenios, P-S011 :** verrouiller 3.3 et tester OIDC/UserInfo, PKCE, nonce, fonction pairwise, alias propre au scrutin, liste pré-provisionnée, credauth, booth officiel, `belenios_jslib`, re-vote, archive, outil officiel de vérification, mappings, purge, trustees externes, panne IdP et vues divergentes. Hypothèse retenue, spike en cours.
- **VCAST :** obtenir dans le cadre du chantier M0 la position sur le patch OIDC, la branche 4.0, la sécurité, le support et la purge. Aucun résultat n'est présumé dans la spec.
- **Journal, P-S014 :** tester reçus, inclusion, cohérence, quorum et intersection des témoins, mémoire anti-fork, gossip, fork simulé, timeout, reprise et ancrage. Tessera et C2SP restent candidats. Hypothèse retenue, spike en cours.

Les spikes peuvent être jetés. Leur code ne devient pas le produit sans gate et revue.

## M0-C : juridique, sécurité et exploitation

- entité responsable, DPIA initiale, qualification des données d'opinion, bases, flux, rétention, transferts et contrat IA ;
- modèle de menace accepté et politique de chaîne d'approvisionnement selon S017 ;
- comptes administratifs, secrets, sauvegardes, releases et courriels transactionnels ;
- runbooks de panne IdP, divergence du bulletin board, prolongation, annulation, cérémonie trustees, sauvegarde et récupération des parts ;
- plan de séparation : accès, comptes et postes distincts pour `dn-id`, Belenios et trustees avant M3 ; indépendance renforcée des organisations et témoins avant M5 ;
- relecteurs externes nommés et budgétés pour la sécurité et le RGPD.

## M0-D : arbitrage et estimation

- publier rapports, artefacts, mesures, limites et avis ;
- accepter, amender, rejeter ou différer les hypothèses P-S011, P-S014 et P-S015 ;
- transcrire seulement les décisions ratifiées dans le journal ;
- recalculer périmètre, équipe, dépendances et estimation ;
- ouvrir séparément les gates M1, M2 et M3.

L'ancienne estimation est retirée. `9-12 mois` est seulement une hypothèse de planification prudente pour le périmètre élargi. Elle ne constitue ni un engagement, ni une nouvelle estimation avant M0-D.

## M1 : identité et politique

- IAM retenu, passkey obligatoire au niveau 2, récupération et gel politique ;
- `principal_type`, assurance, résidence, citoyenneté, appartenance, juridictions et validité ;
- planchers constitutionnels et photographies avec preuves individuelles et recours ;
- enrôlement humain signé, seconde revue et audit ;
- principal IA et autorisations ;
- photographie initiale des Membres votants du projet.

**Critère de sortie :** un Résident seul ne peut ni soutenir, ni voter, ni entrer dans un pool civique ; une récupération ne réactive aucune action politique avant ré-enrôlement fort.

## M2 : délibération et tirage

- proposition, versions, débat officiel, dossier contradictoire et lecture publique ;
- tirage vérifiable d'une commission interne, avec manifeste témoin, ronde future, remplaçants et bundle ;
- deux vérificateurs reproduisent le tirage ;
- synthèse IA évaluée sur le corpus approuvé, avec sources, minorités, provenance et recours ;
- accessibilité critique et voie non numérique testées ;
- début du dogfooding sur une étude réelle du projet.

**Critère de sortie :** une commission du projet est tirée de façon reproductible à partir d'un snapshot contestable, puis instruit un dossier réel.

## M3 : tranche hybride engageante

- revue externe ciblée de la composition OIDC, Belenios, credauth et trustees ;
- DPIA mise à jour pour le parcours déployé ;
- accès administratifs distincts pour `dn-id`, Belenios et trustees ;
- journal minimal, témoins, moniteurs actifs et fork simulé détecté ;
- cérémonie trustees répétée, parts sauvegardées et quorum restauré ;
- acte normatif réel adopté par un organe du projet ;
- période probatoire et campagne de recours avec reçus signés ;
- seuil absolu franchi, créant automatiquement le scrutin ;
- Belenios verrouillé ou patché, booth officiel utilisable en repli ;
- tracker présenté comme preuve d'inclusion du bulletin chiffré ; la vérification du choix reste une cible distincte ;
- cérémonie de dépouillement, vérificateur officiel, publication et transition résultante ;
- dogfooding poursuivi sur l'incident et le recours éventuels.

**Critère de sortie :** une décision d'organe est challengée par recours et tranchée par vote direct, avec vérification par le vérificateur officiel Belenios.

## M4 : durcissement et répétition

- capacité et indépendance accrues du journal, des témoins et des moniteurs ;
- audit d'accessibilité élargi, tests adversariaux et revue externe de la composition ;
- exercice de reconstruction de Belenios depuis les sources et les sauvegardes ;
- répétition de la tranche hybride avec opérateurs séparés ;
- dogfooding continu sur de nouvelles décisions réelles du projet.

**Critère de sortie :** deux cycles hybrides successifs ferment leurs incidents et leurs preuves selon les runbooks publiés.

## M5 : pilote externe à faible enjeu

Le pilote exige DPIA réévaluée, exploitation séparée de `dn-id` et Belenios, trustees et témoins extérieurs, partenaire dont le scrutin est reportable, voie alternative et règles d'incident acceptées. Le passage à un enjeu public contraignant exige une nouvelle décision.

**Critère de sortie :** le partenaire accepte les limites publiées, le scrutin reste reportable et la tranche complète est vérifiée et archivée.

## Dogfooding continu

À partir de M2, chaque jalon traite une décision ou un dossier réel du projet. Les participants sont des `Membres votants du projet`. Leur compétence se limite à la gouvernance du projet. Les paramètres restent re-ratifiables après mise en place du référentiel D108 (S019).

## Hors chemin critique

- signature DUDH et Semaphore, conditionnels selon S018 ;
- EUDI, BBS et BBS# ;
- `dn-pay` et Taler ;
- booth DN personnalisé ;
- vérificateur TypeScript indépendant ;
- tirages stratifiés et double majorité internationale ;
- institutions nationales complètes ;
- traduction étendue et amendements sophistiqués si le calendrier l'exige.

## Critères de sortie du MVP

- les deux capacités hybrides de S013 sont démontrées ;
- une décision d'organe est challengée par recours et tranchée par vote direct ;
- le tirage est reproduit par deux vérificateurs distincts ;
- le scrutin est vérifié par le vérificateur officiel Belenios orchestré par `dn-verify` ;
- aucun email réel n'atteint Belenios et les alias diffèrent entre deux scrutins ;
- trackers, vote blanc, délai de cérémonie, limites de coercition et absence de cast-as-intended sont présentés honnêtement ;
- journal, moniteurs, témoins, fork simulé et runbooks ont été exercés ;
- récupération, panne IdP et divergence de vues suivent les transitions prépubliées ;
- le corpus IA précède le fournisseur et une contestation humaine aboutit à une décision publiée ;
- la DPIA, le modèle de menace, la SBOM, la provenance et les revues externes des gates sont acceptés ;
- le Code et les licences sont publics ;
- les capacités hors chemin critique ne conditionnent pas la sortie.
