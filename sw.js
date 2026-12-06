/* Service worker do app Vídeos: guarda a página para ela abrir mesmo sem internet.
   Com internet, sempre busca a versão nova (assim as atualizações aparecem na hora). */
const CACHE = 'videos-v1';
const PAGE = './';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET' || req.mode !== 'navigate') return; // o resto (API, vídeos, fotos) vai direto para a rede
  e.respondWith((async () => {
    try{
      const r = await fetch(req, { cache: 'no-store' });
      if(r.ok){ const c = await caches.open(CACHE); await c.put(PAGE, r.clone()); }
      return r;
    }catch{
      return (await caches.match(PAGE)) || Response.error();
    }
  })());
});
