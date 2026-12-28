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
  const TIMING = { fade: 1200, perKey: 1100, answer: 1200, restore: 1300, hold: 500, out: 450 };
  function timeline(nKeys) {
    const t = [];
    let at = 0;
    t.push({ step: "fade", at });
    at += TIMING.fade;
    for (let i = 0; i < nKeys; i++) {
      t.push({ step: "key", index: i, at });
      at += TIMING.perKey;
    }
    t.push({ step: "answer", at });
    at += TIMING.answer;
    t.push({ step: "restore", at });
    at += TIMING.restore + TIMING.hold;
    t.push({ step: "out", at });
    at += TIMING.out;
    t.push({ step: "end", at });
    return t;
  }

  const api = { keysFor, keyInfo, segments, timeline, TIMING, fold };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MemoEffect = api;
})(typeof window !== "undefined" ? window : globalThis);
