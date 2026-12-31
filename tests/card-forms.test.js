/* Tests des formes d'une fiche (js/card-forms.js ; docs/SPECIFICATION.md,
   §4.7). Un test par ligne du tableau « Passage d'une forme à l'autre »,
   puis les formes manquantes, les fiches actuelles et l'exemple chiffré
   de la montée de forme (décision Q24). */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");

globalThis.window = globalThis.window || {};
require(path.join(__dirname, "..", "js", "settings-model.js"));
const M = globalThis.window.FichesSettingsModel;
const A = require(path.join(__dirname, "..", "js", "revision-algo.js"));
const F = require(path.join(__dirname, "..", "js", "card-forms.js"));

const AGAIN = 0, HARD = 1, GOOD = 2, EASY = 3;
const DAY = 1440;
// Fiche complète (a) + (b) + (c) + (d) : l'exemple de Confucius (§4.7).
const CONFUCIUS = {
  question: "Quel penseur chinois enseigne le respect des ancêtres, de l'ordre et des devoirs ?",
  answer: "Confucius",
  wrongs: ["Lao Tseu", "Bouddha", "Aristote"],
  cloze: {
    text: "Le penseur chinois ___ enseigne le respect ___, de ___ et des ___.",
    blanks: [
      { answer: "Confucius", wrongs: ["Lao Tseu", "Bouddha", "Aristote"] },
      { answer: "des ancêtres", wrongs: ["des animaux", "des étrangers", "des rois"] },
      { answer: "l'ordre", wrongs: ["la liberté", "la guerre", "la richesse"] },
      { answer: "devoirs", wrongs: ["loisirs", "voyages", "fêtes"] },
    ],
  },
  q2: "Qui est Confucius ?",
  a2: "Un penseur chinois qui enseigne le respect des ancêtres, de l'ordre et des devoirs.",
};
// Fiche de correspondance (a) + (b) + (d) : house / maison (§4.7).
const HOUSE = { question: "Que veut dire house en anglais ?", answer: "maison", wrongs: ["route", "musique", "jardin"], q2: "Comment dit-on maison en anglais ?", a2: "house" };
const at = (card, form, extra) => Object.assign({}, card, { form }, extra || {});
const after = (card, form, rating, extra) => F.afterRating(at(card, form, extra), form, rating);

/* ---------- Les formes d'une fiche ---------- */

test("Formes : la fiche de Confucius a les quatre formes, house / maison a (a), (b) et (d)", () => {
  assert.deepEqual(F.forms(CONFUCIUS), { a: true, b: true, c: true, cbis: false, d: true });
  assert.deepEqual(F.forms(HOUSE), { a: true, b: true, c: false, cbis: false, d: true });
});

test("Formes : toujours au moins (b) ; une fiche simple n'a que (b)", () => {
  assert.deepEqual(F.forms({ question: "Q", answer: "R" }), { a: false, b: true, c: false, cbis: false, d: false });
});

test("Formes : un texte à trous n'est valable que si chaque trou a sa réponse et ses 3 propositions fausses", () => {
  assert.equal(F.validCloze(CONFUCIUS.cloze), true);
  assert.equal(F.validCloze({ text: "Le ___ et le ___.", blanks: [{ answer: "x", wrongs: ["a", "b", "c"] }] }), false);
  assert.equal(F.validCloze({ text: "Le ___.", blanks: [{ answer: "x", wrongs: ["a", "b"] }] }), false);
});

/* ---------- Tableau « Passage d'une forme à l'autre » (§4.7) ---------- */

test("(a) QCM — Je ne sais pas (2 erreurs) : reste en (a)", () => {
  assert.equal(after(CONFUCIUS, "a", AGAIN).form, "a");
});
test("(a) QCM — Vague idée (1 erreur) : reste en (a)", () => {
  assert.equal(after(CONFUCIUS, "a", HARD).form, "a");
});
test("(a) QCM — Je sais (juste du premier coup) : passe en (b)", () => {
  const r = after(CONFUCIUS, "a", GOOD);
  assert.equal(r.form, "b");
  assert.equal(r.change, "up");
});

test("(b) question — Je ne sais pas : retour en (a)", () => {
  const r = after(CONFUCIUS, "b", AGAIN);
  assert.equal(r.form, "a");
  assert.equal(r.change, "down");
});
test("(b) question — Vague idée : reste en (b) et la série repart de zéro", () => {
  const r = after(CONFUCIUS, "b", HARD, { formStreak: 1 });
  assert.equal(r.form, "b");
  assert.equal(r.formStreak, 0);
});
test("(b) question — Je sais une fois : reste en (b)", () => {
  const r = after(CONFUCIUS, "b", GOOD, { formStreak: 0 });
  assert.equal(r.form, "b");
  assert.equal(r.formStreak, 1);
});
test("(b) question — Je sais 2 fois de suite : passe en (c)", () => {
  assert.equal(after(CONFUCIUS, "b", GOOD, { formStreak: 1 }).form, "c");
});
test("(b) question — Parfaitement : passe en (c) tout de suite", () => {
  assert.equal(after(CONFUCIUS, "b", EASY).form, "c");
});

test("(c) texte à trous — Je ne sais pas (2 tentatives ratées) : reste en (c)", () => {
  assert.equal(after(CONFUCIUS, "c", AGAIN).form, "c");
});
test("(c) texte à trous — Vague idée (juste à la 2e tentative) : reste en (c)", () => {
  const r = after(CONFUCIUS, "c", HARD, { formStreak: 1 });
  assert.equal(r.form, "c");
  assert.equal(r.formStreak, 0);
});
test("(c) texte à trous — tout juste avec des propositions : reste en (c), même 2 fois (v343)", () => {
  assert.equal(after(CONFUCIUS, "c", GOOD, { formStreak: 0 }).form, "c");
  assert.equal(after(CONFUCIUS, "c", GOOD, { formStreak: 1 }).form, "c");
});
test("(c) texte à trous — tous les trous sans propositions et retrouvés, 2 fois de suite : passe en (d) (v343)", () => {
  assert.equal(after(CONFUCIUS, "c", EASY, { formStreak: 0 }).form, "c");
  assert.equal(after(CONFUCIUS, "c", EASY, { formStreak: 1 }).form, "d");
});

test("(d) question poussée — Je ne sais pas : retour en (c)", () => {
  const r = after(CONFUCIUS, "d", AGAIN);
  assert.equal(r.form, "c");
  assert.equal(r.change, "down");
});
test("(d) question poussée — Vague idée, Je sais, Parfaitement : reste en (d)", () => {
  for (const n of [HARD, GOOD, EASY]) assert.equal(after(CONFUCIUS, "d", n).form, "d");
});

test("Texte à trous : la note est donnée par l'appli selon les tentatives", () => {
  assert.equal(F.clozeRating(true, true), GOOD);
  assert.equal(F.clozeRating(false, true), HARD);
  assert.equal(F.clozeRating(false, false), AGAIN);
});

test("« 2 fois de suite » : la série ne compte que les réussites à la même forme", () => {
  // Une réussite notée en (a) ne compte pas pour la série de (b).
  const r = F.afterRating(at(CONFUCIUS, "a", { formStreak: 1 }), "b", GOOD);
  assert.equal(r.form, "b");
  assert.equal(r.formStreak, 1);
});

/* ---------- Formes manquantes (règles par défaut) ---------- */

test("Sans (a) : Je ne sais pas en (b) laisse la fiche en (b)", () => {
  assert.equal(after({ question: "Q", answer: "R", q2: "Q2", a2: "R2" }, "b", AGAIN).form, "b");
});
test("Sans (c) : de (b), on passe directement en (d), et un échec en (d) ramène en (b)", () => {
  assert.equal(after(HOUSE, "b", EASY).form, "d");
  assert.equal(after(HOUSE, "d", AGAIN).form, "b");
});
test("Sans (d) : (c) est la forme la plus haute, ses réussites la laissent en (c)", () => {
  const noD = Object.assign({}, CONFUCIUS, { q2: "", a2: "" });
  assert.equal(after(noD, "c", EASY, { formStreak: 1 }).form, "c");
});
test("(b) seul : comme aujourd'hui, la fiche reste en (b) quelle que soit la note", () => {
  const simple = { question: "Q", answer: "R" };
  for (const n of [AGAIN, HARD, GOOD, EASY]) assert.equal(after(simple, "b", n, { formStreak: 1 }).form, "b");
});

/* ---------- Fiches actuelles et échéances ---------- */

test("Fiches actuelles (sans forme mémorisée) : QCM tant que le mode QCM n'est pas coupé, comme aujourd'hui", () => {
  const qcm = { question: "Q", answer: "R", wrongs: ["x", "y", "z"] };
  assert.equal(F.currentForm(qcm), "a");
  assert.equal(F.currentForm(Object.assign({}, qcm, { qcmMode: false })), "b");
  assert.equal(F.currentForm({ question: "Q", answer: "R" }), "b");
});
test("Une forme retirée de la fiche retombe sur la forme disponible la plus proche en dessous", () => {
  assert.equal(F.currentForm(Object.assign({}, HOUSE, { form: "c" })), "b");
});
test("Échéance proche (sprint) : la fiche est posée à sa forme la plus haute déjà atteinte", () => {
  assert.equal(F.currentForm(at(CONFUCIUS, "b", { formMax: "d" }), { sprint: true }), "d");
  assert.equal(after(CONFUCIUS, "a", GOOD, { formMax: "a" }).formMax, "b");
});

/* ---------- Montée de forme et calendrier (décision Q24) ---------- */

test("Montée de forme : retour 1 heure plus tard, le dernier délai reste celui d'avant", () => {
  const samedi = new Date(2026, 10, 7, 10, 0, 0, 0);
  const card = { dd: 5 * DAY, lastReviewed: new Date(2026, 10, 2, 10, 0, 0, 0).toISOString() };
  const up = F.scheduleFormUp(card, samedi);
  assert.equal(up.dd, 5 * DAY);
  assert.equal(up.lastReviewed, samedi.toISOString());
  assert.equal(new Date(up.dueDate) - samedi, 60 * 60000);
});
test("Exemple du §4.7 : « Je sais » en (b) après la montée → environ 5 jours (1 h plus tard) ou 6 jours (le lendemain)", () => {
  const S = M.DEFAULT_REVISION_ALGO_SETTINGS;
  const samedi = new Date(2026, 10, 7, 10, 0, 0, 0);
  const card = Object.assign({ dd: 5 * DAY }, F.scheduleFormUp({ dd: 5 * DAY }, samedi));
  const uneHeure = A.computeNext(card, GOOD, S, new Date(samedi.getTime() + 60 * 60000), null, {});
  assert.ok(Math.abs(uneHeure.dd - (5 * DAY + 60)) < 1, `≈ 5 jours : ${uneHeure.dd / DAY}`);
  const lendemain = A.computeNext(card, GOOD, S, new Date(samedi.getTime() + DAY * 60000), null, {});
  assert.ok(Math.abs(lendemain.dd - 6 * DAY) < 1, `6 jours : ${lendemain.dd / DAY}`);
});

/* ---------- Jauge de progression : une case par forme (§4.6, 18 nov. 2026) ---------- */

// Note donnée à la forme posée : nouvelle forme + note retenue pour la jauge.
function rate(card, rating) {
  const posed = F.currentForm(card);
  const step = F.afterRating(card, posed, rating);
  return { ...card, form: step.form, formMax: step.formMax, formStreak: step.formStreak, lastRatedForm: posed, lastRating: rating, formRatings: F.withFormRating(card, posed, rating, card.lastRating) };
}
const B_ONLY = { question: "Capitale de l'Italie ?", answer: "Rome" };
const AB = { question: "Capitale de l'Espagne ?", answer: "Madrid", wrongs: ["Séville", "Barcelone", "Valence"] };

test("texte à trous : le texte est coupé autour de chaque trou « ___ »", () => {
  const parts = F.clozeSegments(CONFUCIUS.cloze.text);
  assert.equal(parts.length, CONFUCIUS.cloze.blanks.length + 1, "un morceau de plus que de trous");
  assert.deepEqual(parts, ["Le penseur chinois ", " enseigne le respect ", ", de ", " et des ", "."]);
  assert.deepEqual(F.clozeSegments("___ commence"), ["", " commence"], "un trou en tout début de phrase");
});

/* ---------- Saisie d'un texte à trous : la phrase à crochets (v299) ---------- */

test("saisie : les mots entre crochets deviennent les trous, avec leurs 3 réponses fausses", () => {
  const wrongs = CONFUCIUS.cloze.blanks.map((b) => b.wrongs);
  const res = F.clozeFromBrackets("Le penseur chinois [Confucius] enseigne le respect [des ancêtres], de [l'ordre] et des [devoirs].", wrongs);
  assert.deepEqual(res.cloze, CONFUCIUS.cloze);
  assert.ok(F.validCloze(res.cloze));
});

test("saisie : une fiche existante se réécrit avec ses crochets (aller-retour sans perte)", () => {
  const text = F.clozeToBrackets(CONFUCIUS.cloze);
  assert.equal(text, "Le penseur chinois [Confucius] enseigne le respect [des ancêtres], de [l'ordre] et des [devoirs].");
  assert.deepEqual(F.bracketAnswers(text), ["Confucius", "des ancêtres", "l'ordre", "devoirs"]);
  assert.deepEqual(F.clozeFromBrackets(text, CONFUCIUS.cloze.blanks.map((b) => b.wrongs)).cloze, CONFUCIUS.cloze);
});

test("saisie : phrase vide = pas de texte à trous ; erreurs expliquées à l'auteur", () => {
  assert.deepEqual(F.clozeFromBrackets("  ", []), { cloze: null });
  assert.match(F.clozeFromBrackets("Pas de crochet ici.", []).error, /entre crochets/);
  assert.match(F.clozeFromBrackets("Un [crochet mal fermé.", []).error, /mal placé/);
  assert.match(F.clozeFromBrackets("Un [] vide.", []).error, /vide/);
  assert.match(F.clozeFromBrackets("La capitale est [Paris].", [["Lyon", "Nice"]]).error, /de 3 à 6 réponses fausses pour le trou 1/);
  assert.match(F.clozeFromBrackets("La capitale est [Paris].", [["Lyon", "paris", "Nice"]]).error, /différentes/);
});

test("texte à trous en une ligne : phrase à crochets puis réponses fausses de chaque trou", () => {
  const two = { text: "La capitale de ___ est ___.", blanks: [{ answer: "l'Islande", wrongs: ["la Norvège", "la Suède", "la Finlande"] }, { answer: "Reykjavik", wrongs: ["Oslo", "Stockholm", "Helsinki"] }] };
  assert.equal(F.clozeSummary(two), "La capitale de [l'Islande] est [Reykjavik]. — réponses fausses : trou 1 : la Norvège · la Suède · la Finlande ; trou 2 : Oslo · Stockholm · Helsinki");
  assert.equal(F.clozeSummary(null), "");
});

test("réponses fausses des trous : une ligne par trou, séparées par « ; » (aller-retour)", () => {
  const text = F.blankWrongsText(CONFUCIUS.cloze);
  assert.equal(text.split("\n").length, 4);
  assert.deepEqual(F.parseBlankWrongs(text), CONFUCIUS.cloze.blanks.map((b) => b.wrongs));
  assert.deepEqual(F.parseBlankWrongs("a ; b ; c\n\n d;e;f "), [["a", "b", "c"], ["d", "e", "f"]]);
});

/* ---------- v343 : texte à trous progressif (décision du 28 déc. 2026) ---------- */
test("(cbis) séparée supprimée : aucune fiche ne l'a, une fiche qui y était retombe en (c)", () => {
  assert.equal(F.forms(CONFUCIUS).cbis, false);
  assert.equal(F.currentForm(at(CONFUCIUS, "cbis")), "c");
  assert.equal(after(CONFUCIUS, "d", AGAIN).form, "c");
});
test("Texte à trous progressif : au départ, tous les trous ont leurs propositions", () => {
  assert.deepStrictEqual(F.clozeFreeFlags(CONFUCIUS), CONFUCIUS.cloze.blanks.map(() => false));
  const n = CONFUCIUS.cloze.blanks.length;
  assert.deepStrictEqual(F.clozeFreeFlags({ ...CONFUCIUS, clozeFree: [true] }), new Array(n).fill(false), "nombre de trous changé : on repart de zéro");
});
test("Texte à trous progressif : trouvé du premier coup → sans propositions ; oublié sans propositions → avec", () => {
  assert.deepStrictEqual(F.nextClozeFree([{ free: false, ok: true }, { free: false, ok: false }, { free: true, ok: true }, { free: true, ok: false }]), [true, false, true, false]);
});
test("Texte à trous progressif : la note", () => {
  const R = (free, ok, right = ok) => ({ free, ok, right });
  assert.equal(F.progressiveClozeRating([R(true, true), R(true, true)]), 3, "tout sans propositions et retrouvé : Parfaitement");
  assert.equal(F.progressiveClozeRating([R(false, true), R(true, true)]), 2, "tout juste du premier coup : Je sais");
  assert.equal(F.progressiveClozeRating([R(false, false, true), R(true, true)]), 1, "juste à la 2e tentative : Vague idée");
  assert.equal(F.progressiveClozeRating([R(false, true), R(true, false)]), 1, "un mot oublié sans propositions : Vague idée");
  assert.equal(F.progressiveClozeRating([R(false, false, false), R(true, true)]), 0, "encore faux à la 2e tentative : Je ne sais pas");
});

// v324 : QCM à 3 à 6 réponses fausses, 3 tirées au hasard (demande du 24 déc. 2026).
test("un QCM accepte de 3 à 6 réponses fausses", () => {
  assert.equal(F.forms({ wrongs: ["a", "b"] }).a, false);
  assert.equal(F.forms({ wrongs: ["a", "b", "c"] }).a, true);
  assert.equal(F.forms({ wrongs: ["a", "b", "c", "d", "e", "f"] }).a, true);
  assert.equal(F.forms({ wrongs: ["a", "b", "c", "d", "e", "f", "g"] }).a, false);
});

test("le QCM tire 3 réponses fausses différentes parmi celles de la fiche", () => {
  const six = ["a", "b", "c", "d", "e", "f"];
  const vues = new Set();
  let graine = 1;
  const rnd = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 50; k++) {
    const t = F.pickQcmWrongs(six, rnd);
    assert.equal(t.length, 3);
    assert.equal(new Set(t).size, 3);
    t.forEach((w) => vues.add(w));
  }
  assert.equal(vues.size, 6, "au fil des révisions, toutes les fausses réponses apparaissent");
  assert.deepEqual(F.pickQcmWrongs(["x", "y", "z"], rnd).sort(), ["x", "y", "z"]);
});

test("QCM : une fausse réponse choisie est écartée des 2 QCM suivants de la fiche", () => {
  const wrongs = ["A", "B", "C", "D", "E", "F"];
  let avoid = F.noteQcmWrong([], "A");
  for (let k = 0; k < 2; k++) {
    for (let t = 0; t < 20; t++) assert.ok(!F.pickQcmWrongs(wrongs, Math.random, F.qcmAvoidTexts(avoid)).includes("A"));
    avoid = F.tickQcmAvoid(avoid);
  }
  assert.deepStrictEqual(F.qcmAvoidTexts(avoid), []);
});
test("QCM : avec seulement 3 fausses réponses, la réponse écartée revient quand même", () => {
  const out = F.pickQcmWrongs(["A", "B", "C"], Math.random, ["A"]);
  assert.strictEqual(out.length, 3);
  assert.ok(out.includes("A"));
});

test("Texte à trous : un trou peut avoir de 3 à 6 réponses fausses (v340, Q30)", () => {
  const trou = (n) => ({ text: "Le ___.", blanks: [{ answer: "x", wrongs: ["a", "b", "c", "d", "e", "f", "g"].slice(0, n) }] });
  assert.equal(F.validCloze(trou(3)), true);
  assert.equal(F.validCloze(trou(6)), true);
  assert.equal(F.validCloze(trou(2)), false);
  assert.equal(F.validCloze(trou(7)), false);
  assert.ok(F.clozeFromBrackets("Le [x].", [["a", "b", "c", "d", "e", "f"]]).cloze);
  assert.match(F.clozeFromBrackets("Le [x].", [["a", "b"]]).error, /de 3 à 6/);
  assert.match(F.clozeFromBrackets("Le [x].", [["a", "b", "c", "a"]]).error, /différentes/);
});
test("Texte à trous : une fausse réponse choisie est écartée des 2 textes à trous suivants", () => {
  const wrongs = ["A", "B", "C", "D", "E", "F"];
  let avoid = F.noteQcmWrong([], "A");
  for (let k = 0; k < 2; k++) {
    for (let t = 0; t < 20; t++) assert.ok(!F.pickQcmWrongs(wrongs, Math.random, F.qcmAvoidTexts(avoid)).includes("A"));
    avoid = F.tickQcmAvoid(avoid);
  }
  assert.ok(F.pickQcmWrongs(["A", "B", "C"], Math.random, ["A"]).includes("A"), "avec 3 fausses réponses seulement, elle revient");
});

test("Fiche-liste de méthode : posée seulement en texte à trous puis en question poussée (v341)", () => {
  const card = {
    question: "Quelles sont les étapes de l'introduction ?", answer: "Amorce, sujet, problématique, plan", wrongs: ["a", "b", "c"], level2Only: true,
    cloze: { text: "L'introduction commence par ___, puis ___.", blanks: [{ answer: "l'amorce", wrongs: ["x", "y", "z"] }, { answer: "le sujet", wrongs: ["u", "v", "w"] }] },
    q2: "Quelles sont les étapes de l'introduction ?", a2: "Amorce, sujet, problématique, annonce du plan",
  };
  const f = F.forms(card);
  assert.deepStrictEqual([f.a, f.b, f.c, f.cbis, f.d], [false, false, true, false, true]);
  assert.equal(F.currentForm(card), "c");
  assert.equal(F.currentForm({ ...card, form: "b" }), "c", "une forme absente retombe sur (c)");
  assert.equal(F.afterRating({ ...card, form: "d" }, "d", 0).form, "c", "« Je ne sais pas » en (d) redescend en (c)");
  assert.equal(F.afterRating({ ...card, form: "c" }, "c", 0).form, "c", "en (c), on ne descend pas plus bas");
  assert.equal(F.currentForm({ ...card, cloze: null, q2: "", a2: "" }), "a", "sans formes poussées, la fiche reste normale");
});

/* ---------- Barre de progression (v364, spéc. §4.6) ---------- */
const bits = (card) => F.progressCells(card).map((x) => (x ? 1 : 0)).join("");
// Confucius : 4 trous → (a) 2 + (b) 3 + (c) 2 × 4 + 1 + (d) 3 = 17 cases.
test("barre : une case par élément à mémoriser — QCM 2, question 3, texte à trous 2 par trou + 1, question poussée 3", () => {
  assert.equal(F.progressCells(B_ONLY).length, 3);
  assert.equal(F.progressCells(AB).length, 5);
  assert.equal(F.progressCells(CONFUCIUS).length, 2 + 3 + 2 * CONFUCIUS.cloze.blanks.length + 1 + 3);
  assert.equal(F.progressCells(CONFUCIUS).filter(Boolean).length, 0, "au départ, aucune case remplie");
});
test("barre : QCM — 2 erreurs 0 case, 1 erreur 1 case, juste du premier coup = passage en (b), 2 cases", () => {
  assert.equal(bits(at(AB, "a", { formRatings: { a: AGAIN } })), "00000");
  assert.equal(bits(at(AB, "a", { formRatings: { a: HARD } })), "10000");
  assert.equal(bits(at(AB, "b", { formRatings: { a: GOOD } })), "11000");
});
test("barre : question — Vague idée 1, Je sais 2, passage à la forme suivante 3", () => {
  assert.equal(bits(at(AB, "b", { formRatings: { b: HARD } })), "11100");
  assert.equal(bits(at(AB, "b", { formRatings: { b: GOOD }, formStreak: 1 })), "11110");
  // (b) seule : « Parfaitement » ou « Je sais » 2 fois de suite remplit la 3e case.
  assert.equal(bits(at(B_ONLY, "b", { formRatings: { b: EASY } })), "111");
  assert.equal(bits(at(B_ONLY, "b", { formRatings: { b: GOOD }, formStreak: 2 })), "111");
  assert.equal(bits(at(B_ONLY, "b", { formRatings: { b: GOOD }, formStreak: 1 })), "110");
});
test("barre : texte à trous — un trou trouvé du premier coup puis « Je le savais » sans propositions, puis le passage en (d)", () => {
  const n = CONFUCIUS.cloze.blanks.length;
  const c = at(CONFUCIUS, "c", { clozeFree: [true, true, false, false].slice(0, n), clozeKnew: [true, false, false, false].slice(0, n) });
  const cells = F.progressCells(c);
  assert.deepEqual(cells.slice(0, 5), [true, true, true, true, true], "QCM et question pleins");
  assert.deepEqual(cells.slice(5, 5 + n), [true, true, false, false].slice(0, n));
  assert.deepEqual(cells.slice(5 + n, 5 + 2 * n), [true, false, false, false].slice(0, n));
  assert.equal(cells[5 + 2 * n], false, "passage en (d) : pas encore");
  assert.equal(F.progressCells(at(CONFUCIUS, "d")).slice(0, 5 + 2 * n + 1).every(Boolean), true);
});
test("barre : question poussée — Vague idée 1, Je sais 2, Parfaitement 3", () => {
  const cells = (r) => F.progressCells(at(CONFUCIUS, "d", { formRatings: { d: r } })).slice(-3).map((x) => (x ? 1 : 0)).join("");
  assert.equal(cells(HARD), "100");
  assert.equal(cells(GOOD), "110");
  assert.equal(cells(EASY), "111");
});
test("barre : elle recule — redescendue de (b) en (a), les cases de (b) se vident", () => {
  assert.equal(bits(at(AB, "a", { formRatings: { a: GOOD, b: AGAIN } })), "10000");
});
test("barre d'une boîte : total des cases de ses fiches et cases remplies", () => {
  const t = F.progressTotals([B_ONLY, at(AB, "b", { formRatings: { b: HARD } })]);
  assert.deepEqual(t, { filled: 3, total: 8 });
});
test("couleurs : du rouge (1re case) au violet (dernière), le cyan au milieu (v366)", () => {
  assert.equal(F.rainbowHue(0, 21), 0, "rouge");
  assert.equal(F.rainbowHue(20, 21), 280, "violet");
  assert.equal(F.rainbowHue(10, 21), 185, "cyan au milieu");
  assert.equal(F.rainbowHueAt(0.125), 30, "orange juste après le rouge");
  for (let i = 1; i < 21; i++) assert.ok(F.rainbowHue(i, 21) >= F.rainbowHue(i - 1, 21), "la teinte avance toujours");
});
test("mémoire « Je le savais » : seulement pour un trou posé sans propositions et retrouvé", () => {
  assert.deepEqual(F.nextClozeKnew([{ free: true, ok: true }, { free: false, ok: true }, { free: true, ok: false }]), [true, false, false]);
});
