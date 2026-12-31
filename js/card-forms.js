/* ============================================================
   Fiches — formes d'une fiche (spéc. §4.7, décidé les 16-17 nov. 2026).
   Logique pure, sans écran ni stockage, l'heure étant passée en
   paramètre : testée dans tests/card-forms.test.js.

   Quatre formes, en deux niveaux :
     niveau 1 (question basique) : (a) QCM, (b) question / réponse ;
     niveau 2 (question poussée) : (c) texte à trous, (d) question / réponse.
   Toute fiche a au moins (b). Champs d'une fiche :
     (a) `wrongs` : 3 mauvaises réponses (existant) ;
     (c) `cloze` : { text: "… ___ … ___ …", blanks: [{ answer, wrongs: [3] }] } ;
     (d) `q2` / `a2` : question et réponse poussées ;
     suivi : `form` (forme actuelle), `formMax` (plus haute atteinte),
             `formStreak` (réussites de suite à la forme actuelle).
             `formRatings` (v297) : dernière note à chaque forme, pour la
             jauge — { a: 0-3, b: 0-3, c: 0-3, cbis: 0-3, d: 0-3 }.
   Étape 1 : règles seules ; branchées dans l'appli en v296 (étape 2) ;
   jauge (§4.6) en v297.
   v343 (28 déc. 2026) : la forme (cbis) essayée en v303 est remplacée par
   le texte à trous progressif (trous sans propositions un par un).
   ============================================================ */
(function (root) {
  "use strict";

  const ORDER = ["a", "b", "c", "cbis", "d"];
  /* v343 (décision du 28 déc. 2026) : la forme (cbis) séparée est remplacée
     par le texte à trous progressif (voir `clozeFreeFlags`). « cbis » reste
     dans ORDER pour les fiches qui y étaient : elles retombent en (c). */
  /** Délai avant la première interrogation sous une forme supérieure. */
  const FORM_UP_DELAY_MIN = 60;
  const BLANK = /_{3,}/g;

  function clean(v) {
    return String(v == null ? "" : v).trim();
  }
  /* v324 (demande du propriétaire, 24 déc. 2026) : un QCM peut avoir de 3 à
     6 réponses fausses ; à chaque fois, 3 sont tirées au hasard. Ainsi
     l'élève ne revoit pas toujours la même fausse réponse et ne finit pas
     par la croire juste. */
  const QCM_WRONGS_MIN = 3;
  const QCM_WRONGS_MAX = 6;
  function qcmWrongs(list) {
    return Array.isArray(list) ? list.map(clean).filter(Boolean) : [];
  }
  function hasQcmWrongs(list) {
    const n = qcmWrongs(list).length;
    return n >= QCM_WRONGS_MIN && n <= QCM_WRONGS_MAX;
  }
  /** 3 réponses fausses tirées au hasard parmi celles de la fiche
   *  (`rnd` : fonction qui renvoie un nombre entre 0 et 1, pour les tests). */
  function pickQcmWrongs(list, rnd, avoid) {
    const r = typeof rnd === "function" ? rnd : Math.random;
    const shuffle = (arr) => {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
    // v337 : les fausses réponses choisies récemment par l'élève (`avoid`)
    // ne sont reprises que s'il n'en reste pas assez d'autres.
    const skip = new Set((avoid || []).map(clean));
    const pool = qcmWrongs(list);
    const fresh = shuffle(pool.filter((w) => !skip.has(clean(w))));
    const old = shuffle(pool.filter((w) => skip.has(clean(w))));
    return fresh.concat(old).slice(0, QCM_WRONGS_MIN);
  }
  /** v337 : mémoire des fausses réponses choisies au QCM d'une fiche
   *  (remarque du propriétaire) : une fausse réponse choisie est écartée
   *  des 2 QCM suivants de cette fiche, pour ne pas entretenir le doute.
   *  Liste [{ w, left }] gardée sur la fiche (champ qcmAvoid). */
  const QCM_AVOID_ROUNDS = 2;
  function qcmAvoidTexts(avoid) {
    return (Array.isArray(avoid) ? avoid : []).filter((a) => a && a.left > 0).map((a) => a.w);
  }
  /** Un QCM de la fiche vient d'être posé : chaque réponse écartée l'a été
   *  une fois de plus. */
  function tickQcmAvoid(avoid) {
    return (Array.isArray(avoid) ? avoid : []).map((a) => ({ w: a.w, left: a.left - 1 })).filter((a) => a.left > 0);
  }
  /** L'élève vient de choisir la fausse réponse `w` : écartée des 2 QCM
   *  suivants. */
  function noteQcmWrong(avoid, w) {
    const rest = (Array.isArray(avoid) ? avoid : []).filter((a) => clean(a.w) !== clean(w));
    return rest.concat([{ w, left: QCM_AVOID_ROUNDS }]);
  }

  /** Texte à trous valable : autant de trous « ___ » dans le texte que de
   *  réponses, chacune avec ses mauvaises réponses (v340, Q30 : de 3 à 6,
   *  3 tirées au hasard à chaque fois, comme le QCM). */
  function validCloze(cloze) {
    if (!cloze || typeof cloze !== "object" || !Array.isArray(cloze.blanks) || !cloze.blanks.length) return false;
    const holes = (clean(cloze.text).match(BLANK) || []).length;
    return holes === cloze.blanks.length && cloze.blanks.every((b) => b && clean(b.answer) && hasQcmWrongs(b.wrongs));
  }

  /** Morceaux de texte autour des trous (un de plus que de trous) :
   *  « A ___ B ___ C » → ["A ", " B ", " C"]. */
  function clozeSegments(text) {
    return String(text == null ? "" : text).split(BLANK);
  }

  /* v299 : saisie d'un texte à trous dans l'écran de création d'une fiche :
     la phrase s'écrit avec les mots à cacher entre crochets,
     « Le penseur chinois [Confucius] enseigne… ». */
  const BRACKET = /\[([^\[\]]*)\]/g;

  /** Mots entre crochets, dans l'ordre. */
  function bracketAnswers(text) {
    return Array.from(String(text == null ? "" : text).matchAll(BRACKET), (m) => m[1].trim());
  }

  /** Phrase à crochets d'un texte à trous existant (pour le modifier). */
  function clozeToBrackets(cloze) {
    if (!cloze || !Array.isArray(cloze.blanks)) return "";
    let i = 0;
    return String(cloze.text || "").replace(BLANK, () => `[${(cloze.blanks[i++] || {}).answer || ""}]`);
  }

  /** v301 : texte à trous en une ligne (pages qui comparent deux
   *  versions d'une fiche) : la phrase à crochets, puis les réponses
   *  fausses de chaque trou. */
  function clozeSummary(cloze) {
    if (!validCloze(cloze)) return "";
    const wrongs = cloze.blanks.map((b, i) => `trou ${i + 1} : ${b.wrongs.map(clean).join(" · ")}`).join(" ; ");
    return `${clozeToBrackets(cloze)} — réponses fausses : ${wrongs}`;
  }

  /** Réponses fausses de chaque trou, saisies une ligne par trou, séparées
   *  par « ; » (Darwin Admin) ; et l'inverse. */
  function parseBlankWrongs(text) {
    return String(text == null ? "" : text).split("\n").map((l) => l.split(";").map(clean).filter(Boolean)).filter((l) => l.length);
  }
  function blankWrongsText(cloze) {
    return validCloze(cloze) ? cloze.blanks.map((b) => b.wrongs.map(clean).join(" ; ")).join("\n") : "";
  }

  /** Texte à trous à partir de la phrase à crochets et des 3 mauvaises
   *  réponses de chaque trou. Renvoie { cloze } (null si la phrase est
   *  vide) ou { error } (message pour l'auteur de la fiche). */
  function clozeFromBrackets(text, wrongsList) {
    const src = clean(text);
    if (!src) return { cloze: null };
    const opened = (src.match(/\[/g) || []).length;
    const closed = (src.match(/\]/g) || []).length;
    if (opened !== closed || /\[[^\]]*\[/.test(src)) return { error: "Texte à trous : un crochet [ ou ] est mal placé. Chaque mot à cacher s'écrit entre [ et ]." };
    const answers = bracketAnswers(src);
    if (!answers.length) return { error: "Texte à trous : mets entre crochets les mots à cacher, par exemple « Le penseur chinois [Confucius] enseigne… »." };
    if (answers.some((a) => !a)) return { error: "Texte à trous : un des crochets est vide." };
    if (/_{3,}/.test(src.replace(BRACKET, ""))) return { error: "Texte à trous : écris les mots à cacher entre crochets, pas avec des tirets « ___ »." };
    const norm = (t) => clean(t).replace(/\s+/g, " ").toLowerCase();
    const blanks = [];
    for (let i = 0; i < answers.length; i++) {
      const wrongs = ((wrongsList || [])[i] || []).map(clean).filter(Boolean);
      if (wrongs.length < QCM_WRONGS_MIN || wrongs.length > QCM_WRONGS_MAX) return { error: `Texte à trous : il faut de 3 à 6 réponses fausses pour le trou ${i + 1} (« ${answers[i]} »).` };
      if (new Set([answers[i], ...wrongs].map(norm)).size !== wrongs.length + 1) return { error: `Texte à trous : les propositions du trou ${i + 1} (« ${answers[i]} ») doivent être différentes.` };
      blanks.push({ answer: answers[i], wrongs });
    }
    return { cloze: { text: src.replace(BRACKET, "___"), blanks } };
  }

  /** Formes disponibles pour cette fiche. */
  function forms(card) {
    const c = card || {};
    // v341 (décision du 27 déc. 2026) : une fiche-liste de méthode
    // (`level2Only`) n'est posée qu'en texte à trous (c), où chaque trou est
    // une étape, puis en question poussée (d) qui les demande toutes.
    if (c.level2Only && (validCloze(c.cloze) || (clean(c.q2) && clean(c.a2)))) {
      return { a: false, b: false, c: validCloze(c.cloze), cbis: false, d: !!(clean(c.q2) && clean(c.a2)) };
    }
    return {
      a: hasQcmWrongs(c.wrongs),
      b: true,
      c: validCloze(c.cloze),
      cbis: false,
      d: !!(clean(c.q2) && clean(c.a2)),
    };
  }
  /** Forme la plus basse disponible (b, sauf pour une fiche-liste). */
  function lowest(f) {
    return ORDER.find((k) => f[k] && k !== "a") || "b";
  }
  /** La fiche a-t-elle une question poussée (niveau 2) ? */
  function hasLevel2(card) {
    const f = forms(card);
    return f.c || f.d;
  }

  /** Forme disponible la plus proche en dessous (ou égale). */
  function atOrBelow(f, form) {
    for (let i = ORDER.indexOf(form); i >= 0; i--) if (f[ORDER[i]]) return ORDER[i];
    return lowest(f);
  }
  function above(f, form) {
    for (let i = ORDER.indexOf(form) + 1; i < ORDER.length; i++) if (f[ORDER[i]]) return ORDER[i];
    return null;
  }
  function below(f, form) {
    for (let i = ORDER.indexOf(form) - 1; i >= 0; i--) if (f[ORDER[i]]) return ORDER[i];
    return null;
  }

  /** Forme sous laquelle poser la fiche. Fiche sans `form` (fiches
   *  actuelles) : QCM tant que `qcmMode` n'est pas `false`, comme avant.
   *  Une forme retirée de la fiche retombe sur la plus proche en dessous.
   *  Échéance proche (sprint) : la forme la plus haute déjà atteinte. */
  function currentForm(card, opts) {
    const c = card || {};
    const f = forms(c);
    if (opts && opts.sprint && ORDER.includes(c.formMax)) return atOrBelow(f, c.formMax);
    if (ORDER.includes(c.form)) return atOrBelow(f, c.form);
    return f.a && c.qcmMode !== false ? "a" : lowest(f);
  }

  /** Nouvelle forme après une note (0 = Je ne sais pas … 3 = Parfaitement)
   *  donnée à la forme `form` (tableau du §4.7).
   *  Renvoie { form, formMax, formStreak, change: "up" | "down" | "same" }. */
  function afterRating(card, form, rating) {
    const c = card || {};
    const f = forms(c);
    const streak = Number(c.form === form ? c.formStreak : 0) || 0;
    let next = form;
    let nextStreak = 0;
    if (form === "a") {
      // Juste du premier coup (« Je sais ») → (b).
      if (rating >= 2) next = "b";
    } else if (form === "b" || form === "cbis") {
      // v303 : (cbis) suit les règles de (b) — « Je ne sais pas » redescend
      // (en texte à trous avec propositions), « Parfaitement » ou « Je sais »
      // 2 fois de suite fait monter.
      if (rating === 0) next = below(f, form) || form;
      else if (rating >= 2) {
        nextStreak = rating === 3 ? 2 : streak + 1;
        if (nextStreak >= 2 && above(f, form)) next = above(f, form);
      }
    } else if (form === "c") {
      // v343 : texte à trous progressif. « Parfaitement » = tous les trous
      // sans propositions et retrouvés ; 2 fois de suite → (d).
      if (rating === 3) {
        nextStreak = streak + 1;
        if (nextStreak >= 2 && above(f, "c")) next = above(f, "c");
      }
    } else if (form === "d") {
      if (rating === 0) next = below(f, "d") || "d";
    }
    const change = ORDER.indexOf(next) > ORDER.indexOf(form) ? "up" : ORDER.indexOf(next) < ORDER.indexOf(form) ? "down" : "same";
    if (change !== "same") nextStreak = 0;
    else nextStreak = Math.min(nextStreak, 2);
    const prevMax = ORDER.includes(c.formMax) ? c.formMax : form;
    const formMax = ORDER.indexOf(next) > ORDER.indexOf(prevMax) ? next : prevMax;
    return { form: next, formMax, formStreak: nextStreak, change };
  }

  /** Montée de forme (décision Q24) : la note qui fait monter n'allonge pas
   *  le délai. Le dernier délai reste celui d'avant, la date de dernière
   *  interrogation devient celle de la montée, et la fiche revient 1 heure
   *  plus tard sous sa nouvelle forme. Champs à fusionner dans la fiche. */
  function scheduleFormUp(card, now, delayMin) {
    const d = typeof delayMin === "number" && delayMin > 0 ? delayMin : FORM_UP_DELAY_MIN;
    return {
      dd: card && typeof card.dd === "number" ? card.dd : 0,
      lastReviewed: now.toISOString(),
      dueDate: new Date(now.getTime() + d * 60000).toISOString(),
    };
  }

  /** Note d'un texte à trous, donnée par l'appli (pas par l'élève) :
   *  tout juste à la 1re tentative → 2 (Je sais) ; à la 2e → 1 (Vague
   *  idée) ; encore faux → 0 (Je ne sais pas). */
  function clozeRating(firstAllRight, secondAllRight) {
    if (firstAllRight) return 2;
    return secondAllRight ? 1 : 0;
  }

  /* v343 (décision du 28 déc. 2026) : texte à trous progressif. Un trou
     trouvé du premier coup avec propositions est posé la fois suivante sans
     propositions (l'élève cherche le mot, le fait apparaître, puis dit s'il
     le savait) ; un trou oublié sans propositions retrouve ses propositions.
     Mémoire par fiche : `clozeFree`, un booléen par trou. */
  /** Trous posés sans propositions (faux partout si rien n'est noté ou si
   *  le nombre de trous a changé). */
  function clozeFreeFlags(card) {
    const c = card || {};
    const n = c.cloze && Array.isArray(c.cloze.blanks) ? c.cloze.blanks.length : 0;
    const f = c.clozeFree;
    return Array.isArray(f) && f.length === n ? f.map((x) => x === true) : new Array(n).fill(false);
  }
  /** Mémoire après le texte à trous : `ok` = trouvé du premier coup (trou
   *  avec propositions) ou « Je savais » (trou sans propositions). */
  function nextClozeFree(results) {
    return (results || []).map((r) => !!(r && r.ok));
  }
  /** Note du texte à trous progressif : 3 = tous les trous sans
   *  propositions et retrouvés (« Parfaitement ») ; 2 = tout juste du
   *  premier coup ; 1 = juste à la 2e tentative ou un mot oublié sans
   *  propositions ; 0 = encore faux à la 2e tentative. */
  function progressiveClozeRating(results) {
    const list = results || [];
    if (list.some((r) => !r.free && !r.right)) return 0;
    if (list.some((r) => !r.ok)) return 1;
    return list.length && list.every((r) => r.free) ? 3 : 2;
  }

  /* ---------- Dernière note à chaque forme (v297) ---------- */

  function isNote(n) {
    return Number.isInteger(n) && n >= 0 && n <= 3;
  }

  /** Notes par forme d'une fiche notée avant la v297 (sans `formRatings`),
   *  d'après sa seule dernière note `lastRating` : elle porte sur la forme
   *  `lastRatedForm` (sinon la forme actuelle) ; une forme déjà dépassée
   *  compte comme sue. Seules les formes atteintes sont renseignées. */
  function legacyFormRatings(card, lastRating) {
    const c = card || {};
    const f = forms(c);
    const cur = currentForm(c);
    const rated = ORDER.includes(c.lastRatedForm) && f[c.lastRatedForm] ? c.lastRatedForm : cur;
    const top = ORDER.indexOf(rated) > ORDER.indexOf(cur) ? rated : cur;
    const out = {};
    ORDER.forEach((k) => {
      if (!f[k] || ORDER.indexOf(k) > ORDER.indexOf(top)) return;
      if (k === rated) {
        if (isNote(lastRating)) out[k] = lastRating;
      } else if (ORDER.indexOf(k) < ORDER.indexOf(cur)) out[k] = 3;
    });
    return out;
  }

  /** Notes par forme connues de la fiche (`formRatings`, sinon reprises de
   *  l'ancienne dernière note). */
  function formRatingsOf(card, lastRating) {
    const c = card || {};
    if (c.formRatings && typeof c.formRatings === "object") return c.formRatings;
    return legacyFormRatings(c, lastRating === undefined ? c.lastRating : lastRating);
  }

  /** Notes après une note `rating` donnée à la forme `form`. */
  function withFormRating(card, form, rating, lastRating) {
    return { ...formRatingsOf(card, lastRating), [form]: rating };
  }

  /* ---------- Barre de progression (v364, demande du propriétaire du
     31 déc. 2026, spéc. §4.6) ----------
     Une case par élément à mémoriser :
     - (a) QCM : 2 cases — juste avec 1 erreur ; passage en (b) (juste du
       premier coup, qui fait monter tout de suite) ;
     - (b) question : 3 cases — « Vague idée », « Je sais », « Parfaitement »
       ou passage à la forme suivante ;
     - (c) texte à trous : 1 case par trou (trouvé du premier coup, il passe
       sans propositions), puis 1 case par trou « Je le savais » sans
       propositions, puis 1 case pour le passage en (d) (sans (d) : tout
       retrouvé 2 fois de suite) ;
     - (d) question poussée : 3 cases — « Vague idée », « Je sais »,
       « Parfaitement ».
     La barre montre l'état actuel (elle recule) : les formes en dessous de
     la forme actuelle sont pleines, celles au-dessus vides ; à la forme
     actuelle, la dernière note donnée à cette forme, sans la case de
     passage (la fiche n'est pas encore montée). */
  /** Mémoire « Je le savais » des trous posés sans propositions. */
  function nextClozeKnew(results) {
    return (results || []).map((r) => !!(r && r.free && r.ok));
  }
  function clozeKnewFlags(card) {
    const c = card || {};
    const n = c.cloze && Array.isArray(c.cloze.blanks) ? c.cloze.blanks.length : 0;
    const f = c.clozeKnew;
    return Array.isArray(f) && f.length === n ? f.map((x) => x === true) : new Array(n).fill(false);
  }
  function fill(n, k) {
    return Array.from({ length: n }, (_, i) => i < k);
  }
  /** Cases de la barre d'une fiche, dans l'ordre (a) (b) (c) (d) :
   *  tableau de booléens (true = case remplie). */
  function progressCells(card, lastRating) {
    const c = card || {};
    const f = forms(c);
    const cur = currentForm(c);
    const ci = ORDER.indexOf(cur === "cbis" ? "c" : cur);
    const notes = formRatingsOf(c, lastRating);
    const note = (k) => (isNote(notes[k]) ? notes[k] : 0);
    const nBlanks = f.c ? c.cloze.blanks.length : 0;
    const cells = [];
    ["a", "b", "c", "d"].forEach((k) => {
      if (!f[k]) return;
      const n = k === "a" ? 2 : k === "c" ? 2 * nBlanks + 1 : 3;
      const ki = ORDER.indexOf(k);
      if (ki < ci) return cells.push(...fill(n, n));
      if (ki > ci) return cells.push(...fill(n, 0));
      const top = !above(f, k);
      if (k === "a") return cells.push(...fill(n, note("a") >= 1 ? 1 : 0));
      if (k === "c") {
        const free = clozeFreeFlags(c);
        const knew = clozeKnewFlags(c);
        const streak = Number(c.form === "c" ? c.formStreak : 0) || 0;
        return cells.push(...free, ...knew.map((x, i) => x && free[i]), top && streak >= 2);
      }
      // (b) et (d) : « Vague idée » 1, « Je sais » 2, « Parfaitement » 3 ;
      // en (b), la 3e case est le passage (fiche montée), ou, en (b) seule,
      // « Parfaitement » / « Je sais » 2 fois de suite.
      let k2 = note(k);
      if (k === "b") {
        const streak = Number(c.form === "b" ? c.formStreak : 0) || 0;
        k2 = top && (k2 === 3 || (k2 === 2 && streak >= 2)) ? 3 : Math.min(k2, 2);
      }
      cells.push(...fill(n, k2));
    });
    return cells;
  }
  /** Total des cases et cases remplies d'un ensemble de fiches (barre d'une
   *  boîte ou d'un dossier) ; `lastRatingOf(card)` donne l'ancienne dernière
   *  note (fiches d'avant la v297). */
  function progressTotals(cards, lastRatingOf) {
    let filled = 0;
    let total = 0;
    (cards || []).forEach((c) => {
      const cells = progressCells(c, lastRatingOf ? lastRatingOf(c) : undefined);
      total += cells.length;
      filled += cells.filter(Boolean).length;
    });
    return { filled, total };
  }
  /** Couleur d'une case : du rouge (1re case) au violet (dernière), en
   *  passant par toutes les couleurs de l'arc-en-ciel. v366 (remarque du
   *  propriétaire) : teinte par paliers [position, teinte], le cyan au
   *  milieu (une teinte qui avance régulièrement s'attardait dans les jaunes
   *  et les verts, puis filait dans les bleus). */
  const RAINBOW_STOPS = [
    [0, 0], // rouge
    [0.125, 30], // orange
    [0.25, 55], // jaune
    [0.375, 120], // vert
    [0.5, 185], // cyan
    [0.75, 228], // bleu
    [1, 280], // violet
  ];
  function rainbowHueAt(t) {
    const x = Math.min(1, Math.max(0, t));
    for (let k = 1; k < RAINBOW_STOPS.length; k++) {
      const [t1, h1] = RAINBOW_STOPS[k];
      const [t0, h0] = RAINBOW_STOPS[k - 1];
      if (x <= t1) return Math.round(h0 + ((h1 - h0) * (x - t0)) / (t1 - t0));
    }
    return RAINBOW_STOPS[RAINBOW_STOPS.length - 1][1];
  }
  function rainbowHue(i, n) {
    return rainbowHueAt(n > 1 ? i / (n - 1) : 0);
  }

  const api = {
    ORDER, FORM_UP_DELAY_MIN, clozeFreeFlags, nextClozeFree, progressiveClozeRating, validCloze, clozeSegments, bracketAnswers, clozeToBrackets, clozeFromBrackets, clozeSummary, parseBlankWrongs, blankWrongsText, forms, hasLevel2, currentForm, afterRating, scheduleFormUp, clozeRating,
    legacyFormRatings, withFormRating, nextClozeKnew, clozeKnewFlags, progressCells, progressTotals, rainbowHue, rainbowHueAt, RAINBOW_STOPS,
    QCM_WRONGS_MIN, QCM_WRONGS_MAX, qcmWrongs, hasQcmWrongs, pickQcmWrongs,
    QCM_AVOID_ROUNDS, qcmAvoidTexts, tickQcmAvoid, noteQcmWrong,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CardForms = api;
})(typeof window !== "undefined" ? window : globalThis);
