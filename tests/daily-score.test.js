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
  assert.equal(S.current(S.add(s, 1, jan2), jan2), 1);
  assert.equal(S.current(S.add(s, 1, jan2), jan1), 7);
});
test("score du jour : une case éteinte n'enlève rien", () => {
  const s = S.add(null, 4, jan1);
  assert.equal(S.current(S.add(s, -2, jan1), jan1), 4);
  assert.equal(S.current(S.add(s, 0, jan1), jan1), 4);
});

test("mes points : l'ancien score du jour (v376) est repris", () => {
  assert.deepEqual(S.normalize({ day: "2027-01-01", score: 9 }), { days: { "2027-01-01": 9 }, dirty: ["2027-01-01"] });
  assert.equal(S.current({ day: "2027-01-01", score: 9 }, jan1), 9);
});
test("mes points : la semaine va du lundi au dimanche", () => {
  assert.equal(S.weekKey(new Date(2027, 0, 3, 20)), "2026-12-28"); // dimanche 3 janv.
  assert.equal(S.weekKey(new Date(2027, 0, 4, 8)), "2027-01-04"); // lundi 4 janv.
});
test("mes points : aujourd'hui, hier, semaines, records et total", () => {
  const days = {
    "2026-12-22": 30, // semaine du 21 déc.
    "2026-12-23": 25,
    "2026-12-29": 12, // semaine du 28 déc. (semaine dernière)
    "2027-01-03": 8,
    "2027-01-04": 5, // semaine en cours
    "2027-01-05": 4,
  };
  const st = S.stats({ days }, new Date(2027, 0, 5, 18));
  assert.equal(st.today, 4);
  assert.equal(st.yesterday, 5);
  assert.equal(st.thisWeek, 9);
  assert.equal(st.lastWeek, 20);
  assert.deepEqual(st.bestDay, { points: 30, day: "2026-12-22" });
  assert.deepEqual(st.bestWeek, { points: 55, week: "2026-12-21" });
  assert.equal(st.total, 84);
});
test("mes points : rien de gagné, tout vaut 0", () => {
  const st = S.stats(null, jan1);
  assert.equal(st.total, 0);
  assert.equal(st.bestDay.day, null);
  assert.equal(st.bestWeek.week, null);
});

test("mes points sur plusieurs appareils : les jours gagnés sont à envoyer au compte", () => {
  let s = S.markSent(S.add(null, 3, jan1), [{ day: "2027-01-01", points: 3 }]);
  assert.deepEqual(S.pendingRows(s, "tel"), []);
  s = S.add(s, 2, jan2);
  assert.deepEqual(S.pendingRows(s, "tel"), [{ device_id: "tel", day: "2027-01-02", points: 2 }]);
});
test("mes points sur plusieurs appareils : un jour qui a bougé pendant l'envoi reste à renvoyer", () => {
  const avant = S.add(null, 2, jan1);
  const rows = S.pendingRows(avant, "tel");
  const pendant = S.add(avant, 1, jan1soir);
  assert.deepEqual(S.markSent(pendant, rows).dirty, ["2027-01-01"]);
});
test("mes points sur plusieurs appareils : les anciens points de l'appareil sont tous envoyés une fois", () => {
  assert.deepEqual(S.normalize({ days: { "2027-01-01": 4, "2027-01-02": 1 } }).dirty, ["2027-01-01", "2027-01-02"]);
});
test("mes points sur plusieurs appareils : on additionne ceux des autres appareils", () => {
  const rows = [
    { device_id: "tel", day: "2027-01-01", points: 5 },
    { device_id: "pc", day: "2027-01-01", points: 4 },
    { device_id: "ancien", day: "2027-01-01", points: 1 },
    { device_id: "pc", day: "2027-01-02", points: 6 },
  ];
  const others = S.othersFromRows(rows, "tel");
  assert.deepEqual(others, { days: { "2027-01-01": 5, "2027-01-02": 6 } });
  const tel = S.add(null, 5, jan1);
  assert.equal(S.current(S.merge(tel, others), jan1), 10);
  assert.equal(S.stats(S.merge(tel, others), jan2).total, 16);
});
