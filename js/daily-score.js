/* ============================================================
   v376 (remarque du propriétaire, 1er janv. 2027) : score du jour.
   Chaque case de la barre de progression d'une fiche qui s'allume après
   une réponse ajoute 1 point ; le score repart de 0 chaque jour (date
   locale de l'appareil). Une case qui s'éteint n'enlève rien.
   Logique pure (sans écran ni stockage), testée dans
   tests/daily-score.test.js ; l'affichage est dans app.js.
   ============================================================ */
(function (root) {
  "use strict";

  /** Date locale « AAAA-MM-JJ » d'un instant. */
  function dayKey(now) {
    const d = now instanceof Date ? now : new Date(now);
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  /** Score affiché aujourd'hui, d'après l'état enregistré ({ day, score }). */
  function current(state, now) {
    return state && state.day === dayKey(now) && Number.isFinite(state.score) ? state.score : 0;
  }
  /** Nouvel état après `gained` cases allumées (0 ou moins : inchangé). */
  function add(state, gained, now) {
    const day = dayKey(now);
    const base = current(state, now);
    const n = Number.isFinite(gained) && gained > 0 ? Math.floor(gained) : 0;
    return { day, score: base + n };
  }

  const api = { dayKey, current, add };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DailyScore = api;
})(typeof window !== "undefined" ? window : globalThis);
