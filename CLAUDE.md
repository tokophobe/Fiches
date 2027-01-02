# CLAUDE.md — Fiches (« darwin »)

Application de révision par fiches (répétition espacée), en **PWA
statique** sans étape de build : HTML / CSS / JavaScript « vanilla »
servis tels quels. Le nom affiché aux utilisateurs est **darwin**.
Le propriétaire n'est pas développeur : tout ce qui lui est adressé
(messages, commentaires, documentation) est **en français**, en langage
simple.

## Accompagnement du propriétaire

Le propriétaire apprend à développer avec Claude Code. Il demande des
**conseils proactifs**, en fin de réponse et en quelques lignes : façon
d'utiliser Claude Code, méthode de développement, et **alerter tôt** sur
tout ce qui risquerait d'obliger un jour à « tout reprendre » (dette
technique, choix difficiles à défaire, absence de tests, risques de mise
en ligne). Rester concret et proportionné : un conseil utile, pas un cours.

## Consignes permanentes du propriétaire (11 nov. 2026)

- **Propreté du code, en continu** : coder dans les règles de l'art, de
  façon structurée ; à chaque intervention, nettoyer ce qui est touché
  (code mort, doublons, styles CSS qui s'écrasent les uns les autres —
  `css/style.css` est très gros et contient des règles empilées) et le
  signaler. Un nettoyage plus large se propose, il ne s'impose pas en
  douce.
- **Appli pas encore ouverte au public** (date non fixée) : ne pas perdre
  de temps sur des cas qui n'existent pas encore (ex. boîtes créées par
  des enseignants pendant le développement : pas de reprise de données
  sophistiquée). Tenir à jour ce qu'il reste à faire avant l'ouverture
  (§8 de la spécification et bilan `tools/lancement.py`) et dire quand on
  pourra être prêt.
- **Le nom « darwin » peut changer** (vérification juridique en cours) :
  ne pas l'éparpiller davantage ; le jour venu, le changement devra
  toucher toute l'appli, le site, les pages légales et Darwin Admin
  (≈ 560 occurrences dans 38 fichiers au 11 nov. 2026).
- **Avant l'ouverture au public, rappeler** au propriétaire qu'il faut
  d'abord rédiger avec lui une **feuille de route d'exploitation** très
  complète : tâches quotidiennes / hebdomadaires / mensuelles (relecture
  des propositions dans Darwin Admin, signalements, quotas Supabase,
  Stripe, sauvegardes…), points de vigilance et seuils (quand changer de
  forfait), obligations administratives (déclarations de chiffre
  d'affaires…), pour qu'aucun utilisateur ne soit bloqué par un oubli.
  Brouillon commencé le 12 nov. 2026 :
  `docs/FEUILLE-DE-ROUTE-EXPLOITATION.md` (questions ❓ en attente de
  réponse ; à tenir à jour à chaque nouvelle tâche d'administration).

## Remarques du propriétaire dans l'appli (v305) — à traiter en premier

- Au début de **chaque** demande, les remarques en attente s'affichent
  toutes seules (hook `UserPromptSubmit` de `.claude/settings.json`). Si
  rien ne s'affiche alors qu'on en attend, lancer
  `python3 tools/remarques.py nouvelles` (et `toutes` pour l'historique).
- Les traiter **avant** le reste de la demande, puis répondre à chacune :
  `python3 tools/remarques.py repond ID traitee "réponse courte" --base reel|test`.
  Statut `question` (et la question dans la réponse) quand il faut une
  décision du propriétaire. Une correction de contenu suit le circuit
  habituel (`bibliotheque.json` → Fiches-contenu) : préciser dans la
  réponse qu'il faut « Importer la dernière version » dans Darwin Admin.
- Stockage : table `admin_remarks` (`supabase/v305_remarques_migration.sql`),
  lisible par l'administrateur seulement ; Claude passe par
  `claude_remarks` / `claude_remark_reply`, protégées par le code de
  `claude_access` envoyé dans l'en-tête `x-remarques-token` (secret réseau
  de l'environnement, une valeur par base ; jamais dans le dépôt ni le
  chat). Dans `app.js` : `remarkButton`, `openRemarkSheet`,
  `updateReviewRemarkBtn`, `loadAdminRemarks`, bulle de page v335
  (`applyAdminPageRemarkBtn`, `currentPageInfo` : remarque « boîte » nommée
  « Page « … » », `snapshot.lieu = "page"`), bulles de la Librairie dans `loadLibraryDetailCards` (v306, `snapshot.lieu = "librairie"`) (bulles visibles si
  `accountIsAdminFlag`) ; dans `sync.js` : `Sync.remarks`.
- Diagnostic (v329) : une remarque qui contient « #diag » joint
  `revisionDiagnostic()` (échéances à venir, liens, boîtes trouvées, boîtes
  de classe et leurs ids ; pas de contenu de fiche), affiché par
  `tools/remarques.py`. Pour un bug qu'on ne peut pas reproduire, le
  demander **avant** de corriger (v325-v328 corrigés à l'aveugle ; la vraie
  cause, des doublons de boîte de classe, n'a été vue qu'avec lui, v330).

## Messages d'erreur (27 déc. 2026)

- Demande du propriétaire : vérifier soi-même les erreurs de l'appli et
  de Darwin Admin (onglet « Erreurs »), sans qu'il ait à les signaler.
  Au début de chaque demande, le hook lance `python3 tools/erreurs.py
  nouvelles` (erreurs des 2 derniers jours ; `toutes [JOURS]` pour
  l'historique) : les examiner, les corriger ou expliquer pourquoi elles
  sont sans gravité. Lecture par `claude_client_errors`
  (`supabase/claude_erreurs_migration.sql`, même code d'accès que les
  remarques ; aucune adresse e-mail renvoyée). Hooks inactifs dans une
  session reprise : lancer la commande à la main.

## Questions au propriétaire (26 déc. 2026)

- Toute question qui attend une décision du propriétaire est notée tout
  de suite dans « Questions ouvertes » (§8 de la spécification), avec un
  numéro (Q26, Q27…).
- Tant qu'elle n'a pas de réponse, elle est **rappelée à la fin de chaque
  réponse**, dans un petit bloc « Questions en attente » (une ligne par
  question, avec son numéro) ; ne jamais la laisser au milieu d'un long
  message. Une question urgente ou bloquante se pose avec des boutons
  (AskUserQuestion).
- Une remarque de l'appli au statut « question » suit la même règle.

## Spécification fonctionnelle (à lire en premier)

`docs/SPECIFICATION.md` est **la référence de la logique de l'appli**,
partagée avec le propriétaire, qui y écrit aussi ses demandes.

- Le lire **avant** toute modification de l'appli. Traiter les demandes
  de sa rubrique « Demandes » comme des demandes du propriétaire.
- Si une demande contredit une règle existante, ou si le code ne fait
  pas ce que dit le document : **le signaler et demander** avant de
  coder.
- À chaque modification livrée, dans la **même branche** que le code :
  mettre à jour les règles et écrans concernés, cocher la demande et la
  déplacer dans le journal des changements (version, date, résumé), et
  noter les nouvelles questions dans « Questions ouvertes ».
- Langage simple, sans code ni noms de fonctions dans le document.

## Rédaction de fiches et de boîtes (contenu)

Pour toute fiche ou boîte rédigée (boîtes toutes prêtes de
`bibliotheque.json`, exemples, tests…), suivre les règles d'écriture du
§5.7 de `docs/SPECIFICATION.md`. En particulier : **une fiche QCM est
aussi posée sans ses propositions**, sa question doit donc avoir du sens
toute seule (jamais « Laquelle de ces propositions… », « Parmi les
réponses suivantes… », « Quel est l'intrus ? » sans la liste). Vérifier
avec `qcmQuestionNeedsChoices` (`js/settings-model.js`).

## Tests automatiques (v252)

- `node --test tests/*.test.js` (aucune dépendance) ; lancés aussi par
  GitHub Actions (`.github/workflows/tests.yml`) à chaque envoi.
- La logique testable vit hors de `app.js`, dans des fichiers sans
  écran ni stockage, l'heure étant passée en paramètre : `js/revision-algo.js`
  (algorithme, §4 de la spécification), `js/profile-rules.js` (agenda et
  révisions selon le compte élève / enseignant, droit de publier),
  `js/library-rules.js` (Librairie : ordre au hasard, mémoire du bouton
  « vidéos de cours », v275), `js/publication-rules.js` (publication avec
  relecture, étape A), `js/card-forms.js` (formes d'une fiche, spéc. §4.7 :
  (a) QCM, (b) question, (c) texte à trous `cloze`, (d) question poussée
  `q2`/`a2` ; suivi `form`, `formMax`, `formStreak`). Branché en v296
  (étape 2) : dans `app.js`, `reviewForm` donne la forme posée ;
  texte à trous (v298) dans la fiche du QCM (`qcm-panel`, `qcmState` avec
  `kind: "cloze"`, `startCloze`, `drawCloze`, `checkCloze` lancé tout
  seul quand tous les trous sont remplis, v299) ; saisie dans l'écran
  d'une fiche (v299) : phrase à [crochets] (`CardForms.clozeFromBrackets`
  / `clozeToBrackets`), `setLevel2Fields` / `readLevel2Fields`,
  `nextAfterRating` applique
  montée / descente, `lastRatedForm` évite le « Tu es sûr ? » d'une forme
  à l'autre ; `qcmMode` n'est plus qu'un reflet de `form === "a"`. Les
  champs `q2`, `a2`, `cloze` doivent suivre la fiche partout
  (`LEVEL2_FIELDS` dans `app.js` et `admin/admin.js`, `shareableCard`
  dans `sync.js`, `cardContentKey`, `tools/maj_boites.py`). Barre de progression
  (v364, spéc. §4.6, remplace la jauge à 4 couleurs de la v297) :
  `CardForms.progressCells` (une case par élément à mémoriser, état actuel :
  elle recule ; dernière note à chaque forme dans `formRatings`, trous dans
  `clozeFree` et `clozeKnew`) ; `renderCardProgress` à côté de « Question »
  (`#card-progress`, `#qcm-sheet-progress`, couleurs `CardForms.rainbowHue`) ;
  `CardForms.progressTotals` sert à `buildPersGaugeSvg` (barre continue) et
  au tri des échéances. v376 : sons des cases (`cell-on-0`…`cell-on-7`,
  `cell-off`, `score` dans `js/sounds.js`) ; score du jour (`js/daily-score.js`,
  testé ; `flyDailyScore`, `#daily-score`, clé `fiches_daily_score` par compte ; v386 : historique par jour `{days}`, `DailyScore.stats`, bouton « Mes points » `#daily-score-btn` et fenêtre `openPointsSheet` ; Q41 : table `daily_points` par appareil et par jour, `supabase/v386_mes_points_migration.sql`, `Sync.points`, `pushPointsToAccount` / `pullPointsFromAccount`, points des autres appareils dans `fiches_daily_points_others`). Listes de fiches (v302) : `cardSectionsHtml` (une section
  par forme, la plus poussée seule par défaut ; bouton filtre
  `.card-forms-filter-btn`, classe `card-forms-all` sur `<body>`, choix
  gardé dans `fiches_card_forms_all`) ; `dmCardFields` (appli) et
  `cardFieldsText` (Darwin Admin, qui charge aussi `card-forms.js`)
  comparent ces champs (`CardForms.clozeSummary`). v343 (28 déc. 2026) :
  la forme (cbis) est remplacée par le texte à trous progressif
  (`CardForms.clozeFreeFlags` / `nextClozeFree` / `progressiveClozeRating`,
  mémoire `clozeFree` sur la fiche ; dans `app.js` : blancs `free` de
  `startCloze`, `freeClozeAction`, `advanceCloze`) ; « cbis » reste dans
  `ORDER` pour les anciennes fiches (posées en (c)). Complément de réponse
  en encadré « À retenir aussi » (`.card-more`), `memo-gone` à la fin de
  l'effet, `showQcmContinue` (2 s de délai). Terme nié : « !terme » dans
  `keys` (`MemoEffect.keyInfo`, classe `memo-neg`, barré pendant sa mise
  en avant ; `maj_boites qualite` signale un terme nié sans « ! »). v349 : indication d'un trou
  sans propositions, champ `hint` d'un trou du texte à trous (« quand ? »),
  affichée par `drawCloze` à la place du « ? » ; perdue par l'éditeur
  (`clozeFromBrackets`) si la fiche est modifiée dans l'appli. Pour ajouter un test sur une
  autre règle, extraire de la même façon la logique concernée.
- v346 (après l'incident de la v343 : variable retirée encore utilisée,
  appli bloquée au démarrage) : GitHub Actions vérifie aussi les noms
  inconnus (ESLint, règle `no-undef` seulement, `tools/eslint-noms.json`).
  À lancer avant chaque livraison : `npx --yes eslint@8 --no-eslintrc -c
  tools/eslint-noms.json js/*.js admin/*.js sw.js` ; ajouter à
  `globals` tout nouveau module chargé par `<script>`.
- **Lancer les tests avant chaque livraison.** Quand une règle de la
  spécification change, mettre à jour son test dans la même branche ;
  nommer chaque test en français d'après la règle qu'il vérifie.

## Architecture

- `index.html` : l'appli (tous les écrans sont dans ce fichier). Les
  scripts sont chargés dans cet ordre, sans modules ni bundler :
  `config.js`, `error-report.js`, `user-scope.js` (dans le `<head>`),
  puis supabase-js (CDN), `sm2.js`, `revision-algo.js`, `profile-rules.js`, `library-rules.js`, `card-forms.js`, `db.js`, `sync.js`, `taxonomy.js`,
  `settings-model.js`, `defi-questions.js`, `defi.js`, `learn-links.js`,
  `sounds.js` (v316 : sons des révisions, Web Audio sans fichier, réglage
  `#setting-sounds`, testé dans `tests/sounds.test.js` ; `playSound` dans
  `app.js`), `memo-effect.js` (v322 : effet de mémorisation, découpage et
  minutage testés dans `tests/memo-effect.test.js` ; champ `keys` des
  fiches = termes importants de la question, dans `LEVEL2_FIELDS`,
  `shareableCard`, `cardContentKey`, `packLevel2` et `tools/maj_boites.py` ;
  dans `app.js` : `playMemoEffect`, `runQcmMemo`, `isMemoNormalCard`,
  `#memo-answer-text` pour la forme (b) sans retournement),
  `vector-arrows.js` (v331 : flèche des vecteurs U+20D7 dessinée en CSS
  `.vec`, règle testée dans `tests/vector-arrows.test.js` ; chargé aussi
  par Darwin Admin), `app.js`.
- `js/app.js` (~18 000 lignes) : toute la logique de l'interface, dans une
  IIFE. Ne pas le lire en entier : chercher (`grep`) la fonction ou le
  libellé concerné.
- `js/db.js` : stockage local IndexedDB (l'appli marche hors-ligne).
- `js/sync.js` : synchronisation avec Supabase, données rattachées au
  compte (`owner_id`).
- `js/user-scope.js` : sépare les données locales par compte connecté.
- `js/revision-algo.js` : algorithme de révision (calcul des délais,
  sprint, ordre des fiches d'une séance) — testé dans `tests/`.
- `js/sm2.js` : ancien algorithme SM-2, seul `isDue` sert encore.
- `js/settings-model.js` : réglages « développeur », **partagé** entre
  l'appli et `admin/`.
- `js/taxonomy.js` : lit `data/taxonomie.xlsx` directement (classement de
  la Librairie : catégorie → cycle → niveau → spécialité → matière).
- `js/defi.js` + `js/defi-questions.js` : le défi du jour (QCM), commun au
  site et à l'appli.
- `css/style.css` : variables de design dans le bloc `:root` en haut.
- `admin/` : « Darwin Admin », l'appli d'administration (réglages,
  abonnements, aperçu avec `index.html?preview=1` et
  `js/preview-inspector.js`).
- `site/` : site vitrine public. `legal/` : pages légales (CGU, CGV,
  confidentialité…). `guide/` : pages d'aide.
- `sw.js` : service worker (cache hors-ligne). `_headers` : en-têtes pour
  Netlify (ignoré par GitHub Pages).
- `tools/` : scripts Python (`lancement.py` : bilan / passage en public ;
  `programme.py` : page « Le programme » du site et `docs/PROGRAMME.md` ;
  `build_site_pages.py` : génère les pages « Fiches par matière »
  `site/revision/` et `site/sitemap.xml` depuis `bibliotheque.json` (copie
  de travail à la racine) et recopie dans `site/assets/` les fichiers du
  défi du jour (`js/defi.js`, `js/defi-questions.js`, `css/defi.css`) ;
  à relancer après chaque lot de boîtes, comme `programme.py`).
- Site vitrine (v288) : `site/index.html`, `site/defi.html`,
  `site/programme.html`, styles communs `site/assets/site.css` et polices
  locales `site/assets/fonts.css`. Le site de la v272 n'avait jamais été
  enregistré dans le dépôt (restauré le 13 nov. 2026 depuis la copie du
  propriétaire) : **tout fichier du site doit être committé**.

## Compte élève / compte enseignant (v247)

- Usages (`user_metadata.usages`) : `eleve` et/ou `enseignant` (l'ancien
  `perso` n'est plus proposé ni pris en compte).
- `activeRole()` dans `js/app.js` donne l'environnement utilisé
  (`student` / `teacher`) ; avec les deux usages, choix à l'ouverture
  (vue `role-picker`) puis bascule depuis l'accueil (pastille
  `#role-indicator`). Classes CSS sur `<body>` : `has-two-roles`,
  `role-student`, `role-teacher`. Le choix est mémorisé dans
  `fiches_active_role` (par compte, `js/user-scope.js`).
- v256 (Q6) : pas de révisions dans le compte enseignant. Classe
  `profile-teacher` sur `<body>` (aussi pour un compte seulement
  enseignant) : masque en CSS pictos et affichages « dans / hors
  révisions » et la jauge ; les pages de révision sont bloquées dans le
  gestionnaire des onglets (`REVISION_VIEWS`,
  `showTeacherNoRevisionMessage`). Agenda par compte et échéances qui
  comptent pour les révisions : `js/profile-rules.js` (champ `profile`
  des évènements, `profileCalendarEvents` / `revisionCalendarEvents`).
- v275 : publier dans la Librairie (et filtres « mes boîtes publiées /
  non publiées », « Mes boîtes publiées ») réservé au profil enseignant
  (`ProfileRules.canPublishToLibrary`, CSS `body:not(.profile-teacher)`).
  L'auteur des boîtes n'est plus affiché.
- Chantier « publication avec relecture » (plan validé le 9 nov. 2026,
  spéc. §7.2, étapes A à F) : toute boîte destinée à la Librairie devient
  une proposition (`library_submissions`) relue par darwin ; licence non
  exclusive acceptée une fois par boîte (`library_license_acceptances`) ;
  échanges dans `library_submission_messages`. Étape A :
  `supabase/publication_relecture_A_migration.sql`, règles dans
  `js/publication-rules.js`, brouillon juridique
  `docs/brouillon-licence-publication.md`. Étape B (v278) :
  `supabase/publication_relecture_B_migration.sql` (publication directe
  réservée à darwin, boîtes d'enseignants « en relecture » via
  `library_collections.review_hold`) ; dans `app.js` :
  `refreshPublicationState`, `licenseNeededFor`,
  `boxInPublicationCircuit`, renvoi automatique `scheduleLibraryResubmit`
  (appelé par `pushSharedBoxUpdatesForSubject`). `Sync.library.share`
  ne sert plus qu'à un administrateur. Étape D (v279) :
  `supabase/publication_relecture_D_migration.sql`
  (`admin_withdraw_submission`) ; vue `darwin-messages`
  (`renderDarwinMessagesView`, `applyDarwinVersionToBox`,
  `requestLibraryWithdrawal`) rangée dans `reports-hub`, pastille dans
  `refreshReportsBadge` ; Darwin Admin `openSubmission` : tous les champs
  des fiches, fil des messages, retrait. v280
  (`supabase/v280_migration.sql`) : accord en deux cases
  (`commercial_consent`, `box_hash`), textes de licence dans
  `library_license_texts` (l'appli affiche celui de
  `PublicationRules.LICENSE_VERSION`), mention de l'auteur
  (`author_mode` / `author_label`, `set_box_author_mention`),
  `admin_update_published_submission`, réponse automatique aux demandes
  de retrait (`auto_reply`), temps réel (`class_messages`,
  `library_submission_messages` dans la publication `supabase_realtime` ;
  `startLiveNotifications` dans `app.js`, `startLibraryLive` dans
  `admin.js`). Suivi des modifications : `PublicationRules.wordDiff`.
  Étape E (v287, `supabase/v287_migration.sql`) : « Signaler cette
  boîte » (`openReportView(s, null)`, colonne `card_reports.scope`) ;
  signalements Librairie lus et traités par darwin seulement (RLS,
  `admin_handle_report`, `PublicationRules.reportRecipient`) ; réglage
  `libraryPolicy.darwinOnly` appliqué par la vue `library_catalog`
  (`library_darwin_only()`) ; déclencheur
  `keep_published_boxes_on_user_delete` sur `auth.users`. Reste
  l'étape C (export / import des décisions pour la relecture par Claude)
  et F (plus tard).
  À l'étape C, charger `publication-rules.js` aussi dans `admin/`.
- Les autres différences sont à préciser avec le propriétaire (spéc. §3.2).

## Organisation des boîtes (v248, v254)

- La page Organisation montre **toutes** les boîtes de l'utilisateur, dans
  ou hors de ses révisions (`outOfRevisions`) ; pictos : `boxIconMarkup`
  (type de boîte) et `revisionStateIconMarkup` (état). v264 : trois
  filtres exclusifs (`setOrgFilter` : `rev` / `published` /
  `unpublished`, classes `org-pub-yes` / `org-unpub-yes`) ; recherche et
  barre d'outils (`#manage-toolbar-sticky`) collantes dans la page. La page « Mes créations » a été supprimée en v254 ;
  il reste du code mort `manageMode === "creations"` dans `app.js`.
- Pages d'une boîte et d'une classe : blocs repliables `.info-block`
  (`applyInfoBlockStates`, `infoRowBlock`).
- v311 (spéc. §5.3) : rangement **automatique** — plus de dossiers faits
  à la main. Règle pure et testée dans `js/org-tree.js` (`OrgTree.plan` :
  niveau → matière, pas de dossier s'il est seul, « Autres »,
  « À classer ») ; `ensureAutoFolders` (dans `app.js`) en fait de vrais
  dossiers marqués `auto` (ids stables `auto-n-NIV…`, `auto-m-NIV…-MAT…`,
  `auto-autres`, `auto-a-classer`, ordre `autoOrder`), range chaque boîte
  (boîtes de classe comprises depuis la v319) et supprime les autres
  dossiers personnels ; appelée au chargement, à l'affichage de
  l'Organisation et des sélecteurs, après création / classification /
  ajout depuis la Librairie. Agenda, révisions et synchro utilisent ces
  dossiers comme avant. v319 : les boîtes de classe de l'élève
  (`sharedBoxId`) sont aussi rangées (classification reçue dans
  `shared_boxes.taxonomy`, `supabase/v319_classes_rangement_migration.sql`) ;
  plus de dossiers « classe » chez l'élève (anciens dossiers
  `sharedClassId` retirés une fois vides par `pruneStaleClassMirrorFolders`) ;
  page d'une classe rangée par `buildClassTree` (OrgTree), plus de
  dossiers faits par l'enseignant. Évènement de classe : liens
  `classbox:ID` (boîtes partagées, noms dans `classBoxNames`).

## Backend : Supabase + Stripe

- Projet Supabase configuré dans `js/config.js` (URL + clé **anon**,
  publique par conception ; la sécurité repose sur les règles RLS).
  Ne **jamais** mettre la clé `service_role` ni une clé Stripe secrète
  dans le code client.
- SQL : `supabase-schema.sql` (base) puis les scripts de `supabase/`.
  Le propriétaire les exécute **à la main** dans l'éditeur SQL de
  Supabase. Toute migration doit donc être :
  - un nouveau fichier `supabase/roundNN_migration.sql` (ou nom
    descriptif), avec un en-tête en commentaire qui explique en français
    quoi faire et dans quel ordre ;
  - **idempotente** (`if not exists`, `create or replace`, `drop policy if
    exists`…), car elle peut être rejouée.
  - Signaler clairement dans la réponse qu'il faut l'exécuter.
- Fonctions Edge (Deno, TypeScript) dans `supabase/functions/` :
  `create-checkout`, `customer-portal`, `stripe-webhook`,
  `update-super-classes`. Déployées à la main (copier-coller dans le
  tableau de bord). Mode d'emploi : `supabase/functions/README-stripe.md`.
- Tests des fonctions (sans réseau, doublures en mémoire) :
  ```bash
  FICHES_NO_SERVE=1 deno test -A supabase/functions/tests/
  ```

## Livrer une nouvelle version (important)

À **chaque** modification de l'appli :
1. Incrémenter `CACHE_NAME` dans `sw.js` (`fiches-cache-v245` → `v246`).
2. Mettre la même valeur dans `APP_VERSION` en haut de `js/app.js`
   (`"v245"` → `"v246"`) **et** dans `ADMIN_VERSION` en haut de
   `admin/admin.js` (sinon Darwin Admin affiche à tort « une version plus
   récente est en ligne »).
3. Si un fichier JS/CSS est ajouté, l'ajouter à `CORE_ASSETS` dans `sw.js`
   et la balise `<script>` / `<link>` dans `index.html`.

Sans l'étape 1, les utilisateurs gardent l'ancienne version en cache.

Les commentaires du code font référence aux numéros de version
(« v237 », « Round 65 ») : continuer cette convention pour les nouveautés
notables.

## Hébergement

GitHub Pages, branche `main`, dossier racine :
https://tokophobe.github.io/Fiches/. **Toute fusion dans `main` est mise
en ligne automatiquement** (1 à 2 minutes) pour tous les utilisateurs :
ne proposer une fusion que pour du travail terminé et vérifié. GitHub
Pages ignore `_headers` ; c'est `updateViaCache: "none"` (dans
`js/app.js`) qui garantit la détection des nouvelles versions de `sw.js`.

**Copie de test (v258, Q8)** : mode d'emploi dans `docs/COPIE-DE-TEST.md`.
Netlify (`netlify.toml`) publie chaque demande de fusion à une adresse
`…netlify.app` ; `js/config.js` y branche la base Supabase de TEST
(`tcyvrkiccmlozwkvhpul`), avec un bandeau « VERSION DE TEST ». La base
RÉELLE (`pyqffmweflicfpbniroz`) sert partout ailleurs. Une migration SQL
s'exécute d'abord dans la base de test, puis dans la réelle, et doit
**toujours** être enregistrée dans `supabase/`. v344 (Q32) : sur la
copie de test, Réglages → « Copier mes boîtes de la vraie base »
(administrateur ; `Sync.copyFromRealBase`, `FICHES_CONFIG.realBase`) lit
le compte réel (folders, subjects, cards, calendar_events) et remplace le
compte de test ; à ajouter à `COPY_TABLES` (`js/sync.js`) toute nouvelle
table de données personnelles.
⚠ Constat du 4 nov. 2026 : des scripts exécutés sur la base réelle
(`round69`, `71`, `76`, `77`, `79`, `80`, `82`…) manquent au dépôt. La
structure de référence est l'export de la base réelle
(`supabase/copie-de-test/`).

## Tailles d'écran (v263)

- Téléphones : « zoom automatique » (script en tête d'`index.html`,
  réglage `autoZoom` de Darwin Admin) — chaque page est mise en page pour
  390 px de large puis agrandie/réduite pour remplir la largeur. Petite
  dette technique (la norme est une mise en page fluide), gardée tant
  qu'elle donne satisfaction.
- Pages de contenu : colonne fluide de 560 px maximum (`.desk`), 760 px
  sur PC (v339, Q26 : variable CSS `--desk-max`, élargie par une
  `@media` souris + écran ≥ 900 px en fin de `style.css`).
- Accueil (v264) : un seul dessin de référence (`#home-stage`, 390 × hauteur
  utile) mis à l'échelle par `fitHomeStage` pour tenir en largeur ET en
  hauteur ; sans défilement quand il tient (`body.home-fits`). Repères inchangés pour Darwin Admin : ronds en % de 354 × 640
  (à 18 px du bord), robot / logo darwin en % de 354 px et de 816 px.
- À chaque livraison qui touche l'affichage : planche de captures sur
  iPhone SE, iPhone 13, iPhone Pro Max, iPad, PC 1366×768 et 1920×1080,
  à montrer au propriétaire.

## Tester en local

Un service worker exige `localhost` ou HTTPS :
```bash
python3 -m http.server 8080
```
puis ouvrir http://localhost:8080. Chromium + Playwright sont disponibles
dans les sessions cloud pour vérifier une modification dans un vrai
navigateur. Sans serveur Supabase accessible, l'appli fonctionne en local
(IndexedDB) ; les fonctions en ligne (compte, sync, Librairie) ne sont pas
testables ainsi.

## Conventions

- JavaScript sans framework ni dépendance npm ; garder ce style (pas de
  build, pas de TypeScript côté client).
- Commentaires et textes d'interface en français.
- Préférer des modifications ciblées dans `app.js` plutôt que de grandes
  réécritures ; ne pas le découper sans que le propriétaire le demande.
- Travailler sur une branche, jamais directement sur `main`.
- Le `README.md` est en partie ancien (il décrit une appli « sans
  compte ») ; se fier au code et à ce fichier en priorité.

## Points en suspens (à revoir plus tard avec le propriétaire)

- Boîtes toutes prêtes : `bibliotheque.json` (contenu payant), rangé dans
  le **dépôt privé `tokophobe/Fiches-contenu`** (v273). **Ne jamais le
  committer ici** (il est dans `.gitignore`) : ce dépôt est public et
  GitHub Pages / Netlify servent tout son contenu. Pour mettre à jour les
  boîtes : cloner Fiches-contenu, copier le fichier à la racine de ce
  dépôt-ci (copie de travail ignorée par git), le modifier par lots de 50
  boîtes avec `tools/maj_boites.py` (règles du §5.7 ; marqueurs `w`/`wq`
  tenus à jour pour Darwin Admin), puis le recopier et le pousser dans
  Fiches-contenu. Le propriétaire le publie depuis Darwin Admin
  (Librairie → Boîtes toutes prêtes → « Importer la dernière version »,
  qui le lit sur GitHub avec une clé en lecture seule enregistrée dans son
  navigateur).
- Programme couvert (v288, spéc. §7.6) : `data/programme.json` (classes →
  matières → chapitres → boîtes ; un chapitre découpé a aussi `sousthemes` : [{titre, boites}], ses `boites` étant alors « l'essentiel ») est la référence ; `python3
  tools/programme.py genere` (avec `bibliotheque.json` présent) rafraîchit
  titres et nombres de fiches, ajoute les nouvelles boîtes comme chapitres
  et réécrit `docs/PROGRAMME.md`, `site/programme.html` et
  `docs/PLAN-CREATION.md` (boîtes à créer numérotées par priorité, suivies
  aussi par le bilan `tools/lancement.py`) ; ne pas modifier ces fichiers
  à la main. `genere` écrit aussi `data/chapitres.json` (v293) : petit
  index « niveau|matière » → chapitres et clés des boîtes, qui range la
  Librairie par chapitres (`LibraryRules.groupByChapters`,
  `libraryChapterRows` dans `app.js`) ; une boîte d'enseignant a son
  chapitre dans `library_collections.programme_chapter`
  (« niveau|matière|titre », choisi par darwin dans `openSubmission`,
  `supabase/v293_migration.sql`). **Après chaque lot de boîtes** : lancer
  `python3 tools/build_site_pages.py` puis `genere`, rattacher à la main dans `data/programme.json` chaque nouvelle
  boîte qui couvre un chapitre « à créer » (déplacer la boîte, supprimer
  le chapitre ajouté), relancer `genere` et livrer dans ce dépôt-ci.
- Fiches hors sujet (14 nov. 2026, spéc. §5.7 règle 8) : aucune fiche sur
  l'organisation de l'école (axes ou thèmes d'un programme, épreuves) hors
  des boîtes de méthode, ni (16 nov. 2026) sur la méthode d'un exercice
  (dissertation, commentaire, introduction, plan… : `METHODE_FICHE`) ;
  `tools/maj_boites.py verifie` les signale (`hors_sujet`). À chaque relecture, vérifier aussi que chaque fiche
  correspond au titre de sa boîte.
- QCM qui se devine (18 nov. 2026, spéc. §5.7 règle 9) : pas d'indice
  dans la question, bonne réponse pas plus longue que les fausses
  (précisions en 2e ligne de la réponse), fausses réponses crédibles ;
  texte à trous : articles dans les trous, pas de trous collés.
  `tools/maj_boites.py qualite [CLE…]` liste les alertes (lancé aussi
  tout seul après `applique` et `decoupe`, qui se terminent en erreur s'il
  reste des alertes, 19 nov. 2026) ; une alerte se
  relit, ce n'est pas toujours une erreur : `accepte CLE#N` note la
  question dans le champ `qualite_ok` de la boîte (ignoré par Darwin
  Admin). Toute la Librairie traitée le 18 nov. 2026, puis remise à 0 alerte le
  19 nov. 2026 avec les contrôles « forme » et « formes poussées » ; lancer
  `qualite` sur chaque nouvelle boîte. Au primaire, pas de 2e ligne :
  réponse courte, explication dans `more` (« Pour aller plus loin »). Méthode : lister les alertes
  d'un niveau, écrire un lot (`applique`), relancer `qualite`, corriger
  le reste, `accepte` les alertes où le mot commun est la notion même. Corriger avant d'écrire les formes
  poussées d'une boîte.
- Termes importants de l'effet de mémorisation (24 déc. 2026, spéc. §5.7
  règle 13) : champ `keys` des fiches, termes courts et séparés, jamais
  presque toute la question, pas de mot déjà dans la réponse ni de mot qui
  annonce seulement le genre de réponse, rien pour un calcul ; `qualite`
  le contrôle (`termes_importants`, alertes non acceptables). Boîtes
  faites (lot 1, 23-24 déc.) : poésie, Première Guerre mondiale,
  métropolisation, immunité, mouvement et Newton, socialisation, second
  degré (1re) ; lot 2 (24 déc., demandé par le propriétaire : « étends à
  d'autres boîtes de 1re ») : théâtre, roman, Révolution et Empire, espaces
  productifs, expression des gènes, électricité, marchés et monnaie,
  suites (15 boîtes, 241 fiches) ; reste 91 boîtes de 1re. Le propriétaire
  ajoute volontiers des notions (« crise ») : ne pas être trop avare tant
  que les termes restent séparés.
- QCM à 6 réponses fausses (v324, 24 déc. 2026, spéc. §5.7 règle 14) :
  `wrongs` peut compter de 3 à 6 réponses (`CardForms.hasQcmWrongs`,
  `pickQcmWrongs` tire 3 au hasard ; `okWrongs` dans Darwin Admin,
  `shareableCard`, `maj_boites verifie`). L'éditeur de l'appli n'a que 3
  cases et garde les réponses en plus. Une question qui cite ses
  propositions garde ces 3 seules (à éviter ; `qualite` le signale). Fait
  pour la poésie et la Première Guerre mondiale (1re) ; étendre quand le
  propriétaire le demande. v340 (27 déc. 2026, Q30) : même chose pour
  chaque trou d'un texte à trous (`validCloze` / `clozeFromBrackets`
  acceptent 3 à 6, `startCloze` tire avec `pickQcmWrongs`, mémoire
  `clozeAvoid` sur la fiche, `clozeRowWrongs` garde les réponses en plus
  dans l'éditeur) ; réponses en plus écrites pendant la relecture.
  v341 (27 déc. 2026, spéc. §5.7 règle 17) : fiche-liste de méthode, champ
  `level2Only` (dans `LEVEL2_FIELDS`, `packLevel2`, `shareableCard`,
  `maj_boites`) : `CardForms.forms` ne garde que (c) et (d), `lowest` donne
  la forme de départ ; `qualite` ne compare pas q2/a2 à la question ni la
  réponse sur plusieurs lignes pour ces fiches.
  Q31 (27 déc. 2026) : `bac-francais-methodologie` devient « 1ère — Français :
  méthode du commentaire » (12 doublons retirés, 11 fiches) ; tout le
  français de 1re est relu (`Fiches-contenu/outils/relecture/1re-francais-*`).
  Remarques du 28 déc. 2026 → règles 18 (boîtes de méthode : seulement ce
  qui sert à faire l'exercice) et 19 (figures de style : exemple en (a)/(b),
  définition en (c)/(d), alertes « réponse hors trous » acceptées par
  `accepte-rappel`) ; v342 : `cardSectionsHtml` ne montre pas de forme (b)
  pour une fiche-liste.
  26 déc. 2026 (demande du propriétaire : « à terme
  toutes les boîtes auront l'animation et les 6 fausses réponses ») : 12
  boîtes de 1re faites (190 fiches : les 7 boîtes non scientifiques qui
  avaient déjà les termes, puis HGGSP démocratie et puissance, IIIe
  République, 1814-1848, 1848-1871 ; lot 2 du même jour : société et
  colonies, sortir de la guerre, espaces ruraux, Chine, frontières, lien
  social, risque et assurance, contrôle social, 128 fiches ; lot 3 : SES
  opinion, vote, liens, entreprise, EMC démocratie, notions de géographie,
  HLP parole et représentations, 129 fiches), fichiers dans
  `Fiches-contenu/outils/corrections/animation_w6/` (`build.py` : termes
  + 3 fausses de plus par fiche). Ordre : 1re non scientifique (34 boîtes
  restantes), puis le reste du lycée, puis le collège. Termes : 3 mots au
  plus en comptant « de », « la » ; ne pas couvrir plus des deux tiers.
- Contenu d'une boîte (27 déc. 2026, spéc. §5.7 règle 16, **validée le
  27 déc. 2026**, Q28) : l'essentiel exhaustif du chapitre, ni plus ni
  moins (programme officiel + examens) ; découper vers 15 fiches ; une
  fiche = une connaissance ; formes (c)/(d) seulement quand il y a plus à
  retenir ; toujours un QCM. Décidé : revoir les boîtes existantes
  **avant** de continuer le chantier « animation » (fondu dans la
  relecture). Relecture en commençant par la 1re ; essai d'abord sur
  « Révolution française et Empire » : fait le 27 déc. 2026 (7 fiches
  ajoutées, congrès de Vienne retiré car traité dans la boîte suivante,
  boîte coupée avec `decoupe` en « 1789-1792 » (10 fiches, clé gardée) et
  `r44-1-hist-republique-empire` « 1792-1815 » (15) ; fichiers dans
  `Fiches-contenu/outils/relecture/1re-histoire-revolution/`). Après un
  découpage, remettre le nouveau sous-thème à sa place chronologique dans
  `data/programme.json`, puis `build_site_pages.py` et `programme.py genere`.
  Remarques du propriétaire sur ces 2 boîtes (27 déc., 18 remarques) →
  règles Q29 validées : QCM de même forme (dates écrites pareil), réponse
  sur une seule ligne (fin de la « 2e ligne » de la règle 9), date de la
  question remise en trou, termes importants entiers (termes du chapitre,
  dates complètes, mot sur lequel porte la question, verbes rarement ;
  règle 13 réécrite). Contrôles dans `maj_boites.py` (`regles_q29`, non
  acceptables ; termes jusqu'à 6 mots, couverture 85 %, mot entier pour
  « déjà dans la réponse »). Au 27 déc. : 3 779 réponses sur deux lignes,
  299 dates de question hors trous, 480 dates de forme différente dans la
  Librairie, à corriger pendant la relecture boîte par boîte.
  Relecture suivante (27 déc. 2026) : `r38-a6-hist-restauration-1848` (16)
  et `r38-a6-hist-1848-1871` (17) avec Q29 et 6 fausses réponses par trou
  (`Fiches-contenu/outils/relecture/1re-histoire-1814-1871/mk.py`) ; doublon
  « traité de Francfort » de la fiche « Empire allemand » retiré, liens
  Wikipédia retirés. Sous-thème « L'industrialisation… (1848-1871) » sans
  boîte : à créer.
  Puis (27 déc.) IIIe République (16), société et colonies (16), Première
  Guerre mondiale (17 → 14 : traités de Versailles, Trianon et SDN laissés à
  « Sortir de la guerre ») et sortir de la guerre (17 : 2e fiche Trianon
  fusionnée, fiche Alsace-Moselle ajoutée) ; questions qui citaient leurs
  propositions réécrites. Toute l'histoire de 1re est relue (dossiers
  `Fiches-contenu/outils/relecture/1re-histoire-*`).
  Toute la HGGSP de 1re relue (28 déc. 2026, dossiers
  `Fiches-contenu/outils/relecture/1re-hggsp-*`) : « S'informer » et
  « États et religions » (brouillons du lot 41) réécrites au format Q29,
  textes à trous écrits pour « frontières » ; éviter « seul(ement) » dans
  les fausses réponses (alerte la plus fréquente). EMC de 1re relue aussi
  (lien social, démocratie et engagement ; `1re-emc/`) et les 8 boîtes de
  SES (`1re-ses/`, 28 déc. 2026 ; `ajout.py` : 3 fausses réponses de plus
  par trou) et les 8 boîtes de langues (`1re-langues/`, 28 déc. : (c) = phrase
  à compléter, (d) = sa traduction, autre phrase que (a) si la fiche demande
  déjà une traduction ; « que » mis dans le trou en espagnol, le contrôle
  d'élision étant fait pour le français). 1re STMG relue aussi (28 déc.
  2026 : 2 boîtes de droit et 2 d'économie plus « régler un litige » ;
  `1re-stmg/`) : toute la 1re non scientifique est relue.
  2nde : toute l'histoire faite (28 déc. 2026, `2nde-histoire/`, `ajout.py` :
  termes + 3 fausses réponses de plus par QCM et par trou ; fiche Jefferson
  en double retirée du modèle britannique), toute la géographie et l'EMC
  (28 déc. ; `2nde-geo/`, `2nde-emc/` ; « France : mobilités » et EMC
  « libertés » réécrites entièrement), les 5 boîtes de SES (`2nde-ses/` ; prix,
  raisonnement, diplôme-emploi réécrites) et les 5 boîtes de français
  (`2nde-francais/` ; grammaire : 3 fausses réponses gardées quand il n'y a
  pas d'autre forme crédible) ; langues (`2nde-langues/`) : anglais
  générations, vocabulaire des axes et grammaire (textes à trous remis en
  contexte), espagnol ville, espagnol passé, allemand grammaire, italien,
  anglais travail, allemand générations, espagnol trabajo et vocabulaire
  des axes (textes à trous écrits) faits : toute la 2nde non scientifique est
  relue ; suite : maths et sciences de 2nde, ou la terminale.
  Conjugaisons : 3 fausses réponses gardées dans les trous quand les autres
  formes ne seraient pas crédibles. Alertes mineures restantes (STMG, 2nde) à faire
  relire par le propriétaire avant `accepte`.
  Terminale, philosophie (28 déc. 2026, Q33) : 3 boîtes regroupées fondues dans
  les notions puis retirées ; 10 notions réécrites, 9 coupées en deux (clés
  `r49-tle-philo-…`) ; scripts `Fiches-contenu/outils/relecture/tle-philo/`
  (p1 à p10, `*_decoupe.json`). Pour un lot qui ajoute des fiches (liste à
  un indice), ne l'appliquer qu'une fois, puis repasser à des clés par indice.
  Puis (28 déc.) conscience → conscience + inconscient, bonheur-désir →
  bonheur + désir, raison coupée en deux ; temps, langage, nature réécrits
  (p11 à p16) : toutes les notions sont faites. Reste : citations, repères,
  sujets et les 3 boîtes d'auteurs (à relire contre les doublons).
  Puis (28 déc., p17 à p21) citations (doublons retirés, 4 ajoutées),
  repères (12 du programme ajoutés, coupés en deux : `r49-tle-philo-reperes-2`),
  3 boîtes d'auteurs (5 doublons retirés). Q34 (p22) : `r38-a9-philo-sujets` retirée,
  `bac-philo-methode` = méthode de la dissertation (12) + nouvelle
  `r49-tle-philo-methode-explication` (6). p23 : anciennes boîtes « Philosophie — … »
  (`philosophie-bac`, `-citations`, `bac-philo-auteurs-modernes`, `bac-philo-definir-notions`)
  retirées ; `bac-philo-auteurs-oeuvres` et `bac-philo-auteurs-contemporains` = grandes
  œuvres et leurs auteurs. Recenser une matière par `data/programme.json`, pas par le nom des
  boîtes (beaucoup s'appellent « Histoire — … », « Philosophie — … »).
  Histoire de terminale relue entière (29 déc. 2026, `Fiches-contenu/outils/relecture/tle-histoire/`
  h1 à h11) : 11 boîtes par chapitre (format Q29, 6 fausses réponses par QCM et par trou),
  boîtes transversales gardées sans les doublons des chapitres (acteurs 18 → 7, lois 17 → 13,
  traités 21 → 13), méthode (16 → 15, fiche sur l'organisation de l'épreuve retirée, règle 18).
  Géographie de terminale relue entière (29 déc. 2026, `tle-geo/` g1 à g4) : mers et océans
  coupée en deux (`r49-tle-geo-mers-routes-ports`), France et UE coupée en deux
  (`r49-tle-geo-ue-institutions`), mondialisation, France dans le monde, repères (17 → 13, doublons
  retirés), croquis, glossaire ; questions oui / non réécrites. Les boîtes d'histoire de 19 à 21
  fiches coupées en deux le 29 déc. 2026 (Q35, `tle-histoire/q35_decoupe.json`, clés `r49-tle-hist-…`).
  EMC de terminale relue entière (29 déc. 2026, `tle-emc/` e1 à e4) : « Démocratie, citoyenneté et valeurs »
  coupée en deux (`r49-tle-emc-citoyennete`), doublons retirés (convention citoyenne, parité, loi de 2018).
  HGGSP de terminale relue entière (29 déc. 2026, `tle-hggsp/` h1 à h6) : 5 thèmes réécrits, « l'enjeu de la
  connaissance » coupée en deux (`r49-tle-hggsp-renseignement-cyber`), boîtes transversales fondues dans
  `bac-hggsp-terminale` (« Notions et repères », 11 fiches) et `bac-hggsp-reperes` retirée (doublons des thèmes).
  Thème 4 « patrimoine » : aucune boîte (à créer).
  SES de terminale relues entières (29 déc. 2026, `tle-ses/` s1 à s9) : 4 boîtes de thèmes coupées par chapitres
  (`r49-tle-ses-crises-europe`, `-mobilite-ecole`, `-environnement`, qui réunit les fiches d'environnement des deux
  anciennes boîtes), doublons retirés des auteurs (18 → 11) et des calculs (16 → 15), méthodes (règle 18 : 11 et 14).
  Avec une liste dont on retire des fiches, donner `q` et `a` à chaque fiche (sinon la question d'avant reste à l'indice).
  HLP et langues de terminale relues entières (29 déc. 2026, `tle-hlp-langues/` l1-l2, `tle-langues/` a1-a7, e1-e5,
  g1-g3, i1-i2) : « la recherche de soi » recentrée (fiches sur le programme retirées), 17 boîtes de langues au format
  (c) phrase à compléter / (d) traduction, fiches-listes coupées (une notion par fiche), doublons entre boîtes retirés,
  connecteurs anglais coupés en deux (`r49-tle-anglais-opinion`). Une fiche sans termes voulus (calcul, « combien… ? »)
  garde `keys: []` (`maj_boites.py` ne l'efface plus), sinon le repère « à jour » ne compte pas sa boîte.
  STMG et DGEMC de terminale relus entiers (29 déc. 2026, `tle-stmg/` : d1-d7 droit, c1-c3 économie, m1-m2 management,
  s1-s3 sciences de gestion, dg1-dg2 DGEMC ; 14 boîtes, 238 fiches) : fiches-listes réécrites (une ligne de réponse, la
  liste dans le texte à trous), « L'essentiel du droit » et « L'essentiel de l'économie » fondues dans les chapitres puis
  retirées. Pièges de `applique` vus ce jour-là (alertes ajoutées) : un indice au-delà de la fin de la boîte est ignoré
  (donner une liste au dernier indice) ; une fiche réécrite garde l'ancien `more` / `link` s'ils ne sont pas redonnés
  (après un retrait au milieu d'une liste, ils glissent sur la fiche voisine : toujours donner `more`, même vide).
  Maths de terminale (spécialité) relues entières (29 déc. 2026, format validé par le propriétaire sur la boîte d'essai
  « Limites et continuité » ; `Fiches-contenu/outils/relecture/tle-maths/` t1-t22) : 19 boîtes, 268 fiches ; découpées :
  convexité / « Fonctions sinus et cosinus » (`r49-tle-maths-trigonometrie`), primitives et équations différentielles /
  « Calcul intégral » (`r49-tle-maths-calcul-integral`), dénombrement et probabilités conditionnelles / « Variables
  aléatoires… » (`r49-tle-maths-variables-aleatoires`) ; doublons entre boîtes de cours et d'exercices retirés (les exercices
  gardent leurs exemples chiffrés, règle 15). Dans un texte à trous : intervalles écrits ⟦ ⟧ (un ] ou [ en clair casse les
  trous), pas de crochets Python ni de barre de module |z| (décrire avec des mots). `hdr.py` du dossier a `sans_croises(A)`,
  qui retire d'un trou les fausses réponses égales à la bonne réponse d'un autre trou.
  Maths complémentaires et maths expertes de terminale relues entières (29 déc. 2026, `tle-mathscomp/` c1-c4,
  `tle-mexp/` x1-x5) : 9 boîtes, 134 fiches. Doublons entre « modèles d'évolution » et « suites, modèles et logarithme »
  retirés ; les 2 boîtes d'arithmétique, presque identiques, réparties en « divisibilité et congruences »
  (`r35-tle-mexp-arithmetique`) et « PGCD, Bézout, Gauss et nombres premiers » (`r57-tle-maths-expertes-arithmetique`).
  Congruences écrites « (mod n) » dans les textes à trous : la notation « [n] » casse les trous.
  Physique de terminale relue entière (29 déc. 2026, `Fiches-contenu/outils/relecture/tle-physique/` p1-p16) : 15 boîtes,
  210 fiches. Les 4 boîtes de mécanique, qui se recoupaient, rangées par chapitre (décrire un mouvement et Newton /
  champ uniforme et énergie / gravitation et Kepler / satellites en exercices) ; photon, lunette, dualité onde-particule
  (hors programme) retirés de « ondes » ; thermodynamique coupée en deux (`r49-tle-phys-circuit-rc`, p9_decoupe.json).
  Écrire chaque question (d) sous un autre angle (situation concrète) : la reprise de la question (b) + « et … ? » est
  presque toujours signalée « trop proche ».
  Chimie de terminale relue entière (29 déc. 2026, `Fiches-contenu/outils/relecture/tle-chimie/` k1-k12) : 11 boîtes,
  144 fiches. Doublons entre cours et exercices retirés (titrage, Ke, pKa, indicateur, rendement, bandes IR, Kohlrausch,
  PV = nRT) ; radioactivité retirée de la chimie (déjà en physique) ; « cinétique, oxydoréduction et piles » coupée en
  deux (`r49-tle-chim-redox-piles`, k4_decoupe.json). Concentrations écrites (X) entre parenthèses dans les textes à
  trous (les crochets y marquent les trous). `Fiches-contenu/outils/relecture/q2fix.py` : `q2(s, i, texte)` pour
  réécrire une question (d) dans un script de lot.
  SVT de terminale relue entière (29 déc. 2026, `Fiches-contenu/outils/relecture/tle-svt/` v1-v13) : 12 boîtes, 157 fiches.
  Les grandes boîtes « bac-svt-… » répétaient les boîtes de chapitre : chaque notion rangée une fois (génétique en origine du
  génotype / complexification / évolution dans les populations ; plantes en vie fixée / plante domestiquée) ; géologie coupée
  en deux (`r49-tle-svt-tectonique`, v4_decoupe.json) ; « plantes et climats » devient « climats du passé » ; « corps
  humain » devient « glycémie et diabète » (immunité retirée : programme de 1re). Question (d) en situation concrète dès
  l'écriture (ex. « Pourquoi la jambe se lève-t-elle quand le médecin tape sous le genou ? ») : moins d'alertes à corriger.
  NSI de terminale relue entière (29 déc. 2026, `Fiches-contenu/outils/relecture/tle-nsi/` n1-n7) : 7 boîtes, 88 fiches.
  Les 11 fiches de bases de données de `bac-nsi-bdd-reseaux` (doublons du cours `r57-tle-nsi-sql`) retirées : elle devient
  « processus, réseaux et sécurité » ; récursivité et objet dans `r57-tle-nsi-poo-recursivite`, diviser pour régner et
  programmation dynamique dans `bac-nsi-algorithmique`, contraintes d'intégrité dans le cours de SQL. Requêtes SQL d'exercice :
  texte à trous « Requête : [requête entière|6 fausses] ; [raison] », termes `[]`. Piège vu : relancer un lot sans
  `COMPACT=1` après des retraits décale les fiches (une fiche perdue, réparée avec une liste au dernier indice, `FIX=1` de n5).
  Enseignement scientifique de terminale relu entier (29 déc. 2026, `Fiches-contenu/outils/relecture/tle-es/` es1-es3) :
  5 boîtes, 59 fiches. Les 2 boîtes « L'essentiel » (`bac-ens-scientifique-terminale`, `-vivant-modeles`) fondues dans les
  thèmes puis retirées ; climat coupé en deux (`r49-tle-es-effet-serre-futur`), histoire du vivant coupée en deux
  (`r49-tle-es-humain-demographie-ia`) ; datation au carbone 14 laissée à la 1re. Toute la terminale générale est relue.
  Piège vu : une fiche ajoutée écrite `x=F(...),` (virgule finale) devient un tuple et fait planter `applique`.
  Q36 (30 déc. 2026) : philosophie, histoire et géographie de terminale reprises (64 boîtes, ~850 alertes → 0 ;
  `Fiches-contenu/outils/relecture/tle-q36/`). Outils : `voir.py CLÉS…` (fiches à alertes, texte à trous en [réponse|fausses]),
  `fait.py SPEC.json LOT.json` (spec {clé: {indice: {"q2", "c": texte à crochets, "r": [[ancien, nouveau]…], "keys"}}} ; `r`
  remplace dans le texte à trous actuel et se rejoue sans erreur), `titres.py` (`T`/`T2` : trou « titre, en année » avec 6 autres
  œuvres). Règles vues : un mot en clair dans (c) doit figurer dans la question (d), même s'il est dans la question (a/b) ; un mot
  d'une bonne réponse ne doit pas y figurer ; une majuscule de (d) doit exister dans les questions ou réponses de la boîte (sinon
  « nom nouveau ») ; un titre d'œuvre en clair se retire ou devient un trou.
  Voies technologiques de terminale relues (30 déc. 2026, `Fiches-contenu/outils/relecture/tle-techno/` t1-t6 ; `fx.py` :
  `Fx(script).q2 / .c / .r` corrige un script de lot en place) : SI, STI2D, STL biochimie et biotechnologies, ST2S biologie et
  système de santé (6 boîtes, 100 fiches, réponses sur une ligne, 0 alerte) : toute la terminale est relue. Boîte de santé :
  éviter le mot « santé » dans les questions (d), il est dans presque toutes les réponses.
  Remarques du 30 déc. 2026 → règle 20 (spéc. §5.7) : trou de plus de 45 caractères coupé en plusieurs trous, bonne
  réponse d'un trou pas plus complète que les fausses (contrôle `trous_trop_longs` de `qualite`, catégorie « trous longs » :
  1 893 alertes dans 341 boîtes au 30 déc., Q37), terme technique en trou, chaque fausse réponse se lit seule, accord
  question / réponse ; règle 13 : ce sur quoi porte la question est en surbrillance. Outil : `tle-q36/fait.py` accepte aussi
  `q`, `a`, `wrongs`, `more` ; corrections dans `Fiches-contenu/outils/relecture/remarques-30dec/`.
  Q37 en cours (30 déc. 2026, `Fiches-contenu/outils/relecture/q37/`) : `trous.py stats [niveau]` / `voir CLÉS…` (trous
  signalés ⚠), `fait2.py` (spec {clé: {indice: {"b": {n° de trou: "[rép|fausses] texte [rép|fausses]"}, "c", "q2", "q", "a",
  "wrongs", "keys"}}} ; numéros de trous et texte de départ lus dans la version d'avant Q37, commit 9bfe157 de Fiches-contenu :
  un lot se rejoue sans risque), `sh lance.sh tN` ; lots t1-t54 : toute la terminale faite (31 déc. 2026, 1 370 → 0) ; lots t55-t69 : toute la 1re (31 déc., 374 → 0 ; reste 2nde 345 et collège ; Q39 faite le 31 déc. : contrôle « la question cite ses propositions en liste » dans `qualite` (s'accepte pour les vrais exercices : comparer des nombres, choisir une orthographe ou une forme), 101 questions réécrites (`Fiches-contenu/outils/corrections/q39/`), 52 exercices acceptés, maths de 1re `r40-b7-ma-suites-algo` et `-derivees` relues (`outils/relecture/1re-maths-q39/` ; acceptation d'une question reportée à la main quand son texte change : `qualite_ok`, `unique_ok`, `rappel_ok` sont rangés par texte de question)) ; Q38 : une ligne de code entière, requête SQL ou def, peut rester un seul trou, exception dans `trous_trop_longs`).
  Méthode : allonger les fausses réponses à la longueur de la bonne, ou couper la réponse en plusieurs trous
  séparés par des mots en clair (qui doivent alors figurer dans la question (d)).
  v359 : terme nié barré dans les listes de fiches (`cardRowQuestionHtml`, `.card-row-key--neg`).
  Données qui évoluent (demande du propriétaire, 30 déc. 2026) : `tools/fiches_a_verifier.py` couvre aussi santé (ONDAM,
  CSBM, agences), économie (SMIC, chômage, dette) et climat (GIEC, COP) ; relancer après chaque lot qui touche ces sujets
  et le rappeler au propriétaire avant chaque rentrée.
  Boîtes de classe copiées d'anciennes boîtes « pack-… » du compte enseignant : jamais mises à jour
  (Darwin Admin ne met à jour que la Librairie) ; les remplacer par la version de la Librairie.
  Toute la géographie de 1re relue aussi (27 déc. 2026 : métropolisation,
  espaces productifs, espaces ruraux, Chine, notions ; dossiers
  `1re-geo-*`) : questions oui / non ou qui citaient leurs propositions
  réécrites. À vérifier : la fiche « métropoles les plus peuplées »
  (Tokyo 1re) date d'avant la révision 2025 des chiffres de l'ONU.
- Pas d'application numérique (26 déc. 2026, spéc. §5.7 règle 15,
  remarque « loi d'Ohm ») : au collège et au lycée, demander la formule,
  la méthode, l'unité ou l'effet d'un changement ; l'exemple chiffré va
  dans le complément ; pas de doublon si la boîte a déjà la formule.
  Fait le 26 déc. pour 160 fiches de physique-chimie et de maths
  (`Fiches-contenu/outils/corrections/formules/`, `pc.py`, `ma.py`,
  `build.py`) ; laissés : calcul mental, fractions, équations, relatifs,
  valeurs à connaître, boîtes d'exercices (`-exos`, `exercices`,
  `automatismes`…), primaire.
- Une seule bonne réponse (21 déc. 2026, spéc. §5.7 règle 12) : posée sans
  ses propositions, une question n'attend qu'une réponse (sinon la
  resserrer, demander la liste entière ou la retourner ; les autres
  réponses vont dans le complément). `qualite` signale un complément qui
  cite d'autres bonnes réponses (« Aussi : », « Ou ») ; acceptation à part :
  `accepte-unique` → champ `unique_ok`. Toute la Librairie relue le 21 déc.
  2026 (89 fiches, `Fiches-contenu/outils/corrections/reponses_uniques_r1.py`,
  repérage `plusieurs_reponses.py`) ; **se poser la question à chaque
  nouvelle fiche**.
- Fiches datées (14 nov. 2026) : `tools/fiches_a_verifier.py` retrouve, par
  thèmes, les fiches dont le contenu change avec le temps (zone euro,
  population, tourisme, CO₂…) et écrit la liste dans le dépôt privé
  (`Fiches-contenu/A-VERIFIER-CHAQUE-ANNEE.md`, jamais ici : elle contient
  le texte des fiches). Relecture chaque été (feuille de route §4). Toute
  nouvelle fiche datée doit être retrouvée par un thème du script.
- Liens des fiches (spéc. §5.7, règle 5 et Q21) : le titre de la vidéo
  doit correspondre au sujet précis de la fiche (vérifier le titre via
  oEmbed). À chaque relecture de boîte, remplacer chaque lien Wikipédia
  par une courte vidéo de cours sur ce sujet, ou le retirer s'il n'y en
  a pas (1 259 liens Wikipédia au 13 nov. 2026, tous sur des fiches : les liens de boîte sont tous des vidéos depuis la v292).
- Transcriptions des vidéos (15 nov. 2026) : YouTube bloque les serveurs
  (page « sorry ») ; ne pas contourner. Le propriétaire lance sur son Mac
  `outils/transcriptions.py` du dépôt privé (mode d'emploi
  `outils/MODE-EMPLOI-TRANSCRIPTIONS-MAC.md`, module youtube-transcript-api)
  et dépose `transcriptions.json.gz` dans Fiches-contenu
  ({videos: {id: {langue, auto, segments: [[début, durée, texte]]} ou
  {erreur}}}). Sert à vérifier chaque vidéo contre les fiches de sa boîte
  et à créer des extraits pour les fiches : lien
  `…watch?v=ID&t=DÉBUT&end=FIN` (secondes), géré par `js/learn-links.js`
  (v295, testé dans `tests/learn-links.test.js`). Jamais de transcription
  dans ce dépôt public. Mémoire (15 nov. 2026) : `transcriptions.json.gz`
  est l'archive permanente (chaque entrée datée ; l'outil la relit et ne
  redemande que les vidéos nouvelles) ; noter chaque vérification de
  vidéo et chaque extrait créé dans `Fiches-contenu/verifications-videos.json`
  ({id: {date, verdict, boites, extraits}}) et ne pas refaire ce qui y
  figure.
  Formes (c)/(d) (18 nov. 2026) : on les écrit d'abord pour les boîtes
  dont la vidéo est transcrite, en un seul passage par boîte (vérifier la
  vidéo, ajuster les fiches, écrire (c)/(d), créer les extraits). Lot
  d'essai : 5 boîtes de 3e, réécrites le 19 nov. 2026 après les remarques
  du propriétaire (spéc. §5.7 règle 11 : réponse (d) = texte à trous
  complété, question (d) différente de (b) et qui ne donne pas les trous,
  un trou par information importante, QCM de même forme ; contrôles
  automatiques dans `qualite`). 2e remarques (19 nov. 2026, chimie) : (d)
  demande plus que (b) et ne donne pas le plus difficile, pas de nom qui
  « tombe du ciel », complément qui explique les fausses réponses,
  « Exemple : » devant un exemple, rester dans l'essentiel du programme,
  extraits calés sur les segments de la transcription (`cale` dans
  `Fiches-contenu/outils/formes/run.py`). **Ne jamais plagier une vidéo** (spéc. §5.7
  règle 10) : écrire avec nos mots, la transcription ne sert qu'à vérifier
  et à minuter les extraits. Outils dans `Fiches-contenu/outils/formes/`
  (`voir.py` : fiches + transcription par tranches de 20 s).
  Lot 1 (20 nov. 2026) : 20 boîtes `r3e-` (5 maths, 10 histoire, 5
  géographie, 334 fiches, 180 extraits), fichiers dans
  `Fiches-contenu/outils/formes/lot1/` ; vidéos de `r3e-geo-metropoles`
  et `r3e-geo-periurbanisation` échangées. Lot 2 (20 nov. 2026) : les 17
  autres boîtes `r3e-` transcrites (272 fiches, 121 extraits), fichiers
  dans `lot2/` ; toutes les boîtes `r3e-` ont maintenant leurs formes
  (c)/(d). 21 nov. 2026 : 84 nouvelles transcriptions (206 boîtes à
  faire) ; lot 3 (`lot3/`) : les 16 boîtes `r35-brevet-` de maths,
  physique, chimie et technologie (297 fiches, 70 extraits). `run.py` ne
  remplace jamais un lien vidéo déjà présent sur une fiche ; `voir2.py`
  donne une vue compacte. Lot 4 (`lot4/`) : les 15 boîtes `r35-brevet-`
  de SVT, histoire, géographie et EMC (261 fiches). Vidéos à remplacer
  (rediffusions de directs) : `r35-brevet-svt-terre`,
  `r35-brevet-geo-urbain-rural`. Lot 5 (21 nov. 2026, essai langues) : 3 boîtes ;
  `r35-brevet-ang-temps` refaite après les 3es remarques (question (b)
  qui donne le verbe, texte à trous = exercice autonome avec le verbe entre
  parenthèses, forme (d) = traduction de cette phrase) ; **éviter la chaîne
  Englishhello**. Alternatives (21 nov. 2026, spéc. §5.7 règle 9) : une
  question ne cite jamais une partie de ses propositions (« A ou B ? »,
  « Vrai ou faux ? ») ; `qualite` le signale et l'alerte ne s'accepte
  pas (`question_alternative`) ; 309 fiches reformulées le 21 nov. 2026 ;
  23 nov. 2026 : aussi « conducteur ou isolant ? » quand les propositions
  sont plus longues (`alternative_courte`), 84 fiches reformulées
  (`Fiches-contenu/outils/corrections/alternatives_r4.py`). Lot 12
  (`lot12/`, 23-24 nov. 2026) : les 25 boîtes `r37-` de 3e transcrites
  (maths, SVT, histoire des arts, italien, français, oral du brevet, arts
  plastiques, musique ; 393 fiches, 120 extraits) ; vidéos partielles
  notées dans `verifications-videos.json` (« agir dans la cité », arts
  plastiques, musique : à compléter ou remplacer). Lot 13 (`lot13/`, 24 nov.
  2026) : les 20 boîtes de 4e transcrites (`r37-4e-`, `r38-a4-4e-`,
  `r4e-` ; 326 fiches, 97 extraits) ; vidéos à remplacer : anglais
  comparatifs (phrases à répéter), `r4e-fr-fausses-informations`
  (niveau primaire) ; `r4e-svt-puberte` double `r37-4e-svt-reproduction-puberte`. Lot 14 (`lot14/`, 28 nov. 2026) :
  lycée, les 5 boîtes d'histoire de 2nde (86 fiches) ; vidéos partielles
  (Lumières, Méditerranée, nouveau monde) ; reste 219 boîtes de lycée
  transcrites (35 en 2nde, 78 en 1re, 106 en terminale). Lot 15 (`lot15/`,
  19 déc. 2026) : les 4 boîtes de géographie de 2nde (66 fiches) ; vidéo de
  `r38-a5-geo-afrique-australe` (2 min) à remplacer ; reste 31 boîtes en
  2nde. `run.py` écrit le lot construit dans `$FORMES_SORTIE`. Lot 16
  (`lot16/`, 19 déc. 2026) : les 4 boîtes de SES et de SNT de 2nde (66
  fiches) ; vidéos de SES (1 et 2 min) à remplacer ; reste 27 boîtes en 2nde. Lot 17 (`lot17/`, 19 déc. 2026) : les 4 boîtes
  de maths de 2nde (72 fiches) ; textes (c)/(d) courts écrits
  après une remarque « réponses trop longues » retirée ensuite (elle visait
  la forme (d) prise pour le QCM : Afrique australe remise dans sa
  1re version, plus de consigne « textes courts ») ; dans les lots, crochet
  d'intervalle écrit ⟦ ⟧, jamais de |x| dans un trou ; reste 23 boîtes en
  2nde. Archive de 1 080 transcriptions déposée le 19 déc. 2026 (890 boîtes
  sans formes (c)/(d) ont maintenant leur vidéo transcrite). Lot 18
  (`lot18/`) : 4 boîtes de maths de 2nde (66 fiches) ; reste 45 boîtes en
  2nde. Lot 19 (`lot19/`) : 4 boîtes de physique-chimie de 2nde (74
  fiches) ; vidéos partielles (mouvement, atome, entités et mole) ; reste
  41 boîtes en 2nde. Lot 20 (`lot20/`) : 4 autres boîtes de physique-chimie
  (68 fiches) ; vidéos partielles (transformations, lumière) ; reste 37
  boîtes en 2nde. Lot 21 (`lot21/`) : forces, synthèse, ADN, agrosystèmes (67
  fiches) ; vidéos partielles (synthèse, ADN) ; reste 33 boîtes en 2nde. Lot 22
  (`lot22/`) : SVT (paysages, métabolisme, microbiote, procréation ; 67
  fiches) ; vidéo de la procréation (moins de 2 min) à remplacer ; reste 29
  boîtes en 2nde. Lot 23 (`lot23/`) : français (figures de style, poésie,
  théâtre, roman ; 69 fiches) ; vidéos de survol trop courtes ; reste 25
  boîtes en 2nde. Lot 24 (`lot24/`, 20 déc.) : idées, grammaire, argumentation,
  EMC (69 fiches) ; reste 21 boîtes en 2nde. Lot 25 (`lot25/`) : langues
  (anglais, espagnol, allemand, italien ; 67 fiches) ; vidéos partielles
  (allemand, italien) ; reste 17 boîtes en 2nde. Lot 26 (`lot26/`) :
  langues (suite, 68 fiches) ; vidéos à remplacer : espagnol ville, anglais
  travail, allemand générations (vidéo en anglais) ; reste 13 boîtes en 2nde. Lot 27 (`lot27/`) :
  Python, probabilités, SES (démarche, marché ; 73 fiches). Lot 28
  (`lot28/`) : SNT, SES, anglais (70 fiches) ; Lot 29 (`lot29/`) : France
  (mobilités, milieux), géométrie, pluricellulaire (69 fiches ; dans un trou,
  « le segment AB », jamais « [AB] ») ; reste 8 boîtes en 2nde (1 transcrite,
  7 sans transcription). Lot 30 (`lot30/`) : 1re, maths (dérivées,
  second degré, suites, probabilités ; 68 fiches) ; reste 108 boîtes de 1re
  transcrites. Lot 31 (`lot31/`, 22 déc. 2026) : 1re, maths
  (exponentielle, géométrie repérée, produit scalaire, trigonométrie ; 65
  fiches), 1er lot sans application numérique (remarques du 21 déc.) ;
  normes écrites ‖u‖ dans les lots. Lot 32 (`lot32/`) : 1re,
  physique-chimie (énergie et ondes, matière, champs, électricité ; 70
  fiches) ; vidéos partielles (ondes, matière). Lot 33 (`lot33/`) :
  oxydoréduction, méiose, expression des gènes, immunité (69 fiches) ;
  vidéos partielles (titrages, brassages). Lot 34 (`lot34/`) : SVT
  (écosystèmes, génétique et santé, lithosphère, enzymes ; 63 fiches) ;
  vidéos partielles (écosystèmes, lithosphère). Lot 35 (`lot35/`) : SES
  (marchés et monnaie, socialisation, contrôle social, risques ; 64 fiches) ;
  reste 88 boîtes de 1re transcrites. Lot 36 (`lot36/`, 24 déc. 2026) :
  histoire-géographie (Révolution et Empire, IIIe République, Première
  Guerre mondiale, métropolisation ; 67 fiches, 44 extraits) ; questions
  (d) sous un autre angle que (b) (le contrôle compare les mots) ; reste 84
  boîtes de 1re transcrites. Lot 37 (`lot37/`) : histoire (1814-1848, 1848-1871,
  société et empire colonial, sortir de la guerre ; 66 fiches) ; ne pas
  laisser en clair dans (c) les mots du complément (reprendre ceux de la
  question (d)) ; vidéos de 2 min à compléter ; reste 80 boîtes de 1re.
  Lot 38 (`lot38/`) : géographie (espaces productifs, espaces ruraux,
  Chine, notions clés ; 64 fiches) ; toute la géographie de 1re transcrite
  est faite. Lot 39 (`lot39/`, 25 déc. 2026) : maths (nombre dérivé,
  variations, opérations sur les dérivées, suites et algorithmes ; 64
  fiches) ; fiches-calculs acceptées par `accepte-rappel` ; vidéos partielles
  (dérivées, suites) ; reste 72 boîtes de 1re. Lot 40 (`lot40/`) :
  physique (couleurs, lentilles, mouvement et Newton, ondes ; 63 fiches) ;
  remarques du 25 déc. (nombre dérivé) : question (a) avec son contexte
  (que sont h, A, M ?), (a) qui demande f'(x) plutôt qu'une application
  numérique, et (c)/(d) dans le prolongement de (b) ; reste 68 boîtes de 1re. Lot 41 (`lot41/`, 26 déc.) :
  HGGSP (démocratie, puissances ; 34 fiches) ; **matières non scientifiques
  d'abord** (le propriétaire doute du format pour maths et physique) ;
  « S'informer » et « États et religions » en brouillon (`lot41/a-reprendre/`) :
  réponses (b) déjà complètes, (d) à enrichir ; reste 66 boîtes de 1re.
  Langues au collège (remarques du 26 déc.) : questions simples et
  concrètes (« Que signifie whose ? »), pas de métalangage grammatical. Lot 6 (`lot6/`) : 8 boîtes
  `r35-brevet-fr-` (135 fiches) ; (c) = petit exercice autonome à 2 trous
  ou plus qui s'opposent, (d) = même exercice sans propositions ; vidéos
  de l'indicatif (Englishhello) et des homophones changées, à transcrire ;
  chaîne « français pratique » (`r35-brevet-fr-modes`) à vérifier. Lot 7 (`lot7/`) : 5 boîtes de
  langues du brevet (anglais, espagnol, allemand ; 94 fiches) ; (d) =
  traduction de la phrase du texte à trous ; vidéo de
  `r35-brevet-esp-grammaire` à remplacer (83 min, ser/estar seulement). Lot 8 (`lot8/`) : 10 boîtes `r3e-`
  de SVT et de physique (160 fiches, 65 extraits). Lot 9 (`lot9/`) : 9
  anciennes boîtes `brevet-…` de 3e (141 fiches, 30 extraits). Lot 10
  (`lot10/`) : les 7 dernières boîtes de 3e transcrites (français, latin,
  grec, italien ; 116 fiches) : toute la 3e transcrite est faite. Lot 11
  (`lot11/`) : les 8 boîtes de 4e transcrites (134 fiches, 36 extraits). Texte à trous
  qui se suffit (21 nov. 2026, remarque du propriétaire) : jamais de
  « Ce vers… », « Il… », « On les… » renvoyant à la question (d) ; nommer
  le sujet, citer le vers, l'équation ou la phrase de départ ; `qualite`
  le signale (`texte_a_trous_sans_sujet`) ; 188 fiches corrigées
  (`Fiches-contenu/outils/corrections/sujets_r1.py`) ; 2e passe (22 nov.
  2026, Verdun) : renvois au milieu du texte (« s'y », « cette … »,
  « ces espaces ») et « C'est … » (repéré par `qualite`), 73 fiches
  (`sujets_r2.py`). Les renvois au milieu du texte ne se détectent pas
  sûrement : relire chaque texte à trous **sans sa question**. **Y
  veiller à chaque lot.** Complément qui répète la réponse (22 nov. 2026, remarque
  du propriétaire) : interdit ; `qualite` le signale (`complement_redit`) ;
  39 fiches corrigées (`Fiches-contenu/outils/corrections/redites_r1.py`).
  Article devant un trou (22 nov. 2026, « l'offensive du ___ ») : il ne
  doit convenir qu'à toutes les propositions ; `qualite` repère l'article
  à la fois devant le trou et dans une proposition, mais pas « du Marne »
  (genre d'un nom propre) : à relire ; 13 fiches (`articles_r1.py`).
  Fausses réponses d'un texte à trous (24 nov. 2026) : jamais la bonne
  réponse d'un autre trou (sauf boîtes de langue, `boite_de_langue`), pas
  de « seulement » / « uniquement », ni de « … seul » ajouté (28 nov. 2026 :
  173 fiches, `outils/corrections/seul_r1.py`, alerte `seul`, cas où le
  mot fait partie du sens acceptés par `accepte-seul` → champ `seul_ok`) ; `qualite` le signale
  (`fausses_trompeuses`) ; 362 fiches (`croises_r1.py` et
  `corrections_croises.txt`). Toute information à apprendre est un trou
  (24 nov. 2026, remarque « apologue », spéc. §5.7 règle 11) : hors des
  trous, seulement ce que donne la question (d) et les mots de liaison ;
  `qualite` signale un mot de la fiche écrit en clair dans le texte et
  absent de q2 (`infos_hors_trous`, sauf exercices de langue
  `exercice_de_langue`) ; 1 573 textes signalés le 24 nov. 2026 : 178
  réécrits (dont des sujets enfin nommés : « ils offrent » → « les
  États-Unis offrent »), les autres relus et acceptés
  (`Fiches-contenu/outils/corrections/trous_r1.py`,
  `corrections_trous.txt` ; `[=k]` renvoie au trou k de la copie figée
  `avant_trous.json`, jamais à la bibliothèque déjà corrigée ; `lance.sh`
  applique tout et contrôle la forme, même des fiches acceptées).
  Réponse apprise en (a)/(b) remise en trou dans (c) (25 nov. 2026,
  remarques dans l'appli, spéc. §5.7 règle 11) : `qualite` le signale
  (`reponse_hors_trous`, acceptation à part : `accepte-rappel` → champ
  `rappel_ok`, que les autres acceptations ne cachent pas) ; 610 fiches,
  464 réécrites, 146 acceptées (exercices d'application)
  (`Fiches-contenu/outils/corrections/rappel_r1.py`,
  `corrections_rappel.txt`, copie figée `avant_rappel.json` ; `[@]` /
  `[@l]` = réponse de la fiche et fausses réponses du QCM). **Lancer aussi
  le contrôle de forme sur toutes les fiches** (`lance.sh`) : `qualite`
  saute les fiches acceptées.
  Remarques du 25 nov. 2026 (soir, spéc. §5.7 règle 11) : énumérations
  entières en trous (ou une seule énumération dans un trou), groupe nominal
  entier, calcul qui dit ce qu'il calcule, langue : (c) reprend la phrase
  de (a) ; pas de contrôle automatique fiable : relire à chaque lot.
  81 textes corrigés (`Fiches-contenu/outils/corrections/corrections_regles.txt`,
  copie figée `avant_regles.json`, `FIGE=… ACCEPTE=… python3 rappel_r1.py
  FICHIER`). Pour « Qu'est-ce qu'un X ? », c'est X qui revient en trou
  (remarque « utopie »), pas la définition entière. Remarques « Cuba »
  (25 nov. 2026, nuit) : dates en trous (`Fiches-contenu/outils/corrections/dates_r1.py`,
  automatique, sauf date donnée par q2), groupes nominaux entiers
  (`groupes_r1.py`), contexte de la question (a) rappelé dans (c)
  (`corrections_ctx.txt`) ; `infos_hors_trous` ne compte plus les mots de
  la question. Après un outil automatique, toujours relire un échantillon
  et lancer le contrôle de forme sur toutes les fiches. Remarques
  « métropoles » (27 nov. 2026) : fin des extraits = début du morceau de
  sous-titre suivant + 0,5 s (les sous-titres automatiques se
  chevauchent ; `cale` de `run.py` mis à jour, 719 extraits recalculés par
  `outils/corrections/fin_extraits.py`) ; trou à deux éléments → fausses
  réponses à deux éléments (`paires_r1.py`) ; le QCM n'affiche que la 1re
  ligne de la réponse (`qcmAnswerParts`) : elle doit se suffire.
  Suite : français et langues du brevet,
  puis lycée et autres niveaux.
- Repère « à jour » de la Librairie (v352, administrateur) : `programme.py genere` écrit dans
  `data/chapitres.json` la liste `aJour` (clés des boîtes dont toutes les fiches ont `keys` et 6
  fausses réponses) ; règle `LibraryRules.boxFreshness` (récente = moins de 3 jours), dernière importation = `LibraryRules.lastImportIds`
  (boîtes « pack- » modifiées à moins de 15 min d'écart de la plus récente) ; dans
  `app.js` : `renderLibraryAdminFilter`, classes `library-row--up-to-date` / `--recent`.
- Avis du propriétaire sur les chaînes YouTube (v310) : Darwin Admin →
  Librairie → « Chaînes YouTube » (`libraryChannelsTab`, logique testée
  dans `admin/youtube-channels.js` ; tables `youtube_videos` et
  `youtube_channels`, `supabase/v310_chaines_youtube_migration.sql`).
  **Avant de choisir une vidéo**, lancer `python3 tools/chaines.py avis`
  (et `tools/chaines.py video ID…` pour une vidéo candidate) : jamais de
  chaîne `bannie`, pas de nouvelle vidéo d'une chaîne `a_remplacer`, suivre
  les commentaires. Lecture par `claude_youtube_channels` (même code
  d'accès que les remarques).
  Contrôle automatique (22 déc. 2026) : à chaque demande, le hook de
  `.claude/settings.json` lance `tools/chaines.py controle`, qui liste les
  boîtes de `bibliotheque.json` utilisant encore une vidéo d'une chaîne
  `bannie` ou `a_remplacer` (rien s'il n'y en a pas) : les remplacer en
  premier. 1re chaîne bannie : « Mon Prof IA » (nom qui évoque des vidéos
  faites par IA ; prévenir le propriétaire de toute chaîne qui semble l'être).
- Vidéos candidates (20 déc. 2026) : `Fiches-contenu/outils/candidates.py`
  cherche des vidéos sur YouTube et les note dans
  `Fiches-contenu/videos-candidates.json` ; l'outil de transcription du
  propriétaire les traite après les vidéos des boîtes. Une fois
  transcrites : comparer aux fiches, garder la meilleure, noter dans
  `verifications-videos.json`, retirer les autres de la liste. 1re liste :
  43 candidates pour 18 boîtes à vidéo trop courte ou inadaptée ; 2e
  vague : ~80 boîtes à vidéo partielle.
- Vidéos des boîtes toutes prêtes : chaque vidéo doit être publique,
  intégrable et venir d'une chaîne d'enseignement (pas de webinaire,
  rediffusion en direct, interview, chaîne pour étrangers apprenant le
  français). Vérifier avec `python3 tools/verifier_videos.py --liste`
  (accès à www.youtube.com, autorisé dans l'environnement cloud
  « Fiches (darwin) »).
