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
  assert.deepStrictEqual(t.map((x) => x.step), ["fade", "key", "key", "answer", "restore", "out", "end"]);
  for (let i = 1; i < t.length; i++) assert.ok(t[i].at > t[i - 1].at);
  assert.ok(t[t.length - 1].at <= 8000, "l'effet reste court");
});
