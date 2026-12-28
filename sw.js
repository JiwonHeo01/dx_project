/* 「한 잔의 단서」 서비스 워커 — 태블릿에 설치한 뒤 인터넷이 잠깐 끊겨도 게임 화면이 열리게 한다.
 * 같은 사이트의 파일만 저장한다. AI 피드백(/api)과 Supabase 요청은 저장하지 않고 늘 네트워크로 보낸다.
 * 파일은 "네트워크 먼저, 안 되면 저장본" 방식이라 새 버전을 올리면 바로 반영된다.
 */
const CACHE = 'hanjan-v11';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'images/cafe-bg.svg',
  'js/supabase-config.js', 'js/data.js', 'js/glass3d.js', 'js/drink-svg.js', 'js/mix-svg.js', 'js/icons.js',
  'js/judge.js', 'js/store.js', 'js/ai.js', 'js/app.js',
  'images/icons/icon-192.png', 'images/icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const sameSite = url.origin === self.location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || (!sameSite && !isFont) || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
