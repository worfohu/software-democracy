# 03 : dn-agora, votation et délibération

`dn-agora` porte l'interface de délibération, les soutiens, les dossiers, les scrutins et leur suivi. Sa machine institutionnelle appartient exclusivement à [07-institutions.md](07-institutions.md). Le présent document décrit les services et flux qui exécutent cette machine sans en créer une seconde.

## Modèle de service

```text
Espace
  + Processus de délibération
      + Proposition et versions
      + Débat officiel ou informel
      + Dossier contradictoire
      + Soutiens et reçus
      + Scrutin Belenios
      + Suivi d'exécution
  + Module institutions, contrats dans 07
```

Chaque processus épingle juridiction, version de politique, texte, paramètres, horloge, délais, dénominateurs, majorité, seuil du blanc et photographie électorale avant l'action concernée. Une option d'administration peut ajouter des exigences au plancher constitutionnel fixé par S012.

## Autorisation et acteurs

| Action | Plancher |
|---|---|
| Lire un contenu public | Aucun compte |
| Contribuer dans un espace informel | Politique de l'espace |
| Contribuer comme humain à un processus officiel | `principal_type=HUMAN`, résidence valide et assurance humaine vérifiée équivalente au niveau 1 par défaut |
| Proposer ou soutenir un RIC ou un recours | Citoyen valide dans la photographie applicable |
| Voter | Citoyen valide dans la photographie applicable |
| Gouvernance du projet avant D108 | Membre votant du projet dans la photographie applicable |

Le niveau 1 est le minimum par défaut pour contribuer comme humain à une délibération officielle. Une politique constitutionnelle peut exiger davantage. Le niveau 0 ne nourrit pas comme humain vérifié la synthèse officielle.

Une voie distincte accueille `DECLARED_AI` selon la politique du processus. Chaque intervention expose opérateur, modèle, version et délégation. Elle reste classée comme IA, n'est jamais comptée comme contribution humaine vérifiée et ne peut ni proposer lorsqu'un droit humain est exigé, ni soutenir, ni voter, ni entrer dans un tirage.

## Délibération et dossier

- Toute proposition possède des révisions immuables. Une révision substantielle renvoie explicitement le dossier à l'étude.
- Le dossier conserve sources, auditions, conflits d'intérêts, analyse d'impact, position majoritaire, opinions minoritaires et productions IA avec provenance.
- Une période minimale de lecture publique précède toute décision.
- Toute modération produit une décision humaine motivée, notifiée et contestable.
- L'accessibilité clavier, lecteur d'écran, faible littératie et voie non numérique sont testées avant une décision engageante.

## Soutiens, reçus et journalisation

Toute demande effectivement traitée reçoit un reçu signé d'acceptation ou de rejet. Le reçu lie campagne, version du texte, photographie, politique, horodatage autoritatif et résultat du contrôle d'éligibilité. Un refus est motivé et contestable.

P-S014 est une hypothèse retenue, spike en cours. Sous ce profil candidat :

1. chaque soutien accepté reçoit en privé un nonce, un reçu et une preuve de feuille ;
2. le service publie par campagne et lot temporel une racine Merkle et le nombre d'engagements acceptés ;
3. le journal fournit une preuve d'inclusion, puis des témoins cosignent les checkpoints selon une politique intersectante ;
4. retraits, rejets et franchissement du seuil suivent l'ordre transactionnel et les bornes épinglés ;
5. le soutien qui franchit le seuil écrit la transition due dans la même transaction.

Ce profil détecte une suppression après acceptation. Il ne prouve ni que chaque engagement vient d'un humain éligible distinct, ni que l'opérateur n'a rien ajouté. La sincérité du corps repose sur l'audit de l'enrôlement et des autorisations. Le compteur se nomme seulement « engagements acceptés et journalisés » et ne qualifie pas publiquement l'effectif de Citoyens.

Le journal ne rend pas visible une censure antérieure au reçu. La cible prévoit une requête cliente signée, horodatable par un ingress indépendant. Son absence au MVP est une limite déclarée.

Le budget simultané de soutiens est une exigence cible hors MVP (D116). Aucun compteur nominatif, même transitoire, n'est construit. Sa réintroduction exige une primitive préservant l'unlinkability.

## Scrutin Belenios

### Préparation

1. `dn-agora` fige le texte, les options, la règle de décision, le seuil du blanc, les dates, la photographie et la version Belenios.
2. `dn-id` fournit les alias opaques propres au scrutin et la preuve d'éligibilité selon le profil P-S011. Aucun email réel n'est exposé.
3. `agora-credauth` reçoit la liste pré-provisionnée et assure l'éligibilité et l'anti-bourrage. Il ne protège pas à lui seul le secret de l'association.
4. Les trustees externes exécutent une cérémonie documentée : génération et sauvegarde séparées des parts, vérification du vrai seuil, répétition de la restauration et publication des empreintes.
5. Les moniteurs épinglent l'élection et commencent à capturer les états du bulletin board avant l'ouverture.

P-S011 reste une hypothèse retenue, spike en cours : le profil Belenios 3.3, OIDC/UserInfo, PKCE, nonce, alias propre au scrutin, credauth, rétention, purge et pannes doivent être démontrés. `belenios_jslib` n'est pas une API publique versionnée. Le booth officiel demeure le mode de repli du MVP.

### Vote et vérification individuelle

Le booth chiffre le bulletin sur le terminal, puis Belenios l'accepte et remet un tracker. Le suivi prouve, sous vérification active, que le bulletin chiffré correspondant au tracker figure dans la vue consultée du bulletin board. Il ne prouve pas que le terminal a chiffré le choix affiché. Le MVP ne fournit donc pas cast-as-intended (D117).

Le votant conserve son tracker et le compare à une vue indépendante. Les moniteurs comparent leurs checkpoints et publient leurs digests. Une divergence ouvre un incident ; une vue contrôlée par le seul serveur ne suffit pas.

Le re-vote est activé. Seul le dernier bulletin accepté compte. Cette mesure atténue la coercition sans la supprimer.

### Clôture, cérémonie et résultat

À la clôture, les trustees vérifient les empreintes attendues, exécutent les mélanges éventuels et soumettent leurs déchiffrements partiels. Le quorum peut demander plusieurs interventions humaines et un délai réel. Le résultat n'est disponible qu'à la fin de la cérémonie de dépouillement, après vérification des preuves et publication des artefacts.

`dn-verify` orchestre le vérificateur officiel Belenios, archive les artefacts et publie le résultat du contrôle (S021). Ce wrapper n'est pas une implémentation indépendante. Le port TypeScript reste hors chemin critique.

Les mappings privés sont conservés seulement pendant la durée épinglée de contestation, puis leur purge est exécutée et testée. L'archive publique, les checkpoints, les digests des moniteurs, les incidents et la décision de validation sont conservés selon la politique du scrutin.

Le MVP publie ces éléments dans le registre public simplifié défini par 01. La cible D118 ancre sur une blockchain publique les empreintes, les preuves et l'historique du registre électoral.

## Vote blanc et retour en délibération

Le blanc est un signal distinct du rejet. La politique fixe son seuil avant l'ouverture. Lorsqu'un vote direct sur un acte représentatif provisoire dépasse ce seuil :

- la question retourne obligatoirement à l'étude ;
- l'acte reste en vigueur pendant une durée constitutionnelle maximale ;
- au terme de cette durée, la question revient obligatoirement au vote direct ;
- aucune administration ne prolonge silencieusement ce maintien (D116).

Les transitions détaillées, y compris confirmation, abrogation prospective, invalidation de cérémonie et nouveau scrutin, sont définies dans 07.

## IA consultative

Le corpus d'évaluation, ses cas d'omission, biais de cadrage, citations, positions minoritaires et injections, ainsi que les critères de contestation, sont approuvés avant que le fournisseur IA entre dans le flux (S020).

Fonctions admises au MVP : explication de dossier, cartographie et synthèse du débat, traduction et accessibilité. Chaque artefact conserve modèle, version, opérateur, prompt, paramètres, sources, entrées autorisées, date et résultats d'évaluation. Il est **traçable**. La reproductibilité exacte dépend du fournisseur et du modèle ; une sortie non déterministe peut varier avec les mêmes entrées.

Le texte source reste accessible. Les opinions minoritaires sont conservées. Toute personne peut contester une synthèse ; une revue humaine publie la décision et, le cas échéant, la correction. L'IA n'est présente ni dans l'autorisation, ni dans le chiffrement, ni dans le décompte, ni dans une transition institutionnelle.

## Échecs testables

- principal non éligible ou photographie périmée : rejet signé ;
- configuration sous le plancher : refus de publication de la politique ;
- franchissement concurrent du seuil : une seule transition due ;
- reçu absent après traitement : incident ; non-réponse avant reçu déclarée comme limite MVP ;
- IdP indisponible : suspension, prolongation ou annulation selon la règle prépubliée ;
- vues divergentes : gel procédural et incident publié ;
- quorum de trustees indisponible : aucun résultat, délai et procédure de reprise publics ;
- fournisseur IA indisponible ou capturé : délibération et vote continuent sans synthèse automatique.
