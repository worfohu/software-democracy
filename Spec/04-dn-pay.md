# 04 : dn-pay, le paiement

`dn-pay` incarne la cible monétaire du chapitre 5. Il reste hors MVP. GNU Taler est le candidat de paiement cible, sans conformité réglementaire, opérateur ni continuité présumés (S022, qui révise S002).

## Architecture cible conditionnelle

Taler sépare la confidentialité du payeur et la traçabilité du commerçant. Il ne fournit ni la monnaie souveraine DN, ni la CCDC. La blockchain littérale demeure l'architecture cible de la CCDC conformément à D116 ; Taler constitue, si ses gates sont tenus, sa couche de paiement confidentielle.

1. **Transition fiat.** Un exchange adossé à une monnaie existante applique le KYC à l'entrée et à la sortie. `dn-id` peut fournir l'identification du Résident sans partager les pseudonymes d'Agora.
2. **Cible CCDC.** L'exchange devient le pont entre la CCDC et les paiements courants. La conception de la CCDC reste un chantier séparé.

Aucune de ces étapes ne démarre avant identification de l'opérateur, avis juridique et preuve de continuité technique.

## Exposition réglementaire principale

L'article 79 du règlement AMLR 2024/1624 s'applique à partir du 10 juillet 2027. L'exposition principale identifiée comprend la branche générale sur les comptes permettant l'anonymisation des transactions ou une obfuscation accrue, en plus de la catégorie des crypto-actifs améliorant l'anonymat. Son application exacte dépend de la qualification de l'instrument, du compte et de l'opérateur.

La spec ne présume donc pas que Taler est hors champ au motif qu'il ne serait pas un crypto-actif. Avant tout développement, un avis juridique couvre au minimum :

- l'article 79 et ses textes d'application ;
- la qualification monétaire et e-money ;
- le statut, la juridiction et les licences de l'opérateur ;
- le KYC, l'AML, les sanctions, la conservation et les droits des personnes ;
- l'articulation avec une future CCDC.

Taler Operations indique ne pas être supervisée par la FINMA. Une affiliation à l'OAR VQF n'a pas été confirmée par une source primaire dans la revue de juillet 2026. La spec n'emploie donc ni « agrément FINMA », ni « affiliation VQF acquise », ni « opération légale » comme preuve transférable à `dn-pay`.

## Continuité et intégration

- L'action NGI TALER identifiée, convention 101135475, prend fin le 30 novembre 2026. Cette falaise établit un risque de continuité du consortium. L'activité future du logiciel reste à vérifier.
- Les paquets npm publiés sont figés depuis 2021. L'intégration actuelle exige une compilation depuis les dépôts git de Taler et le suivi d'une API en évolution.
- Le gate exige versions figées, builds hermétiques, SBOM, provenance, tests d'interopérabilité, politique de mise à jour, mainteneur interne et stratégie de reprise.
- Aucun SDK ou paquet historique ne devient une frontière durable. `dn-pay` expose un port interne remplaçable.

## Gates avant code produit

| Gate | Preuve de sortie |
|---|---|
| AMLR et qualification | Avis juridique signé couvrant l'art. 79, la monnaie, l'e-money et les obligations de l'opérateur |
| Opérateur | Entité, juridiction, licences, responsabilités et runbooks identifiés |
| Continuité | Financement, mainteneurs, versions supportées et plan de reprise documentés au-delà de novembre 2026 |
| Intégration | Build depuis les sources reproduit, API épinglée, tests de bout en bout et stratégie de mise à jour acceptés |
| Données | Flux KYC, bases, durées, sous-traitants et DPIA acceptés ; aucune liaison avec les pseudonymes politiques |
| Architecture monétaire | Interface entre Taler et CCDC ratifiée sans modifier la doctrine blockchain du chapitre 5 |

Le paiement ne bloque ni le noyau institutionnel, ni le MVP. Un gate non tenu reporte `dn-pay` sans affaiblir la démonstration centrale.

## Sources primaires rouvertes le 14 juillet 2026

- [Règlement (UE) 2024/1624, article 79](https://eur-lex.europa.eu/legal-content/FR/ALL/?uri=CELEX%3A32024R1624)
- [CORDIS, action TALER 101135475](https://cordis.europa.eu/project/id/101135475)
- [Documentation de déploiement GNU Taler](https://docs.taler.net/deployments/tops.html)
