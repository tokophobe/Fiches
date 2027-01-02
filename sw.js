const CACHE_NAME = "fiches-cache-v383";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./css/defi.css",
  "./js/config.js",
  "./js/error-report.js",
  "./js/user-scope.js",
  "./js/sm2.js",
  "./js/revision-algo.js",
  "./js/profile-rules.js",
  "./js/library-rules.js",
  "./js/card-forms.js",
  "./js/daily-score.js",
  "./js/org-tree.js",
  "./js/publication-rules.js",
  "./js/db.js",
  "./js/sync.js",
  "./js/taxonomy.js",
  "./js/settings-model.js",
  "./js/defi-questions.js",
  "./js/defi.js",
  "./data/taxonomie.xlsx",
  "./data/chapitres.json",
  "./js/learn-links.js",
  "./js/sounds.js",
  "./js/memo-effect.js",
  "./js/vector-arrows.js",
  "./js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/logo.png",
  "./icons/logo-enseignant.png",
  "./icons/darwin-logo.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    // v255 : chaque fichier est relu EN LIGNE (cache: "reload"), jamais
    // depuis le cache du navigateur. Sans cela, un iPhone pouvait ranger
    // d'anciens fichiers sous le nom de la nouvelle version : il se
    // croyait à jour (plus aucune mise à jour trouvée) en gardant
    // l'ancienne appli.
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS.map((u) => new Request(u, { cache: "reload" }))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
  );
  self.clients.claim();
});

// Stratégie : cache d'abord pour les fichiers du cœur de l'appli,
// réseau avec repli sur le cache pour le reste .
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isCoreAsset = url.origin === self.location.origin;
  // Round 50 : l'appli d'administration (admin/) n'est jamais servie depuis
  // le cache de l'appli Fiches — toujours la version en ligne.
  if (isCoreAsset && url.pathname.includes("/admin/")) return;
  // v288 : le site vitrine (site/) non plus — sa page « Le programme » est
  // régénérée à chaque lot de boîtes, sans nouvelle version de l'appli.
  if (isCoreAsset && url.pathname.includes("/site/")) return;
  // Vrai uniquement pour une navigation de page (l'utilisateur charge/recharge
  // l'appli elle-même) — jamais pour un script, une feuille de style ou une
  // police. Sert à limiter le repli "hors-ligne -> sers index.html" au SEUL
  // cas où ça a du sens.
  const isNavigation = request.mode === "navigate" || request.destination === "document";

  // Round 23 : la taxonomie Excel doit pouvoir être remplacée sur le site
  // SANS nouvelle version de l'appli — réseau d'abord (copie fraîche mise
  // en cache), cache seulement hors-ligne.
  // Round 29 : js/config.js (serveur intégré) se modifie aussi sur le site
  // sans nouvelle version — même traitement que la taxonomie.
  // Round 59 : idem pour les boîtes toutes prêtes (packs/*.json) — sinon
  // Darwin Admin, dont la page est aussi sous le contrôle de ce service
  // worker, lisait une ancienne copie du fichier et ne voyait aucune
  // modification à publier.
  // v293 : idem pour data/chapitres.json (chapitres de la Librairie),
  // réécrit à chaque lot de boîtes.
  const fromAdmin = (request.referrer || "").includes("/admin/");
  if (isCoreAsset && (fromAdmin || url.pathname.includes("/packs/") || url.pathname.endsWith("/data/taxonomie.xlsx") || url.pathname.endsWith("/data/chapitres.json") || url.pathname.endsWith("/js/config.js"))) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            return response;
          }
          // v381 : une réponse en erreur (ex. page de connexion Netlify,
          // code 401, quand l'accès à la copie de test a expiré) n'est pas
          // le fichier attendu : on garde la copie en cache si on en a une
          // (sinon js/config.js devenait du HTML et l'appli demandait
          // l'adresse du serveur).
          return caches.match(request, { ignoreSearch: true }).then((c) => c || response);
        })
        .catch(() => caches.match(request, { ignoreSearch: true }).then((c) => c || Response.error()))
    );
    return;
  }

  if (isCoreAsset) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request)
            .then((response) => {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
              return response;
            })
            .catch(() => {
              // BUG corrigé ici : auparavant, un script/style/police qui ne
              // se chargeait pas (accroc réseau ponctuel, fréquent en
              // 4G/5G) se voyait renvoyer le contenu HTML de index.html à
              // la place — un <script> qui reçoit du HTML plante aussitôt
              // au parsing, avec un message générique ("Script error.",
              // sans aucun détail sous Safari) qui ne donnait aucun indice
              // sur la vraie cause. Seule une VRAIE navigation de page peut
              // légitimement se rabattre sur index.html hors-ligne ; pour
              // tout le reste, on laisse l'échec réseau remonter tel quel.
              if (isNavigation) return caches.match("./index.html");
              return Response.error();
            })
      )
    );
  } else {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          return response;
        })
        .catch(() => caches.match(request))
    );
  }
});
