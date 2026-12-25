const test = require("node:test");
const assert = require("node:assert");
const V = require("../js/vector-arrows.js");
const A = V.ARROW;

test("Vecteurs : un texte sans flèche reste tel quel", () => {
  assert.deepStrictEqual(V.segments("ΣF = m a"), [{ text: "ΣF = m a" }]);
});
test("Vecteurs : la flèche couvre la lettre qui la précède", () => {
  assert.deepStrictEqual(V.segments(`ΣF${A} = m a${A}`), [{ text: "Σ" }, { vec: "F" }, { text: " = m " }, { vec: "a" }]);
});
test("Vecteurs : la flèche couvre toutes les majuscules qui se suivent (AB, OM)", () => {
  assert.deepStrictEqual(V.segments(`v${A} = dOM${A}/dt`), [{ vec: "v" }, { text: " = d" }, { vec: "OM" }, { text: "/dt" }]);
  assert.deepStrictEqual(V.segments(`AB${A} + BC${A}`), [{ vec: "AB" }, { text: " + " }, { vec: "BC" }]);
});
test("Vecteurs : un indice reste sous la flèche avec sa lettre", () => {
  assert.deepStrictEqual(V.segments(`u₁${A}`), [{ vec: "u₁" }]);
});
test("Vecteurs : le vecteur nul et une flèche orpheline", () => {
  assert.deepStrictEqual(V.segments(`= 0${A}`), [{ text: "= " }, { vec: "0" }]);
  assert.deepStrictEqual(V.segments(`${A}x`), [{ text: "x" }]);
});
