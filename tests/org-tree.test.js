/* Tests du rangement automatique de l'Organisation (js/org-tree.js ;
   docs/SPECIFICATION.md, §5.3, v311). */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const T = require(path.join(__dirname, "..", "js", "org-tree.js"));

const CAT = { id: "CAT001", label: "école & études" };
const AUTRES = { categorie: { id: "CAT002", label: "autres" } };
const niv = (id, label) => ({ id, label });
const N3 = niv("NIV009", "3ème");
const N4 = niv("NIV008", "4ème");
const MATHS = { id: "MAT002", label: "mathématiques" };
const HIST = { id: "MAT010", label: "histoire-géographie" };
const box = (id, niveau, matiere) => ({ id, taxonomy: { categorie: CAT, niveau, matiere } });
const rang = (id) => Number(id.slice(3));

test("Un seul niveau et une seule matière : les boîtes sont à la racine, sans dossier", () => {
  const p = T.plan([box("a", N3, MATHS), box("b", N3, MATHS)], rang);
  assert.deepEqual(p.folders, []);
  assert.equal(p.place.a, T.ROOT);
  assert.equal(p.place.b, T.ROOT);
});

test("Un seul niveau, deux matières : un dossier par matière à la racine, pas de dossier de niveau", () => {
  const p = T.plan([box("a", N3, MATHS), box("b", N3, HIST)], rang);
  assert.deepEqual(p.folders.map((f) => [f.name, f.parentId]), [["Mathématiques", T.ROOT], ["Histoire-géographie", T.ROOT]]);
  assert.notEqual(p.place.a, p.place.b);
});

test("Deux niveaux : un dossier par niveau ; une seule matière dans un niveau : pas de sous-dossier", () => {
  const p = T.plan([box("a", N3, MATHS), box("b", N3, HIST), box("c", N4, MATHS)], rang);
  const n3 = p.folders.find((f) => f.name === "3ème");
  const n4 = p.folders.find((f) => f.name === "4ème");
  assert.ok(n3 && n4);
  assert.equal(p.place.c, n4.id, "la boîte de 4e est directement dans le dossier 4ème");
  const sous3 = p.folders.filter((f) => f.parentId === n3.id).map((f) => f.name);
  assert.deepEqual(sous3.sort(), ["Histoire-géographie", "Mathématiques"]);
  assert.ok(n4.order < n3.order, "les niveaux suivent l'ordre de la scolarité");
});

test("Les boîtes « autres » vont dans un dossier « Autres », sauf si elles sont seules", () => {
  const seules = T.plan([{ id: "x", taxonomy: AUTRES }], rang);
  assert.deepEqual(seules.folders, []);
  assert.equal(seules.place.x, T.ROOT);
  const mele = T.plan([{ id: "x", taxonomy: AUTRES }, box("a", N3, MATHS)], rang);
  assert.equal(mele.place.x, T.AUTRES_ID);
  assert.ok(mele.folders.some((f) => f.id === "auto-n-NIV009"), "avec « Autres », le niveau a son dossier");
});

test("Une boîte sans classification complète va dans « À classer », toujours en dossier et en dernier", () => {
  const p = T.plan([{ id: "x", taxonomy: {} }, { id: "y", taxonomy: { categorie: CAT, niveau: N3 } }, box("a", N3, MATHS)], rang);
  assert.equal(p.place.x, T.A_CLASSER_ID);
  assert.equal(p.place.y, T.A_CLASSER_ID);
  assert.equal(p.place.a, T.ROOT);
  const tri = p.folders.map((f) => ({ ...f, autoOrder: f.order })).sort(T.compareFolders);
  assert.equal(tri[tri.length - 1].id, T.A_CLASSER_ID);
});

test("Les dossiers ont des identifiants stables d'un calcul à l'autre", () => {
  const a = T.plan([box("a", N3, MATHS), box("b", N3, HIST)], rang);
  const b = T.plan([box("b", N3, HIST), box("a", N3, MATHS), box("c", N3, HIST)], rang);
  assert.equal(a.place.a, b.place.a);
  assert.equal(a.place.b, b.place.b);
});

test("Un dossier devenu seul disparaît : sans plus de 4e, le dossier 3ème disparaît", () => {
  const avant = T.plan([box("a", N3, MATHS), box("c", N4, MATHS)], rang);
  assert.ok(avant.folders.some((f) => f.name === "3ème"));
  const apres = T.plan([box("a", N3, MATHS)], rang);
  assert.deepEqual(apres.folders, []);
});
