const V = 'cb-v7';
const SHELL = ['./', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V && k !== 'cb-cdn').map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('supabase.co') || u.hostname === 'ce.judge0.com') return; // live data: never cache
  if (u.hostname === 'cdn.jsdelivr.net') { // pyodide runtime: cache so Python works offline
    e.respondWith(caches.open('cb-cdn').then(async (c) => { const hit = await c.match(r); if (hit) return hit; const res = await fetch(r); if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; })); return;
  }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html')) { // pages: network first
    e.respondWith(fetch(r).then((res) => { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); return res; }).catch(() => caches.match(r).then((m) => m || caches.match('./')))); return;
  }
  e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});
const IMG = { quiz: 'push-quiz.jpg', task: 'push-task.jpg', video: 'push-video.jpg', note: 'push-note.jpg', news: 'push-news.jpg' };
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data.json(); } catch { /* text */ }
  const kind = d.kind || 'news';
  e.waitUntil(self.registration.showNotification(d.title || 'Code Boy', {
    body: d.body || '', icon: 'icon-192.png', badge: 'badge-96.png', image: IMG[kind] || IMG.news,
    dir: 'rtl', lang: 'ar', vibrate: [120, 60, 120, 60, 240], tag: d.tag || ('cb-' + kind), renotify: true, timestamp: Date.now(),
    data: { tab: d.tab || 'home' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close(); const tab = (e.notification.data && e.notification.data.tab) || 'home';
  const u = new URL('./#/student?t=' + tab, self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (l) => {
    for (const c of l) { if (c.url.startsWith(self.registration.scope)) { c.postMessage({ cbGoto: tab }); return c.focus(); } }
    return clients.openWindow(u);
  }));
});
