/* ============================================================
   Darwin Admin — v310 : chaînes YouTube utilisées dans la Librairie.

   Logique sans écran ni réseau (testée dans
   tests/youtube-channels.test.js) : relever les vidéos des boîtes
   publiées, puis les regrouper par chaîne. Les chaînes et titres viennent
   de YouTube (adresse « oEmbed ») et sont gardés dans la table
   youtube_videos ; l'avis de l'administrateur sur chaque chaîne est dans
   youtube_channels (supabase/v310_chaines_youtube_migration.sql).

   window.YoutubeChannels (Darwin Admin) ou module.exports (tests).
   ============================================================ */
(function () {
  "use strict";

  /** Avis possibles sur une chaîne, dans l'ordre d'affichage. */
  var VERDICTS = [
    { key: "a_verifier", label: "À vérifier" },
    { key: "ok", label: "Utilisable" },
    { key: "a_remplacer", label: "À remplacer" },
    { key: "bannie", label: "Bannie" },
  ];

  /** Toutes les vidéos YouTube des collections publiées.
   *  collections : [{ id, name, link, cards: [{ question, link }] }]
   *  linkInfo : LearnLinks.info (donne ytId, start, end).
   *  → { videoId: [{ collectionId, box, card (n° à partir de 1, 0 = lien
   *       de la boîte), question, url, start, end }] } */
  function collectVideoUses(collections, linkInfo) {
    var uses = {};
    function add(raw, base) {
      var i = raw ? linkInfo(raw) : null;
      if (!i || i.kind !== "video" || i.provider !== "YouTube" || !i.ytId) return;
      (uses[i.ytId] = uses[i.ytId] || []).push(
        Object.assign({}, base, { url: i.url, start: i.start || 0, end: i.end || 0 })
      );
    }
    (collections || []).forEach(function (col) {
      var base = { collectionId: col.id, box: col.name || "" };
      add(col.link, Object.assign({ card: 0, question: "" }, base));
      (Array.isArray(col.cards) ? col.cards : []).forEach(function (c, n) {
        if (c) add(c.link, Object.assign({ card: n + 1, question: String(c.question || "") }, base));
      });
    });
    return uses;
  }

  /** Vidéos pas encore interrogées (absentes de la mémoire). */
  function missingVideoIds(uses, videos) {
    return Object.keys(uses).filter(function (id) {
      return !videos[id];
    });
  }

  /** Regroupe les vidéos par chaîne.
   *  videos : { videoId: { channel_url, channel_name, title, status } }
   *  channels : { channel_url: { channel_name, verdict, comment } }
   *  → [{ url, name, verdict, comment, videos: [{ id, title, status,
   *       uses }], useCount, boxCount }], de la plus utilisée à la moins
   *  utilisée ; les vidéos sans chaîne connue (supprimées, privées…) sont
   *  regroupées sous url "". */
  function groupByChannel(uses, videos, channels) {
    var groups = {};
    Object.keys(uses).forEach(function (id) {
      var v = videos[id] || {};
      var url = v.channel_url || "";
      var g = groups[url];
      if (!g) {
        var ch = channels[url] || {};
        g = groups[url] = {
          url: url,
          name: url ? ch.channel_name || v.channel_name || url : "Vidéos indisponibles ou pas encore vérifiées",
          verdict: url ? ch.verdict || "a_verifier" : "",
          comment: url ? ch.comment || "" : "",
          videos: [],
          useCount: 0,
          boxCount: 0,
          _boxes: {},
        };
      }
      g.videos.push({ id: id, title: v.title || "", status: v.status == null ? null : v.status, uses: uses[id] });
      g.useCount += uses[id].length;
      uses[id].forEach(function (u) {
        g._boxes[u.collectionId] = true;
      });
    });
    return Object.keys(groups)
      .map(function (k) {
        var g = groups[k];
        g.boxCount = Object.keys(g._boxes).length;
        delete g._boxes;
        g.videos.sort(function (a, b) {
          return b.uses.length - a.uses.length || a.title.localeCompare(b.title, "fr");
        });
        return g;
      })
      .sort(function (a, b) {
        if (!a.url !== !b.url) return a.url ? -1 : 1;
        return b.useCount - a.useCount || a.name.localeCompare(b.name, "fr");
      });
  }

  var api = { VERDICTS: VERDICTS, collectVideoUses: collectVideoUses, missingVideoIds: missingVideoIds, groupByChannel: groupByChannel };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.YoutubeChannels = api;
})();
