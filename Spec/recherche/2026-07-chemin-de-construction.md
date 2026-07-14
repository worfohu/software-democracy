# Dossier de décision — Le chemin de construction (S007)

> Supersédé le 2026-07-14 par S007 amendé de S010-S023 et par `Spec/06-mvp.md` révisé ; conservé pour traçabilité.

2026-07-07. Synthèse des trois investigations techniques (Belenios, Decidim, option native), menées sur les bases de code réelles. Répond à la question du fondateur : quoi réécrire, quoi reprendre, quoi connecter ?

## Les faits qui décident

**Belenios est intégrable tel quel comme service de vote, sans fork.** Tout existe et est documenté : API HTTP d'administration complète (cycle de vie entier d'une élection), authentification OIDC par configuration (notre service d'identité s'y branche sans toucher au code), protocole d'autorité de credentials externe (la séparation des pouvoirs peut être portée par la Fondation), et surtout `belenios_jslib.js` : la bibliothèque de chiffrement du bulletin est utilisable dans notre propre interface, le votant n'a pas à passer par l'écran Belenios. Déchiffrement à seuil k-parmi-n implémenté et audité, re-vote natif, scrutins riches (approbation, jugement majoritaire, Condorcet, STV, pondéré). Trois réserves sérieuses : bus factor proche de 1 (Stéphane Glondu), échelle non démontrée au-delà de quelques milliers de votants par scrutin (limite de la plateforme publique : 2 500), API versionnée encore mouvante. Un fork est déconseillé (OCaml, upstream qui refactore, perte des audits) ; une réimplémentation immédiate aussi (trois vagues de failles subtiles ont été corrigées dans l'implémentation de référence entre 2025 et 2026 par des cryptographes ; les reproduire sans les audits serait pire).

**Decidim est excellent là où la DN n'a pas de valeur différenciante, absent là où elle se joue.** Sa couche de vérification est conçue exactement pour le couple Citoyen/Résident (un module de quelques centaines de lignes conditionne chaque action à une vérification externe). Mais : son module elections est explicitement non cryptographique, son module "IA" est un filtre anti-spam bayésien, son API ne couvre pas l'administration, et son coût d'exploitation est structurel (une migration significative par an, 21 modules à re-tester à chaque version chez l'opérateur français de référence, image Docker custom obligatoire). En faire le socle inverserait la hiérarchie : le Code DN doit être le cœur, pas un plugin de Decidim.

**L'option native est chiffrée.** MVP de plateforme civique sans cœur cryptographique : 6 à 12 mois (1-3 devs augmentés par IA) ; la longue traîne (modération, accessibilité RGAA, RGPD, emails, admin, i18n) domine, pas le noyau fonctionnel. Cœur cryptographique vérifiable en TypeScript : 6 à 12 mois de plus, sur le socle noble-curves (audité 3 fois), guidé par la spécification mathématique de la Poste suisse (Apache 2.0, vecteurs de test inclus : l'actif le plus précieux identifié) ; audit externe non négociable ; pas de mixnet en TS (se limiter au dépouillement homomorphe) ; codes de retour hors de portée d'un MVP. Le RGPD impose de concevoir la séparation identité/bulletins dès le premier jour (un bulletin board append-only vs droit à l'effacement).

## La réponse : quoi réécrire, reprendre, connecter

**RÉÉCRIRE (le cœur différenciant, en natif, stack TypeScript)**
1. **Le service d'identité DN** : modèle credential (Résident/Citoyen), fournisseur OIDC, niveaux de vérification progressifs, architecture pseudonymat prête (S001). C'est la propriété intellectuelle centrale du projet ; rien d'existant ne le fournit.
2. **L'application de votation/délibération DN** : espaces, propositions, phases, débat, synthèse IA (le vrai différenciateur vs Decidim), interface de vote (booth DN sur belenios_jslib). 
3. **Le vérificateur indépendant Belenios** : petit chantier explicitement encouragé par la spec, première brique de souveraineté cryptographique, et notre police d'assurance sur le service de vote.

**REPRENDRE (concepts et spécifications, pas le code)**
- De Decidim : le modèle autorisation-par-action (chaque action exige son palier de vérification : le pattern exact de Citoyen/Résident), la hiérarchie espaces > composants, les processus à phases, le composant redevabilité (aligné avec la Votation DN qui inclut l'exécution).
- De la Poste suisse : la spécification mathématique et le corpus d'audit comme référence du protocole cible ; éventuellement les crypto-primitives Java et TS (Apache 2.0) comme référence d'implémentation.
- De MACI : la receipt-freeness par changement de clé, pour le protocole cible de phase 3.

**CONNECTER (services autonomes, pas de fusion de code)**
- **Belenios auto-hébergé** : moteur cryptographique de scrutin, piloté par notre API, identité branchée en OIDC, credentials par autorité externe (Fondation), ancrage périodique du tableau d'affichage sur chaîne publique (S005). Versions verrouillées, besoins contribués upstream, relation à établir avec l'équipe (VCAST/INRIA) pour le support.
- **GNU Taler** : couche de paiement (S002), chantier de phase ultérieure.
- **Semaphore** : signature anonyme unique de la DUDH (S001), premier geste ZK public.
- **Bibliothèques EUDI (OpenID4VP/VCI)** : enrôlement fort quand les wallets d'État arrivent (2027).
- **Decidim, optionnel et plus tard** : un connecteur OIDC + module de vérification "Citoyen DN" pour offrir l'identité DN aux ~400 instances existantes. Canal de diffusion, jamais socle.

## Trajectoire

- **Phase 1 (MVP, ~6-9 mois)** : identité DN (OIDC, niveaux) + app votation native (périmètre resserré : espaces, propositions, débat, synthèse IA) + Belenios connecté pour les scrutins + signature DUDH via Semaphore + dogfooding (le projet se gouverne avec l'outil).
- **Phase 2** : pseudonymat ZK complet (dérivation de pseudonymes, examen de citoyenneté), vérificateur indépendant, durcissement, premier pilote externe.
- **Phase 3 (déclenchée par l'échelle ou la maturité)** : protocole de vote DN en TypeScript (spec Suisse/Belenios + receipt-freeness MACI), audité en externe, remplaçant Belenios quand les scrutins dépassent son domaine de validité. Taler intégré côté économie.

## Risques principaux et parades

- Bus factor Belenios : vérificateur indépendant (nous savons re-vérifier tout scrutin), archives auditables conservées, budget de contribution upstream.
- Échelle Belenios : sans objet en phase 1-2 (scrutins de milliers de votants) ; c'est le déclencheur explicite de la phase 3.
- Treadmill API Belenios : versions verrouillées par scrutin, tests d'intégration.
- Crypto maison en phase 3 : jamais sans audit externe ; la spec suisse et les vecteurs de test transforment la conception en implémentation conforme.

## Noms techniques proposés (S003)

Trois produits, préfixe commun `dn-` (à trancher plus tard pour les marques publiques) :
- `dn-id` : service d'identité et portefeuille de credentials.
- `dn-agora` : plateforme de votation et délibération.
- `dn-pay` : paiement (intégration Taler).
Monorepo `dn-platform` ou dépôts séparés sous l'organisation GitHub existante.
