# État des lieux — Tour 3bis : vote (comparatif final), réglementation, retours d'expérience (2026-07-07)

Vérifications ciblées complémentaires du tour 3 (sources primaires ouvertes et citées, corrections des chiffres de presse).

## Sujet B : comparatif vote final

| Brique | Verdict | Raison |
|---|---|---|
| MACI (privacy-ethereum/maci, v3.0.0 juin 2026, MIT) | S'inspirer | Référence conceptuelle anti-collusion (receipt-freeness par changement de clé), mais EVM obligatoire et le coordinateur déchiffre les votes ; aucun usage civique institutionnel |
| Poste suisse, système complet | S'inspirer | Le corpus de spécifications le plus audité au monde (bug bounty depuis 2021, tests d'intrusion publics annuels, preuves formelles), mais licence "source disponible" interdisant tout usage productif |
| Poste suisse, vérifieur + crypto-primitives | RÉUTILISER | Apache 2.0, Java + TypeScript, code audité, réutilisable partout, y compris commercialement |
| decidim-elections | Réutiliser (participation) / Éviter (vote à enjeu) | Le module actuel est explicitement "non-cryptographic elections" (sondages avec census) ; le chantier ElectionGuard/Bulletin Board avec Microsoft est abandonné et archivé (decidim-archive, dernier push 2021/2024) |
| Vocdoni DAVINCI | S'inspirer, réévaluer post-mainnet | Testnet Sepolia en juillet 2026, lancement public visé Q3 2026, SDK TypeScript actif (AGPL), mais zéro production DAVINCI et une tokenomics qui le rend crypto-natif |

**Enseignement transversal** : aucune brique open source n'offre simultanément vote vérifiable + licence réutilisable + maturité de production hors chaîne publique. Chemin le plus solide : spécifier le protocole DN sur le modèle suisse (codes de retour, vérifiabilité individuelle et universelle), réutiliser les crypto-primitives Apache 2.0 de la Poste + le noyau Belenios (tour 1), emprunter la receipt-freeness de MACI, surveiller DAVINCI.

## Sujet C : réglementation

**AMLR (règlement (UE) 2024/1624), vérifié verbatim sur EUR-Lex :**
- **Article 79** (pas 58 : numérotation finale au JO) : interdiction pour les établissements de crédit, financiers et CASP de tenir des comptes anonymes "ou tout compte permettant l'anonymisation... y compris via des anonymity-enhancing coins". Définition art. 2(1)(25) : crypto-actifs avec fonctions d'anonymisation "systématiques OU optionnelles" (capture Zcash autant que Monero).
- **Les protocoles et wallets auto-hébergés ne sont PAS visés** (considérant 160, verbatim : l'interdiction "does not apply to providers of hardware and software or providers of self-hosted wallets"). C'est le service régulé qui est interdit, pas l'outil ni l'usage pair-à-pair.
- **Application : 10 juillet 2027** (art. 90 ; le "1er juillet" de certaines sources est faux).
- Delistings documentés : Binance/Monero (février 2024, mondial, lien AMLR non établi), Kraken/Monero EEE (31 octobre 2024, "due to regulatory changes", cas le plus proprement imputable).
- **Taler vs art. 79 : question ouverte.** Aucune analyse juridique publiée, aucune position officielle du projet (listes GNU vérifiées). Éléments : la clause "anonymity-enhancing coins" vise les crypto-actifs, or Taler émet de la monnaie électronique (dir. 2009/110/CE), pas un crypto-actif ; reste la branche générale ("increased obfuscation of transactions") dont l'application à un compte identifié produisant du cash numérique intraçable n'est pas tranchée ; les RTS de l'AMLA pourront trancher. La e-monnaie anonyme est traitée par un autre canal (art. 19(7) : exemption CDD limitée à 150 €, dont Taler ne dépend pas puisque le client est identifié).

**"Agrément suisse eCHF de Taler" : partiellement vrai, terme inexact.** Le fait réel (mai 2025) : Taler Operations AG opère légalement le système en francs suisses ("public beta"). Ce n'est PAS un agrément FINMA (le site de l'opérateur le dit lui-même) : c'est une affiliation à l'OAR VQF reconnu par la FINMA au titre de la loi anti-blanchiment (vérifié au registre FINMA le 7 juillet 2026). Fonds clients en compte bancaire ségrégué, premier commerçant en janvier 2026 (P15, Biel/Bienne). Formulation défendable : "lancement légal du système Taler en francs suisses par Taler Operations AG, affiliée à l'OAR VQF" ; jamais "agrément FINMA".

## Sujet D : retours d'expérience (faits vérifiés aux sources primaires)

- **Voatz (USENIX Security 2020, PDF lu)** : un attaquant root sur le téléphone peut observer/altérer/exposer le vote (dont une attaque d'UI furtive affichant le vrai vote en soumettant celui de l'attaquant) ; le serveur API peut contrôler l'issue du scrutin ; un adversaire réseau passif retrouve le bulletin par canal auxiliaire TLS ; aucune interaction blockchain vérifiable côté client.
- **Moscou 2019 (Gaudry & Golovnev, arXiv 1908.05127)** : triple ElGamal avec primes < 256 bits, clés privées retrouvées sur un PC ordinaire en 5 à 8,5 minutes par clé (le "20 minutes" de la presse ne figure pas dans le papier). Le correctif 1024 bits fuyait encore un bit par symbole de Legendre.
- **Suisse 2019 (Lewis, Pereira & Teague, PDF lu)** : engagements à trappe dans le mixnet Bayer-Groth permettant de produire une preuve de mélange valide en altérant les votes, indétectable par l'audit ; seconde faille sur la preuve de déchiffrement (vérifiabilité universelle). Retrait 2019, retour en 2023 avec le nouveau système à vérifiabilité complète ; cinq cantons en essai en 2026 (Lucerne, Bâle-Ville, Saint-Gall, Grisons, Thurgovie, page officielle de la Chancellerie).
- **Estonie** : failles opérationnelles et attaques démontrées en 2014 (Springall et al., recommandation d'arrêt) ; refonte IVXV 2017 (mixnet, audit, vérification individuelle) ; la qualification "E2E complète" reste débattue. Échelle réelle : 51,1% de votes en ligne aux législatives 2023, 45,6% aux municipales 2025. Preuve d'adoption ET rappel que l'e-vote estonien n'est pas E2E au sens fort.
- **"Going from bad to worse" (Park, Specter, Narula, Rivest, 2021)** : (1) les échecs graves sont potentiellement indétectables et irréparables sans refaire l'élection ; (2) une ligne de code change des millions de bulletins en millisecondes (exigence de software independence) ; (3) la blockchain ajoute des problèmes au lieu d'en résoudre. À traiter frontalement dans la spec (modèle de menace).
- **Decide Madrid (Royo et al. 2020)** : ~25 418 propositions fin 2018, DEUX ont atteint le seuil de soutien (1% des résidents), zéro pleinement mise en oeuvre (le "billet unique" rejeté par la Communauté de Madrid). Leçon : le goulot n'est pas la plateforme, c'est le seuil et le pouvoir réel de la proposition. Directement pertinent pour le RIC.
- **vTaiwan** : 26-28 délibérations en cinq ans, ~80% suivies d'action gouvernementale (cas Uber : amendements réels). Mais en 2026 le processus est purement bénévole, sans soutien gouvernemental (5-7 contributeurs actifs). Leçon : l'outillage ne survit pas sans ancrage institutionnel.
- **Budget participatif de Paris** : ~100 M€/an ("un quart des investissements"), 162 395 votants en 2025 (record, plateforme decider.paris.fr). Preuve de demande municipale française.
- **X-Road** : MIT, gouverné par NIIS (Estonie + Finlande, Islande membre plein depuis 2021), répliqué dans une douzaine de pays. Précédent du modèle "infrastructure publique open source gouvernée par une institution dédiée", proche de ce que la Fondation DN doit devenir.
