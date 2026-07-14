# Spécification technique de la Démocratie Numérique, v0

Cette spécification traduit le texte fonctionnel de `Final/` en architecture technique. Elle s'appuie sur les décisions doctrinales de `DECISIONS.md`, sur les décisions techniques de `Spec/DECISIONS.md` et sur les instantanés de recherche datés de `recherche/`.

**Statut : prête pour les spikes M0 ; code produit après gates.** Les spikes M0 sont jetables. Chaque flux de code produit ne s'ouvre qu'après son gate propre, défini dans [06-mvp.md](06-mvp.md). Les mentions « cible », « hors MVP » et « hypothèse retenue, spike en cours » ne décrivent pas une capacité déjà livrée.

## Contenu

| Document | Objet |
|---|---|
| [01-architecture.md](01-architecture.md) | Trois produits, frontières de confiance, flux de données, transparence et pile technique |
| [02-dn-id.md](02-dn-id.md) | Identité, assurance, statuts juridictionnels, photographies électorales, OIDC et pseudonymat |
| [03-dn-agora.md](03-dn-agora.md) | Délibération, soutiens, IA consultative et intégration du scrutin Belenios |
| [04-dn-pay.md](04-dn-pay.md) | Cible de paiement GNU Taler, conditionnée par ses gates juridiques et opérationnels |
| [05-modele-de-menace.md](05-modele-de-menace.md) | Menaces, détection, reprise, risques résiduels et tests |
| [06-mvp.md](06-mvp.md) | M0, tranche hybride M1 à M5, chemin critique et critères de sortie |
| [07-institutions.md](07-institutions.md) | Exigences d'architecture de la démocratie hybride, objets, invariants, tirage, mandats, recours et RIC |

## Matrice cible et MVP

| Capacité | Architecture cible | MVP M1 à M5 |
|---|---|---|
| Identité | Credentials remplaçables, pseudonymes non reliables et intégration EUDI par adaptateur | Compte custodial de transition, assurance, statuts juridictionnels, passkey politique, récupération avec gel et photographies électorales |
| Délibération | Processus publics à toutes les échelles, voie IA déclarée et pluralité de modèles | Proposition, débat officiel, dossier versionné, synthèse IA évaluée et contestable |
| Démocratie hybride | Mandats, commissions, Cour, quatre formes de RIC, contrôle et double majorité | Tirage vérifiable d'une commission du projet et acte normatif d'organe challengé par recours puis tranché par vote direct |
| Vote | Propriétés d'éligibilité, d'inclusion, de correspondance au choix, de décompte, de secret et de résistance à la coercition renforcées par phases ; empreintes, preuves et historique du registre électoral ancrés sur une blockchain publique | Belenios verrouillé ou patché, registre public simplifié, booth officiel en repli, suivi du bulletin chiffré, vérificateur officiel, moniteurs actifs et cérémonie de trustees |
| Registre civique | Registre public cohérent, preuves, témoins indépendants, antériorité et recours | Journal minimal à reçus et témoins sous P-S014, hypothèse retenue, spike en cours |
| Pseudonymat ZK | Credentials et preuves non reliables | Hors chemin critique ; Semaphore seulement sous les conditions de S018 |
| Paiement | GNU Taler adossé à la CCDC sur blockchain | Hors MVP et conditionné par S022 |

## Correspondance avec le texte

| Texte ou décision | Spec propriétaire |
|---|---|
| 2.2 La démocratie hybride | 07-institutions, profil cible et tranche MVP |
| 2.3 La technologie au service des Citoyens | 01-architecture, 02-dn-id |
| 3.1 Qu'est-ce qu'un Citoyen | 02-dn-id, 07-institutions pour l'autorisation constitutionnelle |
| 3.2 La représentation | 07-institutions, tirage, mandats et rotation |
| 3.3 Le vote | 03-dn-agora pour le scrutin ; 07-institutions pour la décision représentative et son recours |
| 3.4 Le RIC | 03-dn-agora pour les soutiens ; 07-institutions pour la machine à états |
| 3.5 L'IA et le Citoyen | 03-dn-agora ; 07-institutions pour l'interdiction d'autoriser une transition |
| 4.1 à 4.6 Les institutions | 07-institutions |
| 5.2 La monnaie programmable | 04-dn-pay |
| 7.4 Les applications à construire, 7.6 L'émergence des institutions | Ensemble de la spec, avec distinction cible/MVP dans 06 et 07 |
| D105, D116, D117, D118 ; S010, S012, S013, S016 à S023 ; hypothèses P-S011, P-S014 et P-S015 | 01 à 07 selon leur domaine |

## Licences

Applications : AGPL-3.0. Bibliothèques et SDK publiés : Apache-2.0 (S004). Spécification : CC BY-SA 4.0, comme le texte.
