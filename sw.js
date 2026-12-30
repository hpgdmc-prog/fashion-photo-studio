// 앱 화면만 저장해 두고, AI 요청과 사진은 절대 저장하지 않아요.
const CACHE = 'pss-1.5.2';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // 외부(AI·글꼴) 요청은 건드리지 않음
  // 새 버전을 먼저 받고, 인터넷이 없을 때만 저장본 사용
  const req = e.request.mode === 'navigate' ? new Request(e.request.url, { cache:'no-cache' }) : e.request; // 화면은 브라우저에 남은 옛 파일 말고 늘 최신으로
  e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
});
