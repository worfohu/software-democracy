# État des lieux — Tour 3 : unicité humaine et pseudonymat ZK (2026-07-07)

Tour final ciblé. Les 24 affirmations vérifiées (3 votes contradictoires chacune) couvrent le sujet central : le chaînon "identité → credential unique de Citoyen → pseudonymes non reliables → vote anonyme". Les sujets B (comparatif vote), C (AMLR/eCHF) et D (retours d'expérience) sont traités par des vérifications ciblées séparées (voir tour 3bis).

## Le verdict d'architecture (la découverte la plus importante des trois tours)

**La chaîne DN est validée brique par brique, et la doctrine DN évite précisément le problème le plus dur du domaine.** Les preuves d'unicité humaine "mondiales" (biométrie type World ID) sont inutiles pour la DN : l'enrôlement présentiel/étatique fournit la racine d'unicité (une personne = un credential émis par l'autorité d'identité). À partir de là, le motif cryptographique des pseudonymes non reliables est un problème résolu académiquement :

- **Une graine PRF cachée** comme attribut du credential anonyme donne soit un pseudonyme unique par service P=F(s,R) (résistance Sybil : une seule persona par service), soit des pseudonymes arbitraires P=F(s,N), tous pseudo-aléatoires donc non corrélables entre services, prouvés valides en zero-knowledge. Motif validé par les fondateurs du domaine (lettre des 16 cryptographes, juin 2024). Vote : 3-0.
- C'est exactement l'architecture d'identité que le chapitre 2.3 de la DN décrit fonctionnellement (identité officielle, pseudonymes, anonymat).

## Semaphore (PSE) — RÉUTILISER (brique signalement anonyme)

V4 courante, trusted setup achevé le 13 juillet 2024 (400+ participants), quatre audits publiés, pas de V5 en juillet 2026. Mécanisme exactement aligné sur le besoin : un membre d'un groupe (arbre de Merkle) émet un message (un vote) en prouvant son appartenance sans révéler son identité, nullifieurs par scope contre le double-signalement (un vote par scrutin). **Utilisable entièrement hors blockchain** : identités, groupes, génération ET vérification de preuves en bibliothèques JavaScript (@semaphore-protocol/proof v4.14.2, janv. 2026) ; les contrats Solidity sont optionnels. Votes : 3-0 partout. Réserves : Semaphore seul n'apporte ni receipt-freeness ni résistance à la coercition (à composer avec la couche vote) ; ses usages en production n'ont pas fait l'objet d'une affirmation vérifiée.

## eIDAS 2.0 / EUDI : enrôlement oui, pseudonymat non

- **La lettre des 16 cryptographes (19 juin 2024)** : Lysyanskaya, Camenisch, Preneel, Lehmann, Troncoso, Baum, Blazy, Hoepman, Mayrhofer, Tessaro, shelat et al., invités par la Commission, concluent que le design de credentials de l'ARF 1.4.0 "ne peut pas être corrigé" et exige une refonte. Publication sur le dépôt GitHub officiel de l'ARF. Vote : 3-0.
- **Le grief technique** : les formats retenus (ISO 18013-5 mdoc, SD-JWT) sont à hachés salés : présentations corrélables entre elles et avec l'émetteur via les hachés statiques et la signature statique. La divulgation sélective de SD-JWT n'empêche pas la corrélation par signature. L'émission par lots n'atténue que partiellement. Vote : 3-0.
- **Le droit** : l'art. 5a(16)(a) du règlement 2024/1183 interdit que les transactions soient "tracked, linked or correlated" ; le 5a(16)(b) exige l'unlinkability, mais SEULEMENT quand l'attestation ne requiert pas l'identification. La lecture "trois formes d'unlinkability légalement obligatoires" est celle des signataires, pas un fait juridique établi (formulation maximaliste réfutée 0-3).
- **Conséquence vérifiée** : le portefeuille EUDI ne garantira PAS de présentations non reliables à son lancement (2026-2027). L'ARF (discussion topic G, inchangé jusqu'à la v2.9.0 de mai 2026) : "support for ZKP schemes is expected to be introduced following the launch". Vote : 3-0.
- **Décision d'architecture qui en découle pour la DN** : utiliser EUDI/eIDAS pour l'ENRÔLEMENT (identification de niveau élevé, interopérabilité européenne), ne JAMAIS en dépendre pour le pseudonymat, qui est une couche propre à la DN.

## BBS, BBS# : l'état du chaînon pseudonymat

- **BBS/BBS+** (recommandation des cryptographes, everlasting privacy) : toujours pas de RFC (draft IRTF v10 du 8 janv. 2026, expirant le 12 juillet 2026), ciphersuite W3C, chantier ISO/IEC SC27. Frein central vérifié par trois sources (lettre, EUDI TS4-ZKP, ETSI TR 119 476) : les courbes à couplages nécessaires ne sont supportées par AUCUN secure element certifié (smartphones, HSM, SIM) en juillet 2026.
- **BBS# (Orange, eprint 2025/619, peer-reviewed Springer, présenté à NIST WPEC 2024)** : contourne le frein en ne dépendant que d'ECDSA/ECSchnorr (ISO 14888-3) sur courbes classiques ; se déploie sans modification matérielle ; conserve unforgeability et full unlinkability multi-présentations ; ~70 ms démontrées sur Android StrongBox. Réserves (vote 2-1 sur le déploiement) : benchmark auto-rapporté, pas de certification Common Criteria effective, non adopté dans l'ARF, et modèle server-aided (dépendance à du matériel de présentation obtenu auprès de l'émetteur ; question ouverte : compatibilité avec un vote possible même si l'émetteur est indisponible ou hostile).

## Questions ouvertes techniques (entrées de la spec v0)

1. Dérivation concrète de l'identity commitment Semaphore depuis un pseudonyme de scope, et gestion de la révocation de citoyenneté (retrait de l'arbre de Merkle) sans casser l'unlinkability rétroactive.
2. Receipt-freeness et résistance à la coercition au-dessus de Semaphore : chiffrement homomorphe (famille Belenios/ElectionGuard), MACI, ou re-vote ; coût pour la vérifiabilité individuelle.
3. Émetteur BBS# souverain auto-hébergé : coût, disponibilité, mode dégradé.
4. Instantané juillet 2026 : l'ARF évolue trimestriellement, le draft BBS expire le 12 juillet 2026 ; à revérifier au moment des choix de protocole.
