/* ============================================================
   v316 : sons des révisions (retournement de fiche, choix d'une
   réponse, bonne / mauvaise réponse, boutons d'auto-évaluation).

   Les sons sont fabriqués par le navigateur (Web Audio), sans fichier
   à télécharger : de petites notes douces (sinusoïdes avec une attaque
   et une extinction progressives) et un léger souffle pour le
   retournement. Volume général bas, pour rester agréable.

   Sounds.recipe(nom) donne la « partition » d'un son (testée dans
   tests/sounds.test.js) ; Sounds.play(nom) la joue si les sons sont
   activés (réglage « Sons pendant les révisions », activé par défaut,
   gardé dans le navigateur).
   ============================================================ */
(function (root) {
  "use strict";

  const STORAGE_KEY = "fiches_sons";
  const MASTER = 0.22; // volume général (0 à 1)

  // Notes (Hz) : gamme de do majeur, aiguë et douce.
  const N = { C4: 261.63, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880.0, C6: 1046.5, E6: 1318.5 };

  /* Chaque son = liste d'éléments :
     - { f, t, d, v, type, to } : une note de fréquence f (glissant vers
       `to` si donné), qui démarre à t secondes, dure d secondes, volume v ;
     - { noise: true, t, d, v, from, to, q, filter } : un souffle filtré
       (« bandpass » par défaut, ou « lowpass ») ;
     - `a` (facultatif) : durée de la montée du son, en secondes (8 ms sinon). */
  const RECIPES = {
    // Retournement de la fiche : souffle de papier très feutré (v318 : filtre
    // passe-bas qui ne garde que le grave, montée lente ; un peu plus fort
    // qu'en v318 pour bien l'entendre).
    flip: [{ noise: true, filter: "lowpass", t: 0, d: 0.3, v: 0.42, from: 800, to: 260, q: 0.4, a: 0.1 }],
    // Petit clic sec pour tous les autres boutons et liens (v318 : comme
    // deux baguettes de batterie qui se touchent — un claquement de bois
    // très bref, sans note).
    click: [
      { noise: true, filter: "bandpass", t: 0, d: 0.022, v: 0.3, from: 3400, to: 2600, q: 2.2, a: 0.001 },
      { noise: true, filter: "bandpass", t: 0, d: 0.012, v: 0.18, from: 1200, to: 1000, q: 3, a: 0.001 },
    ],
    // Choix d'une réponse (texte à trous) ou d'un trou dévoilé : petit « tic ».
    select: [{ f: N.A5, t: 0, d: 0.06, v: 0.35, type: "sine" }],
    // Bonne réponse : deux notes qui montent.
    good: [
      { f: N.E5, t: 0, d: 0.16, v: 0.55, type: "sine" },
      { f: N.A5, t: 0.09, d: 0.32, v: 0.55, type: "sine" },
    ],
    // Ce n'est pas ça, encore un essai : une note grave et brève.
    wrong: [{ f: N.E4, to: N.C4, t: 0, d: 0.18, v: 0.45, type: "triangle" }],
    // Raté (fin de la question) : deux notes douces qui descendent.
    fail: [
      { f: N.G4, t: 0, d: 0.2, v: 0.45, type: "triangle" },
      { f: N.E4, t: 0.16, d: 0.34, v: 0.45, type: "triangle" },
    ],
    // Boutons d'auto-évaluation : de plus en plus aigus et lumineux.
    "rate-again": [{ f: N.C4, t: 0, d: 0.22, v: 0.45, type: "triangle" }],
    "rate-hard": [{ f: N.G4, t: 0, d: 0.2, v: 0.45, type: "sine" }],
    "rate-good": [
      { f: N.C5, t: 0, d: 0.14, v: 0.45, type: "sine" },
      { f: N.E5, t: 0.08, d: 0.24, v: 0.45, type: "sine" },
    ],
    "rate-easy": [
      { f: N.C5, t: 0, d: 0.12, v: 0.42, type: "sine" },
      { f: N.E5, t: 0.07, d: 0.12, v: 0.42, type: "sine" },
      { f: N.G5, t: 0.14, d: 0.3, v: 0.42, type: "sine" },
      { f: N.C6, t: 0.14, d: 0.3, v: 0.18, type: "sine" },
    ],
  };

  function recipe(name) {
    return RECIPES[name] || null;
  }
  function names() {
    return Object.keys(RECIPES);
  }

  function readEnabled() {
    try {
      return root.localStorage && root.localStorage.getItem(STORAGE_KEY) === "0" ? false : true;
    } catch (e) {
      return true;
    }
  }
  let enabled = readEnabled();
  function isEnabled() {
    return enabled;
  }
  function setEnabled(on) {
    enabled = !!on;
    try {
      if (root.localStorage) root.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    } catch (e) {
      /* stockage indisponible : le choix vaut pour la séance */
    }
  }

  let ctx = null;
  let noiseBuffer = null;
  function context() {
    if (ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }
  function noise(ac) {
    if (noiseBuffer) return noiseBuffer;
    const len = Math.floor(ac.sampleRate * 0.3);
    noiseBuffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return noiseBuffer;
  }

  // Enveloppe douce : montée en 8 ms (ou `a`), extinction exponentielle.
  function envelope(ac, gain, start, dur, vol, attack) {
    const g = gain.gain;
    g.setValueAtTime(0.0001, start);
    g.exponentialRampToValueAtTime(Math.max(0.0002, vol), start + (attack || 0.008));
    g.exponentialRampToValueAtTime(0.0001, start + dur);
  }

  function play(name) {
    if (!enabled) return;
    const parts = recipe(name);
    if (!parts) return;
    const ac = context();
    if (!ac) return;
    try {
      if (ac.state === "suspended") ac.resume();
      const now = ac.currentTime + 0.005;
      parts.forEach((p) => {
        const start = now + p.t;
        const gain = ac.createGain();
        envelope(ac, gain, start, p.d, p.v * MASTER, p.a);
        gain.connect(ac.destination);
        if (p.noise) {
          const src = ac.createBufferSource();
          src.buffer = noise(ac);
          const filter = ac.createBiquadFilter();
          filter.type = p.filter || "bandpass";
          filter.Q.value = p.q || 0.9;
          filter.frequency.setValueAtTime(p.from, start);
          filter.frequency.exponentialRampToValueAtTime(p.to, start + p.d);
          src.connect(filter);
          filter.connect(gain);
          src.start(start);
          src.stop(start + p.d + 0.02);
        } else {
          const osc = ac.createOscillator();
          osc.type = p.type || "sine";
          osc.frequency.setValueAtTime(p.f, start);
          if (p.to) osc.frequency.exponentialRampToValueAtTime(p.to, start + p.d);
          osc.connect(gain);
          osc.start(start);
          osc.stop(start + p.d + 0.02);
        }
      });
    } catch (e) {
      /* un son raté ne doit jamais gêner la révision */
    }
  }

  const api = { play, recipe, names, isEnabled, setEnabled, MASTER, STORAGE_KEY };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Sounds = api;
})(typeof window !== "undefined" ? window : globalThis);
