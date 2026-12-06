// Web uygulaması kaldırıldı (Gökhan, 6 Ara 2026). Eski ziyaretçilerin tarayıcısında kalan önbelleği siler ve kendini kaldırır.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate('/');
})()));
