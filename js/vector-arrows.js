/* v331 : flèche des vecteurs dessinée par l'appli.
   Les fiches écrivent un vecteur avec la flèche « combinante » U+20D7
   (v⃗, AB⃗), qu'aucune police des téléphones ne sait dessiner (des carrés
   s'affichaient). Ce fichier découpe le texte (règle pure, testée dans
   tests/vector-arrows.test.js) et, dans la page, remplace chaque vecteur
   par <span class="vec">AB</span> : la flèche est dessinée en CSS
   (css/style.css, .vec). Le texte des fiches n'est pas modifié. */
(function (root) {
  "use strict";
  const ARROW = "\u20d7";

  /** Découpe `text` en morceaux : { text } ou { vec } (lettres sous la
   *  flèche). Sous la flèche : deux majuscules ou plus qui se suivent
   *  (AB, OM, ABC), sinon le seul caractère qui précède (v, F, 0, u₁). */
  function segments(text) {
    const s = String(text == null ? "" : text);
    if (s.indexOf(ARROW) < 0) return [{ text: s }];
    const out = [];
    let buf = "";
    const chars = Array.from(s);
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      if (ch !== ARROW) {
        buf += ch;
        continue;
      }
      const prev = Array.from(buf);
      if (!prev.length) continue; // flèche orpheline : on l'ignore
      let take = 1;
      // indice ou exposant collé à la lettre (u₁⃗) : il reste dessous
      while (take < prev.length && /[\u2080-\u209c\u00b2\u00b3\u00b9\u2070-\u207f]/.test(prev[prev.length - take])) take++;
      // suite de majuscules (AB⃗, OM⃗)
      if (/[A-Z]/.test(prev[prev.length - take])) {
        while (take < prev.length && /[A-Z]/.test(prev[prev.length - take - 1])) take++;
      }
      const before = prev.slice(0, prev.length - take).join("");
      const vec = prev.slice(prev.length - take).join("");
      if (before) out.push({ text: before });
      out.push({ vec });
      buf = "";
    }
    if (buf) out.push({ text: buf });
    return out;
  }

  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, OPTION: 1, TITLE: 1 };
  function fixTextNode(node) {
    const parent = node.parentNode;
    if (!parent || SKIP[parent.nodeName] || (parent.isContentEditable)) return;
    if (node.nodeValue.indexOf(ARROW) < 0) return;
    const doc = node.ownerDocument;
    const frag = doc.createDocumentFragment();
    segments(node.nodeValue).forEach((seg) => {
      if (seg.vec != null) {
        const span = doc.createElement("span");
        span.className = "vec";
        span.textContent = seg.vec;
        frag.appendChild(span);
      } else frag.appendChild(doc.createTextNode(seg.text));
    });
    parent.replaceChild(frag, node);
  }
  function fixTree(rootNode) {
    if (!rootNode) return;
    if (rootNode.nodeType === 3) return fixTextNode(rootNode);
    if (rootNode.nodeType !== 1 || SKIP[rootNode.nodeName]) return;
    if ((rootNode.textContent || "").indexOf(ARROW) < 0) return;
    const doc = rootNode.ownerDocument;
    const walker = doc.createTreeWalker(rootNode, 4 /* NodeFilter.SHOW_TEXT */);
    const found = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.indexOf(ARROW) >= 0) found.push(walker.currentNode);
    found.forEach(fixTextNode);
  }
  function watch(doc) {
    if (!doc || !doc.body || typeof MutationObserver === "undefined") return;
    fixTree(doc.body);
    new MutationObserver((list) => {
      list.forEach((m) => {
        if (m.type === "characterData") fixTextNode(m.target);
        else m.addedNodes.forEach(fixTree);
      });
    }).observe(doc.body, { childList: true, subtree: true, characterData: true });
  }

  const api = { ARROW, segments, fixTree, watch };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else {
    root.VectorArrows = api;
    if (root.document) {
      if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", () => watch(root.document));
      else watch(root.document);
    }
  }
})(typeof window !== "undefined" ? window : this);
