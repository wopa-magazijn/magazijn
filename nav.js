// Vaste menubalk bovenaan elke pagina (ook in de app-weergave zonder terugknop van de browser)
(function () {
  let k = '';
  try { k = new URLSearchParams(location.search).get('k') || localStorage.getItem('wopa_k') || ''; } catch (e) {}
  const q = k ? '?k=' + encodeURIComponent(k) : '';
  const hier = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const items = [['index.html', '🔎', 'Zoeken'], ['uitgifte.html', '🧾', 'Uitgifte'], ['telling.html', '🔢', 'Telling'], ['ronde.html', '📸', 'Fotoronde'], ['scanronde.html', '▥', 'Scanronde'], ['koppelen.html', '🔗', 'Koppelen'], ['teboeken.html', '📋', 'Te boeken'], ['documenten.html', '📄', 'Documenten'], ['werklijst.html', '✅', 'Werklijst'], ['beheer.html', '👥', 'Beheer']];
  const st = document.createElement('style');
  st.textContent = '#swnav{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:4px;padding:6px 8px;background:#2a347c;color:#fff;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swnav b{font-size:15px;letter-spacing:.5px;margin-right:auto;padding-left:4px}#swnav b span{color:#93c03f}' +
    '#swnav a{display:flex;flex-direction:column;align-items:center;min-width:58px;padding:4px 6px;border-radius:10px;color:#fff;text-decoration:none;font-size:11px;font-weight:700;line-height:1.1}' +
    '#swnav a i{font-style:normal;font-size:20px;line-height:1.2}#swnav a.hier{background:rgba(147,192,63,.28)}' +
    '@media(max-width:620px){#swnav{flex-wrap:wrap;gap:2px;padding:4px}#swnav b{display:none}#swnav a{min-width:0;flex:1 0 15%;padding:3px 2px;font-size:10px}#swnav a i{font-size:18px}}@media print{#swnav{display:none!important}}';
  document.head.appendChild(st);
  const n = document.createElement('nav'); n.id = 'swnav'; n.setAttribute('aria-label', 'Menu');
  n.innerHTML = '<b><img src="icon-192.png" alt="" style="width:24px;height:24px;vertical-align:-6px;border-radius:6px;margin-right:6px">WISE <span>by WOPA</span></b>' + items.map(([f, i, t]) => '<a href="' + f + q + '"' + ((hier === f || (hier === '' && f === 'index.html')) ? ' class="hier" aria-current="page"' : '') + '><i>' + i + '</i>' + t + '</a>').join('');
  n.insertAdjacentHTML('beforeend', '<a href="#" id="swapp"><i>📲</i>App</a>');
  document.body.insertBefore(n, document.body.firstChild);

  // --- app op het startscherm zetten ---
  if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js'); } catch (e) {} }
  if (!document.querySelector('link[rel=manifest]')) { const m = document.createElement('link'); m.rel = 'manifest'; m.href = 'manifest.webmanifest'; document.head.appendChild(m); }
  let prompt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; });
  const isApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const gsm = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
  const link = location.origin + location.pathname.replace(/[^/]*$/, '') + 'index.html' + q;
  const st2 = document.createElement('style');
  st2.textContent = '#swpan{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:16px;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swpan>div{background:#fff;color:#14181f;border-radius:16px;max-width:420px;width:100%;padding:18px;font-size:16px;line-height:1.5}#swpan h2{margin:0 0 8px;font-size:21px;color:#2a347c}' +
    '#swpan button{min-height:48px;border:0;border-radius:12px;padding:0 16px;font:inherit;font-weight:700;cursor:pointer}#swpan .h{background:#2a347c;color:#fff;width:100%;margin:8px 0}#swpan .s{background:#eef0f4;color:#14181f;width:100%;margin-top:8px}' +
    '#swpan ol{padding-left:22px;margin:6px 0}#swqr{display:flex;justify-content:center;margin:8px 0}#swqr svg{width:240px;height:240px}';
  document.head.appendChild(st2);
  const pan = document.createElement('div'); pan.id = 'swpan'; pan.innerHTML = '<div role="dialog" aria-label="App installeren"></div>'; document.body.appendChild(pan);
  const box = pan.firstChild;
  function qr() {
    const doe = () => { try { const c = qrcode(0, 'M'); c.addData(link); c.make(); document.getElementById('swqr').innerHTML = c.createSvgTag({ cellSize: 6, margin: 2 }); } catch (e) { document.getElementById('swqr').textContent = 'QR-code maken lukte niet.'; } };
    if (window.qrcode) return doe();
    const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; sc.onload = doe; document.head.appendChild(sc);
  }
  function toon() {
    let h = '<h2>📲 WISE als app</h2>';
    if (!k) h += '<p style="color:#7a2e05;font-weight:600">Deze browser heeft de toegangscode nog niet. Open eerst de link met de code (of scan de QR-code vanaf een toestel dat al werkt).</p>';
    if (isApp) h += '<p>Je gebruikt WISE al als app op dit toestel. 👍</p>';
    else if (gsm && prompt) h += '<p>Tik op de knop en bevestig. Daarna staat WISE als icoon op je startscherm.</p><button class="h" id="swinst">App installeren</button>';
    else if (ios) h += '<p>Op een iPhone gaat het zo (in <b>Safari</b>):</p><ol><li>Tik onderaan op <b>Deel</b> (vierkantje met pijl omhoog).</li><li>Kies <b>Zet op beginscherm</b>.</li><li>Tik op <b>Voeg toe</b>.</li></ol>';
    else if (gsm) h += '<p>Op Android (in <b>Chrome</b>):</p><ol><li>Tik rechtsboven op de <b>drie puntjes ⋮</b>.</li><li>Kies <b>App installeren</b> of <b>Toevoegen aan startscherm</b>.</li><li>Bevestig.</li></ol>';
    if (!gsm || k) h += '<p style="margin-bottom:0">' + (gsm ? 'Andere gsm erbij zetten? Laat die deze code scannen:' : 'Scan deze code met de camera van je gsm. De app opent meteen met toegang, daarna tik je daar op 📲 App.') + '</p><div id="swqr"></div>';
    h += '<button class="s" id="swdicht">Sluiten</button>';
    box.innerHTML = h; pan.style.display = 'flex';
    if (document.getElementById('swqr') && k) qr();
  }
  pan.addEventListener('click', async e => {
    if (e.target === pan || e.target.id === 'swdicht') { pan.style.display = 'none'; return; }
    if (e.target.id === 'swinst' && prompt) { prompt.prompt(); try { await prompt.userChoice; } catch (er) {} prompt = null; pan.style.display = 'none'; }
  });
  document.getElementById('swapp').addEventListener('click', e => { e.preventDefault(); toon(); });
})();

// 1/12: Walter heet nu 'Walter Opsteegh' (zelfde naam als in Beheer)
try { if (localStorage.getItem('wopa_who') === 'Walter') { localStorage.setItem('wopa_who', 'Walter Opsteegh'); const w = document.getElementById('who'); if (w) w.value = 'Walter Opsteegh'; } } catch (e) {}

// 1/12: ontgrendelcode vragen (verborgen invoer). Gebruikt bij "geboekt in Exact" terugzetten.
window.wiseVraagCode = function (titel, uitleg) {
  return new Promise(ok => {
    // Eigen, afgeschermde stijl: de pagina's hebben algemene regels voor form/input/button die hier niet mogen doorwerken.
    if (!document.getElementById('swcode-stijl')) {
      const st = document.createElement('style'); st.id = 'swcode-stijl';
      st.textContent = '.swcode{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}' +
        '.swcode *{box-sizing:border-box}' +
        '.swcode form{background:#fff!important;color:#14181f!important;border-radius:16px;padding:18px!important;margin:0!important;width:100%!important;max-width:360px!important;display:flex!important;flex-direction:column!important;gap:10px!important;grid-template-columns:none!important;font:16px/1.4 system-ui,sans-serif}' +
        '.swcode b{font-size:18px!important}.swcode p{margin:0!important;color:#5b6472!important;font-size:14px!important;text-align:left!important}' +
        '.swcode input{display:block!important;width:100%!important;height:auto!important;min-height:46px!important;font-size:18px!important;font-weight:400!important;text-align:left!important;padding:10px 12px!important;border:2px solid #14181f!important;border-radius:10px!important;background:#fff!important;color:#14181f!important}' +
        '.swcode .k{display:flex!important;gap:8px!important}' +
        '.swcode button{flex:1!important;width:auto!important;height:auto!important;min-height:46px!important;padding:0 12px!important;border-radius:10px!important;font-size:16px!important;font-weight:700!important;cursor:pointer}' +
        '.swcode button[type=submit]{border:0!important;background:#14181f!important;color:#fff!important}.swcode button[type=button]{border:1px solid #ccc!important;background:#fff!important;color:#14181f!important}';
      document.head.appendChild(st);
    }
    const d = document.createElement('div'); d.className = 'swcode';
    d.innerHTML = '<form><b>🔒 ' + titel + '</b>' + (uitleg ? '<p>' + uitleg + '</p>' : '') + '<input type="password" autocomplete="off" inputmode="text"><div class="k"><button type="submit">OK</button><button type="button">Annuleren</button></div></form>';
    document.body.appendChild(d);
    const f = d.querySelector('form'), i = d.querySelector('input');
    const klaar = v => { d.remove(); ok(v); };
    f.addEventListener('submit', e => { e.preventDefault(); klaar(i.value); });
    d.querySelector('button[type=button]').addEventListener('click', () => klaar(''));
    setTimeout(() => i.focus(), 50);
  });
};

// 1/12: slimmer scannen. Kiest de code die het dichtst bij het midden van het beeld zit (werkt rechtop én liggend),
// geeft voorrang aan winkelbarcodes (EAN/UPC) en negeert korte lot-, datum- en interne codes op dozen.
window.wiseKiesCode = function (r, v, geldig, st) {
  const RETAIL = /^(ean_13|ean_8|upc_a|upc_e)$/;
  const lijst = (r || []).map(x => ({ c: String(x.rawValue || '').trim(), f: x.format || '', b: x.boundingBox || null }))
    .filter(x => x.c && geldig(x.c, x.f))
    .filter(x => RETAIL.test(x.f) || (x.f === 'itf' ? /^[0-9]{14}$/.test(x.c) : x.c.length >= 6));
  if (!lijst.length) { st.vorige = ''; st.aantal = 0; return { msg: 'Zet de barcode in het vak – rechtop of liggend, allebei goed' }; }
  const winkel = lijst.filter(x => RETAIL.test(x.f));
  const kand = winkel.length ? winkel : lijst;
  const W = v.videoWidth || 1, H = v.videoHeight || 1;
  const afst = x => { if (!x.b) return 0.5; const cx = (x.b.x + x.b.width / 2) / W - 0.5, cy = (x.b.y + x.b.height / 2) / H - 0.5; return Math.hypot(cx, cy); };
  kand.sort((a, b) => afst(a) - afst(b));
  const best = kand[0];
  if (afst(best) > 0.32) { st.vorige = ''; st.aantal = 0; return { msg: 'Barcode gezien – schuif hem naar het midden van het vak' }; }
  const nodig = RETAIL.test(best.f) ? 3 : 5;
  if (best.c === st.vorige) st.aantal = (st.aantal || 0) + 1; else { st.vorige = best.c; st.aantal = 1; }
  const meer = kand.length > 1 ? ' (' + kand.length + ' codes in beeld, ik neem die in het midden)' : '';
  if (st.aantal >= nodig) return { code: best.c, msg: 'Gelezen: ' + best.c };
  return { msg: 'Gelezen: ' + best.c + ' – even stil houden…' + meer };
};

// 1/12: op elke pagina is "wie" altijd de aangemelde gebruiker (niet meer te kiezen).
(function () {
  const w = document.getElementById('who'); if (!w || !window.WISE) return;
  const zet = ik => { if (ik && ik.naam && w.value !== ik.naam) { w.value = ik.naam; try { localStorage.setItem('wopa_who', ik.naam); } catch (e) {} w.dispatchEvent(new Event('change')); } };
  document.addEventListener('swift-ik', e => zet(e.detail));
  window.WISE.klaar().then(zet).catch(() => {});
})();

// 1/12: gedeelde barcodescanner (zelfde werking als in Uitgifte). Geeft de gelezen code terug, of '' bij annuleren.
window.wiseScan = function () {
  return new Promise(async klaar => {
    const melding = t => { if (window.toast) window.toast(t); else alert(t); };
    if (!('BarcodeDetector' in window)) { melding('Scannen werkt niet op dit toestel. Gebruik 📷 om een foto van het etiket te nemen.'); return klaar(''); }
    let det;
    try { const ok = await BarcodeDetector.getSupportedFormats(); det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'itf', 'qr_code', 'data_matrix'].filter(f => ok.includes(f)) }); }
    catch (e) { melding('Scannen werkt niet op dit toestel.'); return klaar(''); }
    let stroom;
    try { stroom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 }, advanced: [{ focusMode: 'continuous' }] }, audio: false }); }
    catch (e) { melding('Geen toegang tot de camera. Sta de camera toe voor deze site.'); return klaar(''); }
    if (!document.getElementById('swscan-stijl')) {
      const st = document.createElement('style'); st.id = 'swscan-stijl';
      st.textContent = '.swscan{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:210;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;box-sizing:border-box}' +
        '.swscan .k{position:relative;width:100%;max-width:520px}.swscan video{width:100%;border-radius:14px;background:#000;display:block}' +
        '.swscan .k::after{content:"";position:absolute;left:50%;top:50%;width:62%;aspect-ratio:1;transform:translate(-50%,-50%);border:3px solid #8dc63f;border-radius:14px;box-shadow:0 0 0 9999px rgba(0,0,0,.35)}' +
        '.swscan p{color:#fff!important;margin:0!important;text-align:center;font-size:16px!important}' +
        '.swscan button{min-height:52px!important;border:0!important;border-radius:12px!important;padding:0 24px!important;font-weight:700!important;font-size:17px!important;background:#fff!important;color:#14181f!important;width:auto!important}';
      document.head.appendChild(st);
    }
    const d = document.createElement('div'); d.className = 'swscan';
    d.innerHTML = '<div class="k"><video playsinline muted></video></div><p>Zet de barcode in het vak – rechtop of liggend, allebei goed</p><button type="button">Annuleren</button>';
    document.body.appendChild(d);
    const v = d.querySelector('video'), msg = d.querySelector('p'); let lus = null, weg = false;
    const stop = code => { if (weg) return; weg = true; clearTimeout(lus); stroom.getTracks().forEach(t => t.stop()); d.remove(); klaar(code || ''); };
    d.querySelector('button').onclick = () => stop('');
    v.srcObject = stroom; try { await v.play(); } catch (e) {}
    const geldig = (c, fmt) => {
      if (!/^(ean_13|ean_8|upc_a)$/.test(fmt || '')) return c.length >= 4;
      if (!/^[0-9]{8,14}$/.test(c)) return false;
      const n = c.split('').map(Number), laatste = n.pop();
      return (10 - n.reverse().reduce((t, x, i) => t + x * (i % 2 === 0 ? 3 : 1), 0) % 10) % 10 === laatste;
    };
    const st = {};
    const kijk = async () => {
      if (weg) return;
      try { const k = window.wiseKiesCode(await det.detect(v), v, geldig, st); msg.textContent = k.msg || msg.textContent; if (k.code) { if (navigator.vibrate) navigator.vibrate(80); return stop(k.code); } } catch (e) {}
      lus = setTimeout(kijk, 200);
    };
    kijk();
  });
};
