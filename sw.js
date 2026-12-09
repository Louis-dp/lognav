// Service worker : l'appli démarre TOUJOURS depuis la tablette (cache), sans attendre le réseau.
// Les mises à jour sont récupérées en arrière-plan et servent au lancement suivant.
const CACHE = 'logifr-v3.1.13';
// abaques du PMV 332M1 (perfos Cougar, moteur Grizzlys) : images consultables en touchant une valeur
const ABAQUES = ['h5','f7','f8','f9','o10','o11','o12','v14','v16','c1','c2','k1','k2','k3','s2','s3','s4','s6','s7','s8a','s8b','s9','s15'];
const FILES = ['./index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png',
  './points.json', './points_info.json', './classeur.json', './feuilles.json', './trajets.json', './types.json', './wmm.json',
  ...ABAQUES.map(k => './abaques/' + k + '.jpg')];
// sans ces fichiers l'appli ne marche pas hors ligne : si l'un manque, la nouvelle version n'est pas installée (l'ancienne reste)
const REQUIRED = ['./index.html', './points.json', './classeur.json', './feuilles.json', './types.json', './wmm.json'];

// Installation d'une nouvelle version : tout est retéléchargé (sans cache HTTP).
// Si un fichier ne peut pas être téléchargé, on reprend celui de la version précédente.
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    for (const f of FILES) {
      let res = null;
      try { const r = await fetch(f, {cache: 'reload'}); if (r.ok) res = r; } catch (err) {}
      if (!res) { const old = await caches.match(f, {ignoreSearch: true}); if (old) res = old; }
      if (res) await c.put(f, res);
      else if (REQUIRED.includes(f)) throw new Error('fichier indispensable introuvable : ' + f);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('logifr-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Vérification en arrière-plan : requête conditionnelle (ETag / date), on ne réécrit le cache que si le fichier a changé.
const checking = new Map();
function revalidate(key) {
  if (checking.has(key)) return checking.get(key);
  const p = (async () => {
    const c = await caches.open(CACHE);
    const old = await c.match(key);
    const h = {};
    if (old) {
      const et = old.headers.get('ETag'), lm = old.headers.get('Last-Modified');
      if (et) h['If-None-Match'] = et; else if (lm) h['If-Modified-Since'] = lm;
    }
    const r = await fetch(key, {cache: 'no-store', headers: h});
    if (r.status === 200) await c.put(key, r.clone());
    return r;
  })().finally(() => setTimeout(() => checking.delete(key), 60000));
  checking.set(key, p);
  return p;
}

self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope);
  let path = url.pathname.startsWith(scope.pathname) ? url.pathname.slice(scope.pathname.length) : null;
  if (path === null) return;
  path = path.replace(/^data\//, '');                       // l'appli essaie aussi data/xxx.json
  if (req.mode === 'navigate' || path === '') path = 'index.html';
  const key = './' + path;
  if (!FILES.includes(key)) return;                         // autre fichier : comportement normal du navigateur

  // « Mettre à jour la base » : réseau obligatoire (pas de repli sur le cache, l'appli sait alors qu'il n'y a pas de réseau)
  if (req.cache === 'reload') {
    e.respondWith(fetch(key, {cache: 'reload'}).then(r => {
      if (r.ok) { const cp = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, cp))); }
      return r;
    }));
    return;
  }

  // Cas normal : réponse immédiate depuis la tablette, vérification en arrière-plan
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => {
    if (hit) { e.waitUntil(revalidate(key).catch(() => {})); return hit; }
    return revalidate(key).then(r => r.status === 200 ? r : fetch(req));   // pas encore en cache : réseau
  }));
});
