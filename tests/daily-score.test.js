const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const S = require(path.join(__dirname, "..", "js", "daily-score.js"));

const jan1 = new Date(2027, 0, 1, 10, 0);
const jan1soir = new Date(2027, 0, 1, 23, 30);
const jan2 = new Date(2027, 0, 2, 8, 0);

test("score du jour : chaque case allumée ajoute 1 point", () => {
  let s = S.add(null, 2, jan1);
  s = S.add(s, 3, jan1soir);
  assert.equal(S.current(s, jan1soir), 5);
});
test("score du jour : repart de 0 le lendemain", () => {
  const s = S.add(null, 7, jan1);
  assert.equal(S.current(s, jan2), 0);
  assert.deepEqual(S.add(s, 1, jan2), { day: "2027-01-02", score: 1 });
});
test("score du jour : une case éteinte n'enlève rien", () => {
  const s = S.add(null, 4, jan1);
  assert.equal(S.add(s, -2, jan1).score, 4);
  assert.equal(S.add(s, 0, jan1).score, 4);
});
