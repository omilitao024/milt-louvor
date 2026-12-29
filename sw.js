// Faz o app abrir sem internet. Usa a cópia guardada e busca a versão nova por trás; ela aparece na próxima abertura.
const CACHE = 'milt-louvor-2';
const ARQUIVOS = ['./', 'index.html', 'manifest.webmanifest', 'estilos/base.css', 'estilos/telas.css', 'estilos/pecas.css', 'fontes/gabarito.woff2', 'fontes/figtree.woff2',
  ...['icone-180.png', 'icone-192.png', 'logo/icone.svg', 'logo/horizontal-creme.svg', 'logo/horizontal-verde.svg', 'logo/vertical-creme.svg', 'logo/simbolo-creme.svg'].map(f => `marca/${f}`),
  ...['app', 'html', 'guarda', 'progresso', 'pratica', 'confianca', 'dsp', 'sintese', 'som', 'ouvido', 'acordes', 'musicas', 'aulas', 'desenhos',
    ...['comum', 'entrada', 'inicio', 'aprender', 'aula', 'musicas', 'palco', 'praticar', 'progresso', 'ajustes'].map(f => `telas/${f}`),
    ...['base', 'faixa', 'frase', 'nota', 'acorde', 'afinador', 'troca', 'simples', 'treinos'].map(f => `pecas/${f}`)].map(f => `js/${f}.js`)];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(f => new Request(f, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(k => k !== CACHE && k.startsWith('milt-louvor')).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const guardado = await cache.match(e.request, { ignoreSearch: true });
    const daRede = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; });
    if (!guardado) return daRede;
    e.waitUntil(daRede.catch(() => {}));
    return guardado;
  }));
});
