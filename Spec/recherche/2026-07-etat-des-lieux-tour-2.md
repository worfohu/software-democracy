# État des lieux des briques open source — Tour 2 : monnaie programmable (2026-07-06)

Second tour ciblé (23 affirmations confirmées, 2 réfutées, vérification contradictoire 3 votes par affirmation). Ce tour ferme principalement le trou "monnaie programmable" du tour 1.

## GNU Taler — RÉUTILISER (brique monétaire candidate)

**Le modèle "anonymat taxable" est vérifié et correspond exactement à la doctrine DN.** Le payeur est anonyme (cash numérique par signatures aveugles), les commerçants sont identifiés et leurs revenus visibles aux autorités, donc taxables. Sources primaires verbatim : "preserves the privacy of payers while ensuring that income is visible to authorities" ; "Merchants are not anonymous, they can be taxed [...] while providing anonymity for Customers". L'acronyme même du projet : Taxable Anonymous Libre Electronic Resources. Audit externe en temps réel par signatures cryptographiques ; la v1.3 apporte des fonctions de conformité AML concrètes (export des dossiers AML par l'exchange). Vote : 3-0 (4 affirmations fusionnées).

**Développement très actif et ancrage institutionnel solide.** v1.4 publiée le 4 février 2026 (70+ tickets), v1.5 le 21 mars 2026. Projet NGI TALER : financement Horizon Europe de 4 508 355 € (projet n°101135475, vérifié sur CORDIS), complément suisse SEFRI, 11 partenaires dans 8 pays dont deux banques (MagNet en Hongrie, GLS en Allemagne), coordination TU Eindhoven, déc. 2023 - nov. 2026. Le déploiement MagNet est en préparation active (corroboré par la page de la banque elle-même), pas encore en production. Réserve : le financement NGI se termine en novembre 2026, la pérennité au-delà est ouverte.

**Limite architecturale à connaître : Taler n'est pas une monnaie souveraine.** Pas de blockchain, pas de consensus distribué : des prestataires régulés émettent du cash numérique adossé à une devise fiat (compte séquestre bancaire). FAQ officielle : "Taler does not require any Blockchain technology". Conséquence pour la DN : Taler fournit la couche paiement confidentiel et taxable, pas la couche "monnaie sous contrôle citoyen" ni l'ancrage blockchain de la CCDC ; l'articulation entre les deux est un chantier de conception propre à la DN.

**Points de vigilance relevés par la vérification :** la taxabilité passe par le dépôt des pièces à l'exchange (les transferts pair-à-pair sont bornés par des seuils KYC/AML) ; l'audit externe est confié à des auditeurs désignés, pas à des tiers arbitraires ; deux affirmations réfutées (0-3) sur la datation de la v1.3 (23 décembre 2025, pas novembre) et sur l'imminence du déploiement MagNet. L'agrément suisse eCHF de Taler Systems S.A. (mai 2025) n'a PAS été confirmé : à revérifier avant toute mention dans la spec (tour 3).

## Euro numérique BCE — S'INSPIRER DU CADRE, NE PAS RÉUTILISER, NE PAS ATTENDRE

- **Calendrier vérifié (sources BCE primaires)** : décision du 30 octobre 2025 de passer à la phase suivante ; pilote de 12 mois au second semestre 2027 ; première émission possible en 2029 seulement, conditionnée à l'adoption du règlement (trilogues en cours, vote ECON favorable du 23 juin 2026). Vote : 3-0 (6 affirmations fusionnées).
- **Confidentialité par pseudonymisation, pas par cryptographie forte** : les PSP conservent l'identité (KYC) et voient les transactions ; la BCE ne voit que des identifiants pseudonymes. Aucun ZKP ni signature aveugle pour le paiement en ligne. Seul le hors-ligne offre un anonymat renforcé (élément sécurisé du terminal). Le contraste avec la doctrine DN (et avec Taler) est frontal.
- **Aucun engagement open source** : zéro mention de publication de code ; composants attribués à des fournisseurs commerciaux (G+D, Capgemini/Feedzai, equensWorldline...), noyau confié à six banques centrales nationales.

## OpenCBDC (MIT / Fed Boston) — ÉVITER COMME DÉPENDANCE

Licence MIT, mais en dormance : dernier push le 20 mars 2025 (~16 mois), Fed de Boston retirée depuis décembre 2022. S'inspirer éventuellement de l'architecture (débit haute performance sans blockchain). Vote : 3-0.

## Vocdoni DAVINCI — CANDIDAT VOTE CONFIRMÉ, MATURITÉ À VÉRIFIER

Réseau de vote zkSNARK confirmé : bulletins chiffrés, preuves cryptographiques, séquenceur ancrant l'état sur Ethereum (Sepolia en config par défaut), AGPL-3.0. Vocdoni a abandonné sa blockchain dédiée (Vochain) au profit d'un zkRollup sur Ethereum. Introduit une dépendance Ethereum absente de Belenios. Maturité opérationnelle, usages réels et SDK : tour 3. Confiance moyenne.

## Synthèse d'emboîtement (état après tour 2)

Sur la chaîne identité → pseudonymes → vote anonyme vérifiable → monnaie : l'extrémité monnaie est consolidée (Taler, avec un connecteur identité à concevoir : Taler suppose un KYC côté PSP/exchange, compatible avec une identité Citoyen externe mais sans connecteur standard) ; le vote a deux candidats (Belenios, DAVINCI). Les chaînons centraux, unicité humaine et pseudonymat non reliable, restent non instruits : c'est l'objet du tour 3, indispensable avant d'écrire la spécification.

## Transmis au tour 3

1. Unicité humaine et pseudonymat ZK : Semaphore, proof of personhood, BBS+/SD-JWT dans l'ARF eIDAS, lettre ouverte des cryptographes.
2. Comparatif vote final : MACI, Poste suisse, decidim-elections, maturité DAVINCI.
3. AMLR : texte exact sur les crypto-actifs anonymes, échéance 2027, conséquences. Agrément eCHF de Taler Systems.
4. Retours d'expérience vérifiés : Voatz, Moscou 2019, Suisse 2019, Estonie, papier Rivest 2021 ; impact réel de Decide Madrid, vTaiwan, budget participatif de Paris ; X-Road.
