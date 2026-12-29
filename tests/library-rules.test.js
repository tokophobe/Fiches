/* Tests des règles de la Librairie (js/library-rules.js ;
   docs/SPECIFICATION.md, §7.1) et du droit de publier (js/profile-rules.js,
   §3.2). */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const L = require(path.join(__dirname, "..", "js", "library-rules.js"));
const P = require(path.join(__dirname, "..", "js", "profile-rules.js"));

const JOUR = 86400000;
const maintenant = Date.parse("2026-11-08T12:00:00Z");

test("Ordre au hasard : une boîte du jour pèse 5, une boîte ancienne environ 1", () => {
  assert.equal(L.recencyWeight(maintenant, maintenant), 5);
  assert.ok(L.recencyWeight(maintenant - 365 * JOUR, maintenant) < 1.001);
  assert.ok(L.recencyWeight(maintenant - 7 * JOUR, maintenant) > L.recencyWeight(maintenant - 30 * JOUR, maintenant));
});

test("Ordre au hasard : une boîte sans date compte comme ancienne", () => {
  assert.ok(L.recencyWeight(NaN, maintenant) < 1.001);
});

test("Ordre au hasard : à tirage égal, la boîte la plus récente passe devant", () => {
  const u = 0.5;
  assert.ok(L.shuffleKey(L.recencyWeight(maintenant, maintenant), u) < L.shuffleKey(L.recencyWeight(maintenant - 60 * JOUR, maintenant), u));
});

test("Vidéos de cours : affichées par défaut quand rien n'est retenu", () => {
  assert.deepEqual(L.videoPrefOnVisit(null, maintenant), { showVideos: true, pref: null });
});

test("Vidéos de cours : masquer est retenu pendant les 10 visites suivantes", () => {
  let pref = { since: maintenant, visits: 0 };
  for (let i = 1; i <= 10; i++) {
    const r = L.videoPrefOnVisit(pref, maintenant + i * 1000);
    assert.equal(r.showVideos, false, `visite ${i}`);
    pref = r.pref;
  }
  const r11 = L.videoPrefOnVisit(pref, maintenant + 11000);
  assert.deepEqual(r11, { showVideos: true, pref: null });
});

test("Vidéos de cours : masquer est oublié au bout de 5 jours, même avec peu de visites", () => {
  const pref = { since: maintenant, visits: 1 };
  assert.equal(L.videoPrefOnVisit(pref, maintenant + 5 * JOUR - 1).showVideos, false);
  assert.deepEqual(L.videoPrefOnVisit(pref, maintenant + 5 * JOUR), { showVideos: true, pref: null });
});

test("Publication dans la Librairie : réservée au profil enseignant", () => {
  assert.equal(P.canPublishToLibrary("teacher"), true);
  assert.equal(P.canPublishToLibrary("student"), false);
  assert.equal(P.canPublishToLibrary(undefined), false);
});

/* v293 : Librairie rangée par chapitres quand une matière est choisie. */
const programme3eFr = [
  {
    key: "3ème|français",
    niveau: "3e",
    chapitres: [
      { t: "Se raconter", b: ["essentiel-raconter"], s: [{ t: "Le pacte autobiographique", b: ["pacte"] }, { t: "Vide", b: [] }] },
      { t: "Visions poétiques", b: ["poesie"] },
      { t: "Chapitre sans boîte affichée", b: ["absente"] },
    ],
  },
];
const titres = (rows) => rows.map((r) => (r.kind === "item" ? r.id : `[${r.kind}] ${r.title}`));

test("Chapitres : ordre du programme, l'essentiel puis les sous-thèmes, titres seulement s'ils ont une boîte", () => {
  const items = [
    { id: "p", packKey: "poesie" },
    { id: "pa", packKey: "pacte" },
    { id: "e", packKey: "essentiel-raconter" },
  ];
  assert.deepEqual(titres(L.groupByChapters(items, programme3eFr)), [
    "[chapter] Se raconter",
    "e",
    "[sub] Le pacte autobiographique",
    "pa",
    "[chapter] Visions poétiques",
    "p",
  ]);
});

test("Chapitres : la boîte d'un enseignant rangée par darwin va dans son chapitre, les autres dans « Autres chapitres »", () => {
  const items = [
    { id: "prof-sans", chapterRef: "" },
    { id: "prof", chapterRef: "3ème|français|visions POÉTIQUES " },
    { id: "p", packKey: "poesie" },
  ];
  assert.deepEqual(titres(L.groupByChapters(items, programme3eFr)), [
    "[chapter] Visions poétiques",
    "p",
    "prof",
    "[chapter] Autres chapitres",
    "prof-sans",
  ]);
});

test("Chapitres : sans aucune boîte rangée, liste simple sans titre", () => {
  const items = [{ id: "a" }, { id: "b" }];
  assert.deepEqual(titres(L.groupByChapters(items, programme3eFr)), ["a", "b"]);
});

test("Chapitres : plusieurs classes affichées → la classe précède le titre du chapitre", () => {
  const deux = [...programme3eFr, { key: "4ème|français", niveau: "4e", chapitres: [{ t: "Le récit", b: ["recit"] }] }];
  const items = [{ id: "r", packKey: "recit" }, { id: "p", packKey: "poesie" }];
  assert.deepEqual(titres(L.groupByChapters(items, deux)), ["[chapter] 3e · Visions poétiques", "p", "[chapter] 4e · Le récit", "r"]);
});

// v352 : repère de l'administrateur dans la Librairie.
test("boîte à jour : boîte toute prête dont la clé est dans la liste des boîtes au format actuel", () => {
  const now = Date.parse("2026-12-29T12:00:00Z");
  const col = { source_subject_id: "pack-r49-x", updated_at: "2026-11-01T00:00:00Z" };
  assert.deepEqual(L.boxFreshness(col, new Set(["r49-x"]), now).upToDate, true);
  assert.equal(L.boxFreshness(col, ["autre"], now).upToDate, false);
  assert.equal(L.boxFreshness({ source_subject_id: "s-prof" }, ["s-prof"], now).upToDate, false);
});
test("boîte mise à jour récemment : publiée ou modifiée depuis moins de 3 jours", () => {
  const now = Date.parse("2026-12-29T12:00:00Z");
  assert.equal(L.boxFreshness({ updated_at: "2026-12-27T13:00:00Z" }, [], now).recent, true);
  assert.equal(L.boxFreshness({ updated_at: "2026-12-26T11:00:00Z" }, [], now).recent, false);
  assert.equal(L.boxFreshness({ shared_at: "2026-12-29T08:00:00Z" }, [], now).recent, true);
  assert.equal(L.boxFreshness({}, [], now).recent, false);
});
test("filtre de l'administrateur : toutes, à jour ou mises à jour récemment", () => {
  const f = { upToDate: true, recent: false };
  assert.equal(L.matchesFreshnessFilter(f, ""), true);
  assert.equal(L.matchesFreshnessFilter(f, "ajour"), true);
  assert.equal(L.matchesFreshnessFilter(f, "recent"), false);
});
test("dernière importation : boîtes toutes prêtes modifiées ensemble à la date la plus récente", () => {
  const cols = [
    { id: 1, source_subject_id: "pack-a", updated_at: "2026-12-29T10:00:00Z" },
    { id: 2, source_subject_id: "pack-b", updated_at: "2026-12-29T09:52:00Z" },
    { id: 3, source_subject_id: "pack-c", updated_at: "2026-12-29T09:45:00Z" },
    { id: 4, source_subject_id: "pack-d", updated_at: "2026-12-28T18:00:00Z" },
    { id: 5, source_subject_id: "s-prof", updated_at: "2026-12-29T11:00:00Z" },
  ];
  assert.deepEqual([...L.lastImportIds(cols)].sort(), [1, 2, 3]);
  assert.equal(L.matchesFreshnessFilter({ lastImport: true }, "last"), true);
  assert.equal(L.matchesFreshnessFilter({ lastImport: false, recent: true }, "last"), false);
});
