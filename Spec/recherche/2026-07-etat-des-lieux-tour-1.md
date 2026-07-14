# État des lieux des briques open source — Tour 1 (2026-07-06)

Recherche multi-sources avec vérification contradictoire (23 affirmations confirmées, 2 réfutées). Instantané du 6 juillet 2026 : les métriques GitHub et les calendriers réglementaires évoluent.

## Verdicts par brique

### Vote vérifiable de bout en bout

**Belenios (INRIA) — RÉUTILISER (noyau candidat).** Vérifiabilité de bout en bout via tableau d'affichage public (l'électeur vérifie son numéro de suivi, quiconque vérifie que le résultat correspond aux bulletins). Re-vote natif : seul le dernier bulletin compte. Déchiffrement distribué entre autorités avec preuves ZK de déchiffrement correct (n-parmi-n documenté ; k-parmi-n dans la spécification mais non documenté sur le site). Réserves importantes : le projet qualifie lui-même la protection anti-coercition par re-vote de "modérée" (pas de résistance cryptographique forte : vente de credentials possible) ; la vérifiabilité suppose la non-collusion entre registrar et serveur de vote (attaques documentées eprint 2021/1201, 2020/982). Sources : belenios.org/howitworks.html, belenios.org/faq.html. Vote de vérification : 9-0.

**ElectionGuard (Microsoft / Election Tech Initiative) — S'INSPIRER, ÉVITER EN L'ÉTAT.** Architecture idéale pour l'embarquement (MIT, cœur C++ avec C API, .NET, Android/iOS, WebAssembly), mais : explicitement pré-release ("should not be used for production applications"), couvre le chiffrement seulement (ni cérémonie de clés ni déchiffrement du décompte : réfuté 0-3), maintenance faible (dernière release nov. 2023, 14 stars, deux lots de commits depuis mars 2024). electionguard-rust implémente la spec 2.1 mais est "CURRENTLY EXPERIMENTAL". Vote : 9-0.

**Non instruits au tour 1** : Vocdoni (protocole Davinci repéré, non vérifié), MACI, Helios, système de la Poste suisse, CHVote. Le verdict Belenios repose sur l'absence de comparaison vérifiée, pas sur une comparaison gagnée. → Tour 2.

### Plateformes de délibération / participation

**Decidim — RÉUTILISER OU GREFFER (à trancher).** Framework Rails modulaire (plus de 20 gems/engines : core, admin, api, elections, ai...), AGPL-3.0, très activement maintenu : v0.32.0 publiée le 6 juillet 2026, 141 releases, ~8 000 commits. La crainte du "monolithe Rails abandonné" ne tient pas. Identité externe : quatre fournisseurs natifs seulement (Facebook, Twitter, Google, OAuth2 inter-Decidim), pas d'OIDC générique ni VC natifs, MAIS toute stratégie OmniAuth se branche sans fork du cœur, voie prouvée en production (FranceConnect, Azure AD, trusted-ids catalan). Limites : OmniAuth couvre l'authentification seulement (la couche de vérification/autorisation qui porterait le statut de Citoyen est séparée) ; coût d'intégration Ruby ; multi-tenant natif. Vote : 9-0 et 9-0.

**Consul Democracy — SURVEILLER.** Monolithique (non modulaire), contrairement à Decidim. Développe officiellement un Assistant Civique LLM open source intégré au code base (consortium européen, financement Google Impact Fund, 2025-2027), non livré en juillet 2026. Déploiement revendiqué : 135 institutions, 35 pays, ~90 M de citoyens (Paris, Turin, Buenos Aires). Vote : 3-0.

**Polis — RÉUTILISER LE CONCEPT, EXTRAIRE LE CODE AVEC EFFORT.** Wikisurvey temps réel (déclarations courtes, votes agree/disagree/pass), clustering automatique d'opinions (PCA + k-means), déployé à l'échelle nationale (Taïwan, UK, Finlande). AGPL-3.0. Ce n'est ni une plateforme complète ni un vote cryptographique : c'est la brique d'intelligence collective. Le code de clustering est un worker Clojure couplé au schéma Postgres dans un monorepo : extraction non triviale. Vote : 9-0.

**Talk to the City (AI Objectives Institute) — S'INSPIRER / VISER LE SUCCESSEUR T3C.** Pipeline LLM de synthèse de délibérations le plus abouti (extraction d'arguments multi-sources, clusters, rapports auto-générés ; utilisé aux Assemblées IA de Taïwan 2023). Apache-2.0, mais le repo original est ARCHIVÉ (dernier push juillet 2025). Réserve des auteurs eux-mêmes : les LLM actuels ne suffisent pas à un processus entièrement automatisé de confiance. Vote : 6-0.

### Identité numérique

**Implémentation de référence EUDI (Commission européenne) — RÉUTILISER (les bibliothèques).** Organisation GitHub officielle : 85 dépôts activement maintenus (commits du 6 juillet 2026), 63/85 sous Apache-2.0 dont toutes les bibliothèques protocolaires. Bibliothèques autonomes OpenID4VP et OpenID4VCI en Kotlin (Maven publié) et Swift : la couche d'échange de credentials s'intègre sans embarquer le wallet complet. Réserves : les apps UI de référence sont sous EUPL-1.2 (copyleft faible) ; la référence est un showcase d'interopérabilité, pas les wallets de production des États. Vote : 12-0.

**Calendrier eIDAS 2.0** : échéance légale du 24 décembre 2026 pour qu'un portefeuille EUDI existe dans chaque État membre ; glissement attendu pour plusieurs États (moins d'un tiers aux jalons mi-2026). ARF v2.0 publié mai 2025, itération rapide (v2.9 en mai 2026). Conséquence pour la DN : une identité forte interopérable OIDC/VC devient une infrastructure publique disponible dès 2027, cible naturelle de l'identité progressive. Confiance moyenne (2-1 sur l'échéance). 

**Non instruits au tour 1** : preuve d'unicité humaine / résistance Sybil (Semaphore, proof-of-personhood), pseudonymat sélectif ZK (BBS+, SD-JWT dans l'ARF). C'est le chaînon identité unique → vote anonyme, cœur de la doctrine DN. → Tour 2.

### Monnaie programmable

**Aucune affirmation vérifiée au tour 1.** Pistes repérées mais non vérifiées : GNU Taler v1.3 (nov. 2025), agrément réglementaire suisse de Taler Systems S.A. (mai 2025, eCHF), déploiement bancaire hongrois en préparation, rapport d'étape de l'euro numérique (BCE, oct. 2025), interdiction AMLR des crypto-actifs anonymes à horizon 2027. → Tour 2 en priorité.

### IA civique

Couvert partiellement via Polis, Talk to the City et Consul (ci-dessus). Non instruits : Habermas Machine (DeepMind), détail vTaiwan, explication de dossiers législatifs. → Tour 2.

### Retours d'expérience

Pistes extraites mais non passées en vérification : vulnérabilités Voatz (Virginie-Occidentale 2018), non-vérifiabilité E2E du système estonien (2013-2014), clés ElGamal cassables du vote de Moscou (2019), papier "Going from bad to worse" (Rivest et al.) contre le vote blockchain, usage réel de Decidim en Catalogne (transparence plutôt que délibération), Consul à Madrid. → Tour 2.

## Pile MVP candidate (hypothèse de travail à l'issue du tour 1)

Belenios comme noyau de votation + identité progressive via les bibliothèques EUDI (OpenID4VP/OIDC) + Decidim comme socle de participation (greffe OmniAuth) OU application dédiée + synthèse IA inspirée de Polis/T3C. À confronter au tour 2 (Vocdoni, coût réel de la greffe decidim-elections, unicité humaine).

## Questions ouvertes transmises au tour 2

1. Vocdoni, MACI ou la Poste suisse offrent-ils un noyau plus intégrable que Belenios (conçu comme service web plutôt que bibliothèque), notamment sur le k-parmi-n et le tableau d'affichage décentralisé ?
2. GNU Taler est-il assez mûr pour incarner la doctrine monétaire DN (confidentialité du payeur + taxabilité), et comment s'articule-t-il avec l'euro numérique et l'AMLR ?
3. État réel des preuves d'unicité humaine (Semaphore, proof-of-personhood) et du pseudonymat sélectif (BBS+, SD-JWT dans l'ARF 2.9) pour lier une identité Citoyen unique à un vote anonyme vérifiable ?
4. Coût effectif de greffe d'un module de vote cryptographique tiers dans Decidim (état du module decidim-elections ?) ?
