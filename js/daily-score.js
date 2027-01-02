/* ============================================================
   v376 (remarque du propriétaire, 1er janv. 2027) : score du jour.
   Chaque case de la barre de progression d'une fiche qui s'allume après
   une réponse ajoute 1 point ; le score repart de 0 chaque jour (date
   locale de l'appareil). Une case qui s'éteint n'enlève rien.
   v386 (demande du propriétaire) : « Mes points » garde l'historique jour
   par jour ({ days: { "AAAA-MM-JJ": points } }) pour la fenêtre des
   points : aujourd'hui, hier, meilleure journée, semaine en cours (du
   lundi au dimanche), semaine dernière, meilleure semaine, total.
   Logique pure (sans écran ni stockage), testée dans
   tests/daily-score.test.js ; l'affichage est dans app.js.
   ============================================================ */
(function (root) {
  "use strict";

  const p2 = (n) => String(n).padStart(2, "0");
  const asDate = (now) => (now instanceof Date ? now : new Date(now));

  /** Date locale « AAAA-MM-JJ » d'un instant. */
  function dayKey(now) {
    const d = asDate(now);
    return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  }
  /** Jour décalé de `delta` jours (à midi, pour éviter les changements d'heure). */
  function shiftDay(now, delta) {
    const d = asDate(now);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta, 12);
  }
  /** Clé du lundi de la semaine d'un jour (semaine du lundi au dimanche). */
  function weekKey(now) {
    const d = asDate(now);
    const fromMonday = (d.getDay() + 6) % 7;
    return dayKey(shiftDay(d, -fromMonday));
  }
  /** État enregistré → { days }, y compris l'ancien format { day, score } (v376). */
  function normalize(state) {
    const days = {};
    if (state && state.days && typeof state.days === "object") {
      for (const [k, v] of Object.entries(state.days)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isFinite(v) && v > 0) days[k] = Math.floor(v);
      }
    } else if (state && typeof state.day === "string" && Number.isFinite(state.score) && state.score > 0) {
      days[state.day] = Math.floor(state.score);
    }
    return { days };
  }
  /** Score affiché aujourd'hui. */
  function current(state, now) {
    return normalize(state).days[dayKey(now)] || 0;
  }
  /** Nouvel état après `gained` cases allumées (0 ou moins : inchangé). */
  function add(state, gained, now) {
    const next = normalize(state);
    const n = Number.isFinite(gained) && gained > 0 ? Math.floor(gained) : 0;
    if (n) next.days[dayKey(now)] = (next.days[dayKey(now)] || 0) + n;
    return next;
  }
  /** Chiffres de la fenêtre « Mes points ». Les meilleures journée et
   *  semaine donnent aussi leur date (jour, ou lundi de la semaine). */
  function stats(state, now) {
    const { days } = normalize(state);
    const weeks = {};
    let total = 0;
    let bestDay = { points: 0, day: null };
    for (const [k, v] of Object.entries(days)) {
      total += v;
      if (v > bestDay.points) bestDay = { points: v, day: k };
      const [y, m, d] = k.split("-").map(Number);
      const w = weekKey(new Date(y, m - 1, d, 12));
      weeks[w] = (weeks[w] || 0) + v;
    }
    let bestWeek = { points: 0, week: null };
    for (const [k, v] of Object.entries(weeks)) if (v > bestWeek.points) bestWeek = { points: v, week: k };
    return {
      today: days[dayKey(now)] || 0,
      yesterday: days[dayKey(shiftDay(now, -1))] || 0,
      bestDay,
      thisWeek: weeks[weekKey(now)] || 0,
      lastWeek: weeks[weekKey(shiftDay(now, -7))] || 0,
      bestWeek,
      total,
    };
  }

  const api = { dayKey, weekKey, normalize, current, add, stats };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DailyScore = api;
})(typeof window !== "undefined" ? window : globalThis);
