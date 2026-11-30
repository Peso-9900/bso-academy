const V = 'cb-v6';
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
self.addEventListener('push', (e) => { let d = {}; try { d = e.data.json(); } catch { /* text */ } e.waitUntil(self.registration.showNotification(d.title || 'Code Boy', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'ar', data: { tab: d.tab || 'home' } })); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((l) => { const u = new URL('./#/student', self.registration.scope).href; for (const c of l) { if ('focus' in c) { c.navigate && c.navigate(u).catch(() => {}); return c.focus(); } } return clients.openWindow(u); })); });
