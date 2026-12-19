/* Tests de la liste des chaînes YouTube de Darwin Admin
   (admin/youtube-channels.js ; docs/SPECIFICATION.md, Darwin Admin →
   Librairie → Chaînes YouTube, v310). */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const L = require(path.join(__dirname, "..", "js", "learn-links.js"));
const Y = require(path.join(__dirname, "..", "admin", "youtube-channels.js"));

const collections = [
  {
    id: "b1",
    name: "Les fonctions",
    link: "https://www.youtube.com/watch?v=AAAAAAAAAAA",
    cards: [
      { question: "Q1", link: "https://www.youtube.com/watch?v=AAAAAAAAAAA&t=10&end=40" },
      { question: "Q2", link: "https://fr.wikipedia.org/wiki/Fonction" },
      { question: "Q3", link: "https://youtu.be/BBBBBBBBBBB" },
      null,
    ],
  },
  { id: "b2", name: "Les vecteurs", link: "", cards: [{ question: "Q4", link: "https://www.youtube.com/watch?v=CCCCCCCCCCC" }] },
];

test("Les vidéos YouTube des boîtes et des fiches sont relevées, pas les autres liens", () => {
  const uses = Y.collectVideoUses(collections, L.info);
  assert.deepEqual(Object.keys(uses).sort(), ["AAAAAAAAAAA", "BBBBBBBBBBB", "CCCCCCCCCCC"]);
  assert.equal(uses.AAAAAAAAAAA.length, 2);
  assert.equal(uses.AAAAAAAAAAA[0].card, 0, "lien de la boîte");
  assert.equal(uses.AAAAAAAAAAA[1].card, 1);
  assert.equal(uses.AAAAAAAAAAA[1].start, 10);
  assert.equal(uses.AAAAAAAAAAA[1].end, 40);
});

test("Seules les vidéos absentes de la mémoire sont redemandées à YouTube", () => {
  const uses = Y.collectVideoUses(collections, L.info);
  assert.deepEqual(Y.missingVideoIds(uses, { AAAAAAAAAAA: { status: 200 } }).sort(), ["BBBBBBBBBBB", "CCCCCCCCCCC"]);
});

test("Les vidéos sont regroupées par chaîne, avec l'avis et le commentaire de la chaîne", () => {
  const uses = Y.collectVideoUses(collections, L.info);
  const videos = {
    AAAAAAAAAAA: { channel_url: "https://www.youtube.com/@un", channel_name: "Un", title: "Variations", status: 200 },
    BBBBBBBBBBB: { channel_url: "https://www.youtube.com/@deux", channel_name: "Deux", title: "Images", status: 200 },
    CCCCCCCCCCC: { channel_url: "https://www.youtube.com/@un", channel_name: "Un", title: "Vecteurs", status: 200 },
  };
  const channels = { "https://www.youtube.com/@deux": { channel_name: "Deux", verdict: "bannie", comment: "rediffusions" } };
  const g = Y.groupByChannel(uses, videos, channels);
  assert.deepEqual(g.map((x) => x.name), ["Un", "Deux"], "la plus utilisée d'abord");
  assert.equal(g[0].verdict, "a_verifier", "chaîne nouvelle : à vérifier");
  assert.equal(g[0].useCount, 3);
  assert.equal(g[0].boxCount, 2);
  assert.equal(g[0].videos[0].id, "AAAAAAAAAAA", "vidéo la plus utilisée d'abord");
  assert.equal(g[1].verdict, "bannie");
  assert.equal(g[1].comment, "rediffusions");
});

test("Les vidéos sans chaîne connue sont regroupées à la fin", () => {
  const uses = Y.collectVideoUses(collections, L.info);
  const videos = { AAAAAAAAAAA: { channel_url: "https://www.youtube.com/@un", channel_name: "Un", status: 200 }, BBBBBBBBBBB: { status: 404 } };
  const g = Y.groupByChannel(uses, videos, {});
  assert.equal(g[g.length - 1].url, "");
  assert.deepEqual(g[g.length - 1].videos.map((v) => v.id).sort(), ["BBBBBBBBBBB", "CCCCCCCCCCC"]);
});
