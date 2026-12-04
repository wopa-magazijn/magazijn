// WISE service worker: maakt installeren als app mogelijk en toont meldingen (Web Push).
// Pagina's komen altijd vers van het net; zonder verbinding de laatst bewaarde versie (offline bestellen).
// Meldingen: de push zelf is leeg (geen inhoud onderweg). Bij een push haalt dit toestel de melding op
// met zijn eigen geheime toestelsleutel (bewaard in IndexedDB op dit toestel, nooit in de repo).
const SB_URL = 'https://huixfplyxwxwwluxjsdu.supabase.co';
const SB_KEY = 'sb_publishable_Mjad2893nbrxQ-4mn_UcTw_0ZGILPxC'; // publieke sleutel (mag in de app)
const BASIS = self.registration.scope;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open('wise-app-1').then(k => Promise.all(['bestellen.html', 'index.html', 'nav.js', 'auth.js', 'manifest.webmanifest', 'icon-192.png', 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'].map(u => k.add(u).catch(() => {})))).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
// 4/12: offline bestellen. Online komt alles vers van het net (zoals altijd); elke geslaagde pagina wordt ook
// bewaard, zodat WISE zonder verbinding toch opent. Databankverkeer (Supabase) wordt nooit bewaard.
const CACHE = 'wise-app-1';
const BEWAAR = u => (u.origin === self.location.origin && !u.pathname.endsWith('/sw.js')) ||
  (u.hostname === 'cdn.jsdelivr.net' && u.pathname.includes('supabase-js')) || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  let u; try { u = new URL(req.url); } catch (x) { return; }
  if (!BEWAAR(u)) return;
  e.respondWith(fetch(req).then(res => {
    if (res && (res.ok || res.type === 'opaque')) { const c = res.clone(); caches.open(CACHE).then(k => k.put(req, c)).catch(() => {}); }
    return res;
  }).catch(() => caches.open(CACHE).then(k => k.match(req, { ignoreSearch: true })).then(r => r || (req.mode === 'navigate'
    ? caches.open(CACHE).then(k => k.match('bestellen.html', { ignoreSearch: true })).then(r2 => r2 || Response.error())
    : Response.error()))));
});

// kleine sleutel-waardeopslag, gedeeld met de pagina (nav.js)
function kv(modus, sleutel, waarde) {
  return new Promise((ok, nok) => {
    const r = indexedDB.open('wise', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onerror = () => nok(r.error);
    r.onsuccess = () => {
      const tx = r.result.transaction('kv', modus === 'lees' ? 'readonly' : 'readwrite'), s = tx.objectStore('kv');
      const q = modus === 'lees' ? s.get(sleutel) : modus === 'weg' ? s.delete(sleutel) : s.put(waarde, sleutel);
      q.onsuccess = () => ok(q.result); q.onerror = () => nok(q.error);
    };
  });
}

async function rpc(naam, args) {
  const r = await fetch(SB_URL + '/rest/v1/rpc/' + naam, {
    method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args)
  });
  if (!r.ok) throw new Error('rpc ' + r.status);
  return r.json();
}

async function toonMelding() {
  let d = null;
  try { const s = await kv('lees', 'pushsleutel'); if (s) d = await rpc('wise_webpush_ophalen', { p_sleutel: s }); } catch (e) { d = null; }
  if (d && d.titel) {
    return self.registration.showNotification(d.titel, {
      body: d.tekst || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'wise-' + d.id, vibrate: [200, 100, 200],
      data: { url: BASIS + (d.pagina || 'index.html') }
    });
  }
  // niets op te halen (of geen netwerk): toch iets tonen, anders toont de gsm zelf een vage melding
  return self.registration.showNotification('WISE', { body: 'Er is iets nieuws. Tik om WISE te openen.', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'wise-algemeen', data: { url: BASIS + 'index.html' } });
}
self.addEventListener('push', e => e.waitUntil(toonMelding()));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || BASIS;
  e.waitUntil((async () => {
    const lijst = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of lijst) {
      if (c.url.split('#')[0].split('?')[0] === url) { try { return await c.focus(); } catch (er) {} }
    }
    for (const c of lijst) {
      if (c.url.startsWith(BASIS) && 'navigate' in c) { try { await c.navigate(url); return await c.focus(); } catch (er) {} }
    }
    return self.clients.openWindow(url);
  })());
});

// de pushdienst gaf dit toestel een nieuw adres: zelf doorgeven (zonder login, met het toestelsleutel)
self.addEventListener('pushsubscriptionchange', e => {
  e.waitUntil((async () => {
    const s = await kv('lees', 'pushsleutel'); if (!s) return;
    let sub = e.newSubscription;
    if (!sub) { const k = await kv('lees', 'vapid'); if (!k) return; sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); }
    await rpc('wise_webpush_vervang', { p_sleutel: s, p_endpoint: sub.endpoint });
  })());
});
