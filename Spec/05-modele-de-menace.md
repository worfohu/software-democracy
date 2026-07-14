# 05 : Modèle de menace

La doctrine D074 suppose l'erreur, la capture et l'attaque. Chaque parade vise à rendre une dérive difficile, détectable, contestable et réversible. Une revue externe de la composition complète est requise avant un scrutin engageant.

## Actifs et hypothèses communes

Actifs : éligibilité, inclusion des bulletins chiffrés, correspondance entre choix affiché et bulletin, exactitude du décompte, secret de l'association, disponibilité, données personnelles et d'opinion, intégrité du débat, transitions institutionnelles, chaîne d'approvisionnement et preuves publiques.

Hypothèses communes : la cryptographie retenue tient ; au moins un membre de chaque quorum revendiqué reste honnête ; les vérificateurs et moniteurs exécutent réellement leurs contrôles ; les règles de suspension, reprise et recours sont publiées avant le processus. Toute hypothèse non démontrée reste un risque.

## T01 : terminal du votant compromis

- **Actif :** correspondance entre le choix affiché et le bulletin chiffré.
- **Attaquant :** logiciel malveillant, extension, système ou appareil sous contrôle adverse.
- **Hypothèse :** le serveur et les preuves ne voient que le bulletin produit par le terminal.
- **Détection :** le tracker confirme l'inclusion du bulletin chiffré. Le contrôle de son contenu exige une vérification future par second canal dont la composition est démontrée.
- **Reprise :** re-vote, environnement supervisé, voie en personne ou papier et annulation selon la politique d'incident.
- **Résidu :** le MVP ne fournit pas cast-as-intended.
- **Test :** client altéré qui chiffre un autre choix ; l'interface et le rapport de scrutin ne qualifient jamais le tracker de preuve du choix.

## T02 : attribution identité, alias et bulletin

- **Actif :** secret de l'association entre personne, alias et bulletin chiffré, puis entre personne et choix.
- **Attaquant :** opérateur `dn-id`, opérateur Belenios, administrateur compromis ou coalition.
- **Hypothèse :** Belenios 3.3 conserve le lien login ou alias, credential et bulletin chiffré. `dn-id` conserve ou peut reconstruire la correspondance entre personne et alias au MVP.
- **Détection :** inventaire et journal des accès aux mappings, absence d'email réel testée, accès administratifs séparés, audit de rétention et analyse des journaux.
- **Reprise :** révocation des accès, notification d'incident, purge démontrée après contestation, rotation des secrets et nouvelle photographie si nécessaire.
- **Résidu :** `dn-id` ou le serveur Belenios suffit à l'attribution dans son propre périmètre ; l'accès au choix exige en plus le quorum de trustees effectivement configuré ou une rupture cryptographique. `agora-credauth` assure l'éligibilité et l'anti-bourrage. Le secret dépend des autres périmètres décrits par S010.
- **Test :** suivre un alias de l'authentification au mapping Belenios, puis démontrer séparément ce que voient `dn-id`, Belenios, credauth et chaque trustee.

## T03 : corrélation par métadonnées

- **Actif :** anonymat pratique et graphe d'opinions.
- **Attaquant :** opérateur réseau, CDN, IdP, Belenios, Agora, fournisseur IA ou coalition.
- **Hypothèse :** IP, horaires, tailles, notifications, retries et journaux peuvent corréler des actions même avec un alias opaque.
- **Détection :** cartographie de flux, tests de logs, analyse de petites cellules, audit des fournisseurs et requêtes de corrélation simulées.
- **Reprise :** minimisation, rétention courte, cloisonnement, suppression des logs non requis, lots temporels et information des personnes.
- **Résidu :** le batching réduit le graphe temporel sans l'abolir.
- **Test :** reconstruire un parcours à partir des seuls logs autorisés ; le résultat résiduel entre dans la DPIA.

## T04 : équivocation du tableau public

- **Actif :** inclusion des bulletins, cohérence du bulletin board et validité du résultat.
- **Attaquant :** serveur Belenios ou intermédiaire réseau compromis.
- **Hypothèse :** Belenios ne fournit pas un bulletin board cohérent par construction et peut servir des vues différentes.
- **Détection :** moniteurs actifs et administrativement distincts, trackers des votants, checkpoints échangés par gossip, digests publiés dans le journal témoigné et, dans la cible D118, ancrage du registre électoral sur une blockchain publique.
- **Reprise :** gel procédural, conservation des vues signées, enquête, annulation et nouveau scrutin suivant une règle prépubliée.
- **Résidu :** une vue ciblée vers une seule personne peut échapper aux moniteurs ; son tracker et son signalement complètent la détection. L'ancrage détecte une réécriture postérieure, mais ne garantit pas que toutes les personnes ont observé la même vue avant l'ancrage.
- **Test :** servir deux vues à deux moniteurs et vérifier le déclenchement automatique de l'incident.

## T05 : cérémonie ou quorum de trustees défaillant

- **Actif :** secret du contenu et disponibilité du dépouillement.
- **Attaquant :** trustee malveillant, administrateur, erreur humaine, perte ou corruption de support.
- **Hypothèse :** les parts restent séparées, sauvegardées et utilisables ; le vrai seuil externe correspond à la configuration publiée.
- **Détection :** cérémonie répétée, empreintes et seuil inspectés, restauration testée, vérification des mélanges et déchiffrements partiels.
- **Reprise :** sauvegardes scellées, quorum de remplacement préengagé, délai de dépouillement publié ; annulation et nouveau scrutin si la cérémonie est invalide.
- **Résidu :** un quorum hostile accède au contenu ; un nombre insuffisant de parts bloque le résultat.
- **Test :** perte d'une part, part invalide, trustee absent, restauration et inspection de l'absence d'un trustee serveur implicite.

Le précédent de Bâle-Ville du 8 mars 2026 concerne le système de la Poste suisse. Belenios est étranger à cet incident. Un problème opérationnel lié à un support USB a empêché le déchiffrement et le décompte de 2 048 votes électroniques. Ce précédent justifie le runbook et les répétitions. Source primaire : [communiqué du canton de Bâle-Ville](https://www.bs.ch/medienmitteilungen/2026-e-voting-basel-stadt-gibt-analyse-zu-den-umstaenden-und-ursachen-des-vorfalls-bei-der-abstimmung-vom-8-maerz-2026-auftrag).

## T06 : indisponibilité de dn-id pendant un scrutin

- **Actif :** accès égal au vote et disponibilité du processus.
- **Attaquant :** DDoS, panne, erreur de déploiement ou administrateur hostile.
- **Hypothèse :** Belenios dépend du parcours OIDC retenu et aucune authentification faible de secours n'est admise.
- **Détection :** SLO, sondes externes, métriques d'échec OIDC et seuils publics d'incident.
- **Reprise :** suspension, prolongation ou annulation automatique selon la règle fixée avant l'ouverture ; publication de l'état et des nouvelles bornes.
- **Résidu :** une panne peut retarder ou annuler le scrutin.
- **Test :** couper l'IdP avant et pendant le vote, y compris à l'échéance, et vérifier la même transition sur deux implémentations de l'horloge.

## T07 : prise de compte par récupération

- **Actif :** droits politiques et historique d'un principal humain.
- **Attaquant :** fraudeur contrôlant le courriel, le support ou un canal de récupération.
- **Hypothèse :** la récupération technique est plus faible que l'enrôlement initial.
- **Détection :** notifications multicanal, journal de sécurité, changement d'authenticator signalé et contestation.
- **Reprise :** gel immédiat des actions politiques, révocation des sessions, ré-enrôlement fort et décision humaine signée avant levée du gel.
- **Résidu :** déni de service possible contre le titulaire ; les actions antérieures restent auditables.
- **Test :** récupération réussie avec email compromis ; toute action de soutien, vote ou tirage reste refusée jusqu'à ré-identification.

## T08 : compromission de la chaîne d'approvisionnement

- **Actif :** Code, client de vote, IAM, CI, releases, circuits et artefacts SNARK.
- **Attaquant :** mainteneur de dépendance, compte CI compromis, registre npm, cache, builder ou hébergeur d'artefacts.
- **Hypothèse :** une dépendance ou une release peut changer sans revue si la provenance n'est pas vérifiée.
- **Détection :** lockfiles, hashes, SBOM, provenance, builds hermétiques, comparaison des artefacts, scanner de secrets et revue à deux personnes.
- **Reprise :** blocage de promotion, rotation des secrets, rollback sûr, reconstruction depuis sources vérifiées, notification et nouvelle cérémonie si un composant électoral est touché.
- **Résidu :** une collusion entre auteurs et relecteurs ou un compilateur compromis reste possible.
- **Test :** dépendance npm compromise, cache empoisonné, modification CI et artefact SNARK substitué. Aucun artefact cryptographique n'est téléchargé à l'exécution.

## T09 : bourrage, doublon et pool civique incomplet

- **Actif :** éligibilité, unicité du vote, seuils et intégrité du tirage.
- **Attaquant :** demandeur multiple, agent d'enrôlement, registre compromis ou administrateur.
- **Hypothèse :** une personne reçoit au plus un statut valide par juridiction ; les omissions sont contestables.
- **Détection :** contrôles de doublon minimisés, double revue, audit d'échantillons, preuves individuelles d'inclusion, recours et cosignature du snapshot.
- **Reprise :** suspension d'un credential, correction avant verrouillage, nouveau snapshot après recours ; incident séparé si l'aléa a déjà été observé.
- **Résidu :** la sincérité et l'exhaustivité de l'effectif reposent sur l'audit de l'enrôlement, y compris pour le groupe DUDH. Une racine Merkle ou Semaphore ne les prouve pas.
- **Test :** doublon, omission, révocation et contestation à chaque état du snapshot.

## T10 : censure ou ajout frauduleux de soutiens

- **Actif :** seuil de recours ou de RIC et droit de déclenchement.
- **Attaquant :** opérateur Agora, ingress, journal ou administrateur.
- **Hypothèse :** un reçu existe seulement après traitement ; une requête censurée avant reçu peut rester invisible au MVP.
- **Détection :** reçus signés d'acceptation ou de rejet, preuves d'inclusion par lots, checkpoints témoins, contestation et, en cible, requête cliente signée horodatée par un ingress indépendant.
- **Reprise :** inclusion tardive selon règle, prolongation de fenêtre, correction publiée, annulation d'un déclenchement indu et recours.
- **Résidu :** le journal détecte mieux une suppression après acceptation qu'un ajout inventé ; la censure avant reçu reste une limite explicite sans ingress indépendant.
- **Test :** requête acceptée non incluse, rejet sans signature, non-réponse et ajout frauduleux simulé.

## T11 : capture du fournisseur IA

- **Actif :** intégrité du dossier, pluralité des positions et confiance dans la synthèse.
- **Attaquant :** fournisseur, modèle, mainteneur de prompt, source injectée ou opérateur du pipeline.
- **Hypothèse :** une sortie peut omettre, biaiser ou fabriquer une citation ; le même appel n'est pas nécessairement reproductible.
- **Détection :** corpus préalable au flux, évaluations de biais, omissions, citations et injections, provenance complète, accès aux sources et contestation humaine.
- **Reprise :** retrait de la synthèse, correction publiée, changement de modèle ou fonctionnement sans IA. Aucune transition dépend de sa sortie.
- **Résidu :** un biais subtil peut échapper au corpus ; la pluralité de modèles reste une cible.
- **Test :** opinions minoritaires omises, citation inexistante, prompt injection et indisponibilité du fournisseur.

## T12 : administration ou exploitation capturée

- **Actif :** politiques, seuils, snapshots, mappings, secrets et transitions.
- **Attaquant :** administrateur interne, compte privilégié ou coalition d'opérateurs.
- **Hypothèse :** les accès et responsabilités de `dn-id`, Belenios, trustees, journal et moniteurs sont réellement distincts.
- **Détection :** comptes nominatifs, MFA résistant au phishing, double contrôle, journaux d'accès témoins, revue de configuration et alertes de séparation.
- **Reprise :** révocation, rotation, gel procédural, rollback ou mesure compensatoire en attente de ratification selon D116 et 07.
- **Résidu :** tant que l'exploitation n'est pas répartie, la séparation des périmètres reste logique et réduit les erreurs sans constituer une indépendance administrative complète.
- **Test :** tentative d'un même compte d'administrer plusieurs périmètres et changement non autorisé d'une politique épinglée.

## T13 : coercition et achat de vote

- **Actif :** liberté du suffrage.
- **Attaquant :** proche, employeur, acheteur ou autorité coercitive.
- **Hypothèse :** un nouveau bulletin invalide le précédent et seul le dernier compte.
- **Détection :** signaux d'incident et anomalies ; aucun reçu ne démontre le choix en clair.
- **Reprise :** re-vote secret, voie supervisée, assistance et procédure de contestation.
- **Résidu :** Belenios offre une résistance modérée par re-vote. La résistance forte à la coercition reste hors de ses garanties.
- **Test :** séquence de re-votes, compromission d'un premier tracker et vérification que seul le dernier bulletin est compté.

## Ce que le MVP n'atteint pas

- pas de cast-as-intended ; le tracker prouve seulement l'inclusion du bulletin chiffré dans une vue contrôlée activement ;
- pas de résistance forte à la coercition ;
- pas de pseudonymat ZK complet ;
- pas de preuve cryptographique de la sincérité ou de l'exhaustivité de l'effectif DUDH, qui repose sur l'audit de l'enrôlement ;
- pas de cohérence native du bulletin board sans moniteurs, témoins et procédures d'incident ;
- pas d'indépendance organisationnelle tant que les opérateurs ne sont pas répartis ; la séparation reste logique au démonstrateur ;
- pas d'échelle démontrée au-delà du domaine documenté de Belenios ;
- pas de censure avant reçu détectable au MVP sans ingress indépendant ;
- pas de seconde implémentation indépendante du vérificateur Belenios ; `dn-verify` orchestre l'outil officiel.

Ces limites apparaissent dans les critères de gate, les runbooks et l'interface du produit.
