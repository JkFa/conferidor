/* Service worker do Conferidor: guarda só os arquivos da própria aplicação, para abrir sem internet.
   Nunca envia dados. A versão muda a cada build, e a nova substitui a antiga. */
const VERSAO = 'conferidor-71e1dafa20f2';
const TELA = 'versão 0fcc13 · 03/12/2026'; // o mesmo selo do rodapé da página que este service worker guarda
const ARQUIVOS = ['./', './index.html', './manifest.json', './icone-192.png', './icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// A página (index.html): com internet, busca a versão mais nova e guarda; sem internet, abre a guardada.
// Os demais arquivos (ícones, manifesto): primeiro os guardados.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(VERSAO).then(c => c.put('./index.html', copia)); }
      return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req)));
});
// "Procurar atualização": a página pergunta qual versão este service worker guarda e compara com a dela.
self.addEventListener('message', e => {
  if (e.data && e.data.tipo === 'versao' && e.ports[0]) e.ports[0].postMessage({ tela: TELA });
});
