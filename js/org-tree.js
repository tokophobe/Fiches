/* ============================================================
   Fiches — Rangement automatique de l'Organisation (v311, spéc. §5.3).

   Les dossiers ne se créent plus à la main : l'appli range chaque boîte
   d'après sa classification, dans un dossier du NIVEAU (CP, CE1… 3ème,
   2nde…) puis un sous-dossier de la MATIÈRE. Règles (demande du
   propriétaire, 21 déc. 2026) :
   - pas de dossier de niveau s'il n'y a qu'un seul niveau (en comptant
     « Autres » comme un niveau à part) ;
   - pas de sous-dossier de matière s'il n'y a qu'une seule matière dans
     le niveau ;
   - les boîtes « autres » (hors école & études) vont dans un seul
     dossier « Autres » (même règle : pas de dossier s'il est seul) ;
   - les boîtes sans classification complète vont dans « À classer »,
     toujours affiché en dossier, en dernier ;
   - un dossier vide ou devenu inutile disparaît (le calcul repart de
     zéro à chaque fois).

   Logique pure, sans écran ni stockage : testée dans
   tests/org-tree.test.js. Le branchement est dans app.js
   (ensureAutoFolders).
   ============================================================ */
(function (root) {
  "use strict";

  const ROOT = "root";
  const AUTRES_ID = "auto-autres";
  const A_CLASSER_ID = "auto-a-classer";
  // Ordre d'affichage (même parent) : niveaux dans l'ordre de la
  // scolarité, puis les matières (par ordre alphabétique), « Autres »,
  // et « À classer » en dernier.
  const ORDER_MATIERE = 5000;
  const ORDER_AUTRES = 10000;
  const ORDER_A_CLASSER = 10001;

  function norm(t) {
    return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }
  function capitalize(t) {
    const s = String(t || "").trim();
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  /** Place d'une boîte d'après sa classification ({categorie, niveau,
   *  matiere…}, chaque champ {id, label}) :
   *  { kind: "school", niveau, matiere } | { kind: "autres" } | { kind: "none" }. */
  function classify(taxonomy) {
    const t = taxonomy && typeof taxonomy === "object" ? taxonomy : {};
    if (t.niveau && t.niveau.id && t.matiere && t.matiere.id) {
      return { kind: "school", niveau: t.niveau, matiere: t.matiere };
    }
    if (t.categorie && norm(t.categorie.label) === "autres") return { kind: "autres" };
    return { kind: "none" };
  }

  /** boxes : [{ id, taxonomy }] ; niveauOrder(niveauId) → rang du niveau
   *  dans la scolarité (plus petit = plus tôt). Renvoie
   *  { folders: [{ id, name, parentId, order }], place: { boxId: folderId } }. */
  function plan(boxes, niveauOrder) {
    const rank = typeof niveauOrder === "function" ? niveauOrder : () => 0;
    const niveaux = new Map(); // id → { niveau, matieres: Map(id → { matiere, boxes: [] }) }
    const autres = [];
    const aClasser = [];
    (boxes || []).forEach((b) => {
      const c = classify(b.taxonomy);
      if (c.kind === "school") {
        if (!niveaux.has(c.niveau.id)) niveaux.set(c.niveau.id, { niveau: c.niveau, matieres: new Map() });
        const n = niveaux.get(c.niveau.id);
        if (!n.matieres.has(c.matiere.id)) n.matieres.set(c.matiere.id, { matiere: c.matiere, boxes: [] });
        n.matieres.get(c.matiere.id).boxes.push(b.id);
      } else if (c.kind === "autres") autres.push(b.id);
      else aClasser.push(b.id);
    });

    const folders = [];
    const place = {};
    const topGroups = niveaux.size + (autres.length ? 1 : 0);
    const withTopFolders = topGroups > 1;

    niveaux.forEach((n, nivId) => {
      let parent = ROOT;
      if (withTopFolders) {
        parent = `auto-n-${nivId}`;
        folders.push({ id: parent, name: n.niveau.label, parentId: ROOT, order: rank(nivId) });
      }
      const withMatiereFolders = n.matieres.size > 1;
      n.matieres.forEach((m, matId) => {
        let dest = parent;
        if (withMatiereFolders) {
          dest = `auto-m-${nivId}-${matId}`;
          folders.push({ id: dest, name: capitalize(m.matiere.label), parentId: parent, order: ORDER_MATIERE });
        }
        m.boxes.forEach((id) => (place[id] = dest));
      });
    });
    if (autres.length) {
      let dest = ROOT;
      if (withTopFolders) {
        dest = AUTRES_ID;
        folders.push({ id: dest, name: "Autres", parentId: ROOT, order: ORDER_AUTRES });
      }
      autres.forEach((id) => (place[id] = dest));
    }
    if (aClasser.length) {
      folders.push({ id: A_CLASSER_ID, name: "À classer", parentId: ROOT, order: ORDER_A_CLASSER });
      aClasser.forEach((id) => (place[id] = A_CLASSER_ID));
    }
    return { folders, place };
  }

  /** Ordre des dossiers d'un même parent : rang (niveaux, puis matières,
   *  « Autres », « À classer »), puis nom. Les dossiers sans rang (classes)
   *  gardent l'ordre alphabétique. */
  function compareFolders(a, b) {
    const oa = typeof a.autoOrder === "number" ? a.autoOrder : ORDER_MATIERE;
    const ob = typeof b.autoOrder === "number" ? b.autoOrder : ORDER_MATIERE;
    if (oa !== ob) return oa - ob;
    return String(a.name || "").localeCompare(String(b.name || ""), "fr");
  }

  const api = { ROOT, AUTRES_ID, A_CLASSER_ID, classify, plan, compareFolders };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OrgTree = api;
})(typeof window !== "undefined" ? window : globalThis);
