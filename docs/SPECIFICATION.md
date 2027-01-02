# darwin — spécification fonctionnelle

> **Ce document est la référence de la logique de l'appli.** Il décrit ce
> que fait darwin, sans code. On le tient à jour à chaque changement.
>
> - **Vous** (propriétaire) : écrivez vos demandes dans la rubrique
>   [Demandes](#9-demandes), avec vos mots. Vous pouvez aussi modifier
>   directement n'importe quelle règle : la modification vaut demande.
> - **Claude** : lit ce document avant chaque modification de l'appli,
>   signale toute contradiction avant de coder, puis met à jour les règles,
>   les écrans et le [journal des changements](#10-journal-des-changements)
>   dans la même branche que le code.
>
> Si l'appli et ce document ne disent pas la même chose, c'est soit un
> bug, soit une décision à prendre (rubrique [Questions
> ouvertes](#8-questions-ouvertes)).

**Version de l'appli décrite : v253** — première rédaction le 2 novembre 2026,
à partir du code.

## Sommaire

1. [Vue d'ensemble](#1-vue-densemble)
2. [Les concepts](#2-les-concepts)
3. [Comptes et usages](#3-comptes-et-usages)
4. [L'algorithme de révision](#4-lalgorithme-de-révision)
5. [Boîtes, dossiers et organisation](#5-boîtes-dossiers-et-organisation)
6. [Classes](#6-classes)
7. [Librairie et abonnements](#7-librairie-et-abonnements)
8. [Questions ouvertes](#8-questions-ouvertes)
9. [Demandes](#9-demandes)
10. [Journal des changements](#10-journal-des-changements)
11. [Annexe : les écrans](#11-annexe--les-écrans)
12. [Annexe : réglages de Darwin Admin](#12-annexe--réglages-de-darwin-admin)

---

## 1. Vue d'ensemble

**darwin** est une appli de révision par fiches question / réponse. Elle
décide elle-même **quand** reposer chaque fiche, selon les réponses
données et les échéances (contrôles, examens) notées dans l'agenda.

| Pour qui | Ce qu'il fait |
|---|---|
| **Élève** | Crée ses boîtes de fiches, révise, prend des boîtes dans la Librairie, rejoint les classes de ses enseignants. |
| **Enseignant** | Crée des classes, y partage des boîtes et des échéances, échange avec ses élèves. |
| **Administrateur** (darwin) | Règle l'appli depuis **Darwin Admin**, gère la Librairie, les abonnements, les établissements. |

L'appli s'installe sur un téléphone ou un ordinateur depuis le navigateur.
Elle fonctionne **hors connexion** : les changements partent vers le
serveur dès que le réseau revient. Une connexion à un compte est
**obligatoire** pour l'utiliser.

---

## 2. Les concepts

| Mot | Définition |
|---|---|
| **Compte** | Une adresse email + mot de passe. Toutes les données personnelles (boîtes, fiches, progression, agenda) appartiennent au compte et se retrouvent sur tous ses appareils. |
| **Usage** | « Élève » et/ou « Enseignant », choisis dans Mon compte. |
| **Compte élève / compte enseignant** | L'environnement utilisé, quand le compte a les deux usages (voir §3.2). |
| **Fiche** | Une question, une réponse ; en option : un complément (« en savoir plus »), 3 à 6 réponses fausses (mode QCM, 3 tirées au hasard à chaque fois), un lien « Pour aller plus loin ». |
| **Boîte** | Un ensemble de fiches. Trois types, voir §5.1 : **à moi**, **de classe**, **de la Librairie**. |
| **Dossier** | Range des boîtes et d'autres dossiers, dans l'organisation. |
| **Dans / hors de mes révisions** | État d'une boîte : l'algorithme s'applique à ses fiches, ou non (la progression est gardée). Voir §5.2. |
| **Échéance (évènement)** | Une date dans l'agenda (contrôle, examen…), reliée à des boîtes. Elle fait passer ces boîtes en **mode sprint** (§4.3). |
| **Classe** | Un groupe créé par un enseignant, rejoint par des élèves avec un code. |
| **Librairie** | Le catalogue de boîtes publiées, accessible avec un abonnement (ou quelques boîtes gratuites). |
| **Collection** | Une boîte publiée dans la Librairie (c'est le mot utilisé dans le code). |
| **Signalement** | Un message envoyé à l'auteur d'une fiche pour lui signaler une erreur. |

---

## 3. Comptes et usages

### 3.1 Création du compte et connexion

À l'inscription, on donne : email, mot de passe, prénom, nom, date de
naissance, usages (élève et/ou enseignant, au moins un), niveau scolaire
(facultatif), et on accepte les conditions d'utilisation et la politique
de confidentialité.

La page est présentée en blocs, sans titre (v262) : prénom, nom, date de
naissance ; email, mot de passe ; « Utilisation de l'appli » ; niveau
scolaire. L'usage élève s'appelle « en utilisateur normal — pour un usage
personnel ou pour rejoindre les classes de tes enseignants » et il est
**coché par défaut**.

**Présentation commune (v262)** : un seul aspect pour toute l'appli —
- boutons principaux d'une seule couleur (celle du logo darwin) ;
  « Annuler », « Retour »… en gris ; « Supprimer » en rouge ;
- zones de saisie et textes d'exemple : même police, même taille, même
  gris pour l'exemple ;
- classement (catégorie → cycle → niveau…) : depuis la v373 (remarque
  du propriétaire du 1er janv. 2027), plus de blocs emboîtés — les listes
  restent en cascade, mais de gauche à droite sur **une seule ligne**, qui
  coulisse horizontalement quand elle dépasse la largeur de l'écran : au
  doigt sur téléphone et tablette ; sur ordinateur, avec deux flèches ‹ ›
  posées aux bords (visibles du côté où il reste des listes à voir), à la
  molette ou au pavé tactile (v374) ; la liste suivante, apparue à droite, est amenée à
  l'écran. Partout (Librairie, création du compte, Mon compte, création ou
  classement d'une boîte, publication). Dans la Librairie, une liste
  remplie prend la couleur du cycle choisi.

- **Connexion obligatoire** : sans compte connecté, seule la page Mon
  compte est accessible.
- **Mot de passe oublié** : un email permet d'en choisir un nouveau.
- **Moins de 15 ans** : l'email d'un parent est demandé ; le parent reçoit
  un email pour donner son accord. En attendant, le compte est
  **limité** : on peut créer ses fiches et réviser, mais pas :
  rejoindre ou créer une classe, écrire dans une messagerie, signaler une
  fiche à son auteur, s'abonner, gérer un établissement. La limite se lève
  à l'accord du parent, ou automatiquement le jour des 15 ans.
- **Suppression du compte** (Mon compte) : tout est effacé définitivement
  (boîtes, fiches, progression, agenda, messages, boîtes publiées, classes
  de l'enseignant).

### 3.2 Compte élève / compte enseignant

| Usages cochés | À l'ouverture de l'appli | Environnement |
|---|---|---|
| Élève seulement | Accueil | Élève |
| Enseignant seulement | Accueil | Enseignant |
| Les deux | Page « Avec quel compte veux-tu continuer ? » (deux boutons ronds), puis accueil | Celui choisi |
| Aucun (anciens comptes « usage personnel ») | Accueil, avec un bandeau qui demande de choisir | Élève |

- Le choix entre les deux comptes est proposé **à chaque ouverture** de
  l'appli ; le dernier choix est mémorisé sur l'appareil.
- **Repère visuel** (seulement avec les deux usages) : pastille
  « ÉLÈVE » (bleu) ou « ENSEIGNANT » (vert, v261 ; orange avant) dans la
  barre du haut, et un dégradé de la même couleur en haut de l'écran, qui
  s'efface vers le bas (v264 : sans trait).
- **Robot aux couleurs du compte** (v264) : en compte enseignant, ce qui
  est bleu sur le robot (écran, yeux, réacteur, reflets) passe en vert, et
  la petite diode de la caméra passe en bleu.
- **Changer de compte** : toucher la pastille, **sur l'accueil
  uniquement**. Depuis la v377 (remarque du propriétaire), la pastille
  n'apparaît que sur l'accueil ; sur les autres pages, la couleur du robot
  et du fond dit sur quel compte on est. Le bouton « ? » d'aide sur un
  élément est retiré du bandeau (place gagnée).

**Ce qui change selon le compte utilisé (v250) :**

| | Compte élève | Compte enseignant |
|---|---|---|
| Bouton d'accueil « Mes classes » | Classes rejointes ; « Rejoindre une classe » s'il n'y en a aucune | Classes créées ; « Créer une classe » s'il n'y en a aucune |
| Organisation des boîtes | Boîtes des classes rejointes rangées avec les autres boîtes (picto différent, v319) | Dossier « Mes classes » en tête : classes animées et leurs boîtes partagées |
| Autres dossiers et boîtes | Communs aux deux comptes | Communs aux deux comptes |
| Révisions (v256) | Oui | **Non** : bouton « Réviser » grisé (un message explique de passer au compte élève), sans ses pastilles |
| Dans / hors de mes révisions (v256, v313) | Pictos « lecture » / « pause », affichage grisé, menu « Mettre en pause la révision » / « Continuer à réviser » | Rien de tout cela |
| Progression (v256) | Jauge « Ma progression » sur la page d'une boîte, affichage en jauge dans l'organisation | Pas de jauge |
| Nouvelle boîte (v256, v311) | Rangée toute seule d'après sa classification, elle entre dans mes révisions | Rangée toute seule d'après sa classification, elle reste **hors** de mes révisions (on pourra l'y ajouter depuis le compte élève) |
| Mon agenda (v256) | Évènements créés dans le compte élève + échéances reçues des classes suivies | Évènements créés dans le compte enseignant + échéances données à ses classes |
| Librairie : bouton d'une boîte (v257, v313, v360) | « Ajouter à mes révisions » / « Mettre en pause la révision » | « Proposer à une classe » (v360) : l'enseignant coche une ou plusieurs de ses classes (celles qui ont déjà la boîte sont grisées) ; la boîte arrive dans leurs boîtes partagées et un message l'annonce dans la messagerie de chaque classe. Il n'y a plus de bouton de révision dans ce compte. |
| Publier une boîte dans la Librairie (v275) | **Non** : ni bouton « Publier dans la Librairie » (le bloc de la page d'une boîte s'appelle alors « Classification »), ni filtres « mes boîtes publiées / non publiées » dans l'organisation, ni « Mes boîtes publiées » dans la Librairie | Oui |
| Librairie (le reste), fiches, statistiques, défi du jour | Identiques | Identiques |

---

## 4. L'algorithme de révision

> L'algorithme (« v2 », validé le 7 octobre) compte en **minutes** et
> tient compte des échéances de l'agenda.
>
> ✅ **Vérifié par des tests automatiques** (v252) : chaque règle de cette
> section a son test, lancé par GitHub à chaque modification du code. Si
> une règle change ici, son test change avec elle.

### 4.1 Les 4 réponses

Après avoir vu la réponse, on note la fiche :

| Bouton | Note | Sens |
|---|---|---|
| Je ne sais pas | 0 | Raté |
| Vague idée | 1 | Partiellement su |
| Je sais | 2 | Su |
| Parfaitement | 3 | Su sans effort |

Sous chaque bouton, l'appli affiche dans combien de temps la fiche
reviendra si on choisit cette note.

Chaque fiche retient : sa **dernière note**, la date de sa **dernière
interrogation**, son **dernier délai** (DD) et sa **prochaine date**.

### 4.2 Mode « fond » (pas d'échéance à venir)

Le nouveau délai se calcule ainsi :

> **nouveau délai = (DD − TE) + TE × coefficient**, puis ramené entre un
> **plancher** et un **plafond**.
>
> DD = dernier délai appliqué ; TE = temps écoulé depuis la dernière
> interrogation.

Autrement dit : si on se souvient bien après longtemps, le délai grandit
d'autant plus.

**Valeurs par défaut** (réglables dans Darwin Admin) :

| Note | Coefficient | Plancher | Plafond | En pratique |
|---|---|---|---|---|
| 0 — Je ne sais pas | 0 | 3 jours | 3 jours | toujours **3 jours** |
| 1 — Vague idée | 0 | 1 jour | 1 jour | toujours **1 jour** |
| 2 — Je sais | 2 | 3 jours | 30 jours | entre 3 et 30 jours |
| 3 — Parfaitement | 3 | 5 jours | 120 jours | entre 5 et 120 jours |

**Choix assumé (décision Q1) :** « Je ne sais pas » repousse plus loin que
« Vague idée ». Quand on commence à avoir une vague idée, ça vaut le coup
de renforcer tout de suite ; une fiche pas du tout sue peut attendre tant
qu'il n'y a pas d'échéance (et elle revient quand même deux fois dans la
séance en cours). Cela évite d'avoir trop de fiches à revoir chaque jour.

### 4.3 Mode « sprint » (échéance à venir)

Une boîte passe en sprint dès qu'une **échéance à venir** de l'agenda la
concerne (directement, ou via un dossier relié à l'échéance). Seules
comptent les échéances du **compte élève** (v256) : une échéance qu'un
enseignant donne à sa classe ne met pas ses propres boîtes en sprint.

- Au passage en sprint, toutes ses fiches deviennent **à revoir tout de
  suite**, et l'appli mémorise leur délai d'avant.
- Pendant le sprint, le délai est le plus court entre :
  - le délai du mode fond ;
  - **D − D / coefficient sprint**, où D = temps restant jusqu'à **8 h le
    jour de l'échéance** la plus proche.
- **Le jour même** de l'échéance : 30 minutes.
- Coefficients sprint par défaut : 1,03 / 1,05 / 2 / 3 (notes 0 à 3).
  Plus le coefficient est grand, plus la fiche revient tard avant
  l'échéance.
- **Une nouvelle échéance plus proche** remet les fiches à revoir tout de
  suite.
- **Fin du sprint** (plus aucune échéance à venir) : retour au mode fond.
  Prochaine interrogation = lendemain de la dernière échéance + le délai
  d'avant le sprint (ou, à défaut, le plancher de la dernière note).

### 4.4 La séance de révision

**Mise en page de l'écran** (v380, décisions du propriétaire du 2 janv.
2027) : elle s'adapte toute seule à l'écran, sans positions réglées à la
main. De haut en bas : le haut de page (bandeau, barre de la boîte), les
**boutons de note au-dessus de la fiche**, les délais (sauf s'ils sont
masqués), la **fiche, qui prend toute la place qui reste** (entre un
minimum et un maximum), puis « N fiches à revoir » tout en bas. En QCM et
en texte à trous, ni boutons ni délais ni « N fiches à revoir » : la fiche
monte juste sous le haut de page et laisse la place du bouton
« Continuer ». Sur PC (v383), le robot est à gauche, du haut de l'écran
jusqu'à la fiche ; à sa droite : le bandeau, le titre de la boîte, la
barre de la boîte et la vidéo, puis les boutons de note. Dans Darwin Admin, il
ne reste que la largeur de la fiche sur téléphone, la taille de la jauge
de la boîte et les durées des animations.

Une séance continue tant qu'on répond. Ordre de passage :

1. les fiches **dues** (la plus en retard d'abord) ;
2. les fiches notées 0 ou 1 **pendant la séance**, jusqu'à ce qu'elles
   aient été revues deux fois ;
3. toutes les autres, par date prévue (on révise alors « en avance »).

- **Au moins 10 autres fiches** entre deux passages d'une même fiche (ou
  toutes les autres, s'il y en a moins).
- Quand les fiches dues sont vues et les fiches ratées revues deux fois,
  le robot **propose la boîte suivante** des révisions conseillées ; en
  « Révisions prioritaires », il conseille de passer à une autre boîte
  (v337 ; avant, seul le message sous la fiche le disait).
- **Annuler** la dernière note est possible juste après.
- **Évaluation** (v272) : tant que la réponse n'a pas été vue, le texte
  « Réponds dans ta tête, touche la fiche pour voir la réponse, puis
  évalue-toi » (v324 ; avant : « Cherche la réponse, tourne la fiche… »,
  qui n'allait plus avec la réponse affichée sous la question) remplace les
  quatre boutons. Quand la fiche se retourne, le texte s'efface et les
  boutons apparaissent l'un après l'autre ; à la fiche suivante, les
  boutons s'effacent et le texte revient. En mode jour, les smileys des
  notes « claires » sont un peu foncés pour rester lisibles (même teinte ;
  les jauges et graphiques gardent leurs couleurs) ; en mode nuit, rien ne
  change.
- Quand les fiches dues sont toutes vues et qu'il reste des fiches ratées
  à revoir, le bas de l'écran passe de « N fiches à revoir » à « On revoit
  les fiches difficiles » ; le robot l'explique alors par un message (une
  fois par séance, v271).
- **Fiche QCM** : si elle a 3 réponses fausses, elle se présente en QCM.
  **De 3 à 6 réponses fausses** (v324, demande du propriétaire) : à chaque
  QCM, 3 sont tirées au hasard parmi celles de la fiche. L'élève ne revoit
  donc pas toujours la même fausse réponse, et ne finit pas par la croire
  juste à force de l'avoir choisie. L'écran d'une fiche ne montre que 3
  cases : les réponses fausses en plus (boîtes toutes prêtes) sont gardées
  quand on modifie la fiche. Essai le 24 déc. 2026 sur deux boîtes de 1re
  (poésie, Première Guerre mondiale).
  **Fausse réponse choisie** (v337, demande du propriétaire) : une fausse
  réponse que l'élève a choisie n'est pas reproposée aux 2 QCM suivants de
  la même fiche, tant qu'il reste assez d'autres fausses réponses (avec
  seulement 3 fausses réponses, elle revient forcément).
  Une fiche QCM repassée en mode normal puis ratée repasse en QCM.
  Quand la fiche a un complément de réponse (suite de la réponse, « en
  savoir plus » ou lien), il s'affiche une fois la bonne réponse trouvée,
  et la fiche **reste affichée** avec un bouton « Continuer », même quand
  on a répondu juste du premier coup (v271). Sans complément, la fiche
  passe seule à la suivante après une bonne réponse.
- **Sons** (v316 à v318) : petits sons doux pendant la séance — fiche
  retournée (souffle de papier très feutré, v318), choix d'une réponse dans un texte à trous ou trou
  dévoilé (« tic »), bonne réponse (deux notes qui montent), « encore un
  essai » (note grave et brève), raté (deux notes qui descendent), et un
  son par bouton d'auto-évaluation, de plus en plus aigu de « je ne savais
  pas » à « parfaitement ». Partout ailleurs dans l'appli, chaque bouton
  ou lien fait un petit clic sec et discret, comme deux baguettes de
  batterie qui se touchent (v317, v318). Les boutons « Valider », « Confirmer »,
  « OK » ont leur propre son (le clic suivi d'un petit « pop » qui monte),
  comme « Annuler » (un « pop » qui descend) ; chaque son a toujours le
  même volume (v319). Ils se coupent dans Réglages
  (« Sons de l'appli », activé par défaut ; choix gardé sur l'appareil).
- **Effet de mémorisation (v322, 🟠 en essai sur la boîte « 1ère —
  Français : la poésie du XIXe au XXIe siècle »)** : une fiche peut avoir
  des **termes importants**, des morceaux de sa question écrits à la main
  (par exemple « recueil de Lamartine » et « poésie romantique »). Une fois
  la réponse connue, la question s'efface lentement, sauf ses termes
  importants ; les fausses réponses s'effacent en même temps. Puis chaque
  terme important est mis en avant l'un après l'autre, puis la réponse :
  sans surlignage ni couleur, le reste est légèrement estompé et l'élément
  mis en avant redevient net progressivement. Ensuite le reste de la
  question réapparaît progressivement, avec le complément de réponse
  (2e ligne de la réponse, « Pour aller plus loin ») qui s'était effacé au
  début ; puis tout disparaît et la fiche suivante arrive (en environ 7
  secondes).
  Après une bonne réponse (« Je savais », « Parfaitement », QCM juste du
  premier coup), l'effet joue un peu moins de deux fois plus vite (v375,
  remarque du propriétaire) ; le rythme normal reste après une erreur ou
  « Vague idée ».
  - Forme (a), QCM : l'effet se joue après la bonne réponse, au 2e essai
    comme après un raté. Les fausses réponses se replient en douceur dès le
    début et la bonne réponse remonte sous la question, qu'il y ait un
    complément ou non (v350, v363). S'il y a un complément à lire, la fiche
    reste affichée après l'effet, avec le bouton « Continuer ».
  - Forme (b) : la fiche ne se retourne plus. En la touchant, la réponse
    s'affiche sous la question, sur la même face ; l'élève s'évalue, puis
    l'effet se joue avant la fiche suivante.
  - Depuis la v365 (demande du propriétaire du 31 déc. 2026), **aucune
    fiche ne se retourne** : en question simple (b) comme en question
    poussée (d), avec ou sans termes importants, la réponse (et son
    encadré « À retenir aussi ») apparaît sous la question en touchant la
    fiche, comme pour le QCM et le texte à trous ; la barre de progression
    reste visible à côté de « Question ». L'effet de mémorisation ne se
    joue que pour une fiche (b) qui a des termes importants.
  - Les termes importants sont écrits par Claude dans les boîtes toutes
    prêtes (pas encore modifiables dans l'appli). Dans les listes de fiches
    (page d'une boîte, Librairie), ils sont soulignés de pointillés dans la
    question ; Darwin Admin les montre dans le suivi des modifications à
    l'import (v323). Boîtes concernées au 24 déc. 2026 (15 boîtes de 1re) :
    poésie, théâtre, roman, Révolution et Empire, Première Guerre
    mondiale, métropolisation, espaces productifs, système immunitaire,
    expression des gènes, mouvement et deuxième loi de Newton,
    électricité, socialisation, marchés et monnaie, second degré, suites.

### 4.5 Où se révise-t-on ? (page « Réviser »)

| Entrée | Ce qui est révisé |
|---|---|
| **Révisions prioritaires** | Les boîtes reliées aux échéances à venir, échéance la plus proche d'abord ; une échéance dont toutes les fiches prévues des boîtes cochées sont déjà revues passe après les autres (v339, Q27), et remonte dès que des fiches sont de nouveau prévues. On peut décocher des boîtes. Pour chaque échéance : le titre à gauche, le compte à rebours, la date et la jauge d'apprentissage à droite ; le nombre de fiches est dans le bouton « Réviser » (v336 : plus de boutons « nombre / jauge » ; v338 : plus de nombre de fiches sous le titre). |
| **Renforcer mes connaissances** | Les boîtes **sans** échéance, triées par **retard moyen** (le plus en retard d'abord). |
| **Sélection manuelle** | Une boîte, un dossier, ou une sélection de boîtes, au choix. |

Seules les boîtes **dans mes révisions** (§5.2) et **non verrouillées**
(§7.3) sont concernées, et seules les échéances du compte élève (§4.3).
Les pastilles du bouton « Réviser » de l'accueil comptent les échéances
proches qui ont des fiches à revoir et les boîtes à renforcer. Les
révisions n'existent pas dans le compte enseignant (§3.2).

**Présentation de la page (« mixte », v268-v269, seule présentation depuis
la v277, décision Q11).** La page à trois boutons, avec en plus un bouton
« Comment ça marche ? ». Ce bouton lance une animation en
trois temps (v270) : le texte des ronds s'efface et leur picto grandit
jusqu'à remplir le rond ; puis chaque grand rond glisse lentement vers la
gauche en rapetissant, jusqu'au petit rond de son cadre ; enfin les trois
cadres apparaissent l'un après l'autre. Les cadres s'affichent **repliés**
(titre et notion en une ligne : « Apprentissage rapide pour le jour J »,
« Apprentissage de fond, sur la durée », « Ce que je veux, quand je
veux »), pour tout voir sur un seul écran ; sous le titre, le début du
texte apparaît déjà et s'efface en dégradé, pour montrer qu'il y a une
suite (v271) ; le triangle en bas de chaque cadre, ou un toucher sur cet
aperçu, le déplie ; il se replie avec la même animation, à l'envers
(v272). Les schémas sont alignés à droite au-dessus de chaque cadre (v272).
Sur la page à trois ronds, chaque rond a un contour de la couleur de son
cadre (v271). Chaque cadre a sa couleur, son schéma, son petit rond et
son bouton :
- **« Ici, le plus urgent ! »** (orange, des bonds qui se resserrent
  entre un chronomètre et le calendrier de l'échéance ; dessins du
  propriétaire, v271) : le sprint avant les échéances ; d'où
  viennent les échéances (son agenda, celles des enseignants des classes
  rejointes) ; la prochaine échéance ou « aucune échéance prévue » ; bouton
  « Réviser pour mes échéances » ou « Ajouter une échéance » ;
- **« Là, le travail de fond… »** (vert, des bonds de plus en plus longs) :
  la consolidation, la courbe de l'oubli, le QCM puis l'auto-évaluation, et
  ce que devient la fiche après chacune des quatre réponses ; bouton
  « Renforcer mes connaissances » ;
- **« Révisions libres »** (bleu, des cases cochées au choix) : bouton « Choisir ».
« OK » ramène aux trois ronds (même animation à l'envers). Les cadres
sont de nouveau repliés à chaque ouverture.
Les autres présentations essayées (la page à trois boutons seule, le
« parcours guidé » de la v267) et les liens « Autres présentations » ont
été supprimés en v277 (Q11).

### 4.6 La barre de progression

Depuis la v364 (demande du propriétaire du 31 déc. 2026, qui remplace la
jauge à 4 couleurs de la v297) : une fiche a **autant de cases que
d'éléments à mémoriser**, selon ses formes (§4.7) :

| Forme | Cases | Ce qui remplit chaque case |
|---|---|---|
| **(a)** QCM | 2 | juste avec 1 erreur ; passage en (b) (juste du premier coup, qui fait monter tout de suite). 2 erreurs : aucune case. |
| **(b)** question | 3 | « Vague idée » ; « Je sais » ; « Parfaitement » ou passage à la forme suivante. « Je ne sais pas » : aucune case. |
| **(c)** texte à trous | 2 par trou + 1 | 1 case par trou trouvé du premier coup (il passe alors sans propositions : une seule case pour les deux, décision du 31 déc. 2026) ; 1 case par trou « Je le savais » sans propositions (« Je ne le savais pas » : aucune) ; 1 case pour le passage en (d) (sans (d) : tous les trous retrouvés 2 fois de suite). |
| **(d)** question poussée | 3 | « Vague idée » ; « Je sais » ; « Parfaitement ». « Je ne sais pas » : aucune case. |

*Exemples* : fiche simple (b) = 3 cases ; QCM + question = 5 ; fiche
complète avec 4 trous = 2 + 3 + 9 + 3 = 17 cases.

- **La barre montre l'état actuel : elle recule** (décision du 31 déc.
  2026). Les formes en dessous de la forme actuelle sont pleines, celles
  au-dessus vides ; à la forme actuelle, les cases correspondent à la
  dernière réponse donnée à cette forme. Une fiche qui redescend de (b) en
  (a) perd ses cases de (b) (et la case « passage en (b) ») ; un trou oublié
  sans propositions perd ses cases.
- **Affichage sur la fiche** : pendant la révision, la barre est à côté de
  « Question » (elle remplace les pastilles « QCM », « Texte à trous »,
  « Approfondie »). Les cases remplies sont toujours toutes à gauche et
  les vides à droite (v372 : seul leur nombre compte à l'affichage). Les
  cases sont neutres au départ et se remplissent de couleur : la 1re case (à gauche) en rouge, puis orange, jaune, vert,
  **cyan au milieu**, bleu, et la dernière en violet (v366, remarque du
  propriétaire : les couleurs changeaient trop lentement au début et trop
  vite à la fin ; le rouge, d'abord écarté, revient avant l'orange).
- **Animation après la réponse** (v366) : avant la fiche suivante, les
  cases qui changent s'animent une à une sur la fiche — elles grossissent
  en s'allumant, rétrécissent en s'éteignant. Le temps est fixe par case
  (environ un tiers de seconde, v367) : plus il y a de cases, plus
  l'animation dure ; la dernière case reste plus longtemps en évidence
  (environ 1,5 seconde), puis la fiche suivante arrive.
  Pendant ce temps, les boutons de note sont inactifs. À la fin de l'effet
  de mémorisation, la fiche ne s'efface plus, pour qu'on voie ces cases.
  v376 (remarques du propriétaire) : chaque case qui s'allume joue une
  petite note, de plus en plus aiguë d'une case à l'autre ; une case qui
  s'éteint joue une note qui descend.
- **Score du jour** (v376) : dans le bandeau du haut, à côté du bouton
  Accueil, un compteur part de 0 chaque jour. Chaque case allumée après une
  réponse ajoute 1 point : un « +1 », « +2 »… part de la barre de la fiche
  et rejoint le compteur, qui grossit un instant. Une case éteinte n'enlève
  rien. Le score est gardé sur l'appareil, pour ce compte (pas dans le
  compte enseignant).
  v386 (demande du propriétaire) : le compteur s'appelle « **Mes points** ».
  Un appui ouvre une fenêtre : aujourd'hui, hier, meilleure journée (avec
  sa date), semaine en cours, semaine dernière, meilleure semaine (la
  semaine va du lundi au dimanche), total de mes points. Les points sont
  comptés depuis leur arrivée (v376, 1er janv. 2027). Ils sont enregistrés
  dans le compte (Q41) : chaque appareil envoie ses propres points, jour par
  jour, et l'appli additionne ceux de tous les appareils de l'élève. Hors
  connexion, les points attendent sur l'appareil et partent au retour du
  réseau.
- **Boîtes et dossiers** : la barre réunit toutes les cases de leurs
  fiches. Trop nombreuses pour être dessinées une à une (plus de 200 dans
  une boîte), elles forment une **barre continue** (décision du 31 déc.
  2026), remplie à proportion des cases remplies. Depuis la v371 (demande
  du propriétaire du 1er janv. 2027), elle est d'une **couleur unie**, qui
  change à mesure qu'elle avance, du rouge (presque vide) au violet
  (pleine), avec la même palette que les cases des fiches (cyan à moitié).
- **Forme ajoutée à une fiche** (par exemple une question poussée rédigée
  plus tard) : ses cases s'ajoutent, vides (ou pleines si la fiche est
  déjà au-dessus) ; la barre de la boîte baisse un peu.
- Le tri des échéances du programme de révision, à date égale, utilise la
  part des cases remplies.
- Les couleurs de la jauge ne se règlent plus dans Darwin Admin.
- Les smileys des boutons d'évaluation gardent leurs couleurs.

### 4.7 Niveaux d'une fiche — 🟠 en cours (étapes 1 à 4 livrées, v296-v298)

> Projet du propriétaire (16 et 17 nov. 2026). Règles décidées le
> 17 nov. 2026 ; toutes les questions (Q22 à Q25) sont tranchées. Jauge
> revue le 18 nov. 2026 (Q25 : 4 couleurs, une case par forme, §4.6).

#### Les quatre formes d'une fiche

Une fiche peut être posée sous quatre formes, en deux niveaux :

| Niveau | Forme | Ce qu'on demande |
|---|---|---|
| **1 — question basique** | **(a)** QCM | reconnaître la réponse parmi 4 propositions |
| | **(b)** question / réponse | retrouver la réponse seul |
| **2 — question poussée** | **(c)** texte à trous | compléter une phrase ; chaque trou a ses propositions |
| | **(d)** question / réponse | retrouver seul une information plus complète, ou dans le sens le plus difficile |

- Une fiche peut avoir **toutes les combinaisons** de ces formes, avec une
  seule condition : **toujours au moins (b)**. Les fiches actuelles sont
  en (a) + (b) ou en (b) seul : elles ne changent pas ; (c) et (d)
  s'ajouteront au fil du temps.
- **Fiche complète (a) + (b) + (c) + (d)** — à privilégier quand le sujet
  s'y prête. Exemple (« 6ème — Histoire : Rome et la Chine des Han ») :
  - (a) « Quel penseur chinois enseigne le respect des ancêtres, de
    l'ordre et des devoirs ? » avec 4 propositions (Confucius, Lao Tseu,
    Bouddha, Aristote) ;
  - (b) la même question, sans propositions → Confucius ;
  - (c) « Le penseur chinois ___ enseigne le respect ___, de ___ et des
    ___. » ; chaque trou a ses 4 propositions (Confucius / des ancêtres /
    l'ordre / devoirs) ;
  - (d) « Qui est Confucius ? » → un penseur chinois qui enseigne le
    respect des ancêtres, de l'ordre et des devoirs.
- **Fiche de correspondance (a) + (b) + (d)** — mot anglais et mot
  français, évènement et date, formule chimique et nom de la molécule… :
  (d) pose la **même question dans le sens le plus difficile**. Exemple :
  - (a) « Que veut dire house en anglais ? » avec 4 propositions
    (maison, route, musique, jardin) ;
  - (b) la même question, sans propositions → maison ;
  - (d) « Comment dit-on maison en anglais ? » → house.

#### Passage d'une forme à l'autre

| Forme posée | Je ne sais pas | Vague idée | Je sais | Parfaitement |
|---|---|---|---|---|
| **(a)** QCM | 2 erreurs → reste en (a) | 1 erreur → reste en (a) | juste du premier coup → **passe en (b)** | — |
| **(b)** question / réponse | **retour en (a)** | reste en (b) | 2 fois de suite → **passe en (c) ou (d)** ; sinon reste en (b) | **passe en (c) ou (d)** |
| **(c)** texte à trous progressif (v343) | encore faux à la 2e tentative → reste en (c) | juste à la 2e tentative, ou un mot oublié sans propositions → reste en (c) | tout juste du premier coup, mais avec des propositions → reste en (c) | tous les trous sans propositions et retrouvés, **2 fois de suite → passe en (d)** |
| **(d)** question / réponse | **retour en (c)** | reste en (d) | reste en (d) | reste en (d) |

- **Texte à trous progressif** (décision du propriétaire, 28 déc. 2026,
  v343 ; il remplace la forme (cbis) essayée depuis la v303, et son
  interrupteur dans Darwin Admin) : on passe peu à peu du texte à trous
  avec propositions au texte à trous sans propositions, **trou par trou**.
  Un trou trouvé du premier coup avec ses propositions est posé **la fois
  suivante sans propositions** : l'élève cherche le mot, touche « Voir le
  mot », puis dit « Je le savais » ou « Je ne le savais pas ». Un mot
  oublié sans propositions retrouve ses propositions la fois suivante.
  Quand **tous les trous** sont sans propositions et retrouvés, la note
  est « Parfaitement » ; **2 fois de suite**, la fiche passe en question
  poussée (d). Une fiche qui était en (cbis) est posée en (c).
  Un trou peut porter une **indication** du type de réponse attendu
  (« quand ? », « qui ? », « où ? », « combien ? »), affichée à la place du
  « ? » quand il est posé sans propositions (remarques du 28 déc. 2026,
  v349). Seulement quand on ne peut pas deviner ce qui est attendu, pas
  systématiquement. L'éditeur de fiches de l'appli ne la montre pas encore
  (elle se perd si on y modifie le texte à trous).

- **Texte à trous (c), « tentatives »** : peu importe le nombre de trous,
  ce qui compte est d'avoir tout juste. L'élève remplit tous les trous
  (1re tentative) ; l'appli valide les trous justes et propose une 2e
  tentative pour les trous faux. Tout juste du premier coup = « Je sais » ;
  tout juste à la 2e tentative = « Vague idée » ; encore faux à la 2e
  tentative = « Je ne sais pas » (les bonnes réponses sont montrées).
  Comme pour le QCM, la note est donnée par l'appli, pas par l'élève.
- **« 2 fois de suite »** : deux interrogations consécutives de la fiche
  sous cette forme, notées au moins « Je sais ». La série est remise à
  zéro par une note plus basse ou par un changement de forme.
- **Forme manquante** (règles par défaut) :
  - pas de (a) : « Je ne sais pas » en (b) laisse la fiche en (b) ;
  - pas de (c) : de (b), on passe directement en (d), et un « Je ne sais
    pas » en (d) ramène en (b) ;
  - pas de (d) : (c) est la forme la plus haute ; ses réussites la
    laissent en (c) ;
  - (b) seul : comme aujourd'hui.
- **Une fois en (d)**, la fiche **reste à sa forme la plus haute** : pas
  de retour périodique en (b) pour l'instant (décision du 17 nov. 2026,
  à revoir après essai).
- **Échéance proche (mode sprint)** : la fiche est posée à sa forme la
  plus haute déjà atteinte.

#### Révision espacée

- **Un seul calendrier par fiche** : l'algorithme (§4.1 à §4.3) ne
  change pas ; la fiche retient en plus sa **forme actuelle** et, pour la
  règle « 2 fois de suite », le nombre de réussites de suite.
- **Monter de forme** (par ex. de (a) à (b)) — décision Q24 : la note qui
  fait monter **n'allonge pas le délai**. Le dernier délai reste celui
  d'avant ; la date de la dernière interrogation devient celle de la
  montée ; la fiche revient **1 heure plus tard** sous sa nouvelle forme
  (ou à la connexion suivante). La note donnée à cette nouvelle forme est
  ensuite calculée normalement à partir de ce dernier délai.
  *Exemple* : le lundi, la fiche est notée « Je sais » en QCM et part pour
  5 jours (dernier délai : 5 jours). Le samedi, elle est juste du premier
  coup en QCM : elle passe en (b) et revient 1 heure plus tard, le dernier
  délai restant 5 jours. Si l'élève répond alors « Je sais » en (b) :
  - 1 heure plus tard : nouveau délai ≈ (5 − 0) + 0 × 2 = **5 jours** ;
  - le lendemain (prochaine connexion) : (5 − 1) + 1 × 2 = **6 jours**.

  Une fiche ne gagne donc pas de délai tant qu'elle n'a pas réussi sa
  nouvelle forme : pas besoin de délai maximal par forme.
- **Descendre de forme** (par ex. de (b) à (a)) : la note est calculée
  normalement ; la fiche revient deux fois dans la séance en cours, comme
  toute fiche ratée (§4.4), à sa forme inférieure. Pas d'interrogation
  « 1 heure plus tard » en plus.
- Le délai de **1 heure** sera réglable dans Darwin Admin.

#### Barre de progression

Depuis la v364 (31 déc. 2026), une case par élément à mémoriser de chaque
forme, de l'orange au violet (§4.6). Elle remplace la jauge à 4 couleurs
(une case par forme) décidée le 18 nov. 2026 (Q25).

#### Rédaction des fiches (à reporter au §5.7 une fois validé)

- (b) existe toujours et a du sens seul (règles actuelles).
- (c) développe la réponse : le « quoi » ou le « pourquoi » (souvent déjà
  dans le complément « en savoir plus » des fiches toutes prêtes) ;
  **3 ou 4 trous** (demande du 18 nov. 2026 ; jusqu'à 5 ou 6 si la fiche
  contient plus d'informations importantes, voir §5.7 règle 11) : le
  texte à trous « pré-mâche » au maximum ce qu'il faudra retrouver seul
  en (d).
- (d) reprend les éléments travaillés en (c), pour que l'élève sache ce
  qu'il doit retrouver ; **sa réponse reprend la phrase du texte à trous,
  complétée** (même ordre, mêmes mots), et sa question est tournée pour
  appeler cette phrase. Exemple : (c) « Le penseur chinois [Confucius]
  enseigne le respect [des ancêtres], de [l'ordre] et des [devoirs]. » →
  (d) « Qui est Confucius ? » → « Le penseur chinois qui enseigne le
  respect des ancêtres, de l'ordre et des devoirs. » Pour une
  correspondance, (d) est le sens le plus
  difficile (d'abord de l'anglais vers le français en (a)/(b), puis du
  français vers l'anglais en (d)).
- Toutes les formes restent dans le sujet de la boîte (§5.7, règle 8),
  et ne doivent pas se deviner (§5.7, règle 9 : pas d'indice, propositions
  de même forme et crédibles, articles dans les trous, pas de trous
  collés). Un article laissé devant le trou ne doit convenir qu'à toutes
  les propositions à la fois : « l'offensive du ___ » trahit « Chemin
  des Dames » face à « Marne » ou « Somme » ; on écrit « l'offensive
  ___ » avec « du Chemin des Dames / de la Marne / de la Somme… »
  (remarque du propriétaire, 22 nov. 2026). Une fausse réponse d'un trou
  n'est jamais la bonne réponse d'un autre trou du même texte (« services
  [marchands] … services [non marchands] » : « marchands » ne peut pas
  être une fausse réponse du second trou) ; et une fausse réponse ne dit
  pas « seulement » ou « uniquement » quand la bonne ne le dit pas
  (« gratuits seulement » sonne faux et trahit la bonne réponse) ; de même,
  une fausse réponse ne finit pas par « seul » ajouté pour la rendre fausse
  (« la Milice seule », dans le QCM comme dans un trou), sauf si « seul »
  fait partie du sens (« travailler seul », « le roi décide seul ») ou si
  la bonne réponse réunit plusieurs éléments (« la règle et le compas » /
  « le compas seul ») (28 nov. 2026). Seule
  exception : les boîtes de langue et de grammaire, où le petit exercice
  oppose justement deux formes (remarque du propriétaire, 24 nov. 2026).

#### Étapes envisagées (après validation)

1. ✅ **Fait (18 nov. 2026)** : règles et algorithme des formes, avec un
   test automatique par ligne du tableau ci-dessus (28 tests). Pas encore
   branchés dans l'appli : rien de visible ne change.
   ⚠ **À savoir pour l'étape 2** : une fois les règles branchées, les
   fiches QCM actuelles suivront aussi la règle de montée — un QCM juste du
   premier coup fera revenir la fiche 1 heure plus tard en question, sans
   allonger son délai (aujourd'hui, elle part pour 3 à 30 jours).
2. ✅ **Fait (v296, 18 nov. 2026)** : règles branchées dans l'appli et
   forme (d) posée sur le même écran que la question classique, avec la
   pastille « Approfondie » à côté de « Question ». Ce qui change :
   - un QCM juste du premier coup fait revenir la fiche 1 heure plus tard
     en question, sans allonger son délai (règle de montée) ; les délais
     affichés sous les boutons d'évaluation en tiennent compte (« 1 h ») ;
   - la question de confirmation « Tu es sûr ? » (note très différente de
     la précédente) n'apparaît plus quand la forme posée a changé depuis
     la dernière note ;
   - (jusqu'à la v297, une fiche ayant une forme (c) était posée en (b) :
     l'écran du texte à trous est arrivé en v298, étape 3) ;
   - les formes poussées suivent la fiche partout : partage avec une
     classe, publication dans la Librairie, import des boîtes toutes
     prêtes dans Darwin Admin, copie d'une boîte de la Librairie.
   **Contenu d'essai** : questions poussées dans 2 boîtes toutes prêtes de
   6e — « Histoire : Rome et la Chine des Han » (14 fiches sur 16) et
   « Histoire : les débuts du christianisme » (12 fiches sur 16). Les
   fiches dont la question poussée ferait doublon avec la question
   classique n'en ont pas. Pas de boîte d'anglais : celles de 6e posent
   déjà la question dans le sens le plus difficile (du français vers
   l'anglais).
   **Pas encore fait** : champs « question poussée » dans l'écran de
   création / modification d'une fiche (les formes existantes sont
   gardées quand on modifie une fiche) ; réglage du délai de 1 heure dans
   Darwin Admin (fixé à 1 heure en attendant).
3. ✅ **Fait (v298, 18 nov. 2026)** : écran du texte à trous (c), dans la
   même fiche que le QCM (pastille « Texte à trous ») :
   - les trous sont dans la phrase ; l'élève touche un trou (entouré en
     orange), choisit parmi ses 4 propositions affichées dessous, et
     l'appli passe d'elle-même au trou vide suivant ; il peut retoucher
     un trou pour changer sa réponse ;
   - dès que tous les trous sont remplis, l'appli **vérifie d'elle-même**
     (v299 : plus de bouton « Vérifier ») : les trous justes passent en
     vert et restent ; les faux se vident pour une **2e tentative**, la
     réponse fausse restant **barrée** dans le trou et dans ses
     propositions (où elle ne peut plus être choisie) ;
   - à la fin : « Tout est juste ! » (Je sais), « Tout est juste, au
     deuxième essai. » (Vague idée) ou « Raté… Les bonnes réponses sont en
     vert. » (Je ne sais pas : la réponse choisie est barrée, la bonne
     écrite à côté) ; note donnée par l'appli, comme pour le QCM ;
   - tout juste du premier coup et sans complément : la fiche passe toute
     seule à la suivante ; sinon bouton « Continuer ».
   **Contenu d'essai** (revu en v299) : 26 fiches à 4 formes, avec des
   textes à trous de 3 ou 4 trous et des questions poussées dont la
   réponse reprend la phrase du texte à trous — « Rome et la Chine des
   Han » (14 fiches sur 16) et « Les débuts du christianisme » (12 sur 16).
   **Consultation (v301)** : partout où l'on regarde les fiches d'une
   boîte (page d'une boîte depuis l'organisation, liste des fiches,
   boîte de la Librairie pour qui y a accès, « Messages de darwin »,
   relecture dans Darwin Admin), la fiche apparaît en entier : question et
   réponse, QCM, **texte à trous** (phrase complétée, mots cachés en
   couleur, réponses fausses de chaque trou) et **question poussée** avec
   sa réponse. L'aperçu d'une boîte de la Librairie sans abonnement reste
   limité à la question et à la moitié de la réponse. Dans Darwin Admin,
   la relecture d'une proposition permet aussi de corriger le texte à
   trous et la question poussée.
   **Présentation (v302, demande du 18 nov. 2026)** : dans la page d'une
   boîte, la liste « Fiches » et la Librairie, chaque fiche est dans son
   propre bloc ; à l'intérieur, une section par forme, séparées par un
   trait fin et titrées (« Question », « QCM — réponses fausses »,
   « Texte à trous », « Question poussée »). Depuis la v376 (remarque du
   propriétaire), **chaque fiche est toujours affichée en entier**, toutes
   ses formes ; le bouton filtre « toutes les formes » est retiré.
   **Saisie (v299 ; v300 : les blocs facultatifs — complément, réponses
   fausses, texte à trous, question poussée — sont pliés, et se déplient
   avec leur chevron ⌄ ; ceux d'une fiche modifiée qui sont remplis
   s'ouvrent d'office ; les exemples grisés des champs suivent tous la même
   fiche, « Capitale de l'Islande ? » → « Reykjavik »)** : l'écran de
   création / modification d'une fiche a deux nouveaux blocs facultatifs,
   chacun avec son aide :
   - « Texte à trous » : on écrit la phrase en mettant **entre crochets**
     les mots à cacher (« Le penseur chinois [Confucius] enseigne… ») ;
     sous la phrase apparaissent, au fil de la frappe, 3 cases de
     réponses fausses par trou (les réponses déjà tapées sont gardées si
     on retouche la phrase) ; le robot signale un crochet mal placé, un
     trou sans ses 3 réponses fausses ou des propositions en double ;
   - « Question poussée » : la question et sa réponse (les deux, ou
     aucune).
4. ✅ **Affichage de la progression fait (v297, 18 nov. 2026)** : jauge à
   une case par forme (§4.6). Reste : rédaction de (c) et (d) pour les
   boîtes toutes prêtes, lot par lot.

---

## 5. Boîtes, dossiers et organisation

### 5.1 Les types de boîtes

| Type | D'où elle vient | Picto | Fiches modifiables ? |
|---|---|---|---|
| **À moi** | Créée par l'utilisateur | Boîte avec un crayon | Oui |
| **De classe** | Partagée par un enseignant d'une classe rejointe | Pile de feuilles | Non (copie en lecture seule, mise à jour en direct quand l'enseignant la modifie) |
| **De la Librairie** | Prise dans la Librairie | Picto « partage » | Non (copie mise à jour depuis la Librairie). Une fiche erronée se **signale** à l'auteur. Un administrateur peut la corriger pour tous. |

Pictos des dossiers : dossier classique ; dossier de classe : deux
personnages.

### 5.2 Dans / hors de mes révisions

| | Dans mes révisions | Hors de mes révisions |
|---|---|---|
| L'algorithme s'applique | Oui | Non (progression gardée) |
| Proposée dans Réviser, Révisions prioritaires, Renforcer | Oui | Non |
| Visible dans l'organisation | Oui, picto « lecture » (triangle) **vert** : révision en cours | Oui, picto « pause » (deux barres) **orange** (v315) : révision en pause ; la boîte est grisée, sauf le picto (ou masquée avec le filtre « en cours de révision seulement ») |

```mermaid
stateDiagram-v2
    [*] --> Dans: créée depuis l'organisation
    [*] --> Hors: créée ailleurs, sans l'ajouter aux révisions
    Dans --> Hors: menu ⌄ « Mettre en pause la révision »
    Hors --> Dans: menu ⌄ « Continuer à réviser »
```

Cas particuliers :

- **Boîte de classe** : toujours dans mes révisions, pas de choix.
- **Boîte de la Librairie prise avec l'offre gratuite** : la retirer
  **libère** une place gratuite mais **efface sa progression** (la boîte
  disparaît).
- **Boîte de la Librairie** : la remettre dans mes révisions demande un
  accès à la Librairie (abonnement ou place gratuite).

### 5.3 L'organisation des boîtes (page « Organisation de mes boîtes de fiches »)

C'est la page centrale : **toutes** les boîtes de l'utilisateur y sont, à
leur place dans l'arborescence.

- **Boîtes des classes** (v319, demande du 23 déc. 2026) :
  - compte élève : les boîtes partagées par un enseignant sont **rangées
    avec ses autres boîtes**, selon la même règle (niveau, puis matière),
    avec un picto différent qui montre qu'elles viennent d'une classe
    (plus de dossier « Mes classes ») ;
  - compte enseignant : en tête, « Mes classes », les classes animées et
    leurs boîtes partagées, rangées automatiquement de la même façon
    (lecture seule ; toucher une boîte ouvre la boîte d'origine de
    l'enseignant).
- Puis les boîtes de l'utilisateur (à lui et prises dans la Librairie),
  **rangées automatiquement** (v311, demande du 21 déc. 2026) : on ne
  crée plus, ne renomme plus et ne déplace plus de dossier, c'est l'appli
  qui les fabrique d'après la classification de chaque boîte, dans ou
  hors de mes révisions :
  - un dossier par **niveau** (CP, CE1… 3ème, 2nde, 1ère, terminale…),
    dans l'ordre de la scolarité ;
  - dans chaque niveau, un sous-dossier par **matière** (par ordre
    alphabétique) ; au lycée et dans le supérieur aussi, seulement niveau
    puis matière (la spécialité n'apparaît pas) ;
  - **pas de dossier de niveau** s'il n'y en a qu'un (les matières
    s'affichent alors directement) ; **pas de sous-dossier de matière**
    s'il n'y a qu'une matière dans le niveau (les boîtes s'affichent alors
    directement) ;
  - les boîtes « autres » (hors école & études) vont dans un seul dossier
    **« Autres »**, après les niveaux (même règle : pas de dossier s'il
    est seul) ;
  - les boîtes sans classification complète vont dans **« À classer »**,
    toujours en dossier, en dernier ; on les classe depuis leur page ou
    leur menu, puis elles se rangent toutes seules ;
  - un dossier qui se retrouve vide ou seul disparaît de lui-même ; les
    boîtes sont rangées par ordre alphabétique.
- **En haut** (v264) : deux boutons ronds, « + Créer une boîte » et
  « Choisir une boîte dans la Librairie » (libellés de la v385 ; même
  effet que le bouton Librairie de l'accueil). Dessous, le
  champ **« Rechercher une boîte… »** (par nom, sans tenir compte des
  accents ; résultats en liste), puis la barre d'outils. Quand la liste
  défile, la recherche et la barre d'outils restent en haut ; les deux
  boutons ronds passent sous le bandeau.
- **Barre d'outils** : trois filtres
  **exclusifs** (un seul à la fois, aucun par défaut, enlevés à chaque
  retour sur la page ; re-toucher le filtre actif l'enlève) :
  - bouton « révision » (compte élève, v315), à **3 états** : chaque
    toucher passe à l'état suivant. Son picto montre côte à côte une pause
    et un triangle de lecture :
    1. toutes les boîtes (par défaut) : boîtes en pause **grisées** ;
       pause orange, lecture verte ;
    2. boîtes en cours de révision seulement : les boîtes en pause
       **disparaissent**, ainsi que les dossiers qui n'ont que des boîtes
       en pause ; pause grise, lecture verte ;
    3. boîtes en pause seulement, toujours grisées : les boîtes en cours
       disparaissent, ainsi que les dossiers sans boîte en pause ; pause
       orange, lecture grise ;
    à côté du bouton, un libellé dit l'état actuel (« Toutes mes boîtes »,
    « En cours de révision », « En pause ») ; l'ensemble est centré (v373) ;
  - « Afficher mes boîtes publiées » (compte enseignant, v275) ;
  - « Afficher mes boîtes non publiées » (compte enseignant, v275) ;
    ces deux-là grisent ce qui n'est pas concerné.
  Quand on active un filtre, le robot rappelle en une phrase ce qu'il
  montre (« Affichage de mes boîtes publiées dans la Librairie »…) (utile sur téléphone, sans texte au survol). Sa bulle reste
  affichée jusqu'à ce qu'on la ferme (croix ou toucher sur la bulle), même
  si l'on touche ailleurs (v272).
  Pour les deux derniers, les boîtes qui ne sont pas les miennes (classe,
  Librairie) sont toujours grisées ; un dossier reste normal s'il contient
  au moins une boîte concernée. Enfin, la **barre de progression** à
  droite de chaque ligne, toujours affichée, toutes alignées à droite
  (dossiers compris, v373 : plus de boutons « nombre de fiches / boîtes »
  ni « barre », plus de nombre affiché).
- **Menu ⌄ d'une ligne** :

| Action | Dossier (automatique ou de classe) | Boîte à moi | Boîte de la Librairie | Boîte de classe |
|---|---|---|---|---|
| Renommer | ❌ (pas de menu) | ✅ | ✅ | ❌ |
| Modifier la classification (la boîte change de dossier) | — | ✅ (tant qu'elle n'est pas publiée) | ❌ (classification de la Librairie) | ❌ |
| Mettre en pause la révision / Continuer à réviser (v313) | — | ✅ | ✅ | ❌ |
| Retirer de mon organisation (v312) | — | ✅ : la boîte et ses fiches sont supprimées (confirmation) | ✅ : la copie et sa progression sont effacées, elle reste dans la Librairie (une boîte gratuite libère sa place) | ❌ (gérée par l'enseignant) |

- **Toucher une boîte** ouvre sa page (§5.4). Toucher un dossier le
  déplie ou le replie.
- **Créer une boîte** : nom + classification **obligatoire** (catégorie →
  … → matière ; pour « autres », la catégorie suffit). Plus de choix du
  dossier : elle se range toute seule et entre dans mes révisions (compte
  élève). Une boîte prise dans la Librairie se range de même d'après la
  classification de la Librairie.
- Dans l'agenda et la sélection manuelle, on peut toujours choisir un
  dossier : ce sont ces dossiers automatiques (ex. « 3ème › Mathématiques »).
  Les anciens dossiers créés à la main ont été supprimés (v311, appli pas
  encore ouverte au public).

### 5.4 La page d'une boîte

**Boîte à moi** :

1. Titre : picto + nom de la boîte.
2. Bouton rond « + Ajouter une fiche ».
3. **Ma progression** (jauge) + bouton « Réviser » si la boîte est dans
   mes révisions.
4. **Pour aller plus loin** : lien vers un contenu externe (vidéo,
   cours…) + « Ajouter un lien » / « Modifier ».
5. Bloc **Librairie** (placé avant le bloc Fiches depuis la v320) : « Publiée » / « Non publiée », puis la
   classification ou « Classification à définir ». Un seul bouton :
   **Classifier** → **Publier dans la Librairie** → **Voir dans la
   Librairie**. En compte élève (v275), le bloc s'appelle
   **« Classification »** : ni « Publiée / Non publiée », ni « Publier »
   (seulement « Classifier »), sauf pour une boîte déjà publiée
   autrefois (« Voir dans la Librairie »). Tant que la boîte n'est pas publiée, un lien
   **« Modifier »** à côté de la classification permet de la changer
   (une fois publiée, c'est la classification de la publication qui
   compte). L'administrateur (darwin) a un lien
   **« Retirer de la Librairie »** sous une boîte publiée (v320) : la
   boîte reste chez lui avec ses fiches, et le bouton « Classifier »
   revient pour la classer puis la publier de nouveau. Publier exige
   toujours une classification complète.
6. Bloc **Fiches** (replié : nombre de fiches ; déplié : recherche par
   mot-clé, filtre des fiches signalées 🚩, liste des fiches avec leur
   menu ⌄ : éditer, déplacer, supprimer).
7. Bouton « Supprimer la boîte » (définitif, avec ses fiches).

**Boîte de classe ou de la Librairie** : titre + picto, Ma progression
(+ Réviser), Pour aller plus loin (s'il y a un lien), bloc Fiches.

### 5.5 Mes créations (supprimée en v254)

Cette page n'existe plus : tout ce qu'elle faisait se fait depuis
l'organisation (créer une boîte, la retrouver, filtre Publiées / Non
publiées) et la page de la boîte (publication, classification,
suppression). Abandonné avec elle : la recherche de ses boîtes par
classification et par tags (voir §8, Q5).

### 5.6 Les fiches

- **Créer** : depuis une boîte (« + Ajouter une fiche ») — la fiche va
  dans cette boîte — ou depuis l'accueil, en choisissant la boîte.
- Après « Ajouter à la boîte », on reste sur la page pour enchaîner.
- **Éditer / déplacer / supprimer** : menu ⌄ de la fiche. Impossible pour
  une fiche de classe ou de la Librairie.
- **Signaler** (drapeau 🚩) : sur une fiche à moi, la marque « à
  corriger » ; sur une fiche de classe ou de la Librairie, ouvre un
  message à son auteur (voir §6.5).

### 5.7 Règles d'écriture des fiches

Ces règles valent pour **toutes** les fiches : celles des utilisateurs,
les boîtes toutes prêtes de darwin, et celles que Claude rédige.

1. **Fiche QCM : la question doit avoir du sens sans les propositions.**
   Une fiche QCM est d'abord posée avec ses 4 propositions, puis aussi en
   mode normal, **sans** elles. On n'écrit donc jamais « Laquelle de ces
   propositions est correcte ? », « Parmi les réponses suivantes… »,
   « Quel est l'intrus ? » (sans la liste), « Coche la bonne réponse »…
   - ❌ « Laquelle de ces villes est la capitale de l'Australie ? »
   - ✅ « Quelle est la capitale de l'Australie ? »
   - ✅ Accepté : les choix sont écrits **dans la question** elle-même
     (« Quel est l'intrus : pomme, poire, chou, kiwi ? »).
2. **Une seule question par fiche.** « Où ? » = une fiche, « Quand ? » = une
   autre fiche ; jamais « Où et quand… ? ». Une fiche qui pose plusieurs
   questions est découpée en plusieurs fiches.
3. **Questions courtes, réponses courtes.** Les précisions vont dans
   « En savoir plus » (texte court sous la réponse).
4. **Toutes les fiches des boîtes toutes prêtes sont en QCM** : 3 réponses
   fausses plausibles, de même forme que la bonne réponse, et jamais
   justes elles aussi.
5. **Liens « Pour aller plus loin »** : on ne crée pas de contenu, on
   pointe vers un contenu existant, pertinent et pédagogique (vidéo,
   animation…).
   - **Boîte** : toujours un lien, vers un contenu plus long qui traite
     tout le sujet (ex. : une vidéo de cours complète).
   - **Fiche** : seulement si c'est utile, et jamais un contenu trop long
     (vidéo) ou trop dense (page de type Wikipédia).
   - **Le titre de la vidéo ou de la page doit correspondre au sujet de
     la fiche** (13 nov. 2026) : une vidéo sur tout le chapitre ne va pas
     sur une fiche qui porte sur une notion précise (ex. : une vidéo
     « guerre d'anéantissement » sur la fiche « Qu'est-ce que la
     Shoah ? »). Sans vidéo qui convienne, la fiche n'a pas de lien.
   - **Liens Wikipédia déjà posés** (décision Q21, 13 nov. 2026) : à
     chaque relecture d'une boîte, un lien Wikipédia est remplacé par une
     courte vidéo de cours sur le sujet précis de la fiche quand elle
     existe ; sinon, le lien est retiré.
   - **Extraits de vidéo** (v295) : le lien d'une fiche peut ne montrer
     qu'un passage d'une vidéo (début et fin, par exemple de 1 min 35 à
     2 min 50) ; l'appli l'annonce « Extrait vidéo (1:35 → 2:50) » et la
     vidéo s'arrête à la fin du passage. Le passage est choisi d'après la
     transcription de la vidéo, pour qu'il explique bien la réponse.
   - **Vérification par la transcription** (15 nov. 2026) : le texte dit
     dans chaque vidéo (sous-titres) est récupéré avec un outil lancé sur
     l'ordinateur du propriétaire (YouTube bloque les serveurs), gardé dans
     le dépôt privé, puis comparé aux fiches de la boîte : vidéo qui couvre
     la boîte, qui n'en couvre qu'une partie, ou hors sujet (à remplacer).
   - **Lien d'une boîte** (v292) : toujours une vidéo de cours (plus de
     page Wikipédia) ; 109 liens de boîte remplacés le 14 nov. 2026, 5
     retirés faute de vidéo de cours adaptée.
   - **Avis sur les chaînes YouTube** (v310, demande du propriétaire) :
     dans Darwin Admin (Librairie → onglet « Chaînes YouTube »), la liste
     des chaînes dont viennent les vidéos des boîtes publiées, refaite à
     chaque ouverture (une chaîne nouvelle y apparaît toute seule, « À
     vérifier »). Pour chaque chaîne : un avis (À vérifier, Utilisable, À
     remplacer, Bannie) et un commentaire libre. En ouvrant une chaîne, on
     voit ses vidéos (lien vers YouTube ou lecteur dans la page) et les
     boîtes et fiches qui les utilisent ; les vidéos supprimées ou privées
     sont rangées à part. Claude lit ces avis avant de choisir une vidéo :
     jamais une chaîne « Bannie » (ses vidéos sont à remplacer), pas de
     nouvelle vidéo d'une chaîne « À remplacer », et il tient compte du
     commentaire.
6. **Découpage des boîtes toutes prêtes** (décidé le 13 nov. 2026, en
   essai sur la Seconde Guerre mondiale en 3e) : au collège et au lycée,
   un chapitre du programme est découpé en **sous-thèmes de 15 à 20
   fiches**, une boîte par sous-thème (ce qu'un contrôle évalue
   d'habitude), plus une boîte « l'essentiel » qui résume le chapitre
   (utile avant un examen). Au primaire, une boîte par notion, comme
   aujourd'hui. Les sous-thèmes sont prévus dans la page « Le programme »
   (§7.6), sous le chapitre concerné. Les chapitres suivent le programme
   officiel ; les boîtes de révision qui couvrent plusieurs chapitres
   (dates clés, notions, méthode, épreuves) sont rangées dans un chapitre
   « Révisions du brevet » (ou du bac ; « Révisions de l'année » dans
   les autres classes) à la fin de chaque matière. Programme de 3e
   défini ainsi le 13 nov. 2026 (français, maths, histoire, géographie,
   EMC, SVT, physique, chimie), puis la 4e (français, maths, histoire,
   géographie, SVT, physique), la 5e (français, maths, histoire,
   géographie, SVT), la 6e (français, maths, sciences, histoire,
   géographie) et le lycée (Seconde, Première, Terminale : français,
   maths, histoire, géographie, SVT, physique, chimie, et SES en
   Terminale). Au lycée, les boîtes d'exercices types (« … en
   exercices ») sont des sous-thèmes du chapitre qu'elles entraînent ;
   les boîtes des séries technologiques gardent leur propre chapitre.
7. **Contrôles automatiques** de la règle 1 (v289 : ils repèrent aussi
   « Laquelle n'est pas… ? », « Lequel est un… ? », « parmi ceux-ci »,
   « Quelle phrase est correcte ? », « Quelle forme convient ? », « la
   bonne orthographe », « le bon accord » ; v290 : « Quelle est la forme
   négative correcte ? », « Quelle est la traduction juste ? », « Quelle
   phrase est correctement écrite ? ») :
   - **dans l'appli**, en enregistrant une fiche QCM dont la question
     renvoie à des propositions, le robot prévient et propose de
     reformuler (on peut garder quand même) ; un rappel est écrit sous
     les cases des réponses fausses ;
   - **dans Darwin Admin** (Librairie → onglet « Questions QCM ») : liste
     des questions à revoir dans toute la Librairie en ligne et dans le
     fichier des boîtes toutes prêtes.
8. **Une fiche porte sur le savoir de sa boîte, pas sur l'organisation
   de l'école** (décidé le 14 nov. 2026, après une fiche « Combien d'axes
   compte le programme de langues du cycle terminal ? » trouvée dans une
   boîte d'anglais). Pas de question sur le nombre d'axes, de thèmes ou de
   notions d'un programme, sur ce qui « fait partie du programme », ni sur
   le déroulement d'une épreuve (brevet, bac) : l'élève révise des
   connaissances, pas le texte officiel. Seules les boîtes de méthode
   (« Méthode… », « Réussir l'épreuve… », « Révisions du… ») peuvent parler
   des épreuves. Contrôle automatique pour les boîtes toutes prêtes à
   chaque lot ; à la relecture, vérifier aussi qu'aucune fiche ne sort du
   sujet annoncé par le titre de la boîte.
   - **Fiches de méthode d'exercice** (16 nov. 2026, après une fiche
     « Quelle est la 2e étape d'une introduction de dissertation ? »
     trouvée dans la boîte « Philosophie — Définir les 17 notions ») : une
     question sur la façon de faire un exercice (dissertation, commentaire,
     explication de texte, étude de documents, introduction, problématique,
     plan, conclusion d'une copie…) ne va que dans une boîte de méthode,
     jamais dans une boîte de connaissances. Le même contrôle automatique
     la signale.
9. **Le QCM ne doit pas se deviner** (relecture du propriétaire, 18 nov.
   2026, sur les 2 boîtes d'essai de 6e) :
   - **pas d'indice dans la question** : la question ne contient pas un
     mot de la bonne réponse qu'on ne retrouve dans aucune réponse fausse
     (« Quelle grande muraille… ? » → « La Grande Muraille » ; « Comment
     les Romains appellent-ils les Chinois, d'après la soie ? » → « Les
     Sères ») ;
   - **la bonne réponse n'est pas plus détaillée que les fausses** : les
     4 propositions ont la même longueur et la même forme ; **la réponse
     tient sur une seule ligne** (27 déc. 2026, Q29 : plus de 2e ligne,
     à tous les niveaux) ; ce qu'il y a de plus à savoir va dans le texte
     à trous et la question poussée, ou dans le complément (« Pour aller
     plus loin ») ; une bonne réponse un peu plus longue est permise de
     temps en temps, jamais systématiquement ;
   - **même forme pour une date** (27 déc. 2026, Q29) : si la bonne
     réponse contient une date, toutes les fausses en contiennent une,
     écrite de la même façon (« Waterloo, le 18 juin 1815 » contre
     « Austerlitz, le 2 décembre 1805 », jamais « Austerlitz, 1805 ») ;
   - **des réponses fausses crédibles** pour le niveau : de la même
     époque, du même domaine, du même type que la bonne (pas « le mur
     des Lamentations » pour une muraille chinoise, ni « l'Amérique » pour
     la Méditerranée antique) ;
   - **la question ne propose pas d'alternative tirée des propositions**
     (remarque du propriétaire, 21 nov. 2026) : pas de « for ou since ? »,
     « bien ou service ? », « Vrai ou faux ? » face à 4 propositions, sinon
     l'élève élimine les autres sans réfléchir. On demande directement
     (« Complète : « I have lived here … 2016. » », « Dans quelle
     catégorie l'économie classe-t-elle une coupe de cheveux ? ») ; pour
     comparer des nombres, la question peut citer **les 4** propositions.
     Quand la réponse ne peut être que oui ou non, les 4 propositions ont
     la même forme (« Non, pas toujours » face à « Oui, toujours »…),
     jamais un « Vrai » ou « Faux » seul face à des réponses détaillées.
     Ce défaut ne s'accepte pas : il faut reformuler. Le 21 nov. 2026,
     les 309 fiches concernées de la Librairie ont été reformulées.
   **Texte à trous** : les mots qui dépendent du nom caché (articles
   « le, la, l', un, une, du, au, des… ») vont **dans le trou**, avec la
   même forme dans les 4 propositions, sinon l'accord élimine d'office des
   propositions (« l'___ » face à « serviteur ») ; jamais deux trous
   collés, et assez de mots visibles pour comprendre la phrase.
   Contrôle : les « alertes de qualité » de l'outil des boîtes toutes prêtes
   (indice, réponse trop détaillée, article qui trahit, trous collés) ;
   une alerte est à relire, ce n'est pas toujours une erreur : une
   alerte relue et gardée (le mot commun fait partie de la notion, comme
   « complément circonstanciel de cause ») est notée « acceptée » et ne
   revient plus. Au 18 nov. 2026, sur toute la Librairie : 838 alertes
   « indice » et 2 128 « réponse plus détaillée » ; **collège traité** le
   même jour (6e : 304 fiches corrigées, 8 alertes acceptées ; 5e : 465
   et 9 ; 4e : 381 et 13 ; 3e : 375 et 69) ; **lycée traité** le même jour (2nde : 113
   fiches corrigées, 34 alertes acceptées ; 1ère : 191 et 59 ; terminale :
   346 et 82) ; **primaire traité** le même jour (427 fiches
   corrigées, 191 alertes acceptées, surtout des questions de lecture où
   la réponse est dans le texte, ce qui est le but de l'exercice) :
   **plus aucune alerte dans toute la Librairie**. À vérifier pour
   chaque nouvelle boîte.
10. **Ne pas plagier les vidéos** (demande du propriétaire, 18 nov.
   2026). La transcription d'une vidéo YouTube sert seulement à vérifier
   que la vidéo correspond aux fiches et à trouver le bon passage. Les
   fiches, les textes à trous et les questions poussées sont écrits avec
   nos propres mots, à partir du programme : on ne recopie ni ne
   reformule de près les phrases, les exemples ou le plan d'une vidéo
   (les faits eux-mêmes ne sont pas protégés, leur formulation l'est).
   Aucune transcription n'est mise dans l'appli ni dans le dépôt public.
   Un « extrait » n'est qu'un lien vers la vidéo sur YouTube avec un
   début et une fin : la vidéo est lue chez YouTube, dans son lecteur,
   avec le nom de sa chaîne. Une vidéo dont la chaîne interdit
   l'intégration n'est pas utilisée.
11. **Les quatre formes d'une fiche** (remarques du propriétaire sur le
   lot d'essai, 19 nov. 2026). Exemple de référence : la fiche sur
   « Paris et le désert français ».
   - **(b) question** : la réponse est **courte** (les précisions vont
     dans le complément). En question ouverte, elle n'a **qu'une seule
     bonne réponse possible** : pas de « Quel territoire est une
     collectivité d'outre-mer ? » (il y en a plusieurs), mais « Quel
     type de territoire sont la Polynésie française, Wallis-et-Futuna… ? ».
   - **(a) QCM** : les fausses réponses ont **la même forme** que la
     bonne : si la bonne est une liste (« L'État, les collectivités,
     l'UE… »), les fausses le sont aussi ; pas de mot qui ne se trouve
     que dans les fausses (« seulement », « uniquement », « toujours »,
     « jamais ») : l'élève retiendrait la forme et non la réponse. Elles
     restent **crédibles et du même domaine** (« vers la province »,
     « vers l'ouest » plutôt que « sous la mer », « vers l'Afrique »).
   - **(c) texte à trous** :
     - **un trou pour chaque information importante** : noms, dates,
       titres d'œuvres, notions (ex. : « En [1947], dans [Paris et le
       désert français], [Jean-François Gravier] dénonce un pays où
       [Paris] concentre… ») ; pas de trou sur un mot sans intérêt
       (« ensemble ») quand une information est à côté (« services ») ;
     - **tant qu'une information est à apprendre, elle est un trou**
       (remarque du propriétaire, 24 nov. 2026, « apologue ») : hors des
       trous ne restent que ce que la question (d) donne déjà et les mots
       qui relient. Pas « Un apologue est un court récit qui illustre
       [une leçon morale] ; la fable et [le conte philosophique]… », mais
       « Un apologue est un [court récit] qui illustre [une leçon
       morale] ; [la fable] et [le conte philosophique] en sont deux
       exemples » (contrôle automatique : un mot de la fiche écrit en
       clair et absent de la question (d) est signalé, à relire) ;
     - **la réponse apprise en (a) et (b) revient en trou** (remarques du
       propriétaire, 25 nov. 2026) : le texte à trous consolide ce qui a
       déjà été appris tout en apprenant du nouveau. Pas « Ambroise
       Croizat, ministre [communiste]… », mais « [Ambroise Croizat],
       ministre [communiste]… » ; pas « C'est la république [allemande]… »,
       mais « La république de [Weimar] est… ». La question (d) ne doit
       alors plus donner cette réponse. Exception : les fiches où (c) est
       un exercice d'application (calcul avec d'autres nombres, phrase à
       transformer) (contrôle automatique « réponse hors trous ») ;
     - **règles du 25 nov. 2026 (soir)** : tous les éléments d'une même
       énumération sont des trous, ou aucun (« [rectiligne], [circulaire]
       ou [curviligne] ») ; une énumération longue et simple tient dans un
       seul trou (« [lettres, chiffres et symboles] ») ; on met en trou tout
       le groupe nominal, pas son complément seul (« [les dangers du
       présent] », pas « les dangers [du présent] ») ; un calcul dit ce
       qu'il calcule (« Sur la Lune, le poids d'une personne de 60 kg est
       P = [m × g] = … ») et explique ses conversions (« pour convertir en
       km/h, on [multiplie par 3,6] ») ; tout terme de fond est un trou ;
     - **règles du 25 nov. 2026 (nuit, remarques « Cuba »)** : le texte
       à trous rappelle le contexte de la question (a) (« En [1959], à
       Cuba, … ») ; les dates sont des trous (la date complète pour un
       événement très connu, sinon l'année), sauf si la question (d) les
       donne déjà ; un nom propre ou un terme ne se coupe pas
       (« [la baie des Cochons] », « [la bataille de la Marne] ») ;
     - quand la bonne réponse d'un trou réunit deux éléments (« [les
       activités et les habitants] »), les fausses réponses ont la même
       forme (« [les touristes et les agriculteurs] ») (27 nov. 2026) ;
     - en langue, le texte à trous **reprend la phrase ou la tournure de
       la question (a)** et la prolonge (« She [plays] tennis every Sunday,
       but today she [is resting] »), et (d) en est la traduction ;
     - le texte **se suffit à lui-même** : il rappelle de quoi il parle
       (« Les acteurs de l'aménagement du territoire sont… »). Au stade
       (c), l'élève n'a **pas encore vu la question (d)** : le texte ne
       commence jamais par « Ce vers… », « Il… », « Elle… », « On les… »
       qui renverraient à elle. Il cite le vers étudié (« « C'est un trou
       de verdure où chante une rivière » compte [12] syllabes… »), donne
       l'équation à résoudre (« Pour résoudre 3x − 5 = 7, on… ») ou la
       phrase de départ d'une transformation (« Il dit : « Je viendrai. »
       → Il dit [qu'il viendra] ») (remarque du propriétaire, 22 nov.
       2026 ; contrôle automatique, seules les phrases d'exercice
       complètes — « Il peut venir… » — s'acceptent). Même chose **au
       milieu du texte** (2e remarque, 22 nov. 2026) : pas de « s'y
       affrontent » quand le lieu (Verdun) n'est nommé que dans la
       question (d), pas de « cette Déclaration », « ces espaces »,
       « C'est [un aparté] » sans dire de quoi on parle ;
     - les fausses réponses ne **contredisent** pas le reste de la phrase
       (pas « séparément » dans « les communes se regroupent pour gérer
       ___ ») ;
   - **(d) question poussée** :
     - sa **réponse est le texte à trous complété**, presque mot pour mot ;
     - sa **question est vraiment différente** de la question (b) : elle
       demande toutes les informations du texte à trous ;
     - elle **ne donne pas** les réponses des trous ; si une information
       doit servir de point d'appui (on ne peut pas tout demander), on
       n'en sacrifie qu'**une seule** (ex. : « Qui est l'auteur de
       « Paris et le désert français », que dénonce-t-il et en quelle
       année ? ») ;
     - elle **guide l'élève** en annonçant ce qui est attendu (« Que sont
       les DROM, quels sont-ils et quel statut ont-ils ? »).
   Compléments (2e remarques du propriétaire, 19 nov. 2026, boîte de
   chimie) :
   - **(d) demande plus que (b)** : sa réponse ne redit pas la réponse de
     (b) ; elle ajoute des informations. La question (d) **annonce tout
     ce qu'il faut dire** (si la réponse parle de l'ion fer II, la
     question le demande) et **ne donne pas le plus difficile** : pour
     les anions, c'est le nom « anion » et le signe qu'il faut retrouver,
     pas les recevoir.
   - **Pas de nom qui « tombe du ciel »** : un nom propre (« Mendeleïev »)
     apparaît d'abord dans la question (b), puis devient un trou en (c) ;
     il ne surgit pas dans la question (d).
   - **Le complément explique les fausses réponses** du QCM quand c'est
     possible (« CO : monoxyde de carbone ; C₂O n'existe pas »), plutôt
     qu'une information sans lien. Un exemple est toujours annoncé par
     « Exemple : », pour éviter les confusions (« Exemple : Na⁺ »).
     Il ne **répète jamais** la réponse ni un morceau de la réponse (pas
     de « • Le Royaume-Uni • La Russie » sous « La France, le
     Royaume-Uni et la Russie ») : c'est inutile et ça sème le doute.
     Sans vraie explication à ajouter, pas de complément (remarque du
     propriétaire, 22 nov. 2026 ; contrôle automatique).
   - **Le contexte ne trahit pas la réponse** : dans un texte à trous, les
     mots autour d'un trou ne doivent pas permettre d'éliminer les
     fausses réponses (pas « ions ___ positifs » quand les fausses sont
     négatives) ; les notions clés sont des trous (« électrons »).
   - **Fausses réponses réalistes et dans le cadre de la question** : si
     la question oppose deux choix (« gagné ou perdu des électrons ? »),
     les fausses réponses ne parlent pas d'autre chose (protons,
     neutrons) ; mieux, la question n'est pas formulée en alternative.
   - **Rester dans l'essentiel du programme** : pas d'information
     anecdotique à apprendre (l'origine latine des symboles Na ou Fe).
   - **Extraits vidéo calés sur les phrases** : ils commencent un peu
     avant la phrase utile et se terminent après la fin de l'explication
     (l'outil cale les bornes sur le découpage de la transcription).
   Boîtes de langue (3es remarques du propriétaire, 21 nov. 2026, boîte
   d'anglais sur les temps) :
   - **(b) dit ce qu'il faut employer** : « Complète avec le verbe play :
     « She … tennis every Sunday. » » → plays ; sans le verbe, l'élève ne
     peut pas deviner la phrase attendue.
   - **La bonne réponse du QCM n'a pas de précision en plus** (pas
     « She plays (present simple) » face à des fausses réponses nues).
   - **(c) est un petit exercice qui se suffit à lui-même**, comme en
     classe, le verbe à employer entre parenthèses ; il ne répond pas à
     une question (d) que l'élève n'a pas encore vue.
   - **(c) a au moins deux trous où deux temps s'opposent** (« Every
     Sunday, my father ___ (go) to the market, but today he is ill: right
     now, he ___ (sleep). ») : avec un seul trou, (c) poserait la même
     question que le QCM. Pas de trou sur le petit mot qui indique le
     temps (« every day », « yesterday ») : plusieurs combinaisons
     pourraient rester justes.
   - **(d) n'est pas théorique** : c'est la traduction de la phrase du
     texte à trous, sans aide (« Traduis en anglais : « Tous les
     dimanches, mon père va au marché… » »).
   - **Le complément reste sur le sujet de la fiche** : sur la forme
     négative, ne pas donner un exemple de question.
   - **Rester au niveau de la classe** et dans ce que le programme
     demande (au collège : phrases courtes de la vie courante).
   - Vidéos : éviter la chaîne Englishhello.
   - L'ordre des formes reste (a), (b), (c), (d) (décision du 21 nov.
     2026 ; l'ordre (a), (c), (b) a été envisagé puis écarté pour
     l'instant).
   Vérification : l'outil de vérification des boîtes signale une question poussée trop proche de
   la question, une réponse poussée trop éloignée du texte à trous, une
   question poussée qui donne une réponse des trous, une réponse poussée
   presque identique à la question et à la réponse (b), un nom propre
   absent du reste de la boîte dans une question poussée, et des fausses
   réponses du QCM qui partagent un mot restrictif. Dans une boîte de langue,
   le verbe entre parenthèses d'un texte à trous et le premier mot d'une
   phrase citée à traduire ne déclenchent pas d'alerte.
   Depuis le 19 nov. 2026, ces contrôles de qualité sont lancés **tout
   seuls à chaque enregistrement de boîtes** : s'il reste une alerte,
   l'outil le signale clairement ; chaque alerte doit être corrigée, ou
   acceptée après relecture quand ce n'est pas une erreur.
   Le 19 nov. 2026, toute la Librairie a été remise à zéro alerte avec
   ces nouveaux contrôles : 26 QCM dont les fausses réponses n'avaient pas
   la même forme que la bonne, et les formes (c)/(d) des deux boîtes
   d'essai de 6e (débuts du christianisme, Rome et la Chine des Han),
   réécrites selon la règle 11.
   - **Pas d'application numérique dans les formes (c) et (d)**
     (remarques du 22 déc. 2026, boîte « Le second degré ») : le texte à
     trous énonce la règle ou la formule en entier, sans renvoyer à un
     exemple chiffré de la question (d) (« soit ici Δ = … »), qu'on ne
     voit pas au moment de répondre. La question (d) demande toujours
     **plus** que la question (b) : la règle et ce qui va avec (condition,
     sens, conséquence, unité). Le contrôle automatique signale les textes
     à trous qui renvoient à un exemple invisible.
   - **Le cas général plutôt qu'une valeur, et des formes liées**
     (remarques du 25 déc. 2026, boîte « Nombre dérivé et tangente ») : en
     maths, quand une question demande la valeur d'un résultat général en
     un point (f'(3), tangente au point d'abscisse 3), elle demande plutôt
     le résultat général (f'(x), tangente au point d'abscisse a). La
     question donne aussi son contexte (que sont h, A, M ?). Les formes (c)
     et (d) prolongent la question simple de la même fiche, au lieu de
     passer à une autre notion.
12. **Une question, une seule bonne réponse** (remarques du propriétaire
   du 20 déc. 2026). Posée **sans ses propositions** (forme (b)), une
   question ne doit attendre qu'**une** réponse : sinon l'élève donne une
   réponse juste, voit qu'on en attendait une autre et ne sait plus s'il a
   bon.
   - ❌ « Qu'est-ce qui fait évoluer les objets techniques ? → De nouveaux
     matériaux » (l'énergie, la science, les besoins aussi).
   - ✅ « Quels sont les quatre grands facteurs qui font évoluer les objets
     techniques ? → Les matériaux, l'énergie, la science et les besoins. »
   - ❌ « Quel choix de conception relève de l'éco-conception ? → Des pièces
     démontables » ; ✅ « Pourquoi des pièces démontables et réparables
     relèvent-elles de l'éco-conception ? → Elles allongent la durée de vie
     de l'objet. »
   - Pour resserrer une question : ajouter le détail qui ne laisse qu'une
     réponse (« Quel objet accroché au mur sert à lire l'heure pour toute
     la classe ? »), demander la liste entière (« Quels sont les quatre… »),
     ou retourner la question (« Quelle relation logique exprime
     « puisque » ? » au lieu de « Quel connecteur exprime la cause ? »).
   - Les autres bonnes réponses vont dans le complément (« Autres… »).
   - Restent permises les questions qui disent elles-mêmes qu'on attend un
     exemple parmi d'autres (« Donne un exemple… », « Cite un synonyme… »),
     et les traductions, où plusieurs tournures sont justes.
   - **Méthode** : relire chaque question en imaginant qu'on n'a pas les
     propositions et se demander « un élève qui connaît bien le cours
     pourrait-il répondre autre chose de juste ? ». Le contrôle automatique
     signale les questions dont le complément cite d'autres bonnes réponses
     (« Aussi : … », « Ou … ») ; une alerte relue qui n'est pas un défaut
     s'accepte à part.
   Le 21 déc. 2026, toute la Librairie a été relue sous cet angle :
   1 146 questions repérées, 89 reformulées.
13. **Termes importants de l'effet de mémorisation** (remarques du
   propriétaire du 24 déc. 2026, revues le 27 déc. 2026, Q29 ; voir
   §4.4). Ce sont les mots que le cerveau doit relier à la réponse.
   - **Un terme du chapitre reste entier** : « États généraux »,
     « serment du Jeu de paume », « députés du tiers état », « traité de
     Versailles ». S'il est très long, on peut le couper en deux, mais tout
     est en surbrillance (« Déclaration des droits de l'homme » et « et du
     citoyen »). Les autres mots se mettent séparément.
   - **Une date entière**, avec ce qui l'évoque (« nuit du 4 août 1789 »).
   - **Le mot sur lequel porte la question est toujours en surbrillance**
     (« Constitution », « esclavage », « gouvernement »), ainsi que les
     mots comme « régime », « événement », « fin », et les sujets, notions
     et noms propres qui situent la réponse.
   - **Les verbes, rarement** : ils apportent peu (« instaure »,
     « adoptée »), sans que ce soit une règle absolue (« abolit »,
     « exécuté » peuvent compter).
   - **Il reste des mots estompés** : jamais presque toute la question.
   - **Pas de mot déjà dans la réponse** (« traité » quand la réponse est
     « le traité de Trianon »).
   - **Pas de termes pour une question de calcul ou de conversion.**
   - **Terme nié** (remarque du propriétaire, 28 déc. 2026, v343) : un
     terme sous une négation (« à ne pas confondre avec un **registre** »,
     « n'a pas de **patrimoine distinct** ») s'écrit avec un « ! » devant
     dans les termes importants : pendant sa mise en avant, il redevient
     net, puis **un trait le barre de gauche à droite** (v361, demande du
     propriétaire du 31 déc. 2026 ; sa mise en avant dure un peu plus
     longtemps) ; il reste barré jusqu'à la fin de l'effet, puis le trait
     s'estompe doucement et le terme redevient normal (v362). Même chose pour
     un **terme opposé à la notion** (remarque du 31 déc. 2026, « doute
     sceptique ») : « en quoi le doute cartésien diffère-t-il du **doute
     sceptique** », « contrairement au **plaisir** », « et non à son
     **incipit** », « se distingue de l'**opinion** » (contrôle automatique).
     On ne met pas « ne pas confondre
     avec » en avant (trop d'éléments). Dans les listes de fiches (page
     d'une boîte, Librairie), un terme nié est barré en permanence, pour
     qu'on le repère en relisant (v359, 30 déc. 2026).
   - **Ce sur quoi porte la question est en surbrillance** (remarques du
     30 déc. 2026) : « Combien d'**habitants** ? », « Que reproduit un
     **algorithme** d'apprentissage ? » ; deux notions d'égale importance
     le sont toutes les deux (« l'**humain** et le **chimpanzé** »).
     Remarques du 31 déc. 2026 (« à généraliser ») : le **thème de la
     question** est toujours en surbrillance (« la **vérité** », « l'**homme**
     est la mesure… »), ainsi que les mots qui lui donnent son sens (« qu'est-ce
     qui **manque** à l'opinion », « quand une **idée** est-elle **vraie** »),
     sauf s'ils sont déjà dans la réponse. Un terme mis en **opposition** est
     barré (« distingue le mensonge de l'**erreur** »).
   - **Tout ce qui est utile à apprendre va en trou** (remarque du 31 déc.
     2026, « à généraliser ») : auteur, œuvre, doctrine (« Dans [les
     Méditations], [Descartes] imagine [le malin génie] : un être
     tout-puissant et trompeur… »), à condition qu'il reste assez de mots en
     clair pour retrouver les réponses. **En philosophie, pas de date à
     apprendre** (remarque du 31 déc. 2026).
   - **Exercice de langue sans propositions** (remarque du 1er janv. 2027) :
     un trou posé sans propositions porte le mot en français entre
     parenthèses comme indication (« She ___ (choisir) the blue dress ») ; une
     réponse de langue n'est pas traduite entre parenthèses dans le QCM (elle
     se devinait : « Yellow (jaune) »).
   - **Pas de classe dans les questions** (remarque du 28 déc. 2026) : jamais
     « Terminale : » ni « en terminale » dans une question : la réponse ne
     dépend pas de la classe, et une notion d'une autre classe va dans la
     boîte de cette classe.
   - **Groupe nominal entier** (remarques du 28 déc. 2026, suites) : le
     terme sur lequel porte la question reste entier (« suite arithmétique »,
     pas « arithmétique » seul) ; si la réponse répète ce mot, reformuler la
     réponse plutôt que couper le terme.
   - Le contrôle automatique signale un terme nié sans « ! », un terme de plus de 6 mots, un mot
     déjà dans la réponse, des termes qui couvrent presque toute la
     question et une question de calcul avec des termes. Ces alertes ne
     s'acceptent pas : on corrige les termes.
14. **Six réponses fausses** (v324, 24 déc. 2026). Un QCM peut avoir
   jusqu'à 6 réponses fausses, toutes crédibles et de même forme que la
   bonne (règle 9). Une question qui cite elle-même ses propositions
   (« Laquelle… : A, B, C ou D ? ») garde **exactement** ces 3 fausses
   réponses. Ce genre de question est à éviter : ne l'écrire que quand on
   ne peut pas faire autrement (le contrôle automatique signale une telle
   question qui aurait plus de 3 réponses fausses).
   **Même chose pour chaque trou d'un texte à trous** (v340, 27 déc.
   2026, Q30) : de 3 à 6 réponses fausses, 3 tirées au hasard à chaque
   fois ; garder 3 réponses quand il n'y en a pas plus de crédibles (petit
   mot de grammaire, choix entre deux notions) ; aucune ne doit être la
   bonne réponse d'un autre trou de la fiche. Les réponses en plus
   s'écrivent pendant la relecture, boîte par boîte.
15. **Pas d'application numérique, la formule ou la méthode** (remarque
   du propriétaire sur la loi d'Ohm, 26 déc. 2026). Au collège et au
   lycée, une fiche ne demande pas le résultat d'un calcul (« 100 Ω et
   0,05 A : quelle tension ? ») mais la formule, la méthode, l'unité ou
   l'effet d'un changement (« Si la résistance double, que devient la
   tension ? »). L'exemple chiffré va dans le complément (« Exemple : … »).
   Si la boîte a déjà la fiche de la formule, poser un autre angle
   plutôt qu'un doublon. Restent permis : le calcul mental et les
   exercices qui sont eux-mêmes la notion (fractions, équations, nombres
   relatifs…), les valeurs à connaître (cos 60°, dérivées usuelles) et
   les boîtes d'exercices. Au primaire, le calcul reste la notion
   apprise.
16. **Ce qu'une boîte fait apprendre** (validée par le propriétaire le
   27 déc. 2026, Q28). Le plus important est que chaque boîte
   fasse apprendre les points importants du chapitre, peu importe le
   nombre de boîtes.
   1. **Une boîte = un chapitre du programme**, ou un thème d'un chapitre
      trop gros. Le titre dit le thème.
   2. **L'essentiel exhaustif, ni plus ni moins** : tout ce qu'il faut
      savoir par cœur sur ce chapitre, d'après le programme officiel du
      niveau et ce qui est exigé au brevet et au bac. Pas de fiche
      « pour remplir », pas de fiche hors programme.
   3. **Vers 15 fiches, on découpe** en boîtes thématiques. Une boîte plus
      courte est acceptée si le chapitre est court : on n'ajoute jamais une
      fiche pour atteindre un nombre.
   4. **Une fiche = une connaissance à retenir** : définition, notion,
      date, personnage, œuvre, mot de vocabulaire, règle, formule,
      propriété, théorème, valeur à connaître.
   5. **Maths et sciences** : les formules, définitions, propriétés et
      théorèmes (avec leurs conditions), les valeurs à connaître ; un
      raisonnement ou une méthode seulement quand c'est essentiel au
      chapitre (démonstration exigible, méthode type d'examen). Pas
      d'exercice d'application (règle 15).
   6. **Les formes selon ce qu'il faut apprendre** : (a) QCM et (b)
      question pour toutes les fiches (décision du 27 déc. 2026 : toujours
      un QCM) ; (c) / (cbis) texte à trous seulement quand la connaissance
      a plusieurs éléments à retenir ensemble (définition en plusieurs
      parties, formule et unités, énoncé d'une propriété, suite de dates) ;
      (d) question poussée seulement s'il y a vraiment plus à savoir
      (conditions, causes, conséquences, exemple exigé). Une fiche simple
      (une date, un mot) n'a ni (c) ni (d).
   7. **Vérification de chaque boîte** : on écrit d'abord la liste « à
      savoir » du chapitre (programme et sujets d'examen), puis on vérifie
      que chaque point a sa fiche et que chaque fiche correspond à un
      point de la liste ; sinon la fiche est retirée.
   8. **Une date donnée dans la question devient un trou** du texte à
      trous, et la question poussée la demande (27 déc. 2026, Q29 ;
      « Qui rétablit l'esclavage en 1802 ? » : 1802 est un trou).
   9. **Les boîtes existantes sont revues d'abord** (décision du 27 déc.
      2026), chapitre par chapitre ; l'animation et les 6 fausses réponses
      sont ajoutées pendant cette relecture.
17. **Les fiches-listes de méthode** (décision du 27 déc. 2026, v341).
   Dans les boîtes de méthode, une fiche dont la réponse est une liste
   (étapes de l'introduction, conseils pour l'entretien…) garde sa liste.
   Elle n'est posée ni en QCM ni en question simple : seulement en texte à
   trous, où chaque trou est une étape (avec ses 6 réponses fausses), puis
   en question poussée, qui demande toutes les étapes. Pas de texte à trous
   sans propositions pour ces fiches.
   Sur la page d'une boîte, ces fiches ne montrent que leur texte à trous
   et leur question poussée (v342). Règle générale (remarques du 28 déc.
   2026) : toute fiche dont la réponse est une liste à restituer suit ce
   modèle.
18. **Dans les boîtes de méthode, seulement ce qui sert à faire
   l'exercice** (remarques du 28 déc. 2026). On retire une fiche quand son
   information n'est pas demandée à l'examen **et** ne sert pas à l'élève
   pendant son devoir (le texte du commentaire n'a pas été étudié en classe,
   coefficient d'une épreuve, points de la lecture à voix haute). On garde
   ce qui sert à l'appliquer, même si on ne le demande pas (étapes de
   l'introduction, durée pour gérer son temps).
19. **Les figures de style : l'exemple en QCM et en question, la
   définition ensuite** (remarques du 28 déc. 2026). Le QCM et la question
   restent sur un exemple (« Va, je ne te hais point » : quelle figure ?) ;
   le texte à trous et la question poussée font apprendre la définition de
   la figure (« La litote dit moins pour faire entendre plus »).
20. **Des trous courts, et des fausses réponses qui se lisent seules**
   (remarques du 30 déc. 2026, règles générales).
   - **Un trou trop long se coupe en plusieurs trous** : une réponse de
     plus de 45 caractères, ou qui enchaîne plusieurs informations (« des
     glaces qui fondent : la surface devient plus sombre, l'albédo
     baisse… »), devient autant de trous (« la fonte des glaces », « plus
     sombre », « l'albédo », « plus »).
   - **Dans un trou aussi, la bonne réponse n'est pas plus complète que
     les fausses** : sinon elle se devine à sa longueur. On allonge les
     fausses réponses, ou l'on sort du trou la partie commune (« à trois
     pieux » écrit après le trou).
   - **Un terme technique est toujours un trou** (« l'albédo »).
   - **Des termes de même importance sont tous des trous, ou aucun**
     (remarque du 30 déc. 2026) : on ne fait pas apprendre « la mer
     Rouge » en laissant en clair « la Méditerranée », « l'Atlantique » et
     « le Pacifique ».
   - **Chaque fausse réponse se lit seule** : les propositions sont
     tirées au hasard, l'élève ne lit pas d'abord la première. Si l'une
     précise « des espèces », toutes le précisent (« la couleur des
     espèces », pas « leur couleur ») ; une précision utile à toutes
     (« émis par la Terre ») est reprise par toutes.
   - **Accord de la question et de la réponse** : une question au pluriel
     (« les émissions ») n'attend pas une réponse au singulier (« il
     reste ») ; on reformule l'une ou l'autre (« le CO₂ émis… il reste »).
   Le contrôle automatique signale les deux premiers points ; les deux
   autres se vérifient en relisant.

---


## 6. Classes

### 6.1 Côté enseignant

- **Créer une classe** : le robot demande un nom (modèle de nommage
  conseillé, avec l'année scolaire). Un **code d'invitation** est créé.
- **Page de la classe** :
  - « Renommer » juste sous le nom de la classe ; code d'invitation
    (copiable) affiché comme une simple information ;
  - bouton rond **Messagerie de la classe** (pastille : messages non lus) ;
  - bloc **Boîtes partagées** : bouton « + Ajouter une boîte » (depuis
    mes boîtes ou depuis la Librairie) dans l'en-tête du bloc, à la place
    du nombre de boîtes ; boîtes **rangées automatiquement** comme
    l'Organisation (dossier du niveau s'il y en a plusieurs, sous-dossier
    de la matière s'il y en a plusieurs), plus de dossiers faits à la main
    (v319) ; menu ⌄ d'une boîte : « Retirer de la classe » ;
  - bloc **Agenda de la classe** : échéances à venir, bouton « + Ajouter
    un évènement » dans l'en-tête du bloc, à la place du nombre
    d'évènements (v319) ;
  - bloc **Élèves** (nombre, puis la liste : prénom et nom, jamais
    l'email) ;
  - bouton « Supprimer la classe ».
- **Partager une boîte à moi** : une copie part dans la classe ; elle est
  **mise à jour chez les élèves** quand l'enseignant modifie sa boîte.
  Un message automatique l'annonce dans la messagerie.
- **Partager une boîte de la Librairie** dans une classe : soumis aux
  droits de son abonnement (§7.4). Deux chemins : depuis la page de la
  classe (« Depuis la Librairie »), ou depuis la page d'une boîte de la
  Librairie avec « Proposer à une classe » (v360), qui permet d'en cocher
  plusieurs d'un coup. Dans les deux cas, un message automatique l'annonce
  dans la messagerie de la classe.
- **Échéance de classe** : en l'ajoutant, l'enseignant choisit les boîtes
  à réviser **parmi les boîtes partagées avec la classe** (y compris
  celles de la Librairie, v319). La page de l'évènement a deux blocs
  distincts : « Boîtes à réviser » et « Commentaires ». Si l'envoi à la
  classe échoue, le robot le dit (avant, l'évènement restait dans le
  seul agenda de l'enseignant, sans avertissement).

### 6.2 Côté élève

- **Rejoindre une classe** avec le code donné par l'enseignant.
- Les boîtes partagées apparaissent **toutes seules** dans
  l'organisation, rangées avec ses autres boîtes (niveau, matière ; picto
  de classe), en lecture seule, toujours à jour (v319).
- Les échéances de la classe arrivent dans **Mon agenda** et déclenchent
  le mode sprint sur les boîtes concernées.
- **Quitter la classe** retire ses boîtes de l'appareil.

### 6.3 Mes classes (page)

Bouton rond « Rejoindre une classe » (élève) ou « Créer une classe »
(enseignant), puis la liste des classes, chacune dans un bloc (nom, nombre
d'élèves, nombre d'échéances à venir). La dernière liste connue s'affiche
tout de suite, la liste à jour suit.

### 6.4 Agenda

- **Mon agenda** (accueil) : les évènements du **compte utilisé** (v256).
  En haut, « + Ajouter un événement » et, sur la même ligne à droite, deux
  pictogrammes pour choisir l'affichage : liste ou mois (v272).
  Compte élève : ceux créés dans le compte élève et les échéances reçues
  des classes suivies. Compte enseignant : ceux créés dans le compte
  enseignant et les échéances données à ses classes. Chaque évènement
  retient le compte où il a été créé ; ceux d'avant la v256 sont côté
  élève. Affichage en liste ou par mois.
- Partager un évènement avec une classe ne se fait que depuis le compte
  enseignant.
- Alerte de l'accueil « l'évènement n'a pas de boîte associée » : dans le
  compte enseignant, seulement pour les échéances données à une classe.
- **Agenda de la classe** : seulement les échéances de la classe (bloc de
  la page de la classe).
- Une échéance : titre, date, boîtes et dossiers reliés, commentaire,
  classe éventuelle. Une échéance reçue d'un enseignant ne peut être ni
  modifiée ni supprimée par l'élève (sauf suppression une fois passée).
  Quand l'élève quitte la classe, ses échéances disparaissent de son
  agenda (v284), y compris s'il l'a quittée sur un autre appareil (v286).
  Pas d'alerte « Aucune boîte associée » sur une échéance reçue (v286).
- Affichage par mois : toucher un jour qui a des évènements ouvre la page
  « évènements du jour » (titre = la date), comme les autres pages
  (v284).

### 6.5 Messagerie et signalements

- **Messagerie** : une discussion par classe (enseignant + tous les
  élèves), **en temps réel** : depuis la v280, un nouveau message
  apparaît tout de suite chez le destinataire, et toutes les pastilles se
  mettent à jour sans changer de page (avant, la base ne diffusait pas
  les messages de classe). Pastille de messages non lus sur « Mes
  classes » (accueil), sur **chaque classe** de la page « Mes classes »
  (v280) et sur le bouton « Messagerie » de la page de la classe.
- **Messages de darwin** (v279) : rangés avec les signalements ; voir
  §7.2.
- **Commentaires** (appelés « signalements » jusqu'à la v376, remarque du
  propriétaire du 1er janv. 2027 : « Faire un commentaire sur cette fiche /
  boîte », pages « Commentaires », « Commentaires reçus », « Commentaires
  envoyés » ; le drapeau qu'on met sur ses propres fiches devient « Marquer
  cette fiche à corriger ») : on signale une fiche erronée (drapeau), ou depuis
  la v287 **toute la boîte** (bouton « Signaler cette boîte » en bas de
  la page d'une boîte de classe ou prise dans la Librairie).
  - Boîte partagée avec une **classe** → le signalement va à
    l'enseignant qui l'a partagée ; il le retrouve dans « Signalements
    reçus ». Chaque signalement y propose (v292, v294) « Corriger la
    fiche » (si elle est sur l'appareil), « Ouvrir la boîte » (toujours), « Répondre » et
    « Marquer traité », en boutons ovales comme partout dans l'appli.
  - Boîte de la **Librairie** → il va à **darwin** (page Signalements de
    Darwin Admin), même si la boîte vient d'un enseignant, qui ne le voit
    pas. darwin répond et le marque traité ; s'il corrige une boîte
    d'enseignant, l'enseignant reçoit la correction dans « Messages de
    darwin » (Q15).
  - Celui qui a signalé suit la réponse dans « Signalements émis »
    (« En attente de darwin » ou « de l'auteur »). Un bouton d'accueil
    « Signalements » n'apparaît que s'il y en a.

---

## 7. Librairie et abonnements

### 7.1 Consulter et prendre une boîte

- La Librairie se parcourt par **classification** (catégorie → cycle →
  niveau → année → spécialité → matière), lue dans le fichier Excel
  `data/taxonomie.xlsx`, avec filtres et recherche.
- Chaque boîte : nom, description, classification, nombre de fiches,
  « pouces » des utilisateurs, aperçu des fiches. **L'auteur n'est plus
  affiché nulle part** (v275) : ni dans la liste, ni sur la page de la
  boîte, ni dans le choix d'une boîte ; la recherche par mots clés ne
  porte plus sur son nom ; un signalement indique « l'auteur de la
  boîte », sans son nom.
- **Ordre de la liste** (v274, étendu en v275) : les boîtes sont montrées
  dans un **ordre au hasard**, tiré à nouveau à chaque arrivée sur la
  page et gardé pendant la visite, avec une **préférence pour les boîtes
  récentes** : une boîte du jour a 5 fois plus de chances qu'une boîte
  ancienne d'être en haut, avantage qui s'efface en quelques semaines.
  Cela vaut à tous les niveaux de filtrage **jusqu'au choix d'une
  matière** (voir ci-dessous), et avec la recherche. Seul « Mes boîtes
  publiées » garde l'ordre habituel (les plus récentes d'abord).
- **Rangement par chapitres** (v293, plan validé le 14 nov. 2026) : dès
  qu'une **matière** est choisie (et tant qu'aucune recherche n'est
  tapée), la liste suit le **programme**, comme la page « Le programme »
  du site : le titre de chaque chapitre sert de séparateur, puis viennent
  la boîte « l'essentiel » du chapitre, les boîtes d'enseignants rangées
  dans ce chapitre, et chaque sous-thème (petit titre) avec sa boîte. Les
  chapitres et sous-thèmes sans boîte ne sont pas montrés. Les boîtes
  sans chapitre finissent sous **« Autres chapitres »**, dans l'ordre au
  hasard. Si plusieurs classes sont affichées (matière choisie sans
  niveau), la classe précède le titre du chapitre (« 3e · … »).
  - Les **boîtes toutes prêtes** sont rangées d'après le programme.
  - Les **boîtes d'enseignants** sont rangées **par darwin**, jamais par
    l'enseignant : en relisant une proposition, Darwin Admin propose un
    chapitre d'après le titre et les fiches de la boîte, darwin le
    confirme ou en choisit un autre (ou « Autres chapitres »).
- **Vidéos de cours** (v275, remplace la vidéo « une boîte sur dix » de
  la v274) : bouton **« Afficher les vidéos de cours »** à côté de
  « Afficher les résumés », **actif par défaut**. Actif, **chaque boîte**
  dont le lien est une vidéo YouTube la montre en petit dans son bloc
  (largeur du bloc).
  - **Mémoire temporaire** : si on masque les vidéos, ce choix est retenu
    sur l'appareil pendant les **10 visites suivantes** de la Librairie et
    **au plus 5 jours** ; au premier des deux atteint, les vidéos
    reviennent. Réactiver les vidéos efface la mémoire.
  - **Un seul toucher pour lancer une vidéo** : le lecteur YouTube est
    préparé à l'avance pour les blocs visibles à l'écran (après un court
    arrêt du défilement), au plus 4 à la fois ; il est retiré quand le
    bloc s'éloigne, sauf si on l'a utilisé. Plus loin, seule l'image de
    la vidéo est chargée, quand elle approche de l'écran. Si l'on touche
    une image avant que le lecteur soit prêt, la vidéo se lance
    directement (sur iPhone, un second toucher peut alors rester
    nécessaire).
  - Toucher la vidéo n'ouvre pas la boîte.
  - **Une seule vidéo à la fois** (v276) : quand une vidéo démarre, les
    autres vidéos de la Librairie se mettent en pause.
- **Garder sa place** (v275) : quand on active ou désactive « Afficher les
  résumés » ou « Afficher les vidéos de cours », la boîte qui était au
  centre de l'écran y reste.
- **« Mes boîtes publiées »** (ex-« Mes partages », renommé en v275) :
  **compte enseignant seulement**. N'affiche que mes boîtes publiées ; en
  l'activant, le robot l'explique dans sa bulle (« Affichage de mes boîtes
  publiées dans la Librairie. »), comme pour les filtres de
  l'Organisation (v274).
- Sans accès, l'aperçu montre des réponses **coupées**.
- **« Ajouter à mes révisions »** : une copie de la boîte arrive dans
  l'organisation, rangée d'après sa classification (v311) ; elle suit les
  corrections faites dans la Librairie.
- **Boîtes toutes prêtes de darwin** (contenu payant) : leur fichier est
  rangé dans un **dépôt GitHub privé** (« Fiches-contenu »), jamais avec
  l'appli, qui est publique. L'administrateur les met en ligne depuis
  Darwin Admin : « Importer la dernière version » lit ce fichier sur GitHub
  (clé d'accès en lecture seule, enregistrée seulement dans son
  navigateur), l'analyse, puis « Publier / mettre à jour » (v273).

### 7.2 Publier une boîte

**Réservé au compte enseignant** (v275). En compte élève, le bouton
« Publier dans la Librairie » n'existe plus ; si on y arrive quand même,
le robot répond que la publication est réservée aux comptes enseignants.
Plus de demande de prénom / nom « pour être crédité » : l'auteur n'est
plus affiché.

**Depuis la v278 (étape B du chantier ci-dessous)**, un seul circuit :
toute boîte destinée à la Librairie est **envoyée à darwin**, qui la relit
avant de la publier depuis Darwin Admin.

| Depuis | Comment | Librairie |
|---|---|---|
| **Une boîte à moi** (page de la boîte) | « Publier dans la Librairie » : nom, classement, description, accord de licence, puis « Envoyer à darwin » | Après relecture par darwin |
| **Partager une boîte à moi avec une classe** | La première fois : même formulaire (« Partager avec la classe »), avec l'accord ; partage **immédiat** avec la classe et envoi **d'office** à darwin (pas de case « proposer aussi ») | Après relecture par darwin |
| **Partager avec une autre classe** une boîte déjà envoyée ou publiée | Partage direct ; si l'accord complet (deux cases, v280) manque encore pour cette boîte, le formulaire s'ouvre pour le donner | (déjà dans le circuit) |

- **Accord** (v280, décision Q18) : demandé **une seule fois par boîte**,
  avec **deux cases distinctes, non cochées**, toutes deux nécessaires
  pour partager ou publier : (1) la **licence de partage** (non
  exclusive : darwin peut reproduire, corriger, compléter, traduire,
  réorganiser, classer, en respectant le sens de la boîte) ; (2)
  l'**utilisation de la boîte dans l'abonnement darwin** (la boîte peut
  être proposée gratuitement dans l'abonnement, qui permet de réviser
  toute la Librairie, sans rémunération attachée à la boîte). Ces deux
  cases sont demandées à l'enseignant qui partage ; **partager ou publier
  ne lui demande aucun abonnement** (v285 : texte reformulé en ce sens,
  même règle ; les accords déjà donnés restent valables). Le texte affiché est lu dans la base, où chaque
  version est gardée en entier ; l'accord enregistre la date (fixée par
  le serveur), la version du texte, les deux cases et une empreinte du
  contenu de la boîte. Un accord donné avant la v280 (une seule case) ne
  suffit plus : il est redemandé — à la prochaine modification de la
  boîte, le robot propose de le redonner (une fois par boîte et par
  session ; v282), sinon la nouvelle version n'est pas envoyée.
- **Mention de l'auteur** (v280, Q18 b) : anonyme par défaut ; dans le
  formulaire, ou plus tard sur la page de la boîte (« Mention de
  l'auteur : … Modifier »), l'enseignant peut choisir « Mon nom » ou « Un
  pseudonyme », et changer d'avis à tout moment. La Librairie affiche
  alors « par … » dans la présentation de la boîte.
- **Discrétion** : après un partage avec une classe, l'enseignant ne voit
  que « partagée avec la classe ». Après « Publier », le robot confirme
  l'envoi à darwin. Il n'est pas prévenu de la suite tant que darwin
  n'a pas besoin de lui (« Messages de darwin » : étape D).
- **Deux sortes de boîtes de classe** : la boîte de l'enseignant (« Depuis
  mes boîtes » : elle suit chacune de ses modifications) et une boîte de
  la Librairie (« Depuis la Librairie » : elle suit la version de darwin,
  mise à jour quand darwin publie ou corrige ; v284).
- **Modifications** : quand l'enseignant modifie une boîte déjà envoyée
  ou publiée, ses classes la reçoivent **tout de suite** (v282), et la
  nouvelle version part **d'elle-même** chez darwin,
  30 secondes après la dernière modification (ou quand l'appli passe en
  arrière-plan), sans message. Elle remplace la version encore en
  relecture ; pour une boîte publiée, la Librairie n'est mise à jour
  qu'une fois darwin d'accord. Pas de renvoi après un refus ou un
  retrait.
- **Seul darwin** met une boîte dans la Librairie, la modifie (fiches,
  lien vidéo, classement) ou la supprime. L'enseignant ne peut plus le
  faire lui-même, même pour ses propres boîtes publiées.
- **Boîtes publiées avant la v278** par des enseignants : remises « en
  relecture ». Elles disparaissent de la Librairie (sauf pour leur
  auteur, qui les voit toujours, et pour ceux qui les avaient déjà
  prises, qui les gardent) jusqu'à ce que darwin les publie. Leur auteur
  n'avait pas encore donné l'accord : ses modifications ne repartent chez
  darwin qu'après un premier accord (par exemple en partageant la boîte
  avec une classe).
- Un compte élève ne peut rien envoyer à darwin (vérifié aussi par la
  base de données).
- Après « Envoyer à darwin », le robot répond : « Merci ! … est envoyée à
  darwin, qui la relira avant de la publier dans la Librairie. En
  attendant, tu peux déjà partager ta version à tes élèves, via tes
  classes. » (v279)

**« Messages de darwin »** (v279, étape D) — page rangée dans
« Signalements » (troisième rond, visible dès qu'on a envoyé une boîte à
darwin ou reçu un message) ; la pastille de l'accueil compte aussi les
messages de darwin non lus (pas d'e-mail).
- Un fil par boîte : nom, date, état (en relecture, modification
  demandée, dans la Librairie, non retenue, retirée), puis des **blocs
  dépliables** (v280, comme sur la page d'une classe) : « Corrections
  générales de la boîte » (nom, description, lien, classement), «
  Corrections des fiches », « Échanges avec darwin ». Quand darwin a
  corrigé, ils sont introduits par « Darwin a procédé aux modifications
  suivantes : ». Les nouveaux messages arrivent **en temps réel**.
- darwin écrit à l'enseignant quand il **corrige** ses fiches en publiant
  (message automatique « Publiée avec des corrections de darwin »),
  **refuse**, **retire**, ou lui laisse un mot. Une publication sans
  retouche ni mot ne donne aucun message.
- **Corrections** : pour chaque fiche modifiée, chaque champ (question,
  réponse, mauvaises réponses du QCM, « pour aller plus loin », lien)
  avec son étiquette, et les changements montrés **façon suivi des
  modifications** : texte supprimé barré en rouge, texte ajouté souligné
  en vert (un passage réécrit = un bloc barré suivi d'un bloc ajouté) ;
  fiches ajoutées ou retirées par darwin.
- **« Appliquer à ma boîte »** (si sa boîte diffère de la version de
  darwin) : sa boîte prend la version de darwin, après confirmation ; la
  progression des fiches gardées est conservée ; ses classes reçoivent la
  nouvelle version ; rien n'est renvoyé à darwin (la boîte est identique
  à la Librairie). Sinon, sa boîte reste comme il l'a écrite.
- **Répondre** : l'enseignant écrit à darwin sous chaque fil.
- **Demander le retrait** (fil d'une boîte publiée, ou lien « Demander
  le retrait de la Librairie » sur la page de la boîte) : l'enseignant
  explique pourquoi, dans une zone de plusieurs lignes qui grandit avec
  le texte ; sa demande apparaît dans une bulle bien visible (encadrée de
  rouge, ici et dans Darwin Admin), suivie d'une **réponse
  automatique** : « Message automatique : votre demande de retrait va
  être prise en compte dans les meilleurs délais. Vous serez informé
  après traitement. » darwin décide. S'il retire la boîte, ceux qui
  l'avaient prise la gardent.

**Côté Darwin Admin** (Librairie → Propositions des enseignants) :
- la fenêtre d'une proposition montre **tous les champs** de chaque fiche
  (question, réponse, 3 mauvaises réponses du QCM, « pour aller plus
  loin », lien), modifiables ; un QCM doit garder ses 3 mauvaises
  réponses ou n'en avoir aucune (v279) ;
- les messages avec l'enseignant (toutes les versions de la boîte), et
  un champ pour lui écrire ; la « Note » est envoyée à l'enseignant avec
  la décision ;
- filtre « Messages non lus » (réponses, demandes de retrait) et colonne
  « Messages » ;
- **pastilles** (v280) : sur « Librairie » dans le menu (propositions à
  relire + messages non lus) et sur l'onglet « Propositions des
  enseignants » (une rouge pour les propositions à relire, une bleue pour
  les messages non lus), mises à jour en temps réel ;
- une **boîte publiée** s'ouvre sur sa version de la Librairie et se
  corrige directement : « Enregistrer les corrections » (v280 ; avant,
  seuls « Fermer » et « Retirer » existaient et les modifications étaient
  perdues). Si des fiches changent, l'enseignant reçoit le message «
  publiée avec des corrections » ;
- « Retirer de la Librairie » pour une boîte publiée ; une proposition
  refusée, retirée ou remplacée s'affiche en lecture seule.
- **Nouvelle version d'une boîte** (v283) : la fenêtre la compare à la
  version publiée (ou, à défaut, à la version précédente proposée) :
  résumé en tête (fiches modifiées, nouvelles, retirées ; nom,
  description, lien), fiches modifiées encadrées en orange, nouvelles en
  vert, et pour chaque champ changé le suivi des modifications.
- darwin (compte administrateur) publie toujours directement ses propres
  boîtes (boîtes toutes prêtes).

**Chantier « publication avec relecture »** (plan validé le 9 nov. 2026,
à livrer en plusieurs versions, A à F ; les étapes livrées sont décrites
ci-dessus, les autres restent à faire).

*Principe* : **un seul circuit**. Toute boîte qui doit entrer dans la
Librairie devient une **proposition**, relue par darwin, qui garde le
dernier mot. Rien n'arrive dans la Librairie sans cette relecture.

*Côté enseignant*
- **Deux déclencheurs**, qui mènent au même circuit :
  - le bouton « Publier dans la Librairie » de la page d'une boîte
    (gardé, décision du 9 nov.) ;
  - **partager une boîte avec une classe** : la boîte est alors
    **toujours** envoyée à darwin, sans case « proposer aussi à la
    Librairie ». C'est la contrepartie du partage : l'enseignant partage
    avec ses classes, darwin peut reprendre la boîte pour la Librairie.
- **Un seul accord par boîte** : une case « J'accepte de céder… »
  (licence non exclusive, voir Q13), cochée au premier partage ou à la
  première publication de cette boîte ; sans elle, ni partage ni
  publication. L'accord est enregistré avec sa date et la version du
  texte ; il couvre ensuite les modifications de la même boîte.
- Le **partage avec la classe est immédiat**, la Librairie attend la
  relecture.
- **Discrétion** : l'enseignant ne voit ni « en attente » ni « publiée »
  (« Mes boîtes publiées » reste comme aujourd'hui). Il n'entend parler de
  darwin que si darwin a besoin de lui : demande de modification, refus,
  ou correction de son contenu.
- **Modifications après publication** : sa boîte et celle de sa classe
  changent tout de suite ; la nouvelle version part **automatiquement et
  sans rien lui dire** à darwin. Si darwin l'accepte, la Librairie est mise
  à jour ; sinon l'ancienne version y reste et l'enseignant reçoit un
  message.
- **« Messages de darwin »** (page de l'appli, pastille sur l'accueil
  comme pour les signalements ; pas d'e-mail au début) : la boîte
  concernée, les fiches modifiées **avant / après**, le mot de darwin, un
  champ **Répondre**, un bouton **« Appliquer à ma boîte »** (pour que sa
  propre boîte profite de la correction s'il le veut) et un bouton
  **« Demander le retrait »** d'une boîte publiée (darwin accepte ou non).

*Les états d'une proposition*

| État | Ce qui peut suivre |
|---|---|
| envoyée (en relecture) | publiée · à modifier · refusée |
| à modifier | renvoyée par l'enseignant → en relecture |
| refusée | (fin ; une nouvelle version de la boîte peut être renvoyée) |
| publiée | nouvelle version proposée → en relecture · retirée par darwin |

- Un élève ne peut jamais proposer.
- Seul darwin publie, demande une modification, refuse, corrige ou
  retire.

*Côté darwin (Darwin Admin)*
- Liste **« Propositions à relire »**, les plus anciennes d'abord ; pour
  chacune : corriger ou compléter (fiches, classification, vidéo),
  publier, demander une modification (avec message), refuser (avec
  message).
- **Relecture confiée à Claude** : bouton « Exporter les propositions à
  relire » (un fichier) → le propriétaire le joint dans une conversation
  → Claude relit (règles du §5.7, vidéos vérifiées) et rend un fichier de
  **décisions** → « Importer les décisions » → le propriétaire valide ou
  ajuste chaque décision d'un clic. Claude n'a jamais d'accès direct à la
  base.
- Quand darwin publie une nouvelle version, ceux qui avaient pris la
  boîte la reçoivent **automatiquement** (comme aujourd'hui).

*Signalements* (v287, détail au §6.5)
- **« Signaler cette boîte »** (remarque générale), en plus du
  signalement d'une fiche.
- Boîte de la Librairie → le signalement va à **darwin** ; boîte partagée
  par un enseignant à sa classe → à l'enseignant (comme avant).
- Si darwin corrige, l'enseignant reçoit la correction dans « Messages de
  darwin » et peut répondre (décision Q15).

*Autres règles*
- **Suppression d'un compte enseignant** (v287) : ses boîtes publiées
  restent dans la Librairie (la licence est irrévocable). Elles passent au
  nom de darwin, sans son nom, son e-mail ni sa mention d'auteur ; ceux
  qui les ont prises les gardent. Ses boîtes encore en relecture sont
  supprimées avec le compte.
- **Boîtes déjà publiées** par des enseignants avant ce chantier :
  remises « en relecture » (retirées de la Librairie jusqu'à validation).
- **Ouverture au public** (Q16, v287) : réglage de Darwin Admin
  « Librairie : seulement les boîtes darwin » (page Abonnements, bloc
  « Accès aux boîtes de la Librairie »), **activé** tant qu'on ne l'a pas
  désactivé. Les boîtes des enseignants, même relues et publiées, restent
  alors cachées dans la Librairie, sauf pour leur auteur et pour darwin.
  Elles apparaissent quand le réglage est désactivé. Les boîtes partagées
  avec une classe ne sont pas concernées (la classe les reçoit toujours).
- **Vie privée** : darwin ne lit **jamais** une boîte privée, sauf si son
  auteur l'a proposée ou si quelqu'un l'a signalée (décision du 9 nov.).
  Les boîtes partagées avec une classe sont de toute façon relues, puisqu'
  elles sont proposées : c'est la modération des contenus vus par les
  élèves.

*Découpage en versions*

| Étape | Contenu |
|---|---|
| A ✅ (9 nov.) | Base de données (`supabase/publication_relecture_A_migration.sql`, exécuté le 10 nov.), règles testées, brouillon du texte de licence et de la clause des CGU (`docs/brouillon-licence-publication.md`) |
| B ✅ (v278) | Partage avec une classe et bouton « Publier » : accord obligatoire, envoi à darwin ; fin de la publication directe ; nouvelles versions renvoyées sans bruit ; boîtes déjà publiées remises en relecture |
| C | Darwin Admin : liste de relecture (corriger, publier, demander une modification, refuser) ; export / import des décisions pour la relecture par Claude |
| D ✅ (v279) | « Messages de darwin » : pastille, avant / après, réponse, « Appliquer à ma boîte », demande de retrait |
| E ✅ (v287) | « Signaler cette boîte », signalements de la Librairie vers darwin, boîtes gardées après suppression du compte, réglage « seulement les boîtes darwin » (`supabase/v287_migration.sql`) |
| F (plus tard) | Signalements de boîtes privées (modération) et offre « Proposez vos boîtes à darwin, un mois offert si elles sont retenues » (accord explicite de l'auteur ; CGU et confidentialité mises à jour d'abord) |

Chaque étape est d'abord essayée sur la copie de test (base darwin-test).

### 7.3 Accès à la Librairie

| Situation | Accès |
|---|---|
| Abonnement **Super élève** actif ou à l'essai | Toute la Librairie |
| Abonnement **Super enseignant** actif | Toute la Librairie pour lui-même |
| Enseignant désigné par un établissement **Super école** | Idem |
| Administrateur | Tout |
| **Offre gratuite** | **2 boîtes** de la Librairie au choix (réglable) ; les remplacer efface la progression |
| Fin d'abonnement | Les boîtes prises hors offre gratuite sont **verrouillées** (cadenas) : visibles, mais ni révisables ni ouvrables |

⚙️ Tant que l'interrupteur « appliquer les abonnements » de Darwin Admin
est éteint, tout compte connecté a accès à la Librairie.

### 7.4 Les formules (d'après les CGV)

| Formule | Prix | Contenu |
|---|---|---|
| Super élève | 2 €/mois ou 20 €/an, 1er mois d'essai gratuit | Toute la Librairie |
| Super enseignant | 1 €/mois/classe (3 classes min.) ou 10 €/an/classe | Super élève pour lui + ses élèves (60 max par classe) révisent les boîtes de la Librairie qu'il partage dans ses classes |
| Super école | 50 €/an par enseignant désigné | Chaque enseignant désigné : Super enseignant pour 15 classes max |

- **Offre gratuite enseignant** : 1 classe, 2 boîtes de la Librairie dans
  cette classe (réglable).
- **Parrainage** : 1 mois offert au filleul, 2 mois au parrain (max 12 par
  an).
- Paiement par **Stripe** ; gestion de l'abonnement dans Mon compte.

Le site vitrine affiche les mêmes noms et prix (décision Q2 : les CGV
font foi).

### 7.5 Défi du jour

10 questions de culture générale par jour (2 de chaque niveau, de 1 à 5),
**les mêmes pour tout le monde**, sur le site et dans l'appli.

- Dans l'appli, la partie du jour et la série de jours sont **les mêmes
  sur tous les appareils d'un compte** (v265) : un défi commencé ou fini
  sur le PC apparaît ainsi sur l'iPhone, et ne peut pas être refait. Si
  deux appareils ne sont pas d'accord, la partie la plus avancée
  l'emporte (terminée d'abord, sinon celle qui a le plus de réponses).

### 7.6 Le programme, classe par classe (site)

Une page du site vitrine, « Le programme » (lien en haut et en bas de la
page d'accueil du site), présente **tout le programme scolaire du CP à
la Terminale** et les boîtes toutes prêtes qui le couvrent.

- Classe par classe (CP, CE1… Seconde, Première, Terminale, puis
  « Autres boîtes » pour ce qui est hors programme), puis matière par
  matière, puis chapitre par chapitre.
- Chaque matière est un bloc à déplier, avec une barre de progression et
  le nombre de chapitres couverts. Un chapitre couvert est coché et
  montre sa ou ses boîtes avec leur nombre de fiches ; un chapitre sans
  boîte est marqué « bientôt disponible » (décision Q20 : ces chapitres
  restent visibles à l'ouverture au public). Le fichier de suivi
  `docs/PROGRAMME.md` garde, lui, la mention « à créer ».
- Un chapitre découpé (règle 6 du §5.7) montre d'abord sa boîte
  « L'essentiel », puis la liste de ses sous-thèmes, chacun coché avec
  son nombre de fiches, ou marqué « bientôt disponible ». Le chapitre est
  coché dès que « l'essentiel » existe ; la case « Seulement bientôt
  disponible » le garde affiché tant qu'un de ses sous-thèmes manque.
- En haut : la part du programme couverte, le nombre de chapitres, de
  boîtes et de fiches, et la date de mise à jour. Des pastilles mènent à
  chaque classe ; une recherche (chapitre ou boîte) et la case
  « Seulement bientôt disponible » filtrent la liste.
- La même liste existe en fichier texte pour le suivi du travail
  (`docs/PROGRAMME.md`, avec des cases à cocher).
- Un plan de création (`docs/PLAN-CREATION.md`, produit en même temps)
  numérote les boîtes qui manquent par ordre de priorité : le collège
  d'abord, en commençant par la 3e (brevet), puis le lycée, puis le
  primaire ; dans chaque classe, l'histoire, les maths et le français en
  premier. Le bilan de lancement en donne le décompte (cela n'empêche pas
  l'ouverture, décision Q20).
- Mise à jour à chaque lot de boîtes : une nouvelle boîte s'ajoute
  d'elle-même à sa classe et à sa matière ; si elle couvre un chapitre
  « à créer », Claude l'y rattache. Seuls les titres des boîtes et leur
  nombre de fiches sont montrés, jamais le contenu des fiches.
- Les pages du site sont toujours lues en ligne (jamais l'ancienne copie
  gardée par l'appli installée).

---

## 8. Questions ouvertes

> Décisions à prendre ou incohérences repérées. Répondez directement
> sous chaque question ; Claude reportera la réponse dans les règles.

**Q17 — Relecture du texte de licence par un juriste.** Une première
analyse a été reçue le 11 nov. 2026 (résumé et propositions :
`docs/brouillon-licence-publication.md`, §5). Reste à faire valider par
un avocat spécialisé en propriété intellectuelle avant l'ouverture au
public, surtout : licence gratuite pour une exploitation dans un
abonnement payant (CPI L131-4 d'ordre public depuis 2024), partage avec
une classe conditionné à la publication (Code de la consommation
L212-1), enseignants agents publics (droit de préférence de l'État).
> Réponse :

**Q33 — Philosophie de terminale : 25 boîtes qui se recoupent.** La
Librairie a, pour la même notion, une boîte « en détail » (la liberté, l'art,
la technique, le travail, l'État, la justice, le devoir, la science, la
vérité, la religion…) et des boîtes plus anciennes qui regroupent trois
notions (« l'art, la technique et le travail », « la justice, l'État et le
devoir », « la science, la vérité et la religion »), plus des boîtes
transversales (citations, repères, auteurs, sujets). 22 réponses se
retrouvent dans plusieurs boîtes. Proposition (règle 16 : une boîte = un
chapitre, ni plus ni moins) : garder une boîte par notion, fondre dans
celle-ci ce que les boîtes regroupées ont en plus, puis retirer les boîtes
regroupées ; garder les boîtes transversales sans doublons. À décider
avant de réécrire les 24 boîtes qui restent (415 fiches au total).
> Réponse : fondre puis retirer (28 déc. 2026) — une boîte par notion ; ce que les 3 boîtes regroupées ont en plus passe dans les boîtes « en détail », puis elles sont retirées ; boîtes transversales gardées sans doublons. Une notion qui dépasse alors 15 à 16 fiches est découpée en deux boîtes (par exemple « définitions et grands auteurs » / « débats modernes »), sans rien perdre (choix du propriétaire, 28 déc. 2026).
> Fait le 28 déc. 2026 : les 3 boîtes regroupées sont fondues puis retirées ; les 10 notions (liberté, art, technique, travail, État, justice, devoir, science, vérité, religion) sont réécrites (QCM et textes à trous à 6 fausses réponses) ; 9 d'entre elles sont coupées en deux boîtes (« définitions et grands auteurs » / « débats »). À faire dans Darwin Admin : supprimer de la Librairie les 3 anciennes boîtes regroupées. Puis, le même jour, les 6 autres notions : « la conscience et l'inconscient » et « le bonheur et le désir » deviennent chacune deux boîtes (une par notion du programme), la raison est coupée en deux, le temps, le langage et la nature sont réécrits. Puis les boîtes transversales : citations (11 fiches : les 11 déjà apprises dans les notions retirées, 4 ajoutées), repères (30 : les 12 repères du programme officiel qui manquaient ajoutés, coupés en deux boîtes de 15), grands auteurs (16 + 15 + 13 : 5 doublons retirés). Reste la boîte « sujets classiques de dissertation » (Q34).

**Q34 — Philosophie : la boîte « sujets classiques de dissertation ».** Elle mêle 4 fiches de méthode (« Peut-on… ? », « Faut-il… ? », « X n'est-il que Y ? », la problématique) et 12 fiches de contenu déjà apprises, pour la plupart, dans les boîtes par notion. Proposition : en faire une boîte de méthode « méthode de la dissertation de philosophie » (les 4 fiches, complétées par ce qui sert vraiment à faire l'exercice, règle 18) et retirer les fiches de contenu en double ; ou bien la retirer entièrement. À décider.
> Réponse : en faire une méthode (28 déc. 2026). Fait : ses fiches de méthode sont fondues dans la boîte de méthode existante, coupée en « méthode de la dissertation » (12 fiches) et « méthode de l'explication de texte » (6) ; les 2 fiches sur l'organisation de l'épreuve sont retirées (règle 18) ; la boîte « sujets » est retirée, ses fiches de contenu étant déjà dans les boîtes par notion. À faire dans Darwin Admin : supprimer de la Librairie la boîte « sujets classiques de dissertation et problématiques ». Puis 6 boîtes plus anciennes, oubliées dans le premier recensement (« Philosophie — Bac : repères », « citations », 3 boîtes « Auteurs », « Définir les 17 notions ») : presque toutes leurs fiches étaient déjà dans les boîtes relues ; elles sont fondues en deux boîtes « grandes œuvres et leurs auteurs » (13 + 9 : qui a écrit quelle œuvre, avec son idée principale), les 4 autres sont retirées. À faire dans Darwin Admin : supprimer ces 4 boîtes (« les repères conceptuels essentiels », « citations célèbres et leurs auteurs », « Auteurs : XVIIe et XVIIIe siècles », « Définir les 17 notions »). Toute la philosophie de terminale est relue.

> Histoire de terminale relue entière (29 déc. 2026) : les 11 boîtes par chapitre (des années 1930 à la Ve République, 191 fiches) réécrites au format Q29, avec 6 fausses réponses par QCM et par trou ; les boîtes transversales « acteurs », « grandes lois » et « conférences et traités » gardées sans les fiches déjà apprises dans les chapitres (17 fiches retirées) ; la boîte de méthode relue (fiche sur l'organisation de l'épreuve retirée, règle 18).

> Géographie de terminale relue entière (29 déc. 2026) : 9 boîtes au format Q29 avec 6 fausses réponses ; « Mers et océans » et « La France et l'Union européenne » coupées chacune en deux (règle 16) ; « repères » gardée sans ses 4 fiches en double ; questions oui / non réécrites.

**Q35 — Histoire de terminale : couper les boîtes de 19 à 21 fiches ?** La règle 16 demande des boîtes d'environ 15 fiches. En géographie, « Mers et océans » (22) et « La France et l'Union européenne » (20) ont été coupées en deux. En histoire, quatre boîtes restent plus grosses : la Seconde Guerre mondiale (21), les décolonisations (21), le monde bipolaire (20) et les années 1930 (19). Proposition : les couper aussi en deux (par exemple « la guerre » / « la Shoah, la Résistance et la Libération »). À décider.
> Réponse : oui (29 déc. 2026). Fait : années 1930 → « la crise de 1929 et les régimes totalitaires » (12) et « la France et l'Europe face aux totalitarismes (1934-1939) » (7) ; Seconde Guerre mondiale → « une guerre d'anéantissement » (10) et « la Shoah et la France dans la guerre » (11) ; monde bipolaire → « ONU, Bretton Woods et débuts de l'Europe » (10) et « les débuts de la guerre froide (1947-1955) » (10) ; décolonisations → « indépendances en Asie et en Afrique » (14) et « la guerre d'Algérie » (7).

**Q36 — Terminale : reprendre les questions (d) et les textes à trous de la philosophie, de l'histoire et de la géographie ?** Ces matières ont été relues en premier (28-29 déc. 2026). Le contrôle automatique y relève encore environ 850 alertes dans 70 boîtes : des questions (d) qui reprennent la question (b) en ajoutant « et … ? » (au lieu d'une situation concrète, comme en sciences), et des informations écrites en clair dans les textes à trous au lieu d'être des trous. Le contenu des fiches est bon ; seules ces deux formes sont à reprendre. Proposition : les reprendre boîte par boîte avant de passer au collège. À décider.
> Réponse : oui (30 déc. 2026). Fait le jour même : les 64 boîtes (19 d'histoire, 9 de géographie, 36 de philosophie) n'ont plus aucune alerte. Chaque question (d) part d'une situation ou reprend les mots non appris du texte à trous ; les titres d'œuvres et les dates sont devenus des trous, avec d'autres œuvres de la même époque comme fausses réponses. Il reste en terminale 6 boîtes des voies technologiques (ST2S, STL, STI2D, SI) jamais relues. Relues à leur tour le 30 déc. 2026 (100 fiches, 0 alerte) : toute la terminale est relue.

**Q37 — Trous trop longs (règle 20) : les reprendre tout de suite dans toute la Librairie ?** Le nouveau contrôle signale 1 893 trous trop longs ou plus complets que leurs fausses réponses, dans 341 boîtes : 1 370 en terminale (189 boîtes), 248 en 1re, 185 en 2nde, 90 au collège. Les 3 boîtes des remarques du 30 déc. sont corrigées. Proposition : reprendre d'abord la terminale (boîte par boîte, avec les autres points de la règle 20), puis la 1re et la 2nde, avant de continuer les maths et sciences de 2nde.
> Réponse : oui (30 déc. 2026), la terminale d'abord. Faits le jour même : voies technologiques, SVT, physique, EMC, chimie, maths et philosophie de terminale (1 370 → 649 trous à reprendre). Le 31 déc. 2026, le reste de la terminale (histoire, géographie, SES, NSI, STMG, HGGSP, DGEMC, HLP, enseignement scientifique, langues) : plus aucun trou à reprendre en terminale. Le 31 déc. 2026 aussi, toute la 1re (374 trous, fiches déjà acceptées comprises) : il reste la 2nde (345 trous) et le collège.

**Q38 — Une ligne de code peut-elle rester un seul trou ?** Dans les exercices de NSI, la réponse attendue est une requête SQL entière ou une définition Python (« SELECT nom, prenom FROM eleve WHERE classe = 'TG2'; »). Elle dépasse souvent 45 caractères, mais la couper en morceaux casse le format des exercices décidé le 29 déc. 2026 et laisse les mots du langage en clair. Choix fait le 31 déc. 2026, en attendant ta réponse : une ligne de code demandée en entier reste un seul trou ; on vérifie toujours que la bonne réponse n'est pas plus longue que les fausses. Es-tu d'accord ?
> Réponse : oui (31 déc. 2026).

**Q41 — « Mes points » sur plusieurs appareils ?** Les points sont gardés sur l'appareil : un élève qui révise sur son téléphone et sur un ordinateur a deux comptes de points séparés, et les perd s'il change d'appareil. Proposition : les enregistrer aussi dans son compte en ligne (un total par jour et par appareil, additionnés), avec une petite mise à jour de la base Supabase. À décider.
> Réponse : oui, dans le compte (2 janv. 2027). Fait en v386.

**Q40 — Généraliser les remarques de philosophie du 31 déc. 2026 ?** Tu as demandé de généraliser deux principes : le thème de la question toujours en surbrillance, et tout ce qui est utile à apprendre (auteur, œuvre) mis en trou. Ils sont appliqués aux deux boîtes sur la vérité et notés dans les règles d'écriture (§5.7, règle 13). Les appliquer à toute la Librairie veut dire relire environ 4 200 fiches qui ont des termes en surbrillance et leurs textes à trous. Proposition : les appliquer matière par matière, en commençant par toute la philosophie de terminale (environ 40 boîtes), puis les autres matières de terminale, dans le même passage que la reprise Q37. **Décidé le 2 janv. 2027 : oui.** En cours : philosophie de terminale, 10 boîtes sur 38 faites le 2 janv. (temps, nature, langage, liberté, religion, justice, État, art, technique, travail : œuvres en trou, dates retirées des fiches et des textes à trous, thème de la question en surbrillance).

**Q39 — Deux défauts anciens repérés pendant Q37 : les reprendre ?** (1) 111 questions citent encore leurs propositions (« Lequel de ces agents est mutagène : l'eau, les rayons UV, le glucose ou la lumière visible ? »), surtout en 3e (47), en 5e (19) et en 1re (18, SVT surtout), alors que la règle 9 l'interdit ; le contrôle automatique ne les voit pas quand les propositions sont longues. (2) Deux boîtes de maths de 1re (« suites et algorithmes », « dérivées ») n'ont jamais été relues au format actuel : presque toutes leurs réponses tiennent sur plusieurs lignes. Proposition : réécrire les 111 questions (et renforcer le contrôle), et relire les deux boîtes de maths au format validé pour la terminale. À décider.
> Réponse : oui (31 déc. 2026). Fait le jour même : le contrôle repère maintenant toute question qui cite plusieurs de ses propositions en liste (167 trouvées). 101 questions de connaissance réécrites pour se suffire, avec un indice précis pour n'attendre qu'une réponse (« Quel rayonnement du Soleil est un agent mutagène pour la peau ? ») ; une question « vrai ou faux » de CP réécrite ; 52 vrais exercices acceptés, la liste faisant l'exercice (comparer des nombres ou des fractions, choisir une orthographe, un son, une forme correcte). Les deux boîtes de maths de 1re (33 fiches) sont au format de la terminale : réponse sur une ligne, détail dans le complément, 6 fausses réponses.

**Q14 bis — Sous-niveaux de la catégorie « autres ».** Les catégories
sont désormais « école & études » et « autres » (fait le 8 nov. 2026).
> Réponse (8 nov. 2026) : il y aura certainement des sous-niveaux sous
> « autres », lesquels reste à définir ; pas urgent (la cible est
> collégiens, lycéens, étudiants).

**Q8 — Avant l'ouverture au public : une adresse de test.**
Aujourd'hui, fusionner une branche publie la version pour tout le monde,
sur la même base de données. Avant le lancement, mettre en place une
copie de l'appli (avec sa propre base) pour essayer chaque version avant
sa mise en ligne. Rappelé par le bilan de lancement (`tools/lancement.py`).
> Réponse (3 nov. 2026) : d'accord pour attendre le lancement. *(La date
> est celle de la réponse, pas celle du lancement, qui n'est pas fixé.)*
> Réponse (4 nov. 2026) : on la met en place maintenant, pour pouvoir
> essayer aussi la synchronisation, les classes et la Librairie.
>
> ✅ *En place le 4 nov. 2026 : https://darwin-test.netlify.app (base
> darwin-test) et un lien de test par demande de fusion. Mode d'emploi :
> `docs/COPIE-DE-TEST.md`. Reste à faire plus tard : les paiements en mode
> test (Stripe). La structure de la base réelle est désormais enregistrée
> dans le dépôt.*

### Décisions prises

| Question | Décision | Où c'est appliqué |
|---|---|---|
| Q41 — Repère « Synchronisé » du bandeau | Masqué quand tout est enregistré (2 janv. 2027) ; visible seulement « Hors ligne » ou avec des réponses en attente depuis plus de 8 secondes. | v378 ; bandeau |
| Q32 — Retrouver son environnement réel sur la copie de test | Oui (28 déc. 2026) : sur la copie de test, bouton « Copier mes boîtes de la vraie base » (administrateur) ; la vraie base est seulement lue, le compte de test est remplacé ; classes non copiées. | v344 ; Réglages (copie de test) |
| Texte à trous progressif et complément (28 déc. 2026) | Trou sans propositions : toucher pour voir, puis s'évaluer ; passage après 1 bonne réponse, retour après 1 oubli ; (cbis) remplacée ; complément en encadré avec « Continuer » retardé de 2 s. | v343 ; §4.7 |
| Q31 — Boîtes de méthode de français (1re) | Fiches-listes gardées, posées seulement en texte à trous et question poussée (règle 17). La boîte « Méthodes : commentaire, dissertation, oral » devient « Méthode du commentaire » : ses 12 doublons sont retirés, 6 fiches ajoutées (27 déc. 2026). | v341 ; §5.7 règle 17 |
| Q30 — Six réponses fausses pour les trous d'un texte à trous | Oui (27 déc. 2026) : de 3 à 6 par trou, 3 tirées au hasard ; une fausse réponse choisie est écartée des 2 textes à trous suivants de la fiche. | v340 ; §5.7 règle 14 |
| Q29 — Règles tirées des 18 remarques sur les boîtes de la Révolution et de l'Empire | Validées (27 déc. 2026) : QCM de même forme (dates écrites pareil), réponse sur une seule ligne, date de la question remise en trou, termes importants entiers (termes du chapitre, dates complètes, mot sur lequel porte la question). | §5.7 règles 9, 13 et 16 |
| Q28 — Ce qu'une boîte fait apprendre | Les 8 points validés (27 déc. 2026) : l'essentiel exhaustif du chapitre (programme officiel + examens), découpage vers 15 fiches, une fiche = une connaissance, formes (c)/(d) seulement quand il y a plus à retenir, toujours un QCM, liste « à savoir » par chapitre, boîtes existantes revues d'abord, en commençant par la 1re. | §5.7 règle 16 |
| Q26 — Largeur de l'appli sur PC | Oui (26 déc. 2026) : sur PC (grand écran avec souris), toutes les pages s'élargissent à une colonne de 760 px ; téléphones et tablettes gardent 560 px au plus. | Toutes les pages (v339) |
| Q27 — Ordre des échéances dans « Révisions prioritaires » | Oui (26 déc. 2026) : une échéance dont toutes les fiches prévues sont déjà revues passe après les autres ; elle remonte dès que des fiches sont de nouveau prévues. | §2, écran « Révisions prioritaires » (v339) |
| Q22 — Formes d'une fiche : passage d'une forme à l'autre | Tableau du §4.7 (17 nov. 2026) : (a) juste du 1er coup → (b) ; (b) « Parfaitement » ou « Je sais » 2 fois de suite → (c) ou (d) ; (c) tout juste à la 1re tentative 2 fois de suite → (d) ; « Je ne sais pas » redescend d'une forme ; texte à trous noté par tentatives. |
| Q23 — Retour périodique en (b) une fois en (d) | Pas pour l'instant : la fiche reste à sa forme la plus haute (17 nov. 2026), à revoir après essai. |
| Q24 — Formes d'une fiche : délai à la montée de forme | Lecture 2 (17 nov. 2026) : retour 1 heure plus tard sous la nouvelle forme, le dernier délai restant celui d'avant ; la note suivante repart de ce délai (≈ 5 jours au lieu de 10 dans l'exemple du §4.7). |
| Q25 — Formes d'une fiche : progression affichée | Revue le 18 nov. 2026 : on garde les 4 couleurs ; la jauge compte une case par forme de chaque fiche (dernière note à chaque forme, « Je sais » vaut « Parfaitement » en QCM et en texte à trous, forme jamais posée = gris) ; fiches notées avant : une forme dépassée compte comme sue ; une forme ajoutée part en gris ; smileys inchangés. (L'idée des 8 couleurs du 17 nov. est abandonnée.) | §4.6 (v297) |
| Q21 — Liens Wikipédia sur les fiches (1 259 fiches, contraires à la règle 5 du §5.7) | Remplacés par une courte vidéo de cours sur le sujet précis quand elle existe, sinon retirés ; au fil de la relecture des boîtes (13 nov. 2026). | §5.7 |
| Q20 — Chapitres « à créer » sur la page « Le programme » | Gardés visibles à l'ouverture au public, avec la mention « bientôt disponible » (13 nov. 2026). | §7.6 |
| Q19 — Voir la Librairie sans compte | Non : on reste comme aujourd'hui, un compte gratuit est nécessaire pour accéder à l'appli et à sa Librairie (13 nov. 2026). | §7 |
| Q11 — Présentation de la page Réviser | La présentation « mixte » (trois ronds + « Comment ça marche ? ») ; les autres sont supprimées (8 nov. 2026). | §4.5 (v277) |
| Q13 — Droits sur les boîtes publiées | Une **licence non exclusive** (décision du 9 nov. 2026, qui remplace la licence exclusive du 8 nov.) : gratuite, mondiale, pour toute la durée des droits, irrévocable, avec droit de modifier, d'adapter et de proposer la boîte aux utilisateurs ; l'enseignant reste libre d'utiliser et de diffuser sa boîte ailleurs. Acceptée **une fois par boîte** (case à cocher datée, version du texte enregistrée) + clause des CGU ; il garantit que le contenu est de lui ; ses boîtes publiées restent si son compte est supprimé. Texte à faire relire par un juriste avant le lancement. | §7.2 — chantier « publication avec relecture » |
| Q14 — Catégories de la Librairie | « école & études » et « autres » (Excel mis à jour par le propriétaire, 8 nov. 2026) ; « Pays et capitales du monde » reclassée dans « autres ». Sous-niveaux de « autres » : voir Q14 bis. | §7.1 |
| Q15 — Signalement d'une erreur dans une boîte de la Librairie | Envoyé à **darwin** (Darwin Admin) ; la correction faite par darwin est ensuite envoyée à l'enseignant auteur, qui peut répondre à darwin (8 nov. 2026). | §6.5, §7.2 — chantier « publication avec relecture » |
| Q3 / Q4 — Droits et chemins de publication | Publier = proposer, relecture par darwin, un seul circuit ; modifications renvoyées automatiquement, darwin garde le dernier mot ; l'enseignant demande le retrait, darwin décide. Plan détaillé validé le 9 nov. 2026 : bouton « Publier » gardé, partage avec une classe = envoi d'office à darwin, l'enseignant n'est sollicité qu'en cas de besoin, pastille sans e-mail, boîtes déjà publiées remises en relecture, mises à jour automatiques chez ceux qui ont pris la boîte, jamais de lecture des boîtes privées non proposées ni signalées. | §7.2 — chantier « publication avec relecture » (étapes A à F) |
| Q18 — Suites de l'analyse juridique | Oui à tout (11 nov. 2026) : deux accords distincts (licence de partage + abonnement), tous deux nécessaires pour partager avec une classe ; mention de l'auteur anonyme par défaut, nom ou pseudonyme sur demande ; vidéos lisibles sans abonnement (sans compte : voir Q19) ; preuve renforcée (texte intégral, empreinte de la boîte) ; nouvelles clauses des CGU. | §7.2, CGU, confidentialité (v280) |
| Q16 — Boîtes publiées par des élèves | Sans objet : l'appli n'est pas encore publique ; à l'ouverture, seules les boîtes créées par darwin seront proposées dans la Librairie (8 nov. 2026). | §7.1, bilan de lancement |
| Q1 — « Je ne sais pas » à 3 jours, « Vague idée » à 1 jour | Voulu pour l'instant (renforcer tout de suite ce qu'on commence à savoir ; pas trop de fiches par jour). | §4.2 (v253) |
| Q2 — Prix et noms des formules | Les CGV font foi ; site vitrine corrigé. | §7.4, site (v253) |
| Q7 — Modifier la classification d'une boîte classée | Oui, lien « Modifier » tant qu'elle n'est pas publiée. | §5.4 (v253) |
| Q9 — Prendre une boîte de la Librairie dans le compte enseignant | Bouton « Ajouter aux révisions » / « Retirer des révisions » (révisions du compte élève) ; « Ajouter à mes révisions » / « Retirer de mes révisions » dans le compte élève. | §3.2 (v257) |
| Q12 — Où ranger le fichier des boîtes toutes prêtes | Dans un dépôt GitHub privé séparé (« Fiches-contenu »), jamais dans le dépôt public de l'appli ; Darwin Admin l'importe directement (7 nov. 2026). | §7 (v273) |
| Q10 — Titre de la page Organisation | « Organisation de mes boîtes de fiches » (5 nov. 2026, pour les deux comptes). | §5.3 (v264) |
| Q6 — Différences élève / enseignant | Agenda par compte ; classes du compte utilisé dans l'organisation, le reste commun ; pas de révisions dans le compte enseignant (Réviser grisé, ni dans/hors révisions, ni progression) ; échéances données à une classe sans effet sur ses propres révisions ; nouvelle boîte du compte enseignant hors révisions. | §3.2, §4.3, §4.5, §6.4 (v256) |
| Q5 — Supprimer « Mes créations » | Oui, après vérification. « Mes fiches » ouvre directement l'organisation. Remplacé par un filtre Publiées / Non publiées qui grise le reste ; recherche par classification et par tags abandonnée. | §5.3, §5.5 (v254) |

---

## 9. Demandes

> Écrivez ici ce que vous voulez changer, avec vos mots. Une demande par
> puce. Claude les réalise, puis les déplace dans le journal des
> changements.
>
> Modèle : `- [ ] (date) Ce que je veux…`

- [ ] (16 nov. 2026) Niveaux d'une fiche pour un apprentissage progressif
  (QCM → question → texte à trous → question poussée) : règles décidées
  le 17 nov. (§4.7) ; étapes 1 et 2 faites (v296), jauge (v297), écran
  du texte à trous (v298), vérification automatique et saisie des formes
  poussées (v299) ; essai en cours avec des élèves. Reste : rédaction des
  formes poussées des boîtes toutes prêtes, lot par lot.
- [ ] 

---

## 10. Journal des changements

| Version | Date | Changements |
|---|---|---|
| v386 | 2 janv. 2027 | Demande du propriétaire : le score du jour devient « Mes points » ; un appui ouvre une fenêtre avec les points d'aujourd'hui, d'hier, de la meilleure journée, de la semaine en cours, de la semaine dernière, de la meilleure semaine et le total. Les points sont enregistrés dans le compte et additionnés sur tous les appareils de l'élève (Q41, mise à jour de la base à exécuter). |
| v385 | 2 janv. 2027 | Remarques du propriétaire : Organisation, boutons « + Créer une boîte » et « Choisir une boîte dans la Librairie » ; page Réviser, les trois ronds côte à côte sur un écran plus large que haut (PC). Contenu : anglais du brevet, fiches « whom » (réponse plus claire, complément) et « despite » (exemple avec un verbe en -ing). |
| v384 | 2 janv. 2027 | Page Réviser sur PC (retouches du propriétaire) : dégradé de la couleur du compte sur toute la largeur, derrière le robot aussi ; titre de la boîte centré ; les « +1, +2… » qui volent vers le score du jour restent visibles jusqu'au compteur (plus gros, contour clair). |
| v383 | 2 janv. 2027 | Page Réviser sur PC (schéma du propriétaire) : le robot à gauche, du haut de l'écran jusqu'à la fiche ; à sa droite, le bandeau (navigation, score du jour, jour / nuit), le titre de la boîte, la barre de la boîte et la vidéo, puis la place des boutons de note ; la fiche juste en dessous. Téléphone inchangé. |
| v382 | 2 janv. 2027 | Copie de test : quand l'accès Netlify expire, le fichier de configuration n'est plus remplacé par la page de connexion (l'appli demandait l'adresse du serveur) ; la copie déjà en cache est gardée. |
| v381 | 2 janv. 2027 | Page Réviser (essai du propriétaire sur la copie de test, PC) : les boutons de note gardent leur vraie hauteur même quand ils sont cachés (ils chevauchaient les fiches du dessous) ; place pour « N fiches à revoir » sur deux lignes ; en QCM et en texte à trous, ce message est masqué et la fiche QCM ne dépasse plus ; robot plus petit dans le bandeau sur PC ; bouton de choix des boîtes (« CM… ») de nouveau caché. |
| v380 | 2 janv. 2027 | Page Réviser en mise en page qui s'adapte toute seule (demande du propriétaire) : boutons de note au-dessus de la fiche, fiche qui prend toute la place qui reste, « N fiches à revoir » en bas ; en QCM, la fiche monte sous le haut de page. Réglages de positions retirés de Darwin Admin (restent largeur de la fiche sur téléphone, jauge de la boîte, durées). |
| v379 | 2 janv. 2027 | Page Réviser (capture PC du propriétaire) : plus aucun chevauchement — les boutons de note, la fiche et les délais se placent sous le haut de page réellement occupé (bandeau, barre de la boîte, bouton vidéo), sur tous les écrans. Sur écran large : le titre de la boîte monte dans le bandeau du haut et la barre de la boîte (jauge, vidéo, remarque) se met à côté du robot (une ligne gagnée). Contenu : compléments des deux boîtes « grandes œuvres et leurs auteurs » remis sur les bonnes fiches (ils avaient glissé d'un cran). |
| v378 | 2 janv. 2027 | Q41 (décision du propriétaire) : plus de « Synchronisé » dans le bandeau quand tout est enregistré ; le repère n'apparaît qu'en cas de souci (« Hors ligne », ou réponses en attente depuis plus de 8 secondes). |
| v377 | 2 janv. 2027 | Remarques du propriétaire. Avec un bouton « Continuer », l'animation de la barre de progression se joue juste après l'effet de la réponse et le bouton apparaît en même temps (plus d'attente de 2 secondes). Bandeau : pastille élève / enseignant seulement sur l'accueil ; bouton d'aide « ? » retiré. |
| v376 | 1er janv. 2027 | Remarques du propriétaire. Listes de fiches : plus de bouton « toutes les formes », chaque fiche toujours affichée en entier. « Signaler » devient « Faire un commentaire » (pages « Commentaires », « Commentaires reçus / envoyés ») ; le drapeau de ses propres fiches devient « Marquer cette fiche à corriger ». Barre de progression : une note par case qui s'allume ou s'éteint ; score du jour dans le bandeau, avec des « +N » qui rejoignent le compteur. Contenu : verbes irréguliers (3 boîtes), la question ne donne que le verbe en français. |
| v375 | 1er janv. 2027 | Effet de mémorisation plus rapide après une bonne réponse (« Je savais », « Parfaitement », QCM juste du premier coup) ; rythme inchangé après une erreur. |
| v374 | 1er janv. 2027 | Classement sur ordinateur (remarque du propriétaire) : plus de glisser à la souris (un clic sur une liste faisait suivre la ligne à la souris) ; deux flèches ‹ › aux bords de la ligne, du côté où il reste des listes à voir. |
| v373 | 1er janv. 2027 | Remarques du propriétaire. Organisation : barre de progression toujours affichée et alignée à droite (plus de boutons « nombre / barre » ni de nombre) ; libellé de l'état du filtre « révision » à côté de son bouton, centré. Classement (Librairie et partout ailleurs) : listes en cascade sur une seule ligne qui coulisse horizontalement, plus de blocs emboîtés. QCM : les fausses réponses s'affichent comme la bonne, 1re ligne seulement (avant, elles s'affichaient en entier et la bonne réponse, plus courte, se repérait sur 441 fiches) ; le « : » final de la 1re ligne ne s'affiche plus. Contenu : 15 remarques (philosophie de terminale, CP, verbes irréguliers), nouvelles règles d'écriture (§5.7 règle 13), Q40. |
| v372 | 1er janv. 2027 | Barre de progression des fiches : les cases remplies sont toujours toutes à gauche, les vides à droite (plus de case éteinte au milieu). |
| v371 | 1er janv. 2027 | Barre de progression des boîtes et dossiers : couleur unie qui passe du rouge au violet à mesure qu'elle avance (même palette que les cases des fiches, inchangées). |
| v370 | 31 déc. 2026 | Correction (remarque du propriétaire) : en question simple avec effet de mémorisation, l'étiquette « Question » et sa barre de progression, estompées pendant l'effet, reviennent à la fin (même sans complément), pour qu'on voie l'animation des cases. |
| v369 | 31 déc. 2026 | Correction (remarque du propriétaire) : en texte à trous (et dans toutes les formes), la barre de la fiche garde l'état du début de la question jusqu'à la note ; les cases gagnées s'animent toutes après la note (elles s'allumaient avant, sans animation, quand les trous trouvés étaient enregistrés). |
| v368 | 31 déc. 2026 | Correction (remarque du propriétaire) : avec 2 ou 3 cases à allumer, certaines s'allumaient d'un coup — l'enregistrement de la fiche sur le serveur la redessinait pendant l'animation. |
| v367 | 31 déc. 2026 | Animation de la barre de progression : temps fixe par case (l'animation dure plus longtemps quand plus de cases changent) ; la dernière case reste plus longtemps en évidence. |
| v366 | 31 déc. 2026 | Barre de progression : couleurs du rouge au violet, le cyan au milieu ; après chaque réponse, les cases qui s'allument ou s'éteignent s'animent avant la fiche suivante (la fiche ne s'efface plus à la fin de l'effet de mémorisation). |
| v365 | 31 déc. 2026 | Révision : la fiche ne se retourne plus en question simple (b) ni en question poussée (d) ; la réponse apparaît sous la question, comme pour les autres formes, et la barre de progression reste visible. |
| v364 | 31 déc. 2026 | Nouvelle barre de progression (§4.6) : une case par élément à mémoriser (QCM 2, question 3, texte à trous 2 par trou + 1, question poussée 3), qui recule quand l'élève régresse ; sur la fiche, à côté de « Question », à la place des pastilles « QCM », « Texte à trous », « Approfondie », cases de l'orange au violet ; barre continue du même dégradé pour les boîtes et les dossiers. Couleurs de la jauge retirées de Darwin Admin. |
| v363 | 31 déc. 2026 | Effet de mémorisation en QCM : la bonne réponse remonte sous la question (fausses réponses repliées en douceur) aussi pour les fiches sans complément. |
| v362 | 31 déc. 2026 | Effet de mémorisation : à la fin, le trait des termes barrés s'estompe doucement et ils redeviennent normaux (§5.7, règle 13). Contenu : termes opposés à la notion barrés (9 fiches) et contrôle automatique. |
| v361 | 31 déc. 2026 | Effet de mémorisation : un terme nié apparaît d'abord net, puis un trait le barre en animation, de gauche à droite ; il reste barré jusqu'à la fin de l'effet (§5.7, règle 13). |
| v360 | 31 déc. 2026 | Compte enseignant : sur la page d'une boîte de la Librairie, « Proposer à une classe » remplace « Ajouter aux révisions » ; on coche une ou plusieurs classes, la boîte arrive dans leurs boîtes partagées et la messagerie de chaque classe l'annonce (§3.2, §6.1). Contenu : Q39 (questions qui citaient leurs propositions, maths de 1re relues). |
| v359 | 30 déc. 2026 | Listes de fiches : un terme important nié (« ! ») est barré, pour le voir en relisant (§5.7, règle 13). Contenu : règle 20 (trous courts, bonne réponse pas plus complète que les fausses, terme technique en trou, fausses réponses qui se lisent seules, accord question / réponse) et « ce sur quoi porte la question est en surbrillance » ; 15 remarques traitées (enseignement scientifique et philosophie de terminale) ; nouveau contrôle automatique des trous (Q37) ; voies technologiques de terminale relues (6 boîtes, 100 fiches) ; liste des fiches à vérifier chaque année élargie (santé, économie, climat : 168 fiches). |
| — | 24 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : nouvelle règle des textes à trous (§5.7, règle 11) — tant qu'une information est à apprendre, elle est un trou ; fiche « apologue » corrigée ; contrôle automatique ajouté ; les 1 573 textes signalés dans la Librairie ont été relus : 178 réécrits (informations mises en trous, sujets nommés), les autres acceptés (mots de liaison, sujet déjà donné par la question). |
| — | 24 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : lot 13 — formes (c) et (d) écrites pour les 20 boîtes de 4e dont la vidéo est transcrite (326 fiches, 97 extraits de vidéo), tous les contrôles automatiques à zéro ; quelques questions de QCM qui citaient leurs propositions reformulées. |
| — | 24 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : fin du lot 12 — formes (c) et (d) écrites pour les 25 boîtes de 3e « r37- » dont la vidéo est transcrite (393 fiches, 120 extraits de vidéo), avec tous les contrôles automatiques à zéro. |
| — | 24 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : fausses réponses des textes à trous — 362 fiches corrigées : plus de fausse réponse qui est la bonne réponse d'un autre trou (sauf boîtes de langue), plus de « seulement » / « uniquement » qui trahit la bonne réponse (§5.7, règle 9) ; contrôle automatique ajouté. Formes (c)/(d) de 12 boîtes de français de 3e de plus. |
| — | 23 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : 84 questions de QCM qui citaient encore une partie de leurs propositions (« Le cuivre est-il conducteur ou isolant ? », « joyeux ou fâché ? »), surtout au primaire, reformulées (§5.7, règle 9), et les fausses réponses « Ni l'un ni l'autre », « Les deux », « Aucun des deux » remplacées ; le contrôle automatique les repère maintenant. Formes (c)/(d) de 7 nouvelles boîtes de 3e. |
| — | 25 nov. 2026 | Contenu seulement (remarques du soir) : nouvelles règles des textes à trous (§5.7, règle 11) — énumérations entières en trous, groupe nominal entier, calculs qui disent ce qu'ils calculent, langues reliées à la question (a) ; boîte d'anglais des temps réécrite ; 8 textes bancals du passage précédent réécrits ; 81 textes corrigés dans toute la Librairie (24 calculs, 55 énumérations, 2 groupes nominaux). |
| — | 22 déc. 2026 | Contenu seulement : lot 35 — formes (c) et (d) de 4 boîtes de SES de 1re (marchés et monnaie, socialisation, contrôle social et déviance, risques et assurance ; 64 fiches). |
| — | 22 déc. 2026 | Contenu seulement : lot 34 — formes (c) et (d) de 4 boîtes de SVT de 1re (écosystèmes, génétique et santé, lithosphère, enzymes ; 63 fiches). |
| — | 22 déc. 2026 | Contenu seulement : lot 33 — formes (c) et (d) de 4 boîtes de 1re (oxydoréduction et dosages, méiose et mutations, expression des gènes, immunité ; 69 fiches), sans application numérique. |
| — | 22 déc. 2026 | Contenu seulement : lot 32 — formes (c) et (d) de 4 boîtes de physique-chimie de 1re (énergie et ondes, quantité de matière et Lewis, champs, électricité ; 70 fiches), sans application numérique. |
| — | 22 déc. 2026 | Contenu seulement : lot 31 — formes (c) et (d) de 4 boîtes de maths de 1re (exponentielle, géométrie repérée, produit scalaire, trigonométrie ; 65 fiches), sans application numérique. |
| — | 21 déc. 2026 | Contenu seulement : lot 30 — formes (c) et (d) de 4 boîtes de maths de 1re (dérivées, second degré, suites, probabilités ; 68 fiches). |
| — | 22 déc. 2026 | Contenu seulement : plus d'applications numériques dans les formes (c) et (d) ; 41 textes à trous réécrits (maths, chimie, physique, SES, SNT) : la règle seule, et une question (d) qui demande plus que la question (b). |
| — | 25 déc. 2026 | Contenu : règle « le cas général plutôt qu'une valeur, et des formes liées » (§5.7 règle 11), tirée des remarques du propriétaire sur la boîte « Nombre dérivé et tangente » ; 4 fiches de cette boîte reprises (sécante avec son contexte, f'(x) de la fonction carré et de la fonction inverse, tangente à la parabole en a) ; lots 39 et 40 (maths et physique de 1re, 127 fiches). |
| — | 24 déc. 2026 | Contenu : règles d'écriture des termes importants (§5.7 règle 13), tirées des remarques du propriétaire ; termes des 7 boîtes d'essai réécrits (113 fiches, plus de termes sur les 2 questions de calcul) ; contrôle automatique ajouté. |
| v358 | 29 déc. 2026 | Plantage de Safari et Firefox sur Mac confirmé corrigé par la v357 ; liens d'essai et diagnostic provisoire de la Librairie retirés. |
| v357 | 29 déc. 2026 | Correction probable du plantage de Safari et Firefox sur Mac dans la Librairie : les listes de classement ne sont plus effacées pendant que le menu de macOS se referme. |
| v356 | 29 déc. 2026 | Liens d'essai provisoires (« ?essai=1 » à « ?essai=6 ») qui retirent chacun un effet d'affichage des blocs de la Librairie, pour trouver la cause du plantage sur Mac. |
| v355 | 29 déc. 2026 | Diagnostic du plantage de la Librairie complété : rapport entier (plus coupé), battement de la page, boîtes déjà en révision et « j'aime » comptés. |
| v354 | 29 déc. 2026 | Diagnostic du plantage de Safari sur Mac plus précis : la boîte en cours et l'étape (construction, insertion, dessin à l'écran). |
| v353 | 29 déc. 2026 | Diagnostic : si le navigateur recharge la page en pleine Librairie (plantage de Safari sur Mac avec le filtre « 3ème »), l'appli le signale au démarrage suivant dans l'onglet « Erreurs » de Darwin Admin, avec ce qu'elle était en train d'afficher. |
| v352 | 29 déc. 2026 | Librairie, administrateur seulement : les boîtes à jour (toutes leurs fiches au format actuel : termes importants et 6 fausses réponses) ont un fond vert, les boîtes publiées ou mises à jour depuis moins de 3 jours un fond jaune avec la date, les boîtes de la dernière importation (boîtes toutes prêtes modifiées ensemble par « Importer la dernière version ») un fond orange ; filtre « Toutes / À jour / Mises à jour récemment / Dernière importation » au-dessus de la liste. |
| v351 | 29 déc. 2026 | Corrigé : en révision, la bulle de remarque de la première fiche manquait quand les droits d'administrateur arrivaient après son affichage. |
| v350 | 29 déc. 2026 | Remarque du propriétaire. Effet de mémorisation en QCM, quand la fiche a un complément : les fausses réponses se replient dès le début, la bonne réponse et le complément remontent vers la question, puis les termes importants sont mis en avant (sur téléphone, une fiche haute cachait sinon le bas de la fiche pendant tout l'effet). Une remarque sur une fiche joint aussi ses termes importants, la forme posée et son origine (Librairie, classe, boîte toute prête), pour comprendre une animation qui manque. |
| v349 | 28 déc. 2026 | Remarques du propriétaire. Effet de mémorisation en QCM : « Continuer » arrive dès que le complément est redevenu net ; les éléments d'une réponse en liste restent flous jusqu'à leur tour ; les fausses réponses se replient en douceur au lieu de disparaître d'un coup ; la feuille garde sa taille (comme les fiches derrière). Texte à trous sans propositions : un trou peut porter une indication du type de réponse attendu (« quand ? », « qui ? »), affichée à la place du « ? » ; ajoutée à la boîte « la Première Guerre mondiale » (1re). |
| v348 | 28 déc. 2026 | Effet de mémorisation (remarque du propriétaire) : quand la réponse est une liste courte (« France, Royaume-Uni, Russie », « L'Assemblée nationale et le Sénat », une conjugaison), chaque élément est mis en avant à son tour après la réponse. Contenu : plus aucune question ne cite la classe (« Terminale : », « En terminale ») ; dans les deux boîtes de dérivation de 1re, les fiches de terminale déjà couvertes par les boîtes de terminale (ln, ln(u), sin, cos, e^u) sont retirées. |
| v347 | 28 déc. 2026 | Correction (remarque du propriétaire) : en forme (b) avec complément, l'étiquette « Question » disparaissait à la fin de l'animation et toute la fiche remontait sous le trait bleu ; elle reste maintenant à sa place. |
| v346 | 28 déc. 2026 | Remarques du propriétaire sur l'effet de mémorisation (forme (b)) : la réponse apparaît juste sous la question, sans grand blanc ; le complément « À retenir aussi » reste visible mais flou pendant l'animation et devient net à la fin, après la réponse ; avec un complément, plus de passage automatique à la fiche suivante : bouton « Continuer » (après 2 secondes). Tests automatiques : contrôle des noms inconnus dans le code (après la panne de la v343). |
| v345 | 28 déc. 2026 | Correction urgente : depuis la v343, l'appli ne démarrait plus quand une révision reprenait à l'ouverture (reste de l'ancienne forme (cbis) dans l'affichage de la question). Autre correction : pendant la copie des vraies boîtes sur la copie de test, les avis de suppression envoyés en direct par le serveur faisaient une erreur dans l'appli (sans conséquence) ; ils sont maintenant ignorés. |
| v344 | 28 déc. 2026 | Copie de test (Q32) : dans les Réglages de la copie de test, un administrateur peut « Copier ses boîtes de la vraie base » — dossiers, boîtes, fiches avec leur progression et agenda sont lus dans la vraie base (sans rien y changer) et remplacent ceux de son compte de test ; les classes ne sont pas copiées. |
| v343 | 28 déc. 2026 | Texte à trous progressif (§4.7) : un trou trouvé du premier coup est posé ensuite sans propositions (« Voir le mot », puis « Je le savais / Je ne le savais pas ») ; tous les trous retrouvés sans aide 2 fois de suite → question poussée. La forme (cbis) et son interrupteur disparaissent. Complément de réponse plus visible : encadré « À retenir aussi » sous la réponse (il la rejoint à la fin de l'animation) ; avec un complément, « Continuer » n'apparaît qu'après 2 secondes. Effet de mémorisation : un terme nié dans la question (« à ne pas confondre avec un registre ») est barré pendant sa mise en avant (§5.7 règle 13) ; 5 fiches marquées. |
| v342 | 28 déc. 2026 | Page d'une boîte : une fiche-liste de méthode ne montre que son texte à trous et sa question poussée. Contenu (règles 18 et 19) : fiches sans utilité pour l'exercice retirées des boîtes de méthode de français, définitions des figures de style ajoutées en texte à trous et question poussée. |
| v341 | 27 déc. 2026 | Fiches-listes de méthode : posées seulement en texte à trous (un trou par étape) puis en question poussée (règle 17) ; 11 fiches converties dans « Méthode et outils de la dissertation » et « Réussir l'oral ». |
| v340 | 27 déc. 2026 | Texte à trous : chaque trou peut avoir de 3 à 6 réponses fausses, 3 tirées au hasard à chaque fois (comme le QCM) ; une fausse réponse choisie par l'élève est écartée des 2 textes à trous suivants de la fiche. L'éditeur d'une fiche garde les réponses fausses en plus de ses 3 cases. |
| v339 | 26 déc. 2026 | Décisions Q26 et Q27 : sur PC, toutes les pages s'élargissent à 760 px (téléphones et tablettes inchangés) ; dans « Révisions prioritaires », une échéance dont toutes les fiches prévues sont déjà revues passe après les autres. |
| v338 | 26 déc. 2026 | Révisions prioritaires (remarque du propriétaire) : le nombre de fiches sous le titre de chaque échéance est retiré, il figure déjà dans le bouton « Réviser ». Contenu : règle 15 du §5.7 (plus d'application numérique au collège et au lycée : la fiche demande la formule ou la méthode, l'exemple chiffré passe dans le complément ; 160 fiches de physique-chimie et de maths reprises). |
| v337 | 26 déc. 2026 | Remarques du propriétaire : au QCM, une fausse réponse choisie par l'élève est écartée des 2 QCM suivants de la fiche (s'il reste assez d'autres fausses réponses), pour ne pas entretenir le doute ; en « Révisions prioritaires », le robot conseille aussi de passer à une autre boîte quand celle-ci est revue (avant, seul le message sous la fiche) ; export et import de fiches retirés des Réglages (une demande de copie des données se traite par courriel, voir la feuille de route d'exploitation). |
| v336 | 26 déc. 2026 | Révisions prioritaires (remarque du propriétaire) : les deux boutons « nombre de fiches / barre d'apprentissage » sont retirés ; la jauge de chaque échéance passe à droite, sous la date, et le nombre de fiches s'affiche à gauche, sous le titre. La bulle de remarque des pages donne maintenant le vrai titre de la page. |
| v335 | 26 déc. 2026 | Nouveau (demande du propriétaire) : pour l'administrateur, une bulle ronde en bas à gauche de chaque page permet d'envoyer une remarque ou une demande sur la page affichée, pendant qu'il utilise l'appli. Claude la reçoit avec le nom de la page (et de la boîte ouverte, s'il y en a une). « #diag » fonctionne aussi depuis cette bulle. |
| v334 | 26 déc. 2026 | Corrigé (trouvé grâce au diagnostic) : la liste des fiches à envoyer au serveur gardait la même fiche en plusieurs exemplaires, et grossissait à chaque ouverture ; leur envoi, fiche par fiche, bloquait le démarrage si longtemps que l'agenda n'était jamais relu sur le serveur. Les échéances de classe, intactes sur le serveur, n'apparaissaient donc plus. La liste n'a plus de doublons, l'envoi se fait par paquets et en tâche de fond, et l'agenda est relu avant. |
| v333 | 25 déc. 2026 | Corrigé : l'administrateur pouvait perdre ses bulles de remarque quand la synchronisation du démarrage n'aboutissait pas ; ses droits sont maintenant lus dès l'ouverture, sans attendre la synchronisation. Le diagnostic « #diag » montre aussi les étapes du démarrage (celui en cours et le précédent), pour voir où il s'arrête. |
| v332 | 25 déc. 2026 | Diagnostic : une remarque « #diag » joint aussi ce que le serveur sait des échéances (agenda du compte avec les échéances supprimées et leur date, échéances enregistrées dans chacune de ses classes), pour comprendre la disparition d'échéances de classe. |
| v331 | 25 déc. 2026 | Corrigé : des échéances données à ses propres classes avaient disparu de l'agenda de l'enseignant (et donc de son compte élève), alors que les élèves les voyaient encore. Une échéance encore partagée avec la classe mais absente de son agenda y est remise automatiquement (supprimer soi-même une échéance la retire aussi de la classe). Pour trouver la cause, l'appli note désormais chaque échéance retirée de l'agenda, et le diagnostic « #diag » montre cette liste, ainsi que toutes les boîtes qui portent le même nom que celle de la remarque. Nouveau : la flèche des vecteurs (v⃗, AB⃗), qui s'affichait en carrés sur téléphone, est dessinée par l'appli et par Darwin Admin. |
| v330 | 25 déc. 2026 | Corrigé (trouvé grâce au diagnostic) : une même boîte partagée deux fois dans une classe donne deux exemplaires ; l'appli n'en garde qu'un, mais une échéance pouvait viser l'autre, d'où « 0 boîte à réviser » chez les élèves. Les exemplaires d'une même boîte sont maintenant reconnus comme une seule boîte, et les échéances qui visaient un exemplaire disparu sont corrigées (aussi pour les élèves) à la synchronisation de l'enseignant. |
| v329 | 25 déc. 2026 | Outil de diagnostic pour l'administrateur : une remarque qui contient « #diag » joint l'état de ses échéances à venir et de ses boîtes de classe (noms et identifiants, sans le contenu des fiches), pour comprendre un affichage inattendu des Révisions prioritaires. |
| v328 | 24 déc. 2026 | Corrigé : pour une échéance donnée à sa propre classe, la liste de ses boîtes gardée sur l'appareil pouvait être vide ou ancienne ; elle est maintenant relue sur le serveur à chaque synchronisation, pour que les Révisions prioritaires de l'élève qu'on est aussi retrouvent la boîte. |
| v327 | 24 déc. 2026 | Corrigé : sous une échéance donnée à sa propre classe, les Révisions prioritaires ne retrouvaient pas la boîte quand son original avait été supprimé ; elles s'appuient maintenant aussi sur les boîtes réellement partagées avec la classe, donc sur la copie reçue en élève. |
| v326 | 24 déc. 2026 | Corrigé : avec un même compte enseignant et élève de sa classe, une boîte de la classe dont l'original a été supprimé du compte n'existait nulle part côté élève (ni dans l'Organisation, ni sous l'échéance des Révisions prioritaires). Le profil élève en reçoit maintenant une copie, comme un élève ; elle reste cachée dans le profil enseignant. Les boîtes dont l'original existe toujours ne sont pas copiées (pas de doublon). |
| v325 | 24 déc. 2026 | Corrigé : une échéance donnée à sa propre classe, quand on a aussi rejoint cette classe en élève (même compte), n'apparaissait pas dans les « Révisions prioritaires », alors qu'elle s'affichait dans l'agenda élève ; ses boîtes de classe sont maintenant prises en compte (la copie reçue par l'élève ou, avec le même compte, la boîte d'origine). Une boîte mise en pause reste hors des révisions. |
| v324 | 24 déc. 2026 | QCM : de 3 à 6 réponses fausses, 3 tirées au hasard à chaque fois (essai sur la poésie et la Première Guerre mondiale de 1re) ; règle 14 du §5.7. Page de révision sur PC (écran large et peu haut) : fiche plus large (jusqu'à 680 px) et un peu plus haute, pour éviter l'ascenseur. Nouveau texte : « Réponds dans ta tête, touche la fiche pour voir la réponse, puis évalue-toi ». |
| v323 | 23 déc. 2026 | Termes importants soulignés de pointillés dans les listes de fiches ; Darwin Admin les montre à l'import. Termes écrits pour 6 nouvelles boîtes de 1re (histoire, géographie, SVT, physique, SES, maths). |
| v322 | 23 déc. 2026 | Effet de mémorisation (en essai) : avec des termes importants, la question s'efface sauf ces termes, qui sont mis en avant un par un, puis la réponse, avant la fiche suivante (mise en avant par estompement, sans surlignage ; la question revient à la fin) ; en forme (b), la réponse s'affiche sous la question (plus de retournement) et l'effet suit l'évaluation. Termes écrits pour les 17 fiches de « 1ère — Français : la poésie du XIXe au XXIe siècle ». |
| v321 | 23 déc. 2026 | Corrigé : les boîtes à réviser d'un évènement de classe n'arrivaient pas chez les élèves — en ouvrant « Mes classes », l'appli renvoyait la liste sans les boîtes choisies dans la classe (liste vide) ; et les boîtes liées depuis « Mon agenda » étaient ignorées dans le compte enseignant (boîtes « en pause »). Il suffit que l'enseignant rouvre « Mes classes » pour que ses évènements soient renvoyés avec leurs boîtes. |
| v320 | 23 déc. 2026 | Page d'une boîte : bloc Librairie / Classification avant le bloc Fiches ; « Retirer de la Librairie » pour l'administrateur (pour reclasser une boîte publiée sans classification). Agenda : avec un même compte enseignant et élève, l'échéance donnée à sa propre classe apparaît aussi dans l'agenda du profil élève quand on a rejoint cette classe. |
| v319 | 23 déc. 2026 | Classes : plus de bouton « + Dossier », boîtes d'une classe rangées automatiquement (niveau, matière), chez l'élève avec ses autres boîtes (picto de classe) ; « + Ajouter une boîte » et « + Ajouter un évènement » à la place des nombres de boîtes et d'évènements ; évènement de classe : choix parmi les boîtes partagées avec la classe (Librairie comprise), blocs « Boîtes à réviser » et « Commentaires » séparés, échec d'envoi à la classe signalé ; réception des évènements par l'élève fiabilisée (une boîte en erreur ne bloque plus l'agenda). Sons : volume identique d'une fois sur l'autre (sons calculés une seule fois), sons propres aux boutons « Valider / Confirmer / OK » et « Annuler ». Script à exécuter : supabase/v319_classes_rangement_migration.sql. |
| v318 | 22 déc. 2026 | Sons : retournement de fiche encore plus doux (souffle grave, filtré, plus bas) ; le clic des boutons devient un claquement sec façon baguettes de batterie, sans note. |
| v317 | 22 déc. 2026 | Sons : retournement de fiche plus doux (souffle plus grave et feutré) ; petit clic discret sur tous les autres boutons et liens de l'appli ; le réglage devient « Sons de l'appli ». |
| v316 | 22 déc. 2026 | Sons pendant les révisions : fiche retournée, choix d'une réponse dans un texte à trous (ou trou dévoilé), bonne réponse, « encore un essai », raté, et un son par bouton d'auto-évaluation (de plus en plus aigu de « je ne savais pas » à « parfaitement »). Sons doux fabriqués par l'appli, sans fichier ; réglage « Sons pendant les révisions » (activé par défaut) dans Réglages. |
| v315 | 22 déc. 2026 | Organisation : le bouton de filtre « révision » a 3 états (toutes les boîtes, en cours seulement, en pause seulement), avec un picto pause + lecture dont les couleurs montrent l'état ; picto pause orange à côté des noms de boîtes. |
| v314 | 21 déc. 2026 | Organisation : par défaut, les boîtes en pause sont grisées ; le bouton de filtre « pause » les masque (avec les dossiers qui n'ont que des boîtes en pause) pour n'afficher que les boîtes en cours de révision. |
| v313 | 21 déc. 2026 | Mots et pictos des révisions : « Retirer de mes révisions » devient « Mettre en pause la révision » (picto pause, deux barres), « Ajouter à mes révisions » devient « Continuer à réviser » (picto lecture, triangle) dans le menu d'une boîte ; mêmes pictos à côté des noms de boîtes et sur le bouton de filtre qui grise les boîtes en pause ; messages de confirmation et Librairie (boîte déjà prise) dans les mêmes mots. |
| v312 | 21 déc. 2026 | Organisation : « Retirer de mon organisation » dans le menu ⌄ d'une boîte (boîte à moi supprimée avec ses fiches ; boîte de la Librairie : copie et progression effacées, place gratuite libérée). |
| v311 | 21 déc. 2026 | Organisation rangée automatiquement : un dossier par niveau puis par matière, d'après la classification des boîtes (pas de dossier s'il n'y a qu'un niveau ou qu'une matière ; « Autres » et « À classer » à la fin) ; plus de création, de renommage ni de déplacement de dossier ; classification obligatoire à la création, plus de choix du dossier (ni pour une boîte de la Librairie) ; « Modifier la classification » dans le menu d'une boîte. Les anciens dossiers faits à la main disparaissent. |
| — | 21 déc. 2026 | Contenu seulement : lot 29 — formes (c) et (d) de 4 boîtes de 2nde (France : mobilités et milieux, géométrie, organisme pluricellulaire ; 69 fiches). |
| — | 21 déc. 2026 | Règle 12 du §5.7 (« une question, une seule bonne réponse ») et contrôle automatique ; relecture de toute la Librairie : 89 questions reformulées pour n'attendre qu'une réponse sans leurs propositions. |
| — | 21 déc. 2026 | Contenu seulement : lot 28 — formes (c) et (d) de 4 boîtes de 2nde (réseaux sociaux, photo numérique, diplôme et emploi, anglais ; 70 fiches) ; 3 questions de la boîte « évolution des objets et cycle de vie » reformulées pour n'admettre qu'une réponse. |
| — | 20 déc. 2026 | Contenu seulement : lot 27 — formes (c) et (d) de 4 boîtes de 2nde (Python, probabilités, démarche des SES, le marché ; 73 fiches). |
| — | 20 déc. 2026 | Contenu seulement : lot 26 — formes (c) et (d) de 4 autres boîtes de langues de 2nde (anglais : générations, travail ; espagnol : la ville ; allemand : générations ; 68 fiches). |
| — | 20 déc. 2026 | Contenu seulement : lot 25 — formes (c) et (d) de 4 boîtes de langues de 2nde (anglais, espagnol, allemand, italien ; 67 fiches) ; le texte à trous est la phrase de l'exercice, la forme (d) en demande la traduction. |
| — | 20 déc. 2026 | Contenu seulement : lot 24 — formes (c) et (d) de 4 boîtes de 2nde (littérature d'idées, grammaire, argumentation, EMC ; 69 fiches) ; en grammaire, le texte à trous est un petit exercice de deux phrases qui s'opposent. Vidéos candidates : l'outil de transcription traite aussi des vidéos proposées pour remplacer celles qui sont trop courtes. |
| — | 19 déc. 2026 | Contenu seulement : lot 23 — formes (c) et (d) de 4 boîtes de français de 2nde (figures de style, poésie, théâtre, roman ; 69 fiches) ; deux questions de QCM en « oui / non » reformulées. |
| — | 19 déc. 2026 | Contenu seulement : lot 22 — formes (c) et (d) de 4 boîtes de SVT de 2nde (érosion et paysages, métabolisme et enzymes, microbiote, procréation ; 67 fiches, extraits de vidéo) ; six questions de QCM en « oui / non » ou qui citaient leurs propositions reformulées. |
| — | 19 déc. 2026 | Contenu seulement : lot 21 — formes (c) et (d) de 4 boîtes de 2nde (forces, synthèse chimique, ADN et biodiversité, sols et agrosystèmes ; 67 fiches, extraits de vidéo) ; six questions de QCM qui citaient leurs propositions ou se répondaient par « oui / non » reformulées. |
| — | 19 déc. 2026 | Contenu seulement : lot 20 — formes (c) et (d) de 4 autres boîtes de physique-chimie de 2nde (électricité et capteurs, transformations, son, lumière ; 68 fiches, extraits de vidéo) ; trois questions de QCM en « oui / non » reformulées. |
| — | 19 déc. 2026 | Contenu seulement : lot 19 — formes (c) et (d) de 4 boîtes de physique-chimie de 2nde (mouvements et forces, corps purs et mélanges, atome, ions et mole ; 74 fiches, extraits de vidéo) ; une question de QCM en « oui / non » reformulée. |
| — | 19 déc. 2026 | Contenu seulement : la remarque « réponses trop longues » (Afrique australe) est retirée — le propriétaire regardait la question poussée (d) en la prenant pour le QCM (a), la liste des fiches ne montrant que la forme la plus poussée sans le bouton « toutes les formes ». La boîte retrouve sa première version, et la consigne « textes à trous courts » est supprimée de la règle 11. |
| — | 19 déc. 2026 | Contenu seulement : lot 18 — formes (c) et (d) de 4 autres boîtes de maths de 2nde (équations et tableaux de signes, calcul littéral, systèmes, arithmétique ; 66 fiches, 22 extraits de vidéo) ; deux questions de QCM en « oui / non » reformulées. |
| — | 19 déc. 2026 | Contenu seulement : lot 17 — formes (c) et (d) des 4 boîtes de maths de 2nde (72 fiches, 14 extraits de vidéo), exercices d'application en forme (d). |
| — | 19 déc. 2026 | Contenu seulement : lot 16 — formes (c) et (d) des 4 boîtes de SES et de SNT de 2nde (66 fiches, 16 extraits de vidéo) ; questions de QCM en « oui / non » ou qui citaient leurs propositions reformulées. |
| — | 19 déc. 2026 | Contenu seulement : lot 15 — formes (c) et (d) des 4 boîtes de géographie de 2nde (66 fiches, 30 extraits de vidéo) ; questions de QCM qui citaient leurs propositions ou se répondaient par « oui / non » reformulées. |
| — | 28 nov. 2026 | Contenu seulement : lot 14 — formes (c) et (d) des 5 boîtes d'histoire de 2nde (86 fiches, extraits de vidéo), premières boîtes du lycée ; 3 questions de QCM qui citaient leurs propositions reformulées. |
| — | 28 nov. 2026 | Contenu seulement : 173 fausses réponses qui finissaient par « seul » (« la Milice seule ») corrigées dans toute la Librairie (§5.7, règle 9) ; le contrôle automatique les repère maintenant. |
| — | 27 nov. 2026 | Contenu seulement (remarques « métropoles ») : les extraits vidéo s'arrêtent au début de la phrase suivante (et non 3-4 secondes après) — 719 extraits raccourcis ; fausses réponses au même format que la bonne quand elle réunit deux éléments (53 trous) ; 4 réponses dont la première ligne (seule affichée dans le QCM) était coupée réécrites. |
| — | 25 nov. 2026 | Contenu seulement (remarques « Cuba ») : dates mises en trous (105 textes), groupes nominaux et noms propres entiers dans un trou (93 textes), contexte de la question (a) rappelé dans le texte à trous (39 textes) ; le contrôle « information donnée en clair » ne compte plus les mots de la question. |
| v310 | 19 déc. 2026 | Darwin Admin, Librairie → nouvel onglet « Chaînes YouTube » (§5.7 règle 5) : liste des chaînes des vidéos publiées, mise à jour à chaque ouverture ; avis et commentaire par chaîne, lus par Claude avant de choisir une vidéo ; vidéos de chaque chaîne avec les fiches qui les utilisent, lecteur dans la page. Script SQL à exécuter : v310_chaines_youtube_migration.sql. |
| v309 | 25 nov. 2026 | Lenteurs (remarque du propriétaire) : la Librairie affiche le haut de la liste tout de suite et la suite juste après, sans bloquer l'écran, et calcule une seule fois « déjà dans mes révisions » et les pouces ; les bulles de remarque se mettent à jour en un seul passage et ne retéléchargent plus les remarques à chaque ouverture ; le bouton affiche « Envoi… » pendant l'envoi. |
| — | 25 nov. 2026 | Contenu seulement : nouvelle règle des textes à trous (§5.7, règle 11) — la réponse apprise en (a)/(b) revient en trou dans (c) ; 15 fiches corrigées après les remarques du propriétaire (dont « √25 » retiré des fausses réponses de (√5)², « catholiques » remplacé par « Témoins de Jéhovah », forme (a) de 2/3 + 1/4) ; toute la Librairie traitée : 610 fiches signalées, 464 textes réécrits, 146 relus et acceptés (exercices d'application). |
| v308 | 25 nov. 2026 | Remarques de l'administrateur : saisie stable (le texte en cours est gardé et la zone se remet en place si l'écran se redessine pendant qu'on écrit). |
| v307 | 25 nov. 2026 | Remarques de l'administrateur : la zone de saisie ne cache plus la fiche (sous la fiche dans une liste, en bas de l'écran en révision). |
| v306 | 25 nov. 2026 | Remarques de l'administrateur : l'envoi d'une remarque ne fait plus planter l'appli ; bulles aussi dans la Librairie (chaque fiche et la boîte). |
| v305 | 25 nov. 2026 | Remarques de l'administrateur pour Claude (§12.1) : bulle 💬 sous chaque fiche (page d'une boîte et révision, avec la forme affichée) et sur la boîte ; états Envoyée / Traitée / Question, réponse de Claude, bouton Supprimer ; Claude les lit au début de chaque demande. Script SQL à exécuter : v305_remarques_migration.sql. |
| v304 | 22 nov. 2026 | Forme (cbis) : quand le texte est long, la fiche défile toute seule jusqu'au trou surligné (le dernier trou restait caché en bas) ; les mots révélés s'écrivent dans la ligne. Contenu : article devant un trou qui trahissait la réponse (« l'offensive du ___ » → « du Chemin des Dames », pas « du Marne ») — 13 textes à trous corrigés, l'article va dans le trou ; nouveau contrôle automatique (article devant le trou et dans une proposition). |
| — | 22 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : textes à trous qui renvoyaient encore à la question (d) — « s'y » (Verdun), « cette Déclaration », « ces espaces », « C'est … » — 73 textes réécrits (§5.7, règle 11) ; le contrôle automatique repère aussi « C'est » en début de texte. |
| — | 22 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : un complément « Pour aller plus loin » ne répète plus la réponse (§5.7, règle 11) ; 39 compléments retirés ou réduits dans la Librairie ; contrôle automatique ajouté. |
| v303 | 21 nov. 2026 | Forme (cbis), en essai (§4.7) : entre le texte à trous (c) et la question poussée (d), le même texte à trous posé trou après trou sans propositions — l'élève touche la fiche pour voir chaque mot surligné, puis s'évalue avec les 4 boutons (règles de passage de (b)) ; une case de plus dans la jauge (§4.6) ; interrupteur dans Darwin Admin (Réglages → Révision), éteint par défaut. |
| — | 21 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : nouvelle règle d'écriture (§5.7, règle 9) — une question ne propose plus d'alternative tirée de ses propositions (« A ou B ? », « Vrai ou faux ? ») ; 309 fiches de la Librairie reformulées, fausses réponses rendues crédibles ; contrôle automatique qui ne peut pas être accepté. |
| — | 21 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : un texte à trous dit toujours de quoi il parle (§5.7, règle 11) — plus de « Ce vers… », « Il… », « On les… » qui renvoient à la question (d) que l'élève n'a pas encore vue ; 188 textes à trous de la Librairie réécrits (et leurs réponses (d)) ; contrôle automatique ajouté. |
| — | 21 nov. 2026 | Contenu seulement (rien ne change dans l'appli) : règles d'écriture des boîtes de langue (§5.7, règle 11) après les 3es remarques du propriétaire — question (b) qui donne le verbe, texte à trous autonome à deux trous où deux temps s'opposent, forme (d) = traduction ; ordre des formes (a), (b), (c), (d) gardé ; boîte d'anglais « les temps » refaite en essai, vidéo changée. |
| v302 | 18 nov. 2026 | Pages qui montrent les fiches d'une boîte (page d'une boîte, liste « Fiches », Librairie) : une fiche par bloc, une section par forme séparée par un trait fin ; par défaut seule la forme la plus poussée ; bouton filtre « toutes les formes » en haut à droite. |
| v301 | 18 nov. 2026 | La fiche s'affiche en entier partout où l'on consulte une boîte (organisation, liste des fiches, Librairie, Messages de darwin, Darwin Admin) : texte à trous et question poussée en plus du QCM. Darwin Admin : texte à trous et question poussée modifiables à la relecture d'une proposition, et gardés à l'export des corrections. Règle « 2 réussites de suite au texte à trous » confirmée (18 nov. 2026). |
| v300 | 18 nov. 2026 | Remarques du propriétaire après essai des 2 boîtes de 6e : bouton « Supprimer cette fiche » plus coupé ; fiches de la pile allongées sous une fiche QCM ou texte à trous plus haute ; « Continuer » plus détaché de la fiche ; pastilles « Texte à trous » et « Approfondie » en couleur douce ; jauge enfin toute vert foncé quand tout est su (forme ajoutée en dessous de la forme actuelle comptée comme sue) ; écran d'une fiche avec blocs facultatifs pliés et exemples accordés. Nouvelle règle d'écriture (§5.7, règle 9) : pas d'indice dans la question, bonne réponse pas plus détaillée que les fausses, fausses réponses crédibles, articles dans les trous ; contenu d'essai corrigé en ce sens. |
| v299 | 18 nov. 2026 | Formes d'une fiche : texte à trous vérifié tout seul dès que tous les trous sont remplis (plus de bouton « Vérifier ») ; au 2e essai, la réponse fausse reste barrée dans le trou et dans les propositions. Nouveaux blocs « Texte à trous » (phrase à crochets, 3 réponses fausses par trou) et « Question poussée » dans l'écran d'une fiche. Règle d'écriture : 3 ou 4 trous, et réponse de la question poussée qui reprend la phrase du texte à trous. Contenu d'essai revu : 26 fiches à 4 formes. |
| v298 | 18 nov. 2026 | Formes d'une fiche, étape 3 (§4.7) : écran du texte à trous, dans la même fiche que le QCM — on touche un trou, on choisit parmi ses 4 propositions, puis « Vérifier » ; 2e tentative pour les trous faux ; note donnée par l'appli (Je sais / Vague idée / Je ne sais pas). Contenu d'essai : 14 textes à trous dans 2 boîtes d'histoire de 6e. |
| v297 | 18 nov. 2026 | Jauge de progression des fiches à plusieurs formes (§4.6, Q25 revue) : toujours 4 couleurs, mais une case par forme de chaque fiche au lieu d'une par fiche ; chaque case garde la dernière note à sa forme ; « Je sais » compte « Parfaitement » en QCM et en texte à trous ; anciennes fiches : une forme dépassée compte comme sue. Même règle pour le tri des échéances à date égale. |
| v296 | 18 nov. 2026 | Formes d'une fiche, étape 2 (§4.7) : règles branchées dans l'appli ; question poussée (d) posée sur l'écran de la question classique avec la pastille « Approfondie » ; un QCM juste du premier coup fait revenir la fiche 1 heure plus tard en question sans allonger son délai ; pas de « Tu es sûr ? » quand la forme a changé ; formes poussées gardées au partage, à la publication, à l'import des boîtes toutes prêtes et à la copie depuis la Librairie. Contenu d'essai : 26 questions poussées dans 2 boîtes d'histoire de 6e. |
| — | 18 nov. 2026 | Formes d'une fiche, étape 1 (rien ne change dans l'appli) : règles du §4.7 écrites dans un fichier à part et vérifiées par 28 tests automatiques (tableau de passage, formes manquantes, fiches actuelles, sprint, montée de forme avec l'exemple chiffré). |
| — | 17 nov. 2026 | Spécification seulement : montée de forme (décision Q24, lecture 2) — retour 1 heure plus tard, le dernier délai reste celui d'avant, la note suivante repart de ce délai ; §4.7 entièrement tranchée. |
| — | 17 nov. 2026 | Spécification seulement : jauge de progression des fiches à deux niveaux (8 couleurs en dégradé, smileys assortis, décision Q25) ; Q24 reformulée (délai à la montée de forme). |
| — | 17 nov. 2026 | Spécification seulement (rien ne change dans l'appli) : §4.7 réécrit avec les règles décidées — formes (a) QCM, (b) question, (c) texte à trous, (d) question poussée (toujours au moins (b)), tableau de passage d'une forme à l'autre, texte à trous noté par tentatives, montée de forme sans effet sur le calendrier (retour 1 heure plus tard), descente sans interrogation supplémentaire ; Q22 et Q23 répondues. |
| — | 16 nov. 2026 | Spécification seulement (rien ne change dans l'appli) : nouvelle partie §4.7 « Niveaux d'une fiche », en réflexion — deux paires de niveaux (QCM → question ; texte à trous → question reformulée), un seul calendrier par fiche, retour au niveau 2 une fois le sommet atteint ; questions Q22 à Q25. |
| — | 16 nov. 2026 | Règle 8 complétée : les fiches de méthode d'exercice (dissertation, commentaire, introduction, plan…) seulement dans les boîtes de méthode ; contrôle automatique étendu ; fiche « 2e étape d'une introduction de dissertation » retirée de « Philosophie — Définir les 17 notions » (seule fiche concernée sur 23 600). |
| — | 16 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : vérification des vidéos par leur transcription (premières 22 vidéos) ; les 30 boîtes anciennes trop larges (27 à 68 fiches, plusieurs chapitres chacune) sont découpées en 72 boîtes au périmètre précis (règle 6), chacune avec sa vidéo ; les 4 vidéos trop longues (34 min à 2 h 32) sont remplacées. Chaque boîte d'origine garde sa place (et ses élèves) avec sa première partie ; les autres parties deviennent des sous-thèmes du même chapitre. Philosophie : 33 fiches reçoivent un extrait de vidéo choisi d'après la transcription. |
| v295 | 15 nov. 2026 | Liens « Pour aller plus loin » : extraits de vidéo (début et fin), annoncés « Extrait vidéo (1:35 → 2:50) ». Outil de récupération des transcriptions des vidéos (Mac), dans le dépôt privé, pour vérifier le contenu des vidéos et choisir les extraits. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 33, 12 boîtes de 6e — anglais (présent be + -ing, can / can't, maison, animaux, nourriture et quantités, was / were, pays anglophones), arts plastiques (représentation et image, matériaux et gestes, objet et œuvre d'art) et éducation musicale (grands compositeurs ; rythme, mélodie et pulsation). **La 6e est entièrement couverte** (lots 30 à 33 : 63 boîtes). |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 32, 12 boîtes de 6e — sciences (matériaux et matière, mouvements et vitesse, signaux et information, besoins des végétaux et photosynthèse, digestion et alimentation, reproduction et développement, système solaire et mouvements de la Terre), EMC (sécurité et règles de vie collective, harcèlement et solidarité) et technologie (objet, énergie et information ; programmer avec Scratch ; concevoir un objet). |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 31, 17 boîtes de 6e — français (récits de création, Ulysse et l'Odyssée, poésie, fables de La Fontaine, farces et comédies, COD et COI, compléments circonstanciels, groupe nominal, types et formes de phrases, juxtaposition et coordination, passé composé et plus-que-parfait, impératif, accords dans le groupe nominal) et géographie (croquis, habiter une métropole, espaces de faible densité, littoraux). Français et géographie de 6e entièrement couverts. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 30, 22 boîtes de 6e — histoire (débuts de l'humanité, révolution néolithique, premiers États et écritures, Alexandre, Rome du mythe à l'histoire, monothéisme juif, paix romaine et romanisation, débuts du christianisme, Rome et la Chine des Han) et maths (ordre de grandeur et calcul mental, programmes de calcul et Scratch, multiplier et diviser des décimaux, fractions de même dénominateur, repérage, diagrammes, angles, triangles, quadrilatères, médiatrice, cercle et disque, contenances et volumes). Histoire et maths de 6e entièrement couvertes. |
| v294 | 14 nov. 2026 | Signalements reçus : « Ouvrir la boîte » est toujours proposé, et la boîte d'un enseignant partagée avec une classe est maintenant bien retrouvée (en v292, elle n'était cherchée que par son nom : les boutons n'apparaissaient pas) ; « Corriger la fiche » retrouve aussi la fiche par sa question. |
| v293 | 14 nov. 2026 | Librairie rangée par chapitres du programme dès qu'une matière est choisie (titres des chapitres et sous-thèmes en séparateurs, boîtes sans chapitre sous « Autres chapitres ») ; boîtes d'enseignants rangées par darwin dans Darwin Admin (chapitre proposé d'après le titre et les fiches). Migration supabase/v293_migration.sql. |
| v292 | 14 nov. 2026 | Darwin Admin : après un import des boîtes toutes prêtes, liste des boîtes créées ou mises à jour (avec le nombre de fiches modifiées ou retirées) et bouton « Voir les fiches » pour vérifier ; sur iPhone, le bouton du menu ne passe plus sous l'heure. Mon compte : « Super enseignant » et « Super école » sont dans le bloc « Formules pour les enseignants ». Signalements reçus : boutons « Ouvrir la boîte » et « Corriger la fiche » (aussi pour darwin sur une boîte de la Librairie), boutons ovales de la charte. Boîtes toutes prêtes : liens de boîte Wikipédia remplacés par des vidéos de cours (109) ou retirés (5). |
| v291 | 14 nov. 2026 | Darwin Admin, import des boîtes toutes prêtes : une fiche retirée du fichier est maintenant aussi supprimée de la boîte déjà publiée dans la Librairie (avant, elle restait en place). Le fichier garde pour cela l'empreinte des fiches retirées. Le décompte « fiches retirées » s'affiche avant de publier. Les copies prises par les élèves suivent toutes seules à leur prochaine ouverture de l'appli. Les 5 fiches hors sujet retirées le 14 nov. disparaîtront à la prochaine importation. |
| v290 | 14 nov. 2026 | Règle d'écriture des fiches QCM (§5.7, règle 7) : le contrôle repère aussi les questions dont l'adjectif est rejeté en fin de phrase (« Quelle est la forme négative correcte ? », « Quelle est la traduction juste ? ») et « … correctement écrite ? », dans l'appli et dans Darwin Admin. Aucune autre question de ce type dans les boîtes toutes prêtes. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : nouvelle règle 8 du §5.7 — une fiche porte sur le savoir de sa boîte, pas sur l'organisation de l'école (programme, épreuves), avec un contrôle automatique à chaque lot. 5 fiches de ce type retirées (anglais de Terminale : les axes du programme de langues, signalée par le propriétaire ; philosophie : nombre de notions et notion « hors programme » ; HGGSP : nombre de thèmes ; français de 5e : « est-ce une entrée du programme ? ») et une remplacée (français de 3e : les sujets de l'épreuve de rédaction). Au passage, une question d'anglais qui renvoyait à ses propositions (« Quelle est la forme négative correcte ? ») a été reformulée. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 29, 17 boîtes de 5e — anglais (prétérit irrégulier, quantifieurs, pays anglophones, corps et santé), espagnol (se présenter, présent, gustar, collège et quotidien), allemand (école et loisirs, présent et place du verbe), italien (famille, présent), latin (vie quotidienne à Rome, dieux et héros), arts plastiques (matérialité), musique (instruments et orchestre, du Moyen Âge au baroque). 272 fiches, une vidéo de cours vérifiée par boîte. **Le programme de 5e est entièrement couvert** (87 chapitres sur 87). |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 28, 21 boîtes de 5e — géographie (démographie, richesse et pauvreté, énergie, eau, nourrir l'humanité, changement climatique, risques industriels), SVT (cellule, respiration et digestion, hygiène et microbes, fossiles), physique (énergie, mouvement et vitesse, système solaire), chimie (états de l'eau), EMC (laïcité, justice, médias), technologie (matériaux, objets connectés, représenter un objet). 336 fiches, une vidéo de cours vérifiée par boîte. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 27, 18 boîtes de français de 5e — l'essentiel des univers imaginaires et des héros, l'homme et la nature, grammaire (types de phrases, fonctions, compléments circonstanciels, imparfait et passé simple, passé composé et plus-que-parfait, discours rapporté, homophones, formation des mots), récits de voyage, romans d'aventure, amitié et famille, science-fiction, contes et fantasy, chevaliers de la Table ronde, héros d'épopée et d'aujourd'hui. 288 fiches, une vidéo de cours vérifiée par boîte. Le français de 5e est entièrement couvert. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 26, 20 boîtes de 5e — histoire (Byzance et Carolingiens, islam, croisades et Reconquista, seigneurs et paysans, villes et marchands, pouvoir royal, grandes découvertes, humanisme et Renaissance, Réformes et guerres de religion) et maths (relatifs, repérage, priorités, multiples et diviseurs, proportionnalité, durées et vitesses, Scratch, fractions égales, angles et parallèles, médiatrices, volumes). 320 fiches, une vidéo de cours vérifiée par boîte. L'histoire et les maths de 5e sont entièrement couvertes. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 25, 11 boîtes de 4e — anglais (pronoms relatifs, quantifieurs), espagnol (pretérito indefinido, pays hispanophones), allemand (prétérit, pays germanophones), italien (passé composé, régions et villes), latin (mythologie romaine), arts plastiques (l'œuvre, l'espace et le spectateur), musique (classique et romantique). 176 fiches, une vidéo de cours vérifiée par boîte. **Le programme de 4e est entièrement couvert** (82 chapitres sur 82). |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 24, 15 boîtes de 4e — géographie (urbanisation, métropoles connectées, migrants, tourisme), SVT (cœur et circulation, nutrition des végétaux, puberté, fécondation et contraception, microbes et défenses), physique (lumière et couleurs), chimie (masse volumique), EMC (harcèlement, engagement), technologie (concevoir un objet, matériaux et cycle de vie). 240 fiches, une vidéo de cours vérifiée par boîte. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 23, 14 boîtes de français de 4e — la ville en littérature, argumenter, subordonnées circonstancielles, valeurs des temps, discours rapporté, vocabulaire des sentiments, poésie amoureuse, l'amour au théâtre et dans le roman, Le Cid, Molière, roman réaliste, récit fantastique, la presse, repérer une fausse information. 224 fiches, une vidéo de cours vérifiée par boîte. Le français de 4e est entièrement couvert. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 22, 13 boîtes de maths de 4e — puissances et notation scientifique, nombres premiers, l'essentiel du calcul littéral, proportionnalité et vitesse, Pythagore, algorithmique, fractions (addition, multiplication et division), nombres relatifs, distributivité, équations, Thalès, cosinus. 208 fiches, une vidéo de cours vérifiée par boîte. Les maths de 4e sont entièrement couvertes. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 21, 11 sous-thèmes d'histoire de 4e — commerce triangulaire, esclavage et abolitions, Lumières, Révolution française, Napoléon et l'Empire, révolution industrielle, ouvriers et bourgeois, conquêtes coloniales, révolutions de 1830 et 1848, IIIe République, conditions féminines. 176 fiches, une vidéo de cours vérifiée par boîte. L'histoire de 4e est entièrement couverte. |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 20, 13 boîtes de 3e — SVT (chromosomes et ADN, reproduction et diversité génétique, digestion, respiration et circulation, microbes et antibiotiques, défenses et vaccination, séismes et volcans, ressources naturelles), physique (gravitation et poids, loi d'Ohm), italien (le passé, vocabulaire essentiel) et grec ancien (mythologie et héros). 208 fiches, une vidéo de cours vérifiée par boîte. **Le programme de 3e est entièrement couvert** (108 chapitres sur 108, 192 boîtes). |
| — | 14 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : liste des fiches à vérifier chaque année (faits qui changent avec le temps : zone euro, nombre de pays de l'UE, population, tourisme, CO₂, BRICS, régions, lois récentes), 115 fiches au départ, relue chaque été selon la feuille de route d'exploitation. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 19, 9 boîtes de géographie de 3e — espaces de faible densité, territoires ultramarins, Union européenne territoire d'appartenance, métropoles, périurbanisation, espaces industriels, agricoles, de services et du tourisme, acteurs de l'aménagement. 144 fiches, une vidéo de cours vérifiée par boîte. La géographie de 3e est entièrement couverte. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 18, 10 sous-thèmes de français de 3e — pacte autobiographique, récits d'enfance et autoportraits, satire et apologues, roman réaliste et naturaliste, lyrisme et nature, versification, écrire la guerre et poésie de la Résistance, Antigone, science-fiction, argumenter sur le progrès. 160 fiches, une vidéo de cours vérifiée par boîte. Le programme de français de 3e est entièrement couvert. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 17, 8 boîtes de maths de 3e — l'essentiel de l'algorithmique, et les sous-thèmes racines carrées, identités remarquables, équations et produit nul, Pythagore et sa réciproque, trigonométrie, translations-rotations-homothéties, Scratch. 128 fiches, une vidéo de cours vérifiée par boîte. Le programme de maths de 3e est entièrement couvert. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 16, 9 sous-thèmes d'histoire de 3e — URSS de Staline, Allemagne nazie, Front populaire, décolonisations (Inde, Algérie, Afrique noire), tiers-monde, guerre froide en deux boîtes (1947-1961, 1962-1991), République gaullienne, alternances et cohabitations. 144 fiches, une vidéo de cours vérifiée par boîte. Le programme d'histoire de 3e est entièrement couvert. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 15, 9 nouvelles boîtes d'histoire de 3e, les n° 1 à 9 du plan de création — l'essentiel des chapitres sur les décolonisations, la guerre froide et la Ve République, boîtes du projet européen et de 1944-1947, et 4 sous-thèmes de la Première Guerre mondiale (guerre de masse, civils, génocide des Arméniens, sortir de la guerre). 144 fiches, une vidéo de cours vérifiée par boîte. |
| — | 13 nov. 2026 | Plan de création des boîtes toutes prêtes (§7.6) : liste numérotée par priorité des 333 boîtes qui manquent (162 chapitres sans boîte, 171 sous-thèmes), mise à jour à chaque lot ; décompte ajouté au bilan de lancement. Rien ne change dans l'appli. |
| — | 13 nov. 2026 | Site, page « Le programme » (§7.6, rien ne change dans l'appli) : lycée refait comme le collège — Seconde, Première et Terminale (français, maths, histoire, géographie, SVT, physique, chimie, SES de Terminale) regroupés par grands thèmes du programme officiel avec « l'essentiel » et sous-thèmes, chapitres « Révisions du bac » (ou « de l'année ») pour les méthodes, repères et notions. Les 356 boîtes du lycée y sont toutes rangées. |
| — | 13 nov. 2026 | Site, page « Le programme » (§7.6, rien ne change dans l'appli) : programmes de 5e et de 6e refaits comme la 3e et la 4e — grands thèmes du programme officiel avec « l'essentiel » et sous-thèmes (5e : français, maths, histoire, géographie, SVT ; 6e : français, maths, sciences, histoire, géographie), chapitre « Révisions de l'année » pour les boîtes qui mélangent plusieurs chapitres. Les 85 boîtes de 5e et de 6e y sont toutes rangées. |
| — | 13 nov. 2026 | Site, page « Le programme » (§7.6, rien ne change dans l'appli) : programme de 4e refait de la même façon que la 3e — chapitres du programme officiel avec « l'essentiel » et sous-thèmes (français, maths, histoire, géographie, SVT, physique), et un chapitre « Révisions de l'année » pour les boîtes qui mélangent plusieurs chapitres. Les 54 boîtes de 4e y sont toutes rangées. |
| — | 13 nov. 2026 | Site, page « Le programme » (§7.6, rien ne change dans l'appli) : programme de 3e refait d'après le programme officiel pour le français, les maths, l'histoire, la géographie, l'EMC, la SVT, la physique et la chimie — chaque chapitre a sa boîte « l'essentiel » et ses sous-thèmes (déjà faits ou « bientôt disponible »), et un chapitre « Révisions du brevet » par matière. Les 134 boîtes de 3e y sont toutes rangées. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 14, les 148 dernières boîtes relues (CM1-CM2, 6e à Terminale : langues, EMC, sciences, technologie, NSI, maths…) selon le §5.7 — 3 réponses fausses par fiche, réponses courtes et « En savoir plus », questions doubles séparées (2 327 fiches), une vidéo de cours par boîte ; 8 liens Wikipédia de fiches remplacés par une courte vidéo (5) ou retirés (3). Avec le contrôle complété de la v289, 171 questions d'anciennes boîtes qui supposaient une liste (« Lequel de ces… ? ») contiennent maintenant leurs propositions. Toutes les boîtes toutes prêtes sont relues ; les 1 121 vidéos sont publiques et intégrables. |
| v289 | 13 nov. 2026 | Règle d'écriture des fiches QCM (§5.7) : le contrôle repère aussi les questions qui supposent une liste sans la donner (« Laquelle n'est pas une planète ? », « Lequel est un mammifère ? », « Quelle phrase est correcte ? », « Quelle forme convient ? », « parmi ceux-ci »…), dans l'appli (avertissement à l'enregistrement) et dans Darwin Admin (onglet « Questions QCM »). 38 questions de plus repérées dans les boîtes toutes prêtes, corrigées pendant la relecture. |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : lot 13, 100 boîtes de CM1 relues (français, anglais, maths, histoire-géographie, sciences, technologie) selon le §5.7 — 3 réponses fausses par fiche, réponses raccourcies avec les précisions dans « En savoir plus », questions doubles séparées (1 469 fiches), questions QCM rendues autonomes, une vidéo de cours par boîte ; 7 liens Wikipédia de fiches remplacés par une courte vidéo sur le sujet (4) ou retirés (3). Pages « Fiches par matière » et « Le programme » mises à jour (nombre de fiches). |
| — | 13 nov. 2026 | Site et boîtes (rien ne change dans l'appli) : page « Le programme », les chapitres sans boîte sont marqués « bientôt disponible » (Q20). Nouvelle règle (§5.7) : le titre d'un lien de fiche doit correspondre au sujet de la fiche ; 4 liens vidéo corrigés (fiche « Qu'est-ce que la Shoah ? » : vidéo sur les génocides ; 3 liens trop éloignés retirés). |
| — | 13 nov. 2026 | Boîtes toutes prêtes (rien ne change dans l'appli) : essai du découpage d'un chapitre en sous-thèmes (§5.7, règle 6) sur la Seconde Guerre mondiale en 3e — 4 nouvelles boîtes (guerre d'anéantissement ; génocide des Juifs et des Tsiganes ; France défaite et occupée, Vichy et la collaboration ; France libre, Résistance et Libération), 78 fiches, en plus de la boîte « l'essentiel » existante. |
| — | 13 nov. 2026 | Site seulement (rien ne change dans l'appli) : Site vitrine complet de la v272 rétabli (il n'avait jamais été enregistré : accueil avec fiche à essayer et robot, défi du jour, pages « Fiches par matière », polices et styles) ; pages « Fiches par matière » refaites avec les 1 176 boîtes actuelles. |
| v288 | 13 nov. 2026 | Site : nouvelle page « Le programme, classe par classe » (§7.6) — tout le programme du CP à la Terminale, par matière et par chapitre, avec les boîtes toutes prêtes associées et les 208 chapitres encore « à créer » ; liens depuis toutes les pages du site. Même liste dans `docs/PROGRAMME.md`. Les pages du site ne sont plus gardées en cache par l'appli installée. |
| v287 | 12 nov. 2026 | Publication avec relecture, étape E : bouton « Signaler cette boîte » (page d'une boîte de classe ou de la Librairie) ; les signalements des boîtes de la Librairie vont à darwin (Darwin Admin : voir la boîte, répondre, marquer traité), ceux des boîtes de classe à l'enseignant ; réglage « Librairie : seulement les boîtes darwin », activé ; à la suppression d'un compte enseignant, ses boîtes publiées restent dans la Librairie au nom de darwin. Message de suppression du compte corrigé en conséquence. |
| v286 | 11 nov. 2026 | Classes quittées : à chaque synchronisation, ce qui reste d'une classe dont l'élève ne fait plus partie (boîtes, dossiers, échéances) est retiré, même si elle a été quittée sur un autre appareil ou avant la v284. Échéance reçue d'une classe : plus d'alerte « Aucune boîte associée : ajoute les fiches… » (l'élève ne peut pas en ajouter, c'est l'enseignant qui les choisit). |
| v285 | 11 nov. 2026 | Texte de l'accord reformulé (nouvelle version gardée dans la base, même règle) : chaque case est « à cocher pour pouvoir partager ou publier ta boîte » ; la 2e s'intitule « Utilisation de ta boîte dans l'abonnement darwin » et précise que partager ou publier ne demande aucun abonnement (l'abonnement sert à réviser les boîtes de la Librairie). CGU alignées. Les accords déjà donnés restent valables. |
| v284 | 11 nov. 2026 | Quitter une classe retire aussi ses évènements de l'agenda. Évènements d'un jour (clic sur un jour du mois) : vraie page, avec bandeau, robot et titre, comme le reste de l'appli (avant : panneau superposé). Messages de darwin : fiche retirée affichée normalement avec l'étiquette « RETIRÉE » bien visible, « MODIFIÉE » un peu moins, « AJOUTÉE » en vert. Nouvelle fiche : « Annuler » quitte la page sans rien enregistrer (avant, en création, il effaçait seulement les champs). |
| — | 11 nov. 2026 | Base de données (script v284, rien à changer dans l'appli) : une boîte de la Librairie partagée avec une classe suit désormais la Librairie — quand darwin publie une nouvelle version ou corrige la boîte, les classes qui l'ont reçue sont mises à jour aussitôt (avant : copie figée au moment du partage). |
| v283 | 11 nov. 2026 | Boîtes de classe chez l'élève : mise à jour de secours à chaque retour sur l'appli (onglet, fenêtre, téléphone) et toutes les 2 minutes, et tout l'affichage rafraîchi après la mise à jour. Darwin Admin : une nouvelle version d'une boîte est comparée à la version publiée (ou à la précédente) — résumé des changements en tête, fiches « nouvelle » / « modifiée » encadrées, suivi des modifications (supprimé barré en rouge, ajouté souligné en vert), fiches retirées listées. |
| v282 | 11 nov. 2026 | Boîtes de classe à jour en direct chez les élèves quand l'enseignant les modifie (avant : seulement en rouvrant l'appli ou « Mes classes ») ; mise à jour aussi quand l'appli redevient visible. Renvoi automatique à darwin fiabilisé (il n'avait lieu que si certaines pages avaient été ouvertes avant) ; si l'accord de la boîte doit être redonné (accord d'avant la v280), le robot le propose au lieu de ne rien envoyer. |
| v281 | 11 nov. 2026 | Corrections d'erreurs remontées dans Darwin Admin : une vérification automatique de mise à jour qui échoue (hors ligne, ou copie de test protégée → « 401 ») n'est plus signalée comme une erreur ; les boutons d'action des fenêtres de Darwin Admin ne plantent plus après leur action (la fenêtre se ferme normalement) ; les erreurs de Darwin Admin indiquent leur version. |
| v280 | 11 nov. 2026 | Licence en deux accords distincts (partage + abonnement), texte intégral gardé dans la base, empreinte de la boîte ; mention de l'auteur (anonyme par défaut, nom ou pseudonyme modifiable) ; CGU (respect de l'œuvre, paternité, agents publics, contenus de tiers, vidéos YouTube) et confidentialité (conservation des preuves) mises à jour (Q18). Messagerie en temps réel et pastilles sur chaque classe de « Mes classes ». « Messages de darwin » en blocs dépliables, suivi des modifications façon traitement de texte, « Darwin a procédé aux modifications suivantes : » ; demande de retrait sur plusieurs lignes, bulle mise en évidence, réponse automatique. Darwin Admin : corriger une boîte publiée, pastilles des propositions et messages, propositions closes en lecture seule. Pastilles de l'accueil et des pages à ronds en haut à gauche. Page Réviser : trois schémas de même largeur. Révision : « … tu confirmes ? » / « Oui, je confirme ». Agenda : « Aucune boîte/dossier liés » en simple texte avec un bouton « + Ajouter » ; correction du choix des boîtes d'un évènement dans le compte enseignant (liste vide). Boutons « + Dossier », « + Partager », « + Ajouter » de la page d'une classe et boutons de la page Abonnements aux couleurs de la charte. |
| v279 | 10 nov. 2026 | Publication avec relecture, étape D : page « Messages de darwin » (dans Signalements, pastille sur l'accueil) — corrections de darwin en avant / après, « Appliquer à ma boîte », réponse à darwin, demande de retrait (aussi depuis la page de la boîte) ; Darwin Admin : fil des messages, écrire à l'enseignant, filtre « Messages non lus », « Retirer de la Librairie ». Darwin Admin montre et permet de corriger tous les champs des fiches proposées (QCM, « pour aller plus loin », lien). Nouveau message après « Envoyer à darwin » (on peut déjà partager sa version avec ses classes). |
| v278 | 10 nov. 2026 | Publication avec relecture, étape B : plus de publication directe ; « Publier dans la Librairie » et le partage d'une boîte avec une classe envoient la boîte à darwin, qui la relit avant de la mettre dans la Librairie ; accord de licence (non exclusive) demandé une fois par boîte ; les modifications d'une boîte déjà envoyée ou publiée repartent d'elles-mêmes chez darwin ; les boîtes publiées par des enseignants avant cette version sont remises en relecture ; seul darwin modifie la Librairie. CGU (§4 « Tes contenus ») et politique de confidentialité mises à jour (licence, nom de l'auteur plus affiché, relecture, preuve de l'accord). |
| — | 9 nov. 2026 | Chantier « publication avec relecture » : plan validé et inscrit au §7.2 (décisions Q3, Q4, Q13 — licence désormais **non exclusive**). Étape A (rien de visible dans l'appli) : préparation de la base de données (états « à modifier », « remplacée », « retirée » ; accord de licence une fois par boîte, gardé même après suppression du compte ; messages darwin ↔ enseignant ; nouvelle version qui remplace la proposition ouverte et met à jour la boîte déjà publiée ; Darwin Admin peut demander une modification), règles testées, brouillon juridique. Nouvelle question Q17 (juriste). |
| v277 | 8 nov. 2026 | Page Réviser : une seule présentation, la « mixte » (trois ronds + « Comment ça marche ? ») ; le « parcours guidé » et les liens « Autres présentations » sont supprimés (Q11). Décisions Q13 (licence exclusive), Q14 (catégories), Q15 (signalements à darwin), Q16 (Librairie de darwin à l'ouverture) reportées dans la spécification. |
| v276 | 8 nov. 2026 | Librairie : une seule vidéo de cours à la fois (quand une vidéo démarre, les autres se mettent en pause ; depuis la v275, plusieurs pouvaient jouer en même temps). |
| v275 | 8 nov. 2026 | Librairie : bouton « Afficher les vidéos de cours », actif par défaut, qui montre la vidéo de chaque boîte (masquer est retenu 10 visites ou 5 jours) ; vidéo lancée d'un seul toucher (lecteur préparé pour les blocs à l'écran) ; la boîte au centre de l'écran y reste quand on bascule résumés ou vidéos ; ordre au hasard (préférence aux récentes) à tous les niveaux de filtrage. Auteur des boîtes plus affiché nulle part. Publication dans la Librairie, filtres « mes boîtes publiées / non publiées » et « Mes boîtes publiées » (ex-« Mes partages ») réservés au compte enseignant. Nouvelles questions Q13 (cession des boîtes à darwin), Q14 (catégories), Q15, Q16. |
| v274 | 8 nov. 2026 | Organisation : textes du robot « Affichage de mes boîtes publiées / non publiées dans la Librairie. ». Librairie : explication du robot sur « Mes partages » ; tant qu'aucun cycle n'est choisi, boîtes dans un ordre au hasard avec préférence pour les récentes ; vidéo de présentation en petit dans la première boîte qui en a une, puis environ une sur dix (image seule, vidéo lancée au toucher). |
| v273 | 8 nov. 2026 | Page Réviser : on arrive toujours sur les trois ronds, en haut de la page (les explications ne restent plus ouvertes). Smiley « Je ne savais pas du tout » éclairci en mode jour (distinct de « vague idée »). Textes du robot raccourcis pour les filtres de l'Organisation. Darwin Admin : bouton « Importer la dernière version » qui lit les boîtes toutes prêtes dans le dépôt privé Fiches-contenu ; numéro de version de Darwin Admin remis à jour. |
| v272 | 8 nov. 2026 | Page Réviser : ronds un peu plus grands, schémas plus petits alignés à droite, repliement des cadres animé, smileys de l'explication sans cadre et plus grands. Révision : animation entre le texte d'invitation et les boutons d'évaluation ; smileys clairs foncés en mode jour. Organisation : le robot explique chaque filtre quand on l'active (bulle fermée par la croix). Agenda : « Liste » et « Mois » deviennent deux pictogrammes à droite de « + Ajouter un événement ». |
| v271 | 7 nov. 2026 | Révision : une fiche QCM avec un complément de réponse reste affichée avec « Continuer », même après une bonne réponse du premier coup (la suite d'une réponse sur plusieurs lignes passait toute seule) ; message du robot au passage aux fiches difficiles. Page Réviser « mixte » : contours colorés des trois ronds, aperçu du texte en dégradé dans les cadres repliés, nouveaux schémas dessinés par le propriétaire. |
| v270 | 6 nov. 2026 | Page Réviser « mixte » : animation en trois temps (texte des ronds effacé et picto agrandi, vol plus lent des grands ronds vers les petits, apparition des cadres l'un après l'autre) ; cadres repliés par défaut (titre et notion), dépliables par un triangle en bas. |
| v269 | 6 nov. 2026 | Page Réviser « mixte » refaite d'après la maquette du propriétaire : la page à trois boutons plus « Comment ça marche ? », qui réduit les ronds (ils glissent à gauche) et fait apparaître trois cadres d'explication colorés avec schémas (le plus urgent, le travail de fond, les révisions libres) ; « OK » pour revenir. |
| v268 | 6 nov. 2026 | Page Réviser : troisième présentation à l'essai, « mixte » : compacte par défaut, triangles ▸ pour déplier les explications ; une couleur et un schéma pour chaque façon de réviser (sprint avant les échéances, consolidation, révisions libres) ; schéma de la courbe de l'oubli. Liens « Autres présentations » pour les administrateurs (Q11). |
| v267 | 5 nov. 2026 | Page Réviser : seconde présentation à l'essai, « parcours guidé » (situation du jour, chemin en trois étapes avec leur « pourquoi », sens des quatre réponses). La page à trois boutons reste celle par défaut ; les administrateurs peuvent passer de l'une à l'autre (Q11). |
| v266 | 5 nov. 2026 | Corrigé : après un retour à l'accueil par la flèche « < », le bouton du défi du jour gardait son ancien état (« À jouer » alors que le défi était fait sur un autre appareil). L'accueil est désormais remis à jour quel que soit le chemin pour y revenir. |
| v265 | 5 nov. 2026 | Défi du jour synchronisé entre les appareils d'un compte (un défi fait sur le PC restait « à jouer » sur l'iPhone et pouvait être refait). « Annuler » dans la bulle du robot quand on choisit le dossier d'une boîte. |
| v264 | 5 nov. 2026 | Accueil à l'échelle : tout tient à l'écran sur tous les appareils (les pictos du bas sortaient de l'écran sur certains téléphones et sur PC), plus de défilement ; sur tablette et grand écran, l'accueil remplit la hauteur ; même placement qu'avant sur l'iPhone de référence. Défi du jour en « carte de jeu ». Pastille de Signalements décalée. Bandeau du compte sans trait, dégradé plus haut ; robot vert en compte enseignant. Organisation : nouveau titre, bouton Librairie, trois filtres exclusifs renommés, recherche et barre d'outils qui restent en haut. Classement : contour gris. Corrigé : « Connecte-toi… » à tort dans la Librairie (connexion expirée non renouvelée) ; « Annuler » (et la croix du robot) quand on choisit le dossier d'une boîte. |
| v263 | 5 nov. 2026 | Bandeau de couleur du compte (élève / enseignant) : affiché dès le choix du compte à l'ouverture, sans attendre le serveur (l'appli se croyait en compte élève jusque-là), et sur toute la largeur, depuis le haut de l'écran. |
| v262 | 4 nov. 2026 | Une seule couleur pour tous les boutons principaux. Créer un compte : blocs sans titre, « Utilisation de l'appli », niveau scolaire dans son bloc. Classement en blocs emboîtés comme la Librairie, partout. Nouvelle fiche : un bloc par champ. Même police pour toutes les zones de saisie et leurs textes d'exemple. Ajouter un évènement : blocs sans titre, « (facultatif) » sur les champs concernés. |
| v261 | 4 nov. 2026 | Retouches visuelles : accueil (petits boutons en pictogramme, liseré fin en dégradé, vert pour le compte enseignant, lévitation du robot relancée quand elle se figeait) ; Créer un compte en blocs, « utilisateur normal » coché par défaut ; Nouvelle fiche (cases QCM toujours visibles « (facultatif) », aides derrière un picto ⓘ lues par le robot) ; Ajouter un évènement en blocs, boutons côte à côte ; boutons au même aspect partout ; page d'une classe sans « (élève) / (enseignant) », Renommer sous le titre, code d'invitation en simple information. |
| v260 | 4 nov. 2026 | Corrigé : la page d'une classe ouverte depuis « Mes classes » pouvait montrer d'anciennes informations (par ex. un dossier supprimé par l'enseignant) jusqu'à la réouverture ; elle relit désormais la classe à jour à chaque ouverture. |
| v259 | 4 nov. 2026 | Corrigé : le menu ⌄ des boîtes dans le bloc « Boîtes partagées » d'une classe (et tout menu ⌄ dans un bloc repliable) était coupé par le bord du bloc, donc invisible. |
| v258 | 4 nov. 2026 | Copie de test (Q8, en cours) : l'appli choisit seule sa base — base de test aux adresses de test (Netlify, essais en local), avec un bandeau « VERSION DE TEST » ; base réelle partout ailleurs. Aucun changement pour les utilisateurs. |
| v257 | 4 nov. 2026 | Q9 : dans le compte enseignant, le bouton d'une boîte de la Librairie s'appelle « Ajouter aux révisions » / « Retirer des révisions ». Q10 : titre de l'Organisation inchangé. |
| v256 | 3 nov. 2026 | Q6 : compte enseignant sans révisions (Réviser grisé avec message, ni dans/hors révisions, ni progression ; nouvelle boîte hors révisions). Agenda propre à chaque compte. Les échéances données à une classe ne mettent plus en sprint les boîtes de l'enseignant. |
| v255 | 3 nov. 2026 | Mise à jour plus fiable sur iPhone : à l'installation d'une nouvelle version, tous les fichiers sont repris en ligne (un iPhone pouvait garder l'ancienne appli en se croyant à jour). Aucun changement visible. |
| v254 | 3 nov. 2026 | Q5 : page « Mes créations » supprimée, « Mes fiches » ouvre directement l'organisation. Nouveau filtre Publiées / Non publiées dans l'organisation. Corrigé : une boîte publiée ouverte depuis l'organisation pouvait s'afficher « Non publiée ». |
| v253 | 3 nov. 2026 | Décisions Q1, Q2, Q7 : choix « Je ne sais pas » / « Vague idée » confirmé ; prix et noms des formules du site alignés sur les CGV ; lien « Modifier » la classification sur la page d'une boîte non publiée. |
| v252 | 3 nov. 2026 | Tests automatiques de l'algorithme de révision (§4) et du repérage des questions QCM (§5.7), lancés par GitHub à chaque modification. Aucun changement visible dans l'appli. |
| v251 | 3 nov. 2026 | Règle d'écriture des fiches QCM (§5.7) : avertissement dans l'appli à l'enregistrement, rappel sous les réponses fausses, onglet « Questions QCM » dans Darwin Admin (vérification de la Librairie et du fichier des boîtes toutes prêtes). Vérification du fichier des boîtes toutes prêtes du 22 octobre (1 176 boîtes, 100 fiches QCM) : aucune question à corriger. |
| v250 | 2 nov. 2026 | Page d'une boîte : Ma progression et Pour aller plus loin hors des blocs, bloc Librairie (Classifier → Publier), plus de bloc Mes révisions. Mes classes plus rapide, en blocs. Choix élève/enseignant immédiat. Page de classe : messagerie en bouton rond, agenda en liste. « Mon agenda ». |
| v249 | 2 nov. 2026 | Page de boîte unique pour ses boîtes. Classes de l'enseignant en tête de l'organisation. Recherche par nom. |
| v248 | 2 nov. 2026 | Organisation : toutes les boîtes, états dans/hors révisions avec pictos, + Nouvelle boîte, affichage grisé. Blocs repliables (boîte, classe). Rejoindre/Créer une classe sur l'accueil. |
| v247 | 1 nov. 2026 | Comptes élève/enseignant. Suppression de la page École. Mes classes et Agenda sur l'accueil. Agenda et messagerie de classe. |
| v246 | 31 oct. 2026 | Aide en touchant le robot. Boutons plus petits. Fiches affichées dans la page d'une boîte. |
| ≤ v245 | — | Historique antérieur (non détaillé ici). |

---

## 11. Annexe : les écrans

| Écran | Accès | Contenu |
|---|---|---|
| **Choix du compte** | Ouverture (deux usages) | Mon compte élève / Mon compte enseignant |
| **Accueil** | — | Boutons ronds : Réviser, Défi du jour, Mes fiches, Mes classes (ou Rejoindre / Créer une classe), Mon agenda, Librairie. En simple pictogramme, sans cercle ni intitulé (v261) : Statistiques, Réglages, Mon compte, Signalements (s'il y en a). Bandeau défilant d'alertes. Robot qui lévite. Défi du jour en « carte de jeu » orange inclinée (v264). **À l'échelle** (v264), sans défilement : robot, logo et boutons forment un seul dessin, agrandi ou réduit pour tenir en entier dans l'écran (largeur et hauteur), sur téléphone, tablette et ordinateur ; placement réglé dans Darwin Admin sur le dessin de référence (iPhone). |
| **Réviser** | Accueil | Révisions prioritaires, Renforcer mes connaissances, Sélection manuelle |
| **Séance de révision** | Réviser | Fiche, 4 boutons de note, jauge, mini-histogramme des échéances |
| **Organisation** | Accueil (Mes fiches) | §5.3 |
| **Page d'une boîte** | Organisation | §5.4 |
| **Nouvelle fiche / Modifier la fiche** | Page d'une boîte, accueil | Question, réponse, complément, QCM, lien |
| **Mes classes** | Accueil | §6.3 |
| **Page d'une classe** | Mes classes | §6.1 |
| **Messagerie de la classe** | Page d'une classe | Discussion |
| **Mon agenda / Agenda de la classe** | Accueil / page d'une classe | §6.4 |
| **Librairie** | Accueil | §7.1 |
| **Statistiques** | Accueil | Chiffres de révision |
| **Réglages** | Accueil | Préférences de l'appareil (dont les sons de l'appli, v316-v317), mises à jour (numéro de version) |
| **Mon compte** | Accueil | Profil, usages, niveau, abonnement, déconnexion, suppression |
| **Défi du jour** | Accueil | §7.5 |

**Partout** : robot en haut des pages — le toucher affiche l'aide de la
page ; bouton « ? » pour l'aide sur un élément précis ; bouton mode nuit ;
état de la synchronisation ; pastille « n à revoir ».

---

## 12. Annexe : réglages de Darwin Admin

Darwin Admin (`admin/`) permet de régler, pour tous les utilisateurs :

- l'**algorithme** (coefficients, planchers, plafonds — §4) ;
- les **abonnements** : appliquer ou non, durée de l'essai, offre gratuite
  (boîtes, classes), parrainage, ouverture du paiement ;
- l'**apparence** : couleurs, pictos, disposition des boutons de
  l'accueil, textes d'aide du robot ;
- la **Librairie** : propositions des enseignants, corrections,
  modération, vérification des questions QCM (§5.7), réglage « seulement
  les boîtes darwin » (§7.2, v287) ;
- les **signalements** des boîtes de la Librairie (répondre, marquer
  traité — v287) ;
- les **établissements** (Super école) : devis, factures, enseignants
  désignés.

### 12.1 Remarques de l'administrateur pour Claude (v305)

- Réservé au compte administrateur : rien n'apparaît pour les autres
  comptes. Les remarques restent en place après l'ouverture au public.
- Une bulle 💬 sous chaque fiche de la page d'une boîte, une bulle
  « Remarque sur la boîte » en tête des fiches de la boîte, et une bulle
  dans la barre de l'écran de révision (la remarque garde alors la forme
  affichée : QCM, question, texte à trous…). Aussi (v306) dans la
  Librairie, sur chaque fiche et sur la boîte, sans avoir à l'ajouter à
  ses révisions.
- La bulle ouvre une zone qui ne cache pas la fiche (v307) : juste sous
  la fiche dans une liste, en bas de l'écran en révision. Le texte en
  cours n'est jamais perdu : il est gardé tant que l'appli reste ouverte,
  même si la zone est fermée sans envoyer (v308). On y trouve les remarques déjà écrites sur cette fiche
  (ou cette boîte), avec leur état, la réponse de Claude et un bouton
  « Supprimer », puis une zone pour en écrire une nouvelle. Le nombre
  total de remarques en attente et de questions de Claude est rappelé en
  bas. Un petit chiffre sur la bulle compte les remarques de la fiche
  (orange s'il en reste à traiter ou en question, vert sinon).
- États : **Envoyée** (pas encore traitée), **Traitée** (avec la réponse
  de Claude en une ligne), **Question** (Claude a besoin d'une décision :
  sa question est dans la réponse). Une correction du contenu n'arrive
  dans l'appli qu'après « Importer la dernière version » dans Darwin
  Admin.
- Claude lit les remarques en attente au début de chaque demande, les
  traite en priorité et y répond.

