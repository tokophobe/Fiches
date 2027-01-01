/* ============================================================
   v316 : sons de l'appli (retournement de fiche, choix d'une réponse,
   bonne / mauvaise réponse, boutons d'auto-évaluation, clic des
   boutons). v319 : sons « valider » et « annuler », et volume
   identique d'une fois sur l'autre.

   Les sons sont fabriqués par l'appli, sans fichier à télécharger :
   de petites notes douces et des souffles filtrés. v319 : chaque son est
   CALCULÉ UNE SEULE FOIS (échantillons, avec un bruit « tiré au sort »
   toujours de la même façon), puis rejoué tel quel — avant, il était
   recomposé à chaque clic par le navigateur, et son volume variait selon
   le moment exact où le navigateur le lançait (remarque du propriétaire).

   Sounds.recipe(nom) donne la « partition » d'un son, Sounds.render(nom,
   fréquence) ses échantillons, Sounds.kindForLabel(texte) le son d'un
   bouton d'après son texte (testés dans tests/sounds.test.js) ;
   Sounds.play(nom) le joue si les sons sont activés (réglage « Sons de
   l'appli », activé par défaut, gardé dans le navigateur).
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
    // Retournement de la fiche : souffle de papier très feutré (filtre
    // passe-bas qui ne garde que le grave, montée lente).
    flip: [{ noise: true, filter: "lowpass", t: 0, d: 0.3, v: 0.42, from: 800, to: 260, q: 0.4, a: 0.1 }],
    // Petit clic sec pour les autres boutons et liens : comme deux
    // baguettes de batterie qui se touchent — un claquement de bois très
    // bref, sans note.
    click: [
      { noise: true, filter: "bandpass", t: 0, d: 0.022, v: 0.3, from: 3400, to: 2600, q: 2.2, a: 0.001 },
      { noise: true, filter: "bandpass", t: 0, d: 0.012, v: 0.18, from: 1200, to: 1000, q: 3, a: 0.001 },
    ],
    // v319 : « Valider / Confirmer / OK » : le claquement de bois suivi
    // d'un petit « pop » qui monte.
    confirm: [
      { noise: true, filter: "bandpass", t: 0, d: 0.02, v: 0.26, from: 3200, to: 2600, q: 2.2, a: 0.001 },
      { f: N.E5, to: N.A5, t: 0.012, d: 0.11, v: 0.36, type: "sine", a: 0.004 },
    ],
    // v319 : « Annuler » : le claquement de bois suivi d'un petit « pop »
    // qui descend.
    cancel: [
      { noise: true, filter: "bandpass", t: 0, d: 0.02, v: 0.24, from: 2400, to: 1800, q: 2.2, a: 0.001 },
      { f: N.A4, to: N.E4, t: 0.012, d: 0.12, v: 0.34, type: "sine", a: 0.004 },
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

  /* v376 (remarque du propriétaire) : sons de la barre de progression —
     une note par case qui s'allume, de plus en plus aiguë (cell-on-0 à
     cell-on-7, puis la plus aiguë), une note qui descend quand une case
     s'éteint, et un petit « ding » quand les points rejoignent le score du
     jour. */
  [N.C5, N.D5, N.E5, N.G5, N.A5, N.C6, 1174.66, N.E6].forEach((f, i) => {
    RECIPES[`cell-on-${i}`] = [
      { f, t: 0, d: 0.16, v: 0.42, type: "sine", a: 0.004 },
      { f: f / 2, t: 0, d: 0.1, v: 0.14, type: "triangle", a: 0.004 },
    ];
  });
  RECIPES["cell-off"] = [{ f: N.A4, to: N.E4, t: 0, d: 0.16, v: 0.32, type: "triangle", a: 0.004 }];
  RECIPES.score = [
    { f: N.G5, t: 0, d: 0.08, v: 0.36, type: "sine", a: 0.003 },
    { f: N.C6, t: 0.06, d: 0.22, v: 0.36, type: "sine", a: 0.003 },
  ];

  function recipe(name) {
    return RECIPES[name] || null;
  }
  function names() {
    return Object.keys(RECIPES);
  }

  /** v319 : son d'un bouton d'après son texte — « confirm » pour Valider,
   *  Confirmer, OK…, « cancel » pour Annuler, « click » sinon. */
  function kindForLabel(label) {
    const t = String(label || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’]/g, "'")
      .trim();
    if (/^(annuler|non)\b/.test(t)) return "cancel";
    if (/^(valider|confirmer|ok|oui|enregistrer|d'accord|appliquer)\b/.test(t)) return "confirm";
    return "click";
  }

  /** v319 : échantillons d'un son (Float32Array, valeurs entre -1 et 1),
   *  toujours identiques pour un même son et une même fréquence
   *  d'échantillonnage. */
  function render(name, sampleRate) {
    const parts = recipe(name);
    if (!parts) return null;
    const sr = sampleRate || 44100;
    const total = Math.max(...parts.map((p) => p.t + p.d)) + 0.02;
    const out = new Float32Array(Math.ceil(total * sr));
    let seed = 12345; // bruit pseudo-aléatoire, toujours le même
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647) * 2 - 1;
    };
    parts.forEach((p) => {
      const start = Math.floor(p.t * sr);
      const len = Math.floor(p.d * sr);
      const attack = p.a || 0.008;
      const vol = p.v * MASTER;
      let phase = 0;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < len && start + i < out.length; i++) {
        const tt = i / sr;
        // Montée en douceur puis extinction exponentielle (jusqu'à -80 dB).
        const env = tt < attack ? Math.pow(10, -4 * (1 - tt / attack)) : Math.exp((Math.log(0.0001) * (tt - attack)) / Math.max(p.d - attack, 0.001));
        let v;
        if (p.noise) {
          const f = p.from * Math.pow(p.to / p.from, tt / p.d);
          const w = (2 * Math.PI * f) / sr;
          const q = p.q || 0.9;
          const al = Math.sin(w) / (2 * q);
          const c = Math.cos(w);
          let b0, b1, b2;
          if (p.filter === "lowpass") {
            b0 = (1 - c) / 2;
            b1 = 1 - c;
            b2 = (1 - c) / 2;
          } else {
            b0 = al;
            b1 = 0;
            b2 = -al;
          }
          const a0 = 1 + al;
          const a1 = -2 * c;
          const a2 = 1 - al;
          const x = rnd();
          const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
          x2 = x1;
          x1 = x;
          y2 = y1;
          y1 = y;
          v = p.filter === "lowpass" ? y : y * 3;
        } else {
          const f = p.to ? p.f * Math.pow(p.to / p.f, tt / p.d) : p.f;
          phase += (2 * Math.PI * f) / sr;
          v = p.type === "triangle" ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
        }
        out[start + i] += v * env * vol * 2.2;
      }
    });
    for (let i = 0; i < out.length; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
    return out;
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
  const buffers = new Map();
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
  function bufferFor(ac, name) {
    if (buffers.has(name)) return buffers.get(name);
    const data = render(name, ac.sampleRate);
    if (!data) return null;
    const buf = ac.createBuffer(1, data.length, ac.sampleRate);
    buf.getChannelData(0).set(data);
    buffers.set(name, buf);
    return buf;
  }
  function start(ac, buf) {
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(ac.destination);
    src.start();
  }

  function play(name) {
    if (!enabled || !recipe(name)) return;
    const ac = context();
    if (!ac) return;
    try {
      const buf = bufferFor(ac, name);
      if (!buf) return;
      // Contexte endormi (après un moment sans son, surtout sur iPhone) :
      // on le réveille d'abord, puis on joue le son en entier.
      if (ac.state === "suspended" && ac.resume) ac.resume().then(() => start(ac, buf), () => {});
      else start(ac, buf);
    } catch (e) {
      /* un son raté ne doit jamais gêner l'appli */
    }
  }

  const api = { play, recipe, names, render, kindForLabel, isEnabled, setEnabled, MASTER, STORAGE_KEY };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Sounds = api;
})(typeof window !== "undefined" ? window : globalThis);
