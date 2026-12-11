// Service worker: guarda o app no celular para funcionar sem internet.
// Ao publicar uma versão nova, aumente o número abaixo.
const VERSAO = 'tkd-v12';
const ARQUIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './js/store.js',
  './js/planejador.js',
  './js/classificador.js',
  './js/datas.js',
  './js/ui.js',
  './js/timer.js',
  './js/atualizacao.js',
  './js/perguntas.js',
  './js/recados.js',
  './js/planob.js',
  './js/duplas.js',
  './js/diario.js',
  './js/embusen.js',
  './js/semana.js',
  './js/boneco.js',
  './js/relatorio.js',
  './js/data/tecnicas.js',
  './js/data/curriculo.js',
  './js/data/aulas.js',
  './js/data/poomse.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' busca da rede de verdade: evita misturar arquivo novo com arquivo velho guardado pelo navegador
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Usa o que está guardado e, se tiver internet, atualiza por trás
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(VERSAO).then(async (cache) => {
      const guardado = await cache.match(req, { ignoreSearch: true });
      const daRede = fetch(req)
        .then((resp) => {
          if (resp.ok) cache.put(req, resp.clone());
          return resp;
        })
        .catch(() => guardado);
      return guardado || daRede;
    })
  );
});
