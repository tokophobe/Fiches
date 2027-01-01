// v322 : effet de mémorisation (js/memo-effect.js).
const test = require("node:test");
const assert = require("node:assert");
const M = require("../js/memo-effect.js");

const fiche = {
  question: "Quel recueil de Lamartine (1820) illustre la poésie romantique ?",
  answer: "Méditations poétiques",
  keys: ["poésie romantique", "recueil de Lamartine"],
};

test("les termes importants sont ceux présents dans la question, dans l'ordre de la question", () => {
  assert.deepStrictEqual(M.keysFor(fiche), ["recueil de Lamartine", "poésie romantique"]);
  assert.deepStrictEqual(M.keysFor({ ...fiche, keys: ["absent", "poesie ROMANTIQUE"] }), ["poesie ROMANTIQUE"]);
  assert.deepStrictEqual(M.keysFor({ question: "x" }), []);
});

test("la question est découpée entre termes importants et reste du texte", () => {
  const seg = M.segments(fiche.question, M.keysFor(fiche));
  assert.strictEqual(seg.map((s) => s.text).join(""), fiche.question);
  assert.deepStrictEqual(
    seg.filter((s) => s.key >= 0).map((s) => [s.key, s.text]),
    [
      [0, "recueil de Lamartine"],
      [1, "poésie romantique"],
    ]
  );
});

test("accents et majuscules ne comptent pas pour trouver un terme, le texte reste celui de la question", () => {
  const seg = M.segments("La Poésie Romantique", ["poesie romantique"]);
  assert.deepStrictEqual(seg, [
    { text: "La ", key: -1 },
    { text: "Poésie Romantique", key: 0 },
  ]);
});

test("le minutage met chaque terme en avant, puis la réponse, fait revenir la question, puis tout disparaît", () => {
  const t = M.timeline(2);
  assert.deepStrictEqual(t.map((x) => x.step), ["fade", "key", "key", "answer", "restore", "end"]);
  for (let i = 1; i < t.length; i++) assert.ok(t[i].at > t[i - 1].at);
  assert.ok(t[t.length - 1].at <= 8000, "l'effet reste court");
});

test("un terme précédé de « ! » est nié : repéré sans le « ! » et marqué barré (v343)", () => {
  const card = { question: "Quel type de texte raconte une histoire, à ne pas confondre avec un registre ?", keys: ["!registre", "type de texte"] };
  const keys = M.keysFor(card);
  assert.deepStrictEqual(keys, ["type de texte", "!registre"]);
  assert.deepStrictEqual(M.keyInfo("!registre"), { text: "registre", neg: true });
  const segs = M.segments(card.question, keys).filter((s) => s.key >= 0);
  assert.deepStrictEqual(segs.map((s) => [s.text, s.neg]), [["type de texte", undefined], ["registre", true]]);
});

test("une réponse en liste est découpée en éléments, une réponse simple ne l'est pas (v348)", () => {
  const parts = M.answerParts("France, Royaume-Uni, Russie");
  assert.deepStrictEqual(parts.filter((p) => p.part >= 0).map((p) => p.text), ["France", "Royaume-Uni", "Russie"]);
  assert.strictEqual(parts.map((p) => p.text).join(""), "France, Royaume-Uni, Russie");
  assert.strictEqual(M.partCount("L'Assemblée nationale et le Sénat"), 2);
  assert.strictEqual(M.partCount("Celui de l'archiduc François-Ferdinand"), 1);
  assert.strictEqual(M.partCount("Une monarchie constitutionnelle (1791)"), 1);
  assert.strictEqual(M.partCount("Louis XVIII et Charles X"), 2);
  assert.strictEqual(M.partCount("Waterloo, le 18 juin 1815"), 1);
  assert.strictEqual(M.partCount("Vers le haut, avec un minimum"), 1);
  assert.strictEqual(M.partCount("L'égal accès des femmes et des hommes aux mandats"), 1);
  assert.strictEqual(M.partCount("Un accord entre syndicats et employeurs"), 1);
  assert.strictEqual(M.partCount("Femmes, esclaves et métèques"), 3);
});

test("chaque élément d'une réponse en liste a son temps dans l'effet (v348)", () => {
  const t = M.timeline(1, 3);
  assert.deepStrictEqual(t.filter((s) => s.step === "part").map((s) => s.index), [0, 1, 2]);
  const a = t.find((s) => s.step === "answer").at;
  assert.ok(t.find((s) => s.step === "part").at >= a + M.TIMING.answer);
  assert.strictEqual(M.timeline(1, 1).filter((s) => s.step === "part").length, 0);
});

test("un terme nié se barre après sa mise en avant, qui dure plus longtemps (v361)", () => {
  const t = M.timeline(2, 1, [0]);
  const k0 = t.find((s) => s.step === "key" && s.index === 0).at;
  const k1 = t.find((s) => s.step === "key" && s.index === 1).at;
  const st = t.filter((s) => s.step === "strike");
  assert.deepStrictEqual(st.map((s) => s.index), [0]);
  assert.ok(st[0].at > k0 && st[0].at + M.TIMING.strike <= k1);
  assert.strictEqual(k1 - k0, M.TIMING.perKey + M.TIMING.negExtra);
  assert.strictEqual(M.timeline(2).filter((s) => s.step === "strike").length, 0);
});

test("effet plus rapide après une bonne réponse : toutes les durées raccourcies (v375)", () => {
  const lent = M.timeline(2, 1, [0]);
  const vite = M.timeline(2, 1, [0], M.FAST_SPEED);
  assert.deepStrictEqual(vite.map((s) => s.step), lent.map((s) => s.step));
  assert.ok(vite[vite.length - 1].at < lent[lent.length - 1].at * 0.6);
  assert.ok(M.FAST_SPEED > 0 && M.FAST_SPEED < 1);
});
