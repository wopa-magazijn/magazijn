// Eenvoudige service worker: maakt installeren als app mogelijk. Alles komt altijd vers van het net.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
