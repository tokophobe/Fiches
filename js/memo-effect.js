/* ============================================================
   v322 : effet de mémorisation (demande du propriétaire, 23 déc. 2026).

   Une fois la réponse connue, la question s'efface lentement, sauf ses
   TERMES IMPORTANTS (champ `keys` de la fiche, écrits à la main : par ex.
   « recueil de Lamartine », « poésie romantique ») ; les fausses réponses
   s'effacent en même temps. Puis chaque terme important est mis en avant
   l'un après l'autre, puis la réponse ; le reste de la question
   réapparaît progressivement, puis tout disparaît et la fiche suivante
   arrive. Mise en avant (v323) : sans surlignage ni couleur — le reste
   est légèrement estompé et le terme mis en avant redevient net
   progressivement.
   - forme (a), QCM : après la bonne réponse, le 2e essai ou le raté ;
   - forme (b) : la réponse s'affiche sous la question (la fiche ne se
     retourne plus), et l'effet se joue après l'auto-évaluation.

   Logique pure ici (testée dans tests/memo-effect.test.js) : découpage
   de la question et minutage. L'animation elle-même est dans app.js
   (playMemoEffect) et css/style.css (.memo-…).
   ============================================================ */
(function (root) {
  "use strict";

  /** Comparaison sans majuscules ni accents, position par position. */
  function fold(t) {
    return String(t || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  /** v343 (remarque du propriétaire, 28 déc. 2026) : un terme précédé de
   *  « ! » dans le champ `keys` est nié dans la question (« à ne pas
   *  confondre avec un registre ») : il apparaît barré pendant sa mise en
   *  avant. Renvoie { text, neg }. */
  function keyInfo(k) {
    const raw = String(k || "").trim();
    const neg = raw.startsWith("!");
    return { text: neg ? raw.slice(1).trim() : raw, neg };
  }

  /** Termes importants d'une fiche, présents dans sa question (dans
   *  l'ordre où ils apparaissent dans la question). Chaque terme garde son
   *  « ! » éventuel (voir keyInfo). */
  function keysFor(card) {
    if (!card || !Array.isArray(card.keys)) return [];
    const q = fold(card.question);
    const at = (k) => q.indexOf(fold(keyInfo(k).text));
    return card.keys
      .map((k) => String(k || "").trim())
      .filter((k) => keyInfo(k).text && at(k) >= 0)
      .sort((a, b) => at(a) - at(b));
  }

  /** Découpe `text` en morceaux : { text, key, neg } où key est le rang du
   *  terme important (0, 1…) ou -1 pour le reste de la question, et neg
   *  vrai pour un terme nié (« ! », v343). Les
   *  accents et majuscules ne comptent pas pour trouver un terme ; le
   *  texte rendu est celui de la question. Un terme n'est repéré qu'une
   *  fois (sa première apparition). */
  function segments(text, keys) {
    const src = String(text || "");
    const folded = fold(src);
    // fold() ne change pas la longueur pour le français courant (lettres
    // accentuées précomposées) ; sinon, on renonce proprement.
    if (folded.length !== src.length) return [{ text: src, key: -1 }];
    const marks = [];
    (keys || []).forEach((k, i) => {
      const info = keyInfo(k);
      const f = fold(info.text);
      if (!f) return;
      const at = folded.indexOf(f);
      if (at < 0) return;
      if (marks.some((m) => at < m.end && at + f.length > m.start)) return;
      marks.push({ start: at, end: at + f.length, key: i, neg: info.neg });
    });
    marks.sort((a, b) => a.start - b.start);
    const out = [];
    let pos = 0;
    marks.forEach((m) => {
      if (m.start > pos) out.push({ text: src.slice(pos, m.start), key: -1 });
      const piece = { text: src.slice(m.start, m.end), key: m.key };
      if (m.neg) piece.neg = true;
      out.push(piece);
      pos = m.end;
    });
    if (pos < src.length) out.push({ text: src.slice(pos), key: -1 });
    return out;
  }

  /** Minutage (millisecondes) pour n termes importants : effacement du
   *  reste, puis chaque terme, puis la réponse, puis retour du reste de la
   *  question, puis disparition. */
  // v361 : terme nié — il redevient net (strikeAt), puis un trait le barre
// (strike) ; sa mise en avant dure negExtra de plus.
const BASE_TIMING = { fade: 1200, perKey: 1100, answer: 1200, perPart: 900, restore: 1300, hold: 500, strikeAt: 900, strike: 500, negExtra: 600 };

  /** v348 (remarque du propriétaire, 28 déc. 2026) : réponse faite de
   *  plusieurs éléments (« France, Royaume-Uni, Russie », « … et … ») :
   *  morceaux { text, part } où part est le rang de l'élément (0, 1…) ou
   *  -1 pour les séparateurs. Une réponse simple donne un seul élément.
   *  On ne découpe que de vraies listes : 2 à 6 éléments courts (5 mots au
   *  plus), sans parenthèse ni deux-points. */
  function answerParts(text) {
    const src = String(text || "").trim();
    const whole = [{ text: src, part: 0 }];
    if (!src || /[():;]/.test(src)) return whole;
    const pieces = src.split(/(,\s+|\s+et\s+)/);
    const items = pieces.filter((_, i) => i % 2 === 0);
    if (items.length < 2 || items.length > 6) return whole;
    if (items.some((x) => !x.trim() || x.trim().split(/\s+/).length > 5)) return whole;
    // Pas de liste quand un élément est une précision (« Waterloo, le 18
    // juin 1815 », « Vers le haut, avec un minimum ») : chiffres ou mot de
    // liaison en tête d'élément.
    if (/\d/.test(src) || /[«»…+]|[.!?]$/.test(src)) return whole;
    // Éléments courts (3 mots au plus) et sans complément du nom au milieu
    // (« dépendant d'un centre », « l'influence de l'hérédité »).
    if (items.some((x) => x.trim().split(/\s+/).length > 3 || /\s(?:de|des|du|d['’])/.test(x.trim()))) return whole;
    const liaison = /^(?:avec|sans|comme|après|avant|aussi|mais|donc|puis|surtout|même|non|oui|pour|par|dans|en|vers|sur|sous|selon|car|si)\b/i;
    if (items.some((x) => liaison.test(x.trim()))) return whole;
    // Sans virgule, « et » ne sépare que deux noms courts (3 mots au plus,
    // majuscule ou article en tête) : « L'Assemblée nationale et le Sénat »,
    // pas « Un accord entre syndicats et employeurs ».
    const debutNom = /^(?:[A-ZÀ-ÖØ-Þ]|(?:le|la|les|l['’]|un|une|des|du)\b)/;
    if (!/,/.test(src) && !items.every((x) => debutNom.test(x.trim()) && x.trim().split(/\s+/).length <= 3)) return whole;
    let k = 0;
    return pieces.map((x, i) => (i % 2 === 0 ? { text: x, part: k++ } : { text: x, part: -1 }));
  }

  /** Nombre d'éléments de la réponse (1 si ce n'est pas une liste). */
  function partCount(text) {
    return answerParts(text).filter((p) => p.part >= 0).length;
  }

  /** v375 (remarque du propriétaire) : effet plus rapide quand la réponse
   *  est bonne (« Je savais », « Parfaitement », QCM juste du premier coup). */
  const FAST_SPEED = 0.55;
  /** `negs` (facultatif) : rangs des termes niés (« !terme »), dont la mise
   *  en avant est suivie d'un trait qui les barre (étape « strike »).
   *  `speed` (facultatif, 1 par défaut) multiplie toutes les durées. */
  function timeline(nKeys, nParts, negs, speed) {
    const k = speed > 0 ? speed : 1;
    const TIMING = Object.fromEntries(Object.entries(BASE_TIMING).map(([n, v]) => [n, Math.round(v * k)]));
    const neg = new Set(negs || []);
    const t = [];
    let at = 0;
    t.push({ step: "fade", at });
    at += TIMING.fade;
    for (let i = 0; i < nKeys; i++) {
      t.push({ step: "key", index: i, at });
      if (neg.has(i)) t.push({ step: "strike", index: i, at: at + TIMING.strikeAt });
      at += TIMING.perKey + (neg.has(i) ? TIMING.negExtra : 0);
    }
    t.push({ step: "answer", at });
    at += TIMING.answer;
    // v348 : puis chaque élément d'une réponse en liste, l'un après l'autre.
    if (nParts > 1) {
      for (let i = 0; i < nParts; i++) {
        t.push({ step: "part", index: i, at });
        at += TIMING.perPart;
      }
    }
    t.push({ step: "restore", at });
    at += TIMING.restore + TIMING.hold;
    t.push({ step: "end", at });
    return t;
  }

  const api = { keysFor, keyInfo, segments, answerParts, partCount, timeline, TIMING: BASE_TIMING, FAST_SPEED, fold };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MemoEffect = api;
})(typeof window !== "undefined" ? window : globalThis);
