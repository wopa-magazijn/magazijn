// 10/12: persoonlijke keuzes (feestsfeer, moppen, thema, tekstgrootte) worden bij je account bewaard,
// zodat ze niet verdwijnen bij een ander toestel, de app i.p.v. de browser, of als Safari het toestelgeheugen wist.
(function () {
  const K = ['wise_feest', 'wise_mop', 'wise_thema', 'wise_tekst'];
  function sync(ik) {
    if (!ik || !ik.voorkeur || typeof ik.voorkeur !== 'object') return;
    const v = ik.voorkeur; let anders = false;
    try {
      K.forEach(k => { if (typeof v[k] === 'string' && localStorage.getItem(k) !== v[k]) { localStorage.setItem(k, v[k]); anders = true; } });
      if (Array.isArray(v.wise_mopsoorten) && ik.id) localStorage.setItem('wise_mopsoorten_' + ik.id, JSON.stringify(v.wise_mopsoorten));
    } catch (e) {}
    // eerste keer: keuzes die alleen op dit toestel stonden, mee naar het account nemen
    setTimeout(() => { try {
      K.forEach(k => { const l = localStorage.getItem(k); if (v[k] === undefined && l) window.wiseVkZet(k, l); });
      const lm = ik.id && localStorage.getItem('wise_mopsoorten_' + ik.id); if (v.wise_mopsoorten === undefined && lm) window.wiseVkZet('wise_mopsoorten', lm);
    } catch (e) {} }, 2000);
    if (anders && window.wiseIkPas) window.wiseIkPas();
  }
  window.wiseVkZet = (k, v) => { try { if (window.WISE && WISE.rpc && WISE.ik && WISE.ik()) { const ik = WISE.ik(); if (ik.voorkeur) ik.voorkeur[k] = k === 'wise_mopsoorten' ? JSON.parse(v) : v; WISE.rpc('swift_voorkeur_zet', { p_k: k, p_v: v }).catch(() => {}); } } catch (e) {} };
  try { if (window.WISE && WISE.ik && WISE.ik()) sync(WISE.ik()); } catch (e) {}
  document.addEventListener('swift-ik', e => sync(e.detail));
})();
// Vaste menubalk bovenaan elke pagina (ook in de app-weergave zonder terugknop van de browser)
(function () {
  let k = '';
  try { k = new URLSearchParams(location.search).get('k') || localStorage.getItem('wopa_k') || ''; } catch (e) {}
  const q = k ? '?k=' + encodeURIComponent(k) : '';
  const hier = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const items = [['index.html', '🏠', 'Start'], ['bestellen.html', '🛒', 'Bestellen'], ['aanvragen.html', '📥', 'Picking'], ['uitgifte.html', '🧾', 'Uitgifte'], ['telling.html', '🔢', 'Telling'], ['ronde.html', '📸', 'Fotoronde'], ['scanronde.html', '▥', 'Scanronde'], ['etiketten.html', '🏷️', 'Etiketten'], ['eenheden.html', '📏', 'Eenheden'], ['bakken.html', '🗃️', 'Vrije bakken'], ['koppelen.html', '🔗', 'Foto koppelen'], ['teboeken.html', '📋', 'Te boeken'], ['exact.html', '🛠️', 'Exact'], ['documenten.html', '📄', 'Documenten'], ['werklijst.html', '✅', 'Werklijst'], ['ontvangen.html', '📦', 'Ontvangen'], ['inkoop.html', '🛍️', 'Inkoop'], ['beheer.html', '👥', 'Beheer'], ['verlof.html', '🌴', 'Verlof']];
  const st = document.createElement('style');
  st.textContent = 'html{-webkit-text-size-adjust:100%;text-size-adjust:100%}@supports (-webkit-touch-callout:none){input:not([type=checkbox]):not([type=radio]):not([type=range]),select,textarea{font-size:16px!important}}@media (max-width:430px){.kaart>:nth-child(n+3):last-child{grid-column:1/-1;width:100%}}#go{white-space:nowrap}@media (max-width:400px){form#f:has(>.qw){grid-template-columns:repeat(3,minmax(0,1fr))!important}form#f>.qw{grid-column:1/-1}}.uitlegok{padding:8px 4px 8px 8px!important}#swnav{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:4px;padding:6px 8px;background:#2a347c;color:#fff;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swnav b{font-size:15px;letter-spacing:.5px;margin-right:auto;padding-left:4px;white-space:nowrap;flex:0 0 auto}#swnav b span{color:#93c03f}' +
    '#swnav a{display:flex;flex-direction:column;align-items:center;min-width:58px;padding:4px 6px;white-space:nowrap;flex:0 0 auto;border-radius:10px;color:#fff;text-decoration:none;font-size:11px;font-weight:700;line-height:1.1}' +
    '#swnav a i{font-style:normal;font-size:20px;line-height:1.2}#swnav a.hier{background:rgba(147,192,63,.28)}#swnav a{position:relative}#swnav a .bdg{position:absolute;top:0;right:6px;background:#e8590c;color:#fff;border-radius:99px;font-size:11px;font-style:normal;min-width:18px;height:18px;line-height:18px;padding:0 4px;text-align:center}' +
    '@media(max-width:620px){#swnav{flex-wrap:wrap;gap:2px;padding:4px}#swnav b{display:none}#swnav{justify-content:flex-start}#swnav a{min-width:0;flex:1 1 auto;overflow:hidden;padding:3px 0;font-size:10px;letter-spacing:-.2px;white-space:nowrap;text-overflow:ellipsis;text-align:center}#swnav a i{font-size:18px}}@media print{#swnav{display:none!important}}';
  document.head.appendChild(st);
  const n = document.createElement('nav'); n.id = 'swnav'; n.setAttribute('aria-label', 'Menu');
  n.innerHTML = '<b><img src="icon-192.png" alt="" style="width:24px;height:24px;vertical-align:-6px;border-radius:6px;margin-right:6px">WISE <span>by WOPA</span></b>' + items.map(([f, i, t]) => '<a data-f="' + f + '"' + (f === 'index.html' || f === hier ? '' : ' style="display:none"') + ' href="' + f + q + '"' + ((hier === f || (hier === '' && f === 'index.html')) ? ' class="hier" aria-current="page"' : '') + '><i>' + i + '</i>' + t + '</a>').join('');
  n.insertAdjacentHTML('beforeend', '<a href="#" id="swapp"><i>📲</i>App</a><a href="#" id="swik"><i>⚙️</i>Ik</a>');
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
    const doe = () => { try { const c = qrcode(0, 'H'); c.addData(link); c.make(); document.getElementById('swqr').innerHTML = (window.wiseQrLogo || (x => x))(c.createSvgTag({ cellSize: 6, margin: 2 })); } catch (e) { document.getElementById('swqr').textContent = 'QR-code maken lukte niet.'; } };
    if (window.qrcode) return doe();
    const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; sc.onload = doe; document.head.appendChild(sc);
  }
  function toon() {
    let h = '<h2>📲 WISE als app</h2>';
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
  // 5/12: WISE-etiket (QR "WISE-ART:<artikelcode>") gaat voor: dat is altijd het juiste artikel. Geeft de artikelcode terug, met wise: true.
  const wa = lijst.find(x => /^WISE-ART:/i.test(x.c));
  if (wa) {
    const c = wa.c.slice(9).trim();
    if (c === st.vorige) st.aantal = (st.aantal || 0) + 1; else { st.vorige = c; st.aantal = 1; }
    if (st.aantal >= 2) return { code: c, wise: true, msg: '🏷️ WISE-etiket: ' + c };
    return { msg: '🏷️ WISE-etiket: ' + c + ' – even stil houden…' };
  }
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
      try { const k = window.wiseKiesCode(await det.detect(v), v, geldig, st); msg.textContent = k.msg || msg.textContent; if (k.code) { if (navigator.vibrate) navigator.vibrate(80); window.wiseLaatsteScanWise = !!k.wise; return stop(k.code); } } catch (e) {}
      lus = setTimeout(kijk, 200);
    };
    kijk();
  });
};

// 1/12: vaktaal. Verbetert wat de spraakherkenning verkeerd verstaat (merken, vaktermen, getallen in woorden).
window.wiseVaktaal = function (tekst) {
  const TERMEN = ['Huawei', 'Solis', 'SolarEdge', 'Fronius', 'Samsung', 'Mitsubishi', 'Daikin', 'Tosot', 'Climaplus', 'Teconex', 'Schneider', 'Smappee', 'Dyness',
    'Sunbeam', 'Begetube', 'ClimaConnect', 'Easee', 'Wallbox', 'Viessmann', 'Ariston', 'Vaillant', 'Hager', 'Legrand', 'Victron', 'Growatt', 'GoodWe', 'Pylontech',
    'Midea', 'Maxicool', 'Sauermann', 'Toxfree', 'Viega', 'Rittal', 'Eastron', 'Kanlux', 'Etappro', 'Optimalduct',
    'omvormer', 'omvormers', 'batterij', 'koelleiding', 'sumoblok', 'wandconsole', 'muurbeugel', 'differentieel', 'zekering', 'binnenunit', 'buitenunit',
    'laadpaal', 'eenfasig', 'driefasig', 'kilowatt', 'airco', 'optimizer', 'dongle', 'smartlogger', 'condensafvoer', 'kabelgoot', 'isolatie'];
  const GEWOON = new Set(['de', 'het', 'een', 'en', 'van', 'voor', 'met', 'mijn', 'zonder', 'solar', 'edge', 'meter', 'kabel', 'goot', 'set', 'kit', 'wit', 'zwart']);
  const afstand = (a, b) => { const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]); for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[m][n]; };
  let t = ' ' + String(tekst || '').toLowerCase() + ' ';
  // vaste verhaspelingen
  [[/\b(wa ?wij|wah ?wei|wa ?wei|hoe ?a ?wei|hua ?wei|wawei|whoa way)\b/g, 'huawei'], [/\b(solar ?edge|solaredge|sola redge)\b/g, 'solaredge'],
   [/\b(drie ?fase|3 ?fase|drie ?fasig)\b/g, 'driefasig'], [/\b(een ?fase|1 ?fase|een ?fasig|één ?fasig)\b/g, 'eenfasig'],
   [/\b(sumo ?blok(ken)?)\b/g, 'sumoblok'], [/\b(koel ?leiding(en)?)\b/g, 'koelleiding'], [/\b(kilo ?watt ?uur)\b/g, 'kwh'], [/\bbinnen ?units?\b/g, 'binnenunit'], [/\bbuiten ?units?\b/g, 'buitenunit'], [/\bsmart ?logger\b/g, 'smartlogger'],
   [/\b(een|één) ?kwart\b/g, '1/4'], [/\bdrie ?achtste\b/g, '3/8'], [/\b(een|één) ?hal(f|ve)\b/g, '1/2'], [/\bvijf ?achtste\b/g, '5/8']].forEach(([re, v]) => { t = t.replace(re, v); });
  // getallen in woorden voor een eenheid (tien kilowatt -> 10 kilowatt)
  const GETAL = { een: 1, één: 1, twee: 2, drie: 3, vier: 4, vijf: 5, zes: 6, zeven: 7, acht: 8, negen: 9, tien: 10, elf: 11, twaalf: 12, dertien: 13, veertien: 14, vijftien: 15, zestien: 16, zeventien: 17, achttien: 18, negentien: 19, twintig: 20, vijfentwintig: 25, dertig: 30, veertig: 40, vijftig: 50, honderd: 100 };
  t = t.replace(/\b([a-zé]+)\s+(kilowatt|kw|kwh|ampère|ampere|amp|a|meter|mm)\b/g, (m, w, e) => GETAL[w] != null ? GETAL[w] + ' ' + e : m);
  t = t.replace(/\b(\d+)\s*(ampère|ampere|amp)\b/g, '$1a');
  // losse woorden die bijna een merk of vakterm zijn
  t = t.split(/\s+/).map(w => {
    if (w.length < 4 || GEWOON.has(w) || /\d/.test(w)) return w;
    let best = null, bd = 99;
    for (const term of TERMEN) { const tl = term.toLowerCase(); if (tl === w) return w; const dd = afstand(w, tl); if (dd < bd) { bd = dd; best = tl; } }
    return bd <= (w.length >= 7 ? 2 : 1) ? best : w;
  }).join(' ');
  return t.trim().replace(/\s+/g, ' ');
};

// 1/12: inspreken via de spraakherkenning van de gsm zelf (Belgisch Nederlands, geen n8n, je ziet de woorden verschijnen).
// Geeft false terug als het toestel dit niet kan; dan gebruikt de pagina de oude manier (opname via n8n).
window.wiseSpreek = function (o) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return false;
  if (window.wiseSpreek._sr) { try { window.wiseSpreek._sr.stop(); } catch (e) {} return true; }
  let sr, laatste = '', fout = '';
  try { sr = new SR(); } catch (e) { return false; }
  sr.lang = 'nl-BE'; sr.interimResults = true; sr.maxAlternatives = 1; sr.continuous = !!o.doorlopend;
  sr.onresult = e => { laatste = Array.from(e.results).map(r => r[0].transcript).join(' ').trim(); if (o.tussen) o.tussen(laatste); };
  if (o.doorlopend) { let st = null; const her = () => { clearTimeout(st); st = setTimeout(() => { try { sr.stop(); } catch (e) {} }, o.stilte || 2500); }; const r0 = sr.onresult; sr.onresult = e => { r0(e); her(); }; }
  sr.onerror = e => { fout = e.error || ''; };
  sr.onend = () => {
    window.wiseSpreek._sr = null; if (o.knop) o.knop.classList.remove('on');
    if (laatste) { const v = window.wiseVaktaal(laatste); o.klaar(v, laatste); return; }
    if (o.niets) o.niets(fout === 'not-allowed' || fout === 'service-not-allowed' ? 'Geen toegang tot de microfoon. Sta de microfoon toe voor deze site.' : 'Ik verstond niets. Tik op de microfoon en spreek iets dichter bij de gsm.');
  };
  try { sr.start(); } catch (e) { return false; }
  window.wiseSpreek._sr = sr; if (o.knop) o.knop.classList.add('on'); if (o.luister) o.luister();
  return true;
};

// 6/12: werkvloer – thema's, meldingen bovenaan (bedekken geen knoppen meer), grotere raakvlakken voor handschoenen, trillen.
(function () {
  const st = document.createElement('style');
  st.textContent =
    // thema's: de pagina's gebruiken dezelfde kleurvariabelen; hier overschreven per thema
    'html[data-thema=zon]{--bg:#ffffff;--ink:#000000;--mute:#262a31;--line:#7b828d;--card:#eef1f5;--blauw:#1b2466;--ok:#1d5c08}' +
    'html[data-thema=zon] body{font-weight:500}html[data-thema=zon] input,html[data-thema=zon] select,html[data-thema=zon] textarea{border-width:2px!important;border-color:#000!important}' +
    'html[data-thema=zon] .card,html[data-thema=zon] .kaart,html[data-thema=zon] details{border-color:#7b828d!important}' +
    'html[data-thema=wopa]{--bg:#eef2fa;--ink:#141a33;--mute:#4a5570;--line:#cfd8ea;--card:#ffffff}' +
    'html[data-thema=nacht]{--bg:#0d1330;--ink:#eef1ff;--mute:#a8b1d8;--line:#28326a;--card:#161e47}' +
    'html[data-thema=zacht]{--bg:#f8f4ee;--ink:#231e18;--mute:#6b6257;--line:#e6ddd0;--card:#fffdf9}' +
    // meldingen (toast) bovenaan onder de menubalk, klikken gaan erdoor
    'main{overflow-wrap:break-word}main h1,main h2,main h3,main b,main strong,main .t,main .titel,main .naam,main .kop{overflow-wrap:anywhere}' +
    '.toast{top:calc(env(safe-area-inset-top,0px) + 58px)!important;bottom:auto!important;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.22);font-weight:600;z-index:95!important}' +
    '.toast.kanklik{pointer-events:auto}' +
    // grotere raakvlakken zonder dat de schikking verschuift
    '.uitlegok,.terug,.locin,.sterk,#swhulp{position:relative}.uitlegok::after,.terug::after,.locin::after{content:"";position:absolute;inset:-12px -6px}' +
    '.sterk::after{content:"";position:absolute;inset:-8px}#swhulp{height:36px!important}' +
    'html[data-thema=nacht] .kaart em,html[data-thema=donker] .kaart em{color:#c9d0ff}@media(prefers-color-scheme:dark){html[data-thema=auto] .kaart em,html:not([data-thema]) .kaart em{color:#c9d0ff}}html[data-thema=nacht] .kaart.dringend em,html[data-thema=donker] .kaart.dringend em{color:#ff8787}' +
    'html[data-thema=nacht] .kop b,html[data-thema=donker] .kop b{color:#c9d0ff!important}@media(prefers-color-scheme:dark){html[data-thema=auto] .kop b,html:not([data-thema]) .kop b{color:#c9d0ff!important}}' +
    '@media(max-width:620px){#swnav a{font-size:11.5px!important;letter-spacing:-.1px}#swnav a i{font-size:21px}}' +
    // groot scherm: ❓ Uitleg in de menubalk (botst niet met knoppen rechtsboven op de pagina)
    '@media(min-width:1100px){#swhulp{position:fixed!important;top:12px!important;left:196px;right:auto!important;height:32px!important;background:rgba(255,255,255,.14)!important;color:#fff!important;border-color:rgba(255,255,255,.35)!important;z-index:60!important}}';
  document.head.appendChild(st);
  // korte tril als bevestiging (alleen waar de gsm het kan; geen fout als het niet kan)
  window.wiseTril = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms || 25); } catch (e) {} };
  // 6/12: onderdelen die de beheerder (nog) uit zette, verdwijnen van het scherm (stap voor stap invoeren)
  const st3 = document.createElement('style');
  st3.textContent = 'html.uit-radio .swradio-b{display:none!important}html.uit-bakken a[href*="bakken.html"]{display:none!important}html.uit-bestelbon #bbon{display:none!important}html.uit-beloningen #swik-pan .badg{display:none!important}';
  document.head.appendChild(st3);
  const zetUit = ik => { const u = (ik && ik.uit) || []; ['radio', 'bakken', 'bestelbon', 'beloningen'].forEach(k => document.documentElement.classList.toggle('uit-' + k, u.includes(k))); };
  document.addEventListener('swift-ik', e => zetUit(e.detail));
  try { if (window.WISE && WISE.ik) zetUit(WISE.ik()); } catch (e) {}
  // elke geslaagde actie (melding met ✅, bewaard, verstuurd, toegevoegd, klaar) geeft een korte tril, op alle schermen
  const kijk = () => { const t = document.getElementById('toast'); if (!t || t._tril) return; t._tril = true;
    new MutationObserver(() => { if (t.style.display !== 'none' && /^(✅|🗃️|📮)|bewaard|verstuurd|toegevoegd|staat klaar|ligt klaar|klaar voor afhaling|meegegeven|opgehaald|afgehaald/i.test(t.textContent || '')) window.wiseTril(25); }).observe(t, { attributes: true, attributeFilter: ['style'], childList: true, characterData: true, subtree: true }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kijk); else kijk();
})();
// 6/12: zoekwoorden zonder (volledig) resultaat onthouden, zodat de Werklijst ze kan leren. Alleen als je 3 s niets meer typt.
(function () {
  if (!window.WISE || !window.WISE.rpc || window.WISE._gemist) return;
  const orig = window.WISE.rpc.bind(window.WISE); let t = null;
  const pag = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  window.WISE._gemist = true;
  window.WISE.rpc = async (fn, args) => {
    const r = await orig(fn, args);
    if (fn === 'swift_zoek') { try {
      clearTimeout(t); const q = String((args && args.p_q) || '').trim();
      const res = (r && r.resultaten) || [];
      const vol = res.some(x => x && x.reden === 'past bij alles wat je vroeg') || ((r && r.buiten_profiel) || []).length;
      if (q.length >= 3 && !vol) t = setTimeout(() => { const i = document.getElementById('q'); if (!i || i.value.trim() !== q) return; orig('swift_zoek_gemist', { p_q: q, p_scherm: pag }).catch(() => {}); }, 3000);
    } catch (e) {} }
    return r;
  };
})();
// 1/12: ⚙️ Ik – eigen weergave per toestel (thema en tekstgrootte) en afmelden.
(function () {
  const lees = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const schrijf = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  function pas() {
    const th = lees('wise_thema', 'auto'), tx = lees('wise_tekst', '1');
    document.documentElement.style.colorScheme = ['licht', 'zon', 'wopa', 'zacht'].includes(th) ? 'light' : ['donker', 'nacht'].includes(th) ? 'dark' : '';
    document.documentElement.dataset.thema = th;
    document.documentElement.style.zoom = tx === '1' ? '' : tx; document.body.style.zoom = '';
    if (window.wiseFeestPas) window.wiseFeestPas();
  }
  window.wiseIkPas = pas;
  pas();
  const st = document.createElement('style');
  st.textContent = '#swik-pan{position:fixed;inset:0;z-index:75;background:rgba(0,0,0,.55);display:none;align-items:center;justify-content:center;padding:16px;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swik-pan>div{background:#fff;color:#14181f;border-radius:16px;max-width:380px;width:100%;max-height:92vh;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:12px}' +
    '#swik-pan h2{margin:0;font-size:20px;color:#2a347c}#swik-pan .l{font-size:13px;font-weight:800;color:#5b6472;text-transform:uppercase;letter-spacing:.04em;margin-bottom:-4px}' +
    '#swik-pan .k{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}' +
    '#swik-pan .k button{min-height:44px!important;border:1px solid #d0d5dd!important;border-radius:10px!important;background:#fff!important;color:#14181f!important;font:inherit;font-size:15px!important;font-weight:700!important;cursor:pointer;padding:0 6px!important;width:auto!important}' +
    '#swik-pan .k button.aan{background:#2a347c!important;color:#fff!important;border-color:#2a347c!important}' +
    '#swik-pan .r{display:flex;gap:8px}#swik-pan .r button{flex:1;min-height:46px!important;border-radius:12px!important;font:inherit;font-size:16px!important;font-weight:700!important;cursor:pointer;border:0!important;width:auto!important;padding:0 10px!important}' +
    '#swik-pan .uit{background:#fde7d9!important;color:#7a2e05!important}#swik-pan .dicht{background:#eef0f4!important;color:#14181f!important}#swik-pan p{margin:0;font-size:15px;color:#5b6472}';
  document.head.appendChild(st);
  const pan = document.createElement('div'); pan.id = 'swik-pan'; pan.innerHTML = '<div role="dialog" aria-label="Mijn instellingen"></div>'; document.body.appendChild(pan);
  const knoppen = (k, opties) => '<div class="k">' + opties.map(([v, t]) => '<button type="button" data-k="' + k + '" data-v="' + v + '"' + (lees(k, opties[0][0]) === v ? ' class="aan"' : '') + '>' + t + '</button>').join('') + '</div>';
  function toon() {
    const ik = window.WISE && window.WISE.ik && window.WISE.ik();
    pan.firstChild.innerHTML = '<h2>⚙️ ' + (ik && ik.naam ? ik.naam : 'Mijn instellingen') + '</h2>' +
      '<div class="l">Thema</div>' + knoppen('wise_thema', [['auto', '🌗 Auto'], ['licht', '☀️ Licht'], ['donker', '🌙 Donker'], ['zon', '🔆 Zon'], ['wopa', '💙 WOPA'], ['nacht', '🌌 Nacht'], ['zacht', '🍂 Zacht']]) + '<small style="color:#5b6472;margin-top:-6px">🔆 Zon = extra contrast, voor buiten in de zon.</small>' +
      '<div class="l">Tekstgrootte</div>' + knoppen('wise_tekst', [['1', 'Normaal'], ['1.15', 'Groot'], ['1.3', 'Extra groot']]) +
      '<div class="l">Feestsfeer</div>' + knoppen('wise_feest', [['aan', '🎉 Aan'], ['groet', 'Enkel groet'], ['uit', 'Uit']]) + '<small style="color:#5b6472;margin-top:-6px">' + ((window.wiseFeest && window.wiseFeest.naam()) ? 'Nu: ' + window.wiseFeest.naam() + '. ' : '') + 'Versiering per seizoen en een groet op feestdagen.</small>' +
      '<div class="l">Mop van de dag</div>' + knoppen('wise_mop', [['aan', '😄 Aan'], ['uit', 'Uit']]) +
      (lees('wise_mop', 'aan') === 'aan' && window.wiseMopSoorten ? (() => { const uid = (ik && (ik.id || ik.naam)) || 'x'; let ms = null; try { ms = JSON.parse(lees('wise_mopsoorten_' + uid, 'null')); } catch (e) {} if (!Array.isArray(ms)) ms = ['vak', 'algemeen']; return '<div class="k" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + window.wiseMopSoorten.map(([k, t]) => '<button type="button" data-ms="' + k + '" data-uid="' + uid + '"' + (ms.includes(k) ? ' class="aan"' : '') + '>' + t + '</button>').join('') + '</div>'; })() : '') +
      '<p>Je keuzes worden bij je account bewaard en gelden op al je toestellen.</p>' + (window.WISE ? '<button type="button" class="push" style="min-height:46px;border:1px solid #2a347c;border-radius:12px;background:#fff;color:#2a347c;font:inherit;font-weight:700;cursor:pointer">📳 Meldingen op je gsm</button><button type="button" class="badg" style="min-height:46px;border:1px solid #b8860b;border-radius:12px;background:#fff8e1;color:#6b4e00;font:inherit;font-weight:700;cursor:pointer">🏅 Mijn badges</button>' : '') + (ik && ik.mag_uitgeven ? '<button type="button" class="meld" style="min-height:46px;border:1px solid #2a347c;border-radius:12px;background:#fff;color:#2a347c;font:inherit;font-weight:700;cursor:pointer">🔔 Mijn meldingsuren</button>' : '') +
      (window.WISE && window.WISE.tweefa && ik ? '<div class="l">Tweestapsverificatie</div>' + (ik.tweefa_aan
          ? '<p>🔐 <b>Aan</b>: bij elke nieuwe aanmelding vraagt WISE een code uit je authenticator-app.</p><button type="button" data-tf="extra" style="min-height:46px;border:1px solid #2a347c;border-radius:12px;background:#fff;color:#2a347c;font:inherit;font-weight:700;cursor:pointer">➕ Reservetoestel toevoegen</button>'
          : '<p>' + (ik.tweefa_rol && ik.tweefa_verplicht ? '⚠️ Voor jouw rol is dit verplicht.' : ik.tweefa_rol ? 'Aangeraden voor jouw rol (je ziet voorraad, prijzen of rechten).' : 'Extra beveiliging: naast je wachtwoord ook een code uit je gsm.') + '</p><button type="button" data-tf="vrijwillig" style="min-height:46px;border:1px solid #2a347c;border-radius:12px;background:#fff;color:#2a347c;font:inherit;font-weight:700;cursor:pointer">🔐 Tweestapsverificatie aanzetten</button>') : '') +
      '<div class="r">' + (window.WISE ? '<button type="button" class="uit">Afmelden</button>' : '') + '<button type="button" class="dicht">Sluiten</button></div>';
    pan.style.display = 'flex';
  }
  pan.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (e.target === pan || (b && b.classList.contains('dicht'))) { pan.style.display = 'none'; return; }
    if (b && b.dataset.k) { schrijf(b.dataset.k, b.dataset.v); if (window.wiseVkZet) wiseVkZet(b.dataset.k, b.dataset.v); pas(); toon(); return; }
    if (b && b.dataset.ms && b.dataset.uid) { let ms = null; try { ms = JSON.parse(lees('wise_mopsoorten_' + b.dataset.uid, 'null')); } catch (er) {} if (!Array.isArray(ms)) ms = ['vak', 'algemeen']; ms = ms.includes(b.dataset.ms) ? ms.filter(x => x !== b.dataset.ms) : ms.concat(b.dataset.ms); schrijf('wise_mopsoorten_' + b.dataset.uid, JSON.stringify(ms)); if (window.wiseVkZet) wiseVkZet('wise_mopsoorten', JSON.stringify(ms)); const oud = document.getElementById('swmop'); if (oud) oud.remove(); toon(); return; }
    if (b && b.dataset.tf) { pan.style.display = 'none'; window.WISE.tweefa(b.dataset.tf).then(ok => { toon(); if (ok) alert(b.dataset.tf === 'extra' ? '✓ Reservetoestel toegevoegd.' : '✓ Tweestapsverificatie staat aan. Bewaar je gsm goed; zet eventueel ook een reservetoestel.'); }).catch(er => alert('Lukte niet: ' + er.message)); return; }
    if (b && b.classList.contains('meld')) { pan.style.display = 'none'; window.wiseMeldingen(); return; }
    if (b && b.classList.contains('push')) { toonPush(false); return; }
    if (b && b.classList.contains('badg')) { toonBadges(); return; }
    if (b && b.dataset.bu != null) { b.disabled = true; window.WISE.rpc('swift_beloning_zet', { p_uit: b.dataset.bu === '1' }).then(() => toonBadges()).catch(er => { b.disabled = false; alert('Lukte niet: ' + er.message); }); return; }
    if (b && b.dataset.p === 'test') { b.disabled = true; window.WISE.rpc('swift_push_test', {}).then(r => { b.disabled = false; b.textContent = r && r.ok ? '✓ Verstuurd – kijk op je gsm' : 'Lukte niet – zet de meldingen eerst aan'; }).catch(er => { b.disabled = false; alert('Lukte niet: ' + er.message); }); return; }
    if (b && b.dataset.p === 'wpaan') { b.disabled = true; b.textContent = 'Even geduld…'; pushAan().then(r => toonPush(r.ok ? '' : r.reden === 'geweigerd' ? 'Je koos niet voor Toestaan. Zonder toestemming kan WISE geen meldingen tonen.' : 'Aanzetten lukte niet (' + r.reden + ').')).catch(er => toonPush('Aanzetten lukte niet: ' + er.message)); return; }
    if (b && b.dataset.p === 'wpuit') { if (confirm('Geen meldingen meer op dit toestel?')) pushUit().then(() => toonPush('')).catch(er => alert('Lukte niet: ' + er.message)); return; }
    if (b && b.dataset.p === 'terug') { toon(); return; }
    if (b && b.classList.contains('uit')) { if (confirm('Afmelden op dit toestel?')) { pan.style.display = 'none'; window.WISE.afmelden(); } }
  });
  // 3/12: meldingen via WISE zelf (Web Push) – ook als de gsm op slot staat of WISE dicht is. Geen extra app nodig.
  // De push zelf is leeg; dit toestel haalt de melding op met een eigen geheim toestelsleutel (IndexedDB, enkel op dit toestel).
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
  const b64bytes = s => { const b = atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
  const kanPush = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const toestelNaam = () => { const u = navigator.userAgent; return (/Android/i.test(u) ? 'Android' : /iPhone|iPad|iPod/i.test(u) ? 'iPhone' : /Mac/i.test(u) ? 'Mac' : /Windows/i.test(u) ? 'Windows' : 'Toestel') + ' · ' + (/Edg\//.test(u) ? 'Edge' : /Firefox/.test(u) ? 'Firefox' : /Chrome/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : 'browser'); };
  async function mijnAbo() { if (!kanPush()) return null; const reg = await navigator.serviceWorker.ready; return reg.pushManager.getSubscription(); }
  async function pushAan() {
    const info = await window.WISE.rpc('swift_webpush_info', {});
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return { ok: false, reden: 'geweigerd' };
    const reg = await navigator.serviceWorker.ready, k = b64bytes(info.sleutel);
    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey) {
      const oud = new Uint8Array(sub.options.applicationServerKey);
      if (oud.length !== k.length || oud.some((x, i) => x !== k[i])) { await sub.unsubscribe(); sub = null; }
    }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
    const r = await window.WISE.rpc('swift_webpush_aan', { p_endpoint: sub.endpoint, p_toestel: toestelNaam() });
    if (!r || !r.ok) return { ok: false, reden: (r && r.reden) || 'onbekend' };
    await kv('zet', 'pushsleutel', r.sleutel); await kv('zet', 'vapid', k);
    return { ok: true };
  }
  async function pushUit() {
    const sub = await mijnAbo();
    if (sub) { try { await window.WISE.rpc('swift_webpush_uit', { p_endpoint: sub.endpoint }); } catch (e) {} await sub.unsubscribe(); }
    await kv('weg', 'pushsleutel');
  }
  // één keer per dag (stil): adres van dit toestel opnieuw doorgeven, zodat meldingen blijven toekomen
  setTimeout(async () => {
    try {
      if (!kanPush() || Notification.permission !== 'granted') return;
      if ((localStorage.getItem('wise_push_sync') || '') === new Date().toDateString()) return;
      const s = await kv('lees', 'pushsleutel'), sub = await mijnAbo();
      if (!s || !sub) return;
      const r = await fetch('https://huixfplyxwxwwluxjsdu.supabase.co/rest/v1/rpc/wise_webpush_vervang', { method: 'POST', headers: { apikey: 'sb_publishable_Mjad2893nbrxQ-4mn_UcTw_0ZGILPxC', Authorization: 'Bearer sb_publishable_Mjad2893nbrxQ-4mn_UcTw_0ZGILPxC', 'Content-Type': 'application/json' }, body: JSON.stringify({ p_sleutel: s, p_endpoint: sub.endpoint }) });
      if (r.ok) localStorage.setItem('wise_push_sync', new Date().toDateString());
    } catch (e) {}
  }, 4000);

  async function toonPush(boodschap) {
    const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    const ik = window.WISE.ik && window.WISE.ik(), team = ik && (ik.mag_uitgeven || ik.is_beheerder);
    const knop = (p, tx, st) => '<button type="button" data-p="' + p + '" style="min-height:46px;border:1px solid #d0d5dd;border-radius:12px;background:#fff;color:#14181f;font:inherit;font-weight:700;cursor:pointer;' + (st || '') + '">' + tx + '</button>';
    const uitleg = '<p>Ook als je gsm op slot staat of WISE dicht is. Je hebt geen extra app nodig. ' + (team ? 'Je krijgt een melding bij een nieuwe bestelling (op je meldingsuren) en bij een printerprobleem.' : 'Je krijgt een melding als je bestelling klaar staat, meegegeven is of geannuleerd werd.') + ' Er staan geen namen in de melding.</p>';
    let html = '<h2>📳 Meldingen op dit toestel</h2>' + uitleg, info = null, sub = null, s = null;
    if (!kanPush()) {
      html += ios && !navigator.standalone
        ? '<div class="l">Eerst WISE op je beginscherm zetten</div><p>Op een iPhone kan dit alleen vanuit de app op je beginscherm: tik in Safari onderaan op <b>Deel</b> ⬆️ → <b>Zet op beginscherm</b>. Open WISE daarna via dat icoon en kom hier terug.</p>'
        : '<p><b>Deze browser kan geen meldingen tonen.</b> Gebruik Chrome (Android) of zet WISE op je beginscherm.</p>';
    } else {
      try { info = await window.WISE.rpc('swift_webpush_info', {}); } catch (e) { alert('Laden lukte niet: ' + e.message); return; }
      try { sub = await mijnAbo(); s = await kv('lees', 'pushsleutel'); } catch (e) {}
      const aan = Notification.permission === 'granted' && sub && s;
      if (boodschap) html += '<p style="background:#fde7d9;color:#7a2e05;border-radius:10px;padding:8px 10px;margin:0">' + boodschap + '</p>';
      if (Notification.permission === 'denied') {
        html += '<div class="l">Meldingen zijn geblokkeerd</div><p>Je hebt meldingen voor WISE eerder geweigerd. Zet ze terug aan: tik op het slotje 🔒 naast het adres (of in de app: lang drukken op het WISE-icoon → <b>App-info</b>) → <b>Meldingen</b> → toestaan. Kom daarna hier terug.</p>';
      } else if (aan) {
        html += '<p style="background:#e3f4e8;color:#14532d;border-radius:10px;padding:8px 10px;margin:0;font-weight:700">✓ Meldingen staan aan op dit toestel</p>' +
          knop('test', '🔔 Stuur een testmelding', 'border-color:#2a347c;color:#2a347c') +
          (info.toestellen > 1 ? '<p style="font-size:13px">Je krijgt meldingen op ' + info.toestellen + ' toestellen.</p>' : '');
      } else {
        html += knop('wpaan', '📳 Meldingen aanzetten', 'background:#2a347c;color:#fff;border:0') +
          '<p style="font-size:13px">Je gsm vraagt daarna of WISE meldingen mag sturen: kies <b>Toestaan</b>.</p>';
      }
      if (info.ntfy) html += '<p style="font-size:13px">Je gebruikte vroeger de app ntfy. Staan de meldingen hier aan, dan komen ze niet meer via ntfy en mag je die app verwijderen.</p>';
      if (aan) html += '<div class="r">' + knop('wpuit', 'Uitzetten op dit toestel', 'flex:1;background:#fde7d9;color:#7a2e05;border:0') + '</div>';
    }
    html += '<div class="r"><button type="button" data-p="terug" style="background:#eef0f4!important;color:#14181f!important">← Terug</button></div>';
    pan.firstChild.innerHTML = html;
    pan.style.display = 'flex';
  }
  window.wisePush = toonPush;
  // 5/12: 🏅 symbolisch belonen – alleen positief, per persoon uit te zetten, beheerder kan alles uitzetten.
  const bEsc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  async function toonBadges() {
    let d; try { d = await window.WISE.rpc('swift_beloningen', {}); } catch (e) { alert('Laden lukte niet: ' + e.message); return; }
    let h = '<h2>🏅 Mijn badges</h2>';
    if (!d || !d.aan) h += '<p>De beloningen staan uit in WISE.</p>';
    else if (d.uit) h += '<p>Je doet niet mee met de badges en de WISE-ster. Niemand ziet iets van jou.</p><button type="button" data-bu="0" style="min-height:46px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-weight:700;cursor:pointer">Toch meedoen</button>';
    else {
      if (d.ster) h += '<p style="background:#fff3c4;color:#6b4e00;border-radius:10px;padding:8px 10px;margin:0;font-weight:800">⭐ Jij was vorige week WISE-ster! Je naam staat deze week op het scherm in het magazijn.</p>';
      h += '<div class="l">Deze week</div>' + (d.week || []).map(x => { const n = Math.min(+x.n || 0, +x.doel), pct = Math.round(n / x.doel * 100);
        return '<div style="display:grid;grid-template-columns:34px 1fr auto;gap:2px 8px;align-items:center;' + (x.behaald ? '' : 'opacity:.85') + '"><span style="font-size:26px;' + (x.behaald ? '' : 'filter:grayscale(1);opacity:.5') + '">' + x.icoon + '</span><b>' + bEsc(x.titel) + (x.behaald ? ' ✓' : '') + '</b><small style="color:#5b6472">' + n + '/' + x.doel + '</small>' +
          '<span></span><small style="color:#5b6472;grid-column:2/4">' + bEsc(x.uitleg) + '</small><span></span><div style="grid-column:2/4;height:6px;border-radius:3px;background:#eef0f4;overflow:hidden"><div style="height:100%;width:' + pct + '%;background:' + (x.behaald ? '#2f9e5b' : '#2a347c') + '"></div></div></div>'; }).join('');
      const vz = d.verzameling || {}, codes = Object.keys(vz);
      const ICO = { vroeg: '🌅', qr: '📱', scherp: '🎯', bliksem: '⚡', werkpaard: '💪' };
      h += '<div class="l">Mijn verzameling (laatste 6 maanden)</div><p>' + (codes.length ? codes.map(c => (ICO[c] || '🏅') + ' ×' + vz[c]).join(' &nbsp; ') : 'Nog leeg. Elke week begint opnieuw!') + (d.reeks > 1 ? '<br>🔥 ' + d.reeks + ' weken op rij actief in WISE' : '') + '</p>';
      h += '<p style="font-size:13px">Elke maandag begint een nieuwe week. De WISE-ster van vorige week staat op het scherm in het magazijn. Alleen leuke dingen: niemand ziet wie het minst heeft.</p>' +
        '<button type="button" data-bu="1" style="min-height:40px;border:1px solid #d0d5dd;border-radius:12px;background:#fff;color:#5b6472;font:inherit;font-size:14px;cursor:pointer">Ik doe niet mee</button>';
    }
    h += '<div class="r"><button type="button" data-p="terug" style="background:#eef0f4!important;color:#14181f!important">← Terug</button></div>';
    pan.firstChild.innerHTML = h; pan.style.display = 'flex';
  }
  window.wiseBadges = toonBadges;
  // Nieuw behaald? Eén keer feliciteren op het startscherm (per week en per badge, op dit toestel).
  (function () {
    const pag = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (pag !== 'index.html' && pag !== '') return;
    const wk = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); })();
    setTimeout(async () => {
      try {
        if (!window.WISE || !window.WISE.ik || !window.WISE.ik()) return;
        const d = await window.WISE.rpc('swift_beloningen', {}); if (!d || !d.aan || d.uit) return;
        const sleutel = 'wise_badges_' + wk; let gezien = []; try { gezien = JSON.parse(localStorage.getItem(sleutel) || '[]'); } catch (e) {}
        const nieuw = (d.week || []).filter(x => x.behaald && !gezien.includes(x.code));
        const ster = d.ster && !gezien.includes('ster');
        if (!nieuw.length && !ster) return;
        try { localStorage.setItem(sleutel, JSON.stringify(gezien.concat(nieuw.map(x => x.code), ster ? ['ster'] : []))); } catch (e) {}
        const o = document.createElement('div'); o.id = 'badgefeest';
        o.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit';
        o.innerHTML = '<div style="background:#fff;color:#14181f;border-radius:18px;max-width:360px;width:100%;padding:22px 18px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.3)">' +
          (ster ? '<div style="font-size:54px">⭐</div><h2 style="margin:4px 0;color:#6b4e00">WISE-ster van vorige week!</h2><p style="margin:0 0 10px;color:#5b6472">Je naam staat deze week op het scherm in het magazijn.</p>' : '') +
          nieuw.map(x => '<div style="font-size:54px;line-height:1.1">' + x.icoon + '</div><h2 style="margin:4px 0;color:#2a347c">Nieuwe badge: ' + bEsc(x.titel) + '</h2><p style="margin:0 0 10px;color:#5b6472">' + bEsc(x.uitleg) + '</p>').join('') +
          '<button type="button" style="margin-top:6px;width:100%;min-height:50px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-size:17px;font-weight:800;cursor:pointer">Top! 🎉</button></div>';
        o.addEventListener('click', e => { if (e.target === o || e.target.closest('button')) o.remove(); });
        // 6/12: niet tegelijk met de feestgroet: eerst die laten sluiten
        for (let i = 0; i < 40 && document.getElementById('swgroet'); i++) await new Promise(r => setTimeout(r, 500));
        document.body.appendChild(o);
      } catch (e) {}
    }, 2500);
  })();
  const knop = document.getElementById('swik'); if (knop) knop.addEventListener('click', e => { e.preventDefault(); toon(); });
})();

// 1/12: meldingsuren instellen (eigen uren via ⚙️ Ik, of door een beheerder voor iemand anders via Beheer).
window.wiseMeldingen = async function (pId, naam) {
  if (!window.WISE) return;
  let m; try { m = await window.WISE.rpc('swift_melding_mijn', pId ? { p_id: pId } : {}); } catch (e) { alert('Laden lukte niet: ' + e.message); return; }
  if (!document.getElementById('swmeld-stijl')) {
    const st = document.createElement('style'); st.id = 'swmeld-stijl';
    st.textContent = '.swmeld{position:fixed;inset:0;z-index:220;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
      '.swmeld *{box-sizing:border-box}.swmeld>div{background:#fff;color:#14181f;border-radius:16px;max-width:440px;width:100%;max-height:92vh;overflow:auto;padding:16px;display:flex;flex-direction:column;gap:10px}' +
      '.swmeld h2{margin:0;font-size:19px;color:#2a347c}.swmeld p{margin:0;font-size:14px;color:#5b6472}.swmeld label.r{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700;font-size:15px}' +
      '.swmeld .blok{border:1px solid #d0d5dd;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}' +
      '.swmeld .dagen{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}' +
      '.swmeld .dagen button{min-height:38px!important;border:1px solid #d0d5dd!important;border-radius:8px!important;background:#fff!important;color:#14181f!important;font-weight:700!important;font-size:13px!important;padding:0!important;width:auto!important}' +
      '.swmeld .dagen button.aan{background:#2a347c!important;color:#fff!important;border-color:#2a347c!important}' +
      '.swmeld .tijd{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) 44px;gap:6px;align-items:center}' +
      '.swmeld input[type=time],.swmeld input[type=date]{font:inherit;font-size:16px!important;padding:8px!important;border:1px solid #d0d5dd!important;border-radius:10px!important;min-height:42px!important;width:100%!important;background:#fff!important;color:#14181f!important}' +
      '.swmeld .weg{min-height:42px!important;border:0!important;border-radius:10px!important;background:#fde7d9!important;color:#7a2e05!important;font-size:18px!important;padding:0!important;width:44px!important}' +
      '.swmeld .plus{min-height:42px!important;border:1px dashed #2a347c!important;border-radius:10px!important;background:#fff!important;color:#2a347c!important;font-weight:700!important;width:100%!important}' +
      '.swmeld .k{display:flex;gap:8px}.swmeld .k button{flex:1;min-height:46px!important;border:0!important;border-radius:12px!important;font-weight:700!important;font-size:16px!important;width:auto!important}' +
      '.swmeld .ok{background:#2a347c!important;color:#fff!important}.swmeld .nee{background:#eef0f4!important;color:#14181f!important}' +
      '.swmeld input[type=checkbox]{width:22px;height:22px}';
    document.head.appendChild(st);
  }
  const D = ['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'];
  let blokken = (m.blokken || []).map(b => ({ dagen: b.dagen.slice(), van: b.van, tot: b.tot }));
  let afwezig = (m.afwezig || []).map(p => ({ van: p.van, tot: p.tot || p.van }));
  const DAGF = s => { try { return new Date(s + 'T12:00').toLocaleDateString('nl-BE', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return s; } };
  const d = document.createElement('div'); d.className = 'swmeld'; document.body.appendChild(d);
  const teken = () => {
    d.innerHTML = '<div><h2>🔔 Meldingsuren' + (naam ? ' – ' + naam : '') + '</h2>' +
      '<p>Op deze uren krijg je een melding als er een nieuwe bestelling binnenkomt (als WISE openstaat). Iedereen van het team krijgt een melding op zijn eigen uren. Staat er niemand op dienst, dan krijgen het hele team en de beheerders na 60 minuten een melding.</p>' +
      '<label class="r">Meldingen aan<input type="checkbox" id="mk-aan"' + (m.aan ? ' checked' : '') + '></label>' +
      blokken.map((b, i) => '<div class="blok" data-i="' + i + '"><div class="dagen">' + D.map((t, j) => '<button type="button" data-d="' + (j + 1) + '"' + (b.dagen.includes(j + 1) ? ' class="aan"' : '') + '>' + t + '</button>').join('') + '</div>' +
        '<div class="tijd"><input type="time" class="van" value="' + b.van + '"><span>tot</span><input type="time" class="tot" value="' + b.tot + '"><button type="button" class="weg" aria-label="Blok weg">✕</button></div></div>').join('') +
      '<button type="button" class="plus">+ Blok toevoegen (bv. na de middag)</button>' +
      '<label class="r" style="margin-top:4px">🏖️ Verlof / afwezig</label>' +
      (afwezig.length ? afwezig.map((p, i) => '<div class="tijd" style="grid-template-columns:minmax(0,1fr) 44px"><span>' + DAGF(p.van) + (p.tot && p.tot !== p.van ? ' t.e.m. ' + DAGF(p.tot) : '') + '</span><button type="button" class="weg" data-afw="' + i + '" aria-label="Verlof weg">✕</button></div>').join('') : '<p>Geen verlof ingepland.</p>') +
      '<div class="tijd"><input type="date" id="mk-van" aria-label="Van"><span>t.e.m.</span><input type="date" id="mk-tot" aria-label="Tot en met (mag leeg voor 1 dag)"><button type="button" class="weg" id="mk-afwplus" style="background:#e3f1d3!important;color:#2f5f10!important" aria-label="Verlof toevoegen">+</button></div>' +
      '<p>Eén dag? Laat "t.e.m." leeg. Feestdagen en sluitingsdagen van het magazijn tellen vanzelf mee (Beheer → Instellingen magazijn).</p>' +
      '<div class="k"><button type="button" class="nee">Annuleren</button><button type="button" class="ok">Bewaren</button></div></div>';
  };
  const lees = () => d.querySelectorAll('.blok').forEach(el => { const b = blokken[+el.dataset.i]; b.van = el.querySelector('.van').value; b.tot = el.querySelector('.tot').value; });
  teken();
  d.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (e.target === d) { d.remove(); return; } if (!b) return;
    if (b.dataset.d) { lees(); const bl = blokken[+b.closest('.blok').dataset.i], n = +b.dataset.d; bl.dagen = bl.dagen.includes(n) ? bl.dagen.filter(x => x !== n) : bl.dagen.concat(n).sort(); m.aan = d.querySelector('#mk-aan').checked; teken(); return; }
    if (b.id === 'mk-afwplus') { lees(); const v = d.querySelector('#mk-van').value, t = d.querySelector('#mk-tot').value || v; if (!v) { alert('Kies de eerste verlofdag.'); return; } if (t < v) { alert('"t.e.m." ligt vóór de eerste dag.'); return; } afwezig.push({ van: v, tot: t }); afwezig.sort((a, c) => a.van < c.van ? -1 : 1); m.aan = d.querySelector('#mk-aan').checked; teken(); return; }
    if (b.dataset.afw != null) { lees(); afwezig.splice(+b.dataset.afw, 1); m.aan = d.querySelector('#mk-aan').checked; teken(); return; }
    if (b.classList.contains('weg')) { lees(); blokken.splice(+b.closest('.blok').dataset.i, 1); m.aan = d.querySelector('#mk-aan').checked; teken(); return; }
    if (b.classList.contains('plus')) { lees(); blokken.push({ dagen: [1, 2, 3, 4, 5], van: '13:00', tot: '15:00' }); m.aan = d.querySelector('#mk-aan').checked; teken(); return; }
    if (b.classList.contains('nee')) { d.remove(); return; }
    if (b.classList.contains('ok')) {
      lees();
      if (blokken.some(x => !x.dagen.length || !x.van || !x.tot || x.van >= x.tot)) { alert('Elk blok heeft minstens één dag nodig, en "van" moet vóór "tot" liggen.'); return; }
      b.disabled = true;
      try {
        const r = await window.WISE.rpc('swift_melding_zet', { p_aan: d.querySelector('#mk-aan').checked, p_blokken: blokken, p_afwezig: afwezig, p_id: pId || null });
        if (!r.ok) { alert('Niet bewaard: controleer de uren.'); b.disabled = false; return; }
        d.remove(); document.dispatchEvent(new CustomEvent('wise-meldingen-bewaard'));
        const zin = (!r.volgende && !r.op_dienst ? 'Bewaard. Meldingen staan uit.' : r.op_dienst ? 'Bewaard. Je staat nu op dienst: je krijgt meldingen.' : 'Bewaard. Je volgende meldingsuren beginnen ' + new Date(r.volgende).toLocaleString('nl-BE', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '.');
        if (window.toast) window.toast(zin); else alert(zin);
      } catch (er) { alert('Bewaren lukte niet: ' + er.message); b.disabled = false; }
    }
  });
};

// 1/12: menu volgens je rechten + meldingen nieuwe bestellingen (badge, geluid, trilling) voor het team magazijn.
(function () {
  if (!window.WISE) return;
  const RECHT = { 'bestellen.html': ik => ik.mag_aanvragen, 'aanvragen.html': ik => ik.mag_uitgeven, 'beheer.html': ik => ik.is_beheerder,
    'uitgifte.html': ik => ik.mag_uitgeven, 'telling.html': ik => ik.mag_tellen, 'teboeken.html': ik => ik.mag_uitgeven || ik.mag_afboeken,
    'ronde.html': ik => ik.mag_inleren || ik.is_beheerder, 'scanronde.html': ik => ik.mag_inleren || ik.is_beheerder, 'koppelen.html': ik => ik.mag_inleren || ik.is_beheerder,
    'documenten.html': ik => ik.is_beheerder || ik.mag_afboeken || ik.mag_uitgeven, 'werklijst.html': ik => ik.is_beheerder || ik.mag_inleren, 'inkoop.html': ik => ik.mag_inkoop || ik.mag_verzoek, 'ontvangen.html': ik => ik.mag_ontvangen, 'exact.html': ik => ik.is_beheerder, 'verlof.html': ik => !!ik.verlof, 'etiketten.html': ik => ik.mag_uitgeven || ik.mag_tellen || ik.mag_inleren || ik.is_beheerder, 'eenheden.html': ik => ik.mag_uitgeven || ik.is_beheerder, 'bakken.html': ik => !!(ik.mag_uitgeven || ik.is_beheerder || ik.mag_aanvragen), 'fotos.html': ik => !!(ik.is_beheerder || ik.mag_inleren) };
  // Knoppen waarvoor je geen recht hebt: verbergen (niet grijs laten staan). Uitgeschakelde knoppen zijn grijs, nooit gekleurd.
  const rst = document.createElement('style');
  rst.textContent = 'html[data-afboeken=nee] #rlijst button[data-g],html[data-afboeken=nee] #codeknop,html[data-afboeken=nee] .alleen-afboeken{display:none!important}' +
    'html[data-beheer=nee] .alleen-beheer,html[data-team=nee] .alleen-team{display:none!important}' +
    'button:disabled{filter:grayscale(1)!important;opacity:.5!important;cursor:not-allowed!important;box-shadow:none!important}';
  document.head.appendChild(rst);

  // 2/12 (rust): maximaal 4 knoppen in de balk (Start + 3 favorieten), de rest onder "☰ Meer". Favorieten vastzetten met ★.
  // 10/12: op een pc (breed scherm) meer knoppen in de balk, met een eigen lijst; op de gsm blijven het er 4
  const PC = matchMedia('(min-width: 900px)');
  const FAVK = () => PC.matches ? 'wise_fav_pc' : 'wise_fav';
  let MAX_FAV = PC.matches ? 9 : 4;
  const standaardFav = ik => {
    if (ik.is_technieker && !ik.mag_uitgeven) return ['bestellen.html'];
    if (ik.is_beheerder) return PC.matches ? ['aanvragen.html', 'uitgifte.html', 'ontvangen.html', 'teboeken.html', 'inkoop.html', 'werklijst.html', 'beheer.html'] : ['aanvragen.html', 'werklijst.html', 'inkoop.html'];
    if (ik.mag_inkoop) return PC.matches ? ['inkoop.html', 'ontvangen.html', 'teboeken.html', 'aanvragen.html', 'uitgifte.html', 'telling.html'] : ['inkoop.html', 'ontvangen.html', 'teboeken.html'];
    if (ik.mag_uitgeven) return PC.matches ? ['aanvragen.html', 'uitgifte.html', 'ontvangen.html', 'telling.html', 'teboeken.html', 'bakken.html'] : ['aanvragen.html', 'uitgifte.html', 'ontvangen.html'];
    return [];
  };
  const leesFav = () => { try { let f = JSON.parse(localStorage.getItem(FAVK()) || 'null');
    if (!Array.isArray(f) && PC.matches) { const g = JSON.parse(localStorage.getItem('wise_fav') || 'null'); if (Array.isArray(g)) f = g.concat(standaardFav(ikC || {}).filter(x => !g.includes(x))); }
    return Array.isArray(f) ? f : null; } catch (e) { return null; } };
  const st3 = document.createElement('style');
  // 3/12: "Meer" als compact rooster met groepen en een korte uitleg per knop (alles in één scherm, ook op een kleine gsm)
  st3.textContent = '#swmeer-pan{position:fixed;inset:0;z-index:72;display:none;background:rgba(0,0,0,.4);font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swmeer-pan>div{position:absolute;left:6px;right:6px;margin:0 auto;box-sizing:border-box;top:50px;width:auto;max-width:440px;max-height:calc(100% - 56px);overflow:auto;background:#fff;color:#14181f;border-radius:16px;box-shadow:0 10px 40px rgba(0,0,0,.3);padding:6px 8px 10px;overscroll-behavior:contain}' +
    '#swmeer-pan .kop{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 2px 0 4px}#swmeer-pan .kop b{font-size:15px}#swmeer-pan .kop small{display:block;font-weight:400;font-size:11px;color:#5b6472}#swmeer-pan .dicht{border:0;background:#eef0f3;color:#14181f;border-radius:10px;min-width:40px;min-height:36px;font-size:18px;cursor:pointer}' +
    '#swmeer-pan h4{margin:6px 4px 3px;font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#5b6472}' +
    '#swmeer-pan .rooster{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(150px,100%),1fr));gap:5px}#swmeer-pan .t,#swmeer-pan .t *{box-sizing:border-box}' +
    '#swmeer-pan .t{position:relative;display:grid;grid-template-columns:28px minmax(0,1fr);grid-template-rows:auto auto;column-gap:7px;align-items:center;min-height:44px;padding:4px 20px 4px 6px;border:1px solid #e3e6ea;border-radius:12px;background:#f7f8fa;color:#14181f;text-decoration:none;text-align:left}' +
    '#swmeer-pan .t:active{transform:scale(.97)}#swmeer-pan .t.hier{background:rgba(147,192,63,.22);border-color:#93c03f}' +
    '#swmeer-pan .t i.ic{font-style:normal;font-size:21px;line-height:1;grid-row:1 / span 2;text-align:center}#swmeer-pan .t .nm{font-weight:800;font-size:13.5px;line-height:1.15;min-width:0;overflow-wrap:normal}' +
    '#swmeer-pan .t .ui{font-size:11px;line-height:1.2;color:#5b6472;min-width:0;overflow-wrap:break-word}' +
    '#swmeer-pan .t .bdg{position:absolute;top:-5px;left:-4px;margin:0}' +
    '#swmeer-pan .pin{position:absolute;top:0;right:0;bottom:0;border:0;background:none;font-size:16px;line-height:1;cursor:pointer;color:#c4c9d2;width:22px;padding:0}#swmeer-pan .pin.aan{color:#e8590c}' +
    '#swmeer-pan .tip{font-size:11.5px;color:#5b6472;padding:8px 4px 0}' +
    '@media (max-height:690px){#swmeer-pan .t{min-height:38px;padding:3px 22px 3px 5px}#swmeer-pan .t .nm{font-size:12.5px}#swmeer-pan .t .ui{font-size:10px}#swmeer-pan h4{margin:4px 4px 2px}#swmeer-pan .rooster{gap:4px}}' +
    '@media (prefers-color-scheme: dark){#swmeer-pan>div{background:#1a1e26;color:#eef1f5}#swmeer-pan .t{background:#232833;border-color:#2f3642;color:#eef1f5}#swmeer-pan .t .ui,#swmeer-pan h4,#swmeer-pan .tip{color:#a3acb9}#swmeer-pan .dicht{background:#2a303a;color:#eef1f5}}';
  document.head.appendChild(st3);
  const meerPan = document.createElement('div'); meerPan.id = 'swmeer-pan'; meerPan.innerHTML = '<div role="dialog" aria-label="Meer"></div>'; document.body.appendChild(meerPan);
  meerPan.addEventListener('click', e => { if (e.target === meerPan) meerPan.style.display = 'none'; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') meerPan.style.display = 'none'; });
  let ikC = null;
  function meerBadge() {
    const m = document.getElementById('swmeer'); if (!m) return;
    const n = [...n_.querySelectorAll('a[data-f][data-meer="1"] .bdg')].reduce((t, b) => t + (Number(b.textContent) || 0), 0);
    let bd = m.querySelector('.bdg'); if (n > 0) { if (!bd) { bd = document.createElement('i'); bd.className = 'bdg'; m.appendChild(bd); } bd.textContent = n; } else if (bd) bd.remove();
  }
  const n_ = document.getElementById('swnav');
  function compact(ik) {
    if (!ik) return; ikC = ik;
    // 7/12: altijd opnieuw volgens de rechten van wie NU aangemeld is (vroeger bleef het menu van de vorige gebruiker hangen na wisselen zonder herladen)
    const alle = [...n_.querySelectorAll('a[data-f]')].filter(a => { const f = RECHT[a.dataset.f]; const mag = !f || f(ik); if (!mag) { a.style.display = 'none'; a.dataset.meer = ''; } return mag; });
    const app = document.getElementById('swapp');
    let meer = document.getElementById('swmeer');
    if (alle.length + 1 <= 6) { alle.forEach(a => { a.style.display = ''; a.dataset.meer = ''; }); if (app) app.style.display = ''; if (meer) meer.style.display = 'none'; return; }
    const fav = (leesFav() || standaardFav(ik)).filter(f => alle.some(a => a.dataset.f === f)).slice(0, MAX_FAV);
    alle.forEach(a => { const boven = a.dataset.f === 'index.html' || fav.includes(a.dataset.f) || a.classList.contains('hier'); a.style.display = boven ? '' : 'none'; a.dataset.meer = a.dataset.f === 'index.html' || fav.includes(a.dataset.f) ? '' : '1'; });
    if (app) app.style.display = 'none';
    if (!meer) { meer = document.createElement('a'); meer.href = '#'; meer.id = 'swmeer'; meer.innerHTML = '<i>☰</i>Meer'; const ikk = document.getElementById('swik'); n_.insertBefore(meer, ikk); meer.addEventListener('click', e => { e.preventDefault(); toonMeer(); }); }
    meer.style.display = '';
    meerBadge();
  }
  const MEER_GROEP = [
    ['Bestellingen & uitgifte', ['bestellen.html', 'aanvragen.html', 'uitgifte.html', 'bakken.html', 'ontvangen.html']],
    ['Voorraad', ['telling.html', 'scanronde.html', 'etiketten.html', 'eenheden.html', 'ronde.html', 'koppelen.html']],
    ['Inkoop & Exact', ['inkoop.html', 'teboeken.html', 'exact.html', 'documenten.html']],
    ['Opvolging, beheer & app', ['verlof.html', 'werklijst.html', 'beheer.html']]
  ];
  const MEER_UITLEG = { 'verlof.html': 'verlof & afwezig', 'bakken.html': 'vrij nemen', 'eenheden.html': 'rol, meter of doos', 'bestellen.html': 'materiaal vragen', 'aanvragen.html': 'orders picken', 'uitgifte.html': 'bon aan de toog', 'ontvangen.html': 'levering binnen', 'telling.html': 'voorraad tellen', 'scanronde.html': 'barcodes scannen', 'etiketten.html': 'QR-etiketten printen', 'ronde.html': "foto's nemen", 'koppelen.html': 'fotoronde → artikel', 'inkoop.html': 'bijbestellen', 'teboeken.html': 'nog in Exact zetten', 'exact.html': 'gegevens uit Exact', 'documenten.html': 'facturen & lijsten', 'werklijst.html': 'taken & goedkeuren', 'beheer.html': 'mensen & rechten' };
  function toonMeer() {
    const fav = (leesFav() || standaardFav(ikC || {}));
    const lijst = [...n_.querySelectorAll('a[data-f]')].filter(a => { const f = RECHT[a.dataset.f]; return a.dataset.f !== 'index.html' && ikC && (!f || f(ikC)); });
    const per = {}; lijst.forEach(a => { per[a.dataset.f] = a; });
    const tegel = a => {
      const f = a.dataset.f, aan = fav.includes(f), bd = a.querySelector('.bdg'), ic = a.querySelector('i');
      const naam = a.textContent.replace(ic ? ic.textContent : '', '').replace(bd ? bd.textContent : '', '').trim();
      return '<a class="t' + (a.classList.contains('hier') ? ' hier' : '') + '" href="' + a.getAttribute('href') + '"><i class="ic">' + (ic ? ic.textContent : '') + '</i><span class="nm">' + naam + '</span><span class="ui">' + (MEER_UITLEG[f] || '') + '</span>' + (bd ? '<i class="bdg">' + bd.textContent + '</i>' : '') +
        '<button type="button" class="pin' + (aan ? ' aan' : '') + '" data-pin="' + f + '" aria-label="' + (aan ? 'Losmaken uit de balk' : 'Vastzetten in de balk') + '">' + (aan ? '★' : '☆') + '</button></a>';
    };
    const gebruikt = {};
    let html = '<div class="kop"><b>Alle schermen<small>☆ = vastzetten in de balk (max ' + MAX_FAV + ')</small></b><button type="button" class="dicht" data-dicht="1" aria-label="Sluiten">✕</button></div>';
    MEER_GROEP.forEach(([titel, files]) => {
      const t = files.filter(f => per[f]).map(f => { gebruikt[f] = 1; return tegel(per[f]); });
      if (t.length) html += '<h4>' + titel + '</h4><div class="rooster">' + t.join('') + '</div>';
    });
    const rest = lijst.filter(a => !gebruikt[a.dataset.f]).map(tegel);
    const appT = '<a class="t" href="#" data-app="1"><i class="ic">📲</i><span class="nm">App</span><span class="ui">op je gsm zetten</span></a>';
    if (rest.length) html += '<h4>Overig</h4><div class="rooster">' + rest.join('') + appT + '</div>';
    else html = html.replace(/(<\/div>)$/, appT + '$1');
    const box = meerPan.firstChild; box.innerHTML = html;
    meerPan.style.display = 'block';
  }
  PC.addEventListener('change', () => { MAX_FAV = PC.matches ? 9 : 4; if (ikC) compact(ikC); });
  meerPan.addEventListener('click', e => {
    if (e.target.closest('[data-dicht]')) { meerPan.style.display = 'none'; return; }
    const p = e.target.closest('[data-pin]');
    if (p) { e.preventDefault(); e.stopPropagation(); let fav = (leesFav() || standaardFav(ikC || {})).slice(); const f = p.dataset.pin;
      if (fav.includes(f)) fav = fav.filter(x => x !== f); else { if (fav.length >= MAX_FAV) fav.shift(); fav.push(f); }
      try { localStorage.setItem(FAVK(), JSON.stringify(fav)); } catch (er) {}
      compact(ikC); toonMeer(); return; }
    const ap = e.target.closest('[data-app]'); if (ap) { e.preventDefault(); meerPan.style.display = 'none'; const app = document.getElementById('swapp'); if (app) app.click(); }
  });
  const menu = ik => { if (!ik) return;
    // 9/12: een scherm waar je geen recht op hebt (bv. via een oude link of bladwijzer) → rustig terug naar Start, met uitleg
    { const pf = (location.pathname.split('/').pop() || 'index.html'); const rf = RECHT[pf];
      if (rf && !rf(ik)) { try { sessionStorage.setItem('wise_geenrecht', (document.getElementById('kopnaam') || {}).textContent || document.title.split(' – ')[0] || pf); } catch (e) {} location.replace('index.html'); return; }
      if (pf === 'index.html' || pf === '') { let g = null; try { g = sessionStorage.getItem('wise_geenrecht'); sessionStorage.removeItem('wise_geenrecht'); } catch (e) {}
        if (g) setTimeout(() => { const t = document.getElementById('toast'); const msg = 'Het scherm "' + g.replace(/^[^\p{L}]+/u, '').trim() + '" is niet voor jou. Je bent terug op Start.'; if (window.toast) window.toast(msg); else if (t) { t.textContent = msg; t.style.display = 'block'; setTimeout(() => t.style.display = 'none', 4500); } }, 600); } }
    const h = document.documentElement; h.dataset.afboeken = ik.mag_afboeken ? 'ja' : 'nee'; h.dataset.beheer = ik.is_beheerder ? 'ja' : 'nee'; h.dataset.team = ik.mag_uitgeven ? 'ja' : 'nee'; document.querySelectorAll('#swnav a[data-f]').forEach(a => { const f = RECHT[a.dataset.f]; a.style.display = !f || f(ik) ? '' : 'none'; if (a.dataset.f === 'inkoop.html' && !ik.mag_inkoop && ik.mag_verzoek) a.innerHTML = '<i>📝</i>Inkoopvraag'; }); compact(ik); };
  let ctx = null, timer = null;
  const ontgrendel = () => { try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) {} };
  document.addEventListener('pointerdown', ontgrendel, { passive: true });
  const piep = () => { try { ontgrendel(); if (!ctx) return; [0, 0.25, 0.5].forEach((t, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = i === 2 ? 1175 : 880; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.2); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.22); }); } catch (e) {} };
  const lees = () => { try { return JSON.parse(localStorage.getItem('wise_gemeld') || '[]'); } catch (e) { return []; } };
  function balk(tekst) {
    let b = document.getElementById('swmeld');
    if (!b) { b = document.createElement('a'); b.id = 'swmeld'; b.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:95;background:#e8590c;color:#fff;font:700 16px "Hanken Grotesk",system-ui,sans-serif;padding:12px 16px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.3);text-decoration:none;max-width:92vw;text-align:center'; document.body.appendChild(b); }
    b.href = 'aanvragen.html'; b.textContent = tekst; b.style.display = 'block'; clearTimeout(b._t); b._t = setTimeout(() => b.style.display = 'none', 15000);
  }
  async function kijk(gegeven) {
    if (document.visibilityState !== 'visible') return;
    let m = gegeven; if (!m) { try { m = await window.WISE.rpc('swift_meldingen'); } catch (e) { return; } }
    if (!m || !m.team) return;
    const a = document.querySelector('#swnav a[data-f="aanvragen.html"]');
    if (a) { let bd = a.querySelector('.bdg'); if (m.nieuw > 0) { if (!bd) { bd = document.createElement('i'); bd.className = 'bdg'; a.appendChild(bd); } bd.textContent = m.nieuw; } else if (bd) bd.remove(); } meerBadge();
    if (m.printer && m.printer.probleem && m.ik_op_dienst) {
      let laatst = {}; try { laatst = JSON.parse(localStorage.getItem('wise_prnmeld') || '{}'); } catch (e) {}
      if (laatst.t !== m.printer.probleem || Date.now() - (laatst.op || 0) > 30 * 60000) {
        try { localStorage.setItem('wise_prnmeld', JSON.stringify({ t: m.printer.probleem, op: Date.now() })); } catch (e) {}
        if (!/aanvragen\.html/.test(location.pathname)) balk('🖨️ Bonprinter: ' + m.printer.probleem + ' – bestellingen komen wel door. Tik voor details.');
      }
    }
    // alleen wie nu de meldingen krijgt, wordt verwittigd; pas dan telt een bestelling als "gemeld" op dit toestel
    if (!m.ik_ontvanger) return;
    const gemeld = lees(), nieuw = (m.nrs || []).filter(n => !gemeld.includes(n));
    if (!nieuw.length) return;
    try { localStorage.setItem('wise_gemeld', JSON.stringify(gemeld.concat(nieuw).slice(-80))); } catch (e) {}
    const t = nieuw.length === 1 ? '📥 Te picken: order #' + nieuw[0] + ' – tik om te picken' : '📥 ' + nieuw.length + ' orders te picken – tik om te beginnen';
    piep(); if (navigator.vibrate) navigator.vibrate([200, 100, 200]); if (!/aanvragen\.html/.test(location.pathname)) balk(t);
    try { if ('Notification' in window && Notification.permission === 'granted') { const n = new Notification('WISE – te picken', { body: t.replace('📥 ', ''), icon: 'icon-192.png', tag: 'wise-bestelling' }); n.onclick = () => { window.focus(); location.href = 'aanvragen.html'; }; } } catch (e) {}
  }
  window.wiseMeldingKijk = m => kijk(m); // Klaarzetten geeft zijn eigen verse stand door (geen extra opvraging)
  // 9/12: rood bolletje bij 🛍️ Inkoop = nieuwe bestelverzoeken die nog niemand behandeld heeft (inkoop en beheerders)
  let itimer = null;
  // 9/12: nummertjes ook bij 📋 Te boeken en 📦 Ontvangen (uit dezelfde 'Vandaag'-lijst als het startscherm).
  // Bewust NIET bij Werklijst en Exact verbeteren: dat zijn grote lijsten zonder haast, een vast getal daar geeft alleen stress.
  const zetBdg = (f, n) => { const a = document.querySelector('#swnav a[data-f="' + f + '"]'); if (!a) return;
    let bd = a.querySelector('.bdg'); if (n > 0) { if (!bd) { bd = document.createElement('i'); bd.className = 'bdg'; a.appendChild(bd); } bd.textContent = n > 99 ? '99+' : n; } else if (bd) bd.remove(); };
  async function inkoopKijk() {
    if (document.visibilityState !== 'visible') return;
    const ik = window.WISE.ik && window.WISE.ik();
    const [n, v] = await Promise.all([
      ik && (ik.mag_inkoop || ik.is_beheerder) ? window.WISE.rpc('swift_inkoop_teller').then(Number).catch(() => null) : null,
      window.WISE.rpc('swift_vandaag', {}).catch(() => null)]);
    if (n != null) zetBdg('inkoop.html', n || 0);
    if (v && v.ok) { const t = {}; (v.kaarten || []).forEach(c => { const f = String(c.link || '').split('#')[0]; if (['teboeken.html', 'ontvangen.html'].includes(f) && c.aantal != null) t[f] = (t[f] || 0) + Number(c.aantal || 0); });
      ['teboeken.html', 'ontvangen.html'].forEach(f => zetBdg(f, t[f] || 0)); }
    meerBadge();
  }
  window.wiseInkoopKijk = () => inkoopKijk();
  function start(ik) { menu(ik); clearInterval(timer); timer = null; if (ik && ik.mag_uitgeven) { kijk(); timer = setInterval(kijk, 45000); }
    clearInterval(itimer); itimer = null; if (ik && (ik.mag_inkoop || ik.is_beheerder || ik.mag_afboeken || ik.mag_ontvangen)) { inkoopKijk(); itimer = setInterval(inkoopKijk, 60000); } }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && itimer) inkoopKijk(); });
  document.addEventListener('swift-ik', e => start(e.detail));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && timer) kijk(); });
  window.WISE.klaar().then(start).catch(() => {});
})();

// 3/12: "Even weg" – een uitgever klokt zich overdag even uit met een terug-uur (swift_weg / swift_terug, 0 n8n).
// Staat er dan geen uitgever meer op dienst, dan nemen de vervangers meteen over (push "Jij neemt over").
window.wiseWeg = (function () {
  const UUR = t => new Date(t).toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' });
  const e = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function kies() {
    return new Promise(ok => {
      const o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
      const nu = new Date(Math.ceil((Date.now() + 60 * 60000) / 900000) * 900000), std = String(nu.getHours()).padStart(2, '0') + ':' + String(nu.getMinutes()).padStart(2, '0');
      o.innerHTML = '<div style="background:light-dark(#fff,#1d2140);color:inherit;border-radius:18px;padding:18px;max-width:360px;width:100%;font:16px \'Hanken Grotesk\',system-ui,sans-serif">' +
        '<h3 style="margin:0 0 4px">⏸️ Even weg</h3><p style="margin:0 0 12px;opacity:.8">Tot wanneer ben je weg? Daarna sta je vanzelf terug op dienst.</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
        [[30, '30 minuten'], [60, '1 uur'], [120, '2 uur'], ['dag', 'Rest van de dag']].map(k => '<button type="button" data-w="' + k[0] + '" style="padding:14px 8px;border-radius:12px;border:0;background:#2a347c;color:#fff;font:700 16px inherit">' + k[1] + '</button>').join('') +
        '</div><div style="display:flex;gap:8px;align-items:center;margin-top:10px"><span>Tot</span><input type="time" value="' + std + '" style="flex:1;padding:10px;border-radius:10px;font:16px inherit">' +
        '<button type="button" data-w="uur" style="padding:12px;border-radius:12px;border:0;background:#2a347c;color:#fff;font:700 16px inherit">OK</button></div>' +
        '<button type="button" data-w="" style="margin-top:12px;width:100%;padding:12px;border-radius:12px;border:1px solid #888;background:none;color:inherit;font:16px inherit">Annuleren</button></div>';
      document.body.appendChild(o);
      o.addEventListener('click', ev => {
        const b = ev.target.closest('button[data-w]'); if (!b && ev.target !== o) return;
        const w = b ? b.dataset.w : ''; o.remove();
        if (!w) return ok(null);
        if (w === 'dag') return ok({ p_tot: 'dag' });
        if (w === 'uur') { const v = o.querySelector('input').value; return ok(v ? { p_tot: v } : null); }
        ok({ p_minuten: +w });
      });
    });
  }
  async function weg() {
    const k = await kies(); if (!k) return null;
    const r = await window.WISE.rpc('swift_weg', k);
    if (!r || !r.ok) { alert(r && r.reden === 'voorbij' ? 'Dat uur is al voorbij. Kies een later uur.' : 'Uitklokken lukte niet.'); return null; }
    alert('⏸️ Je bent even weg tot ' + UUR(r.tot) + '. ' + (r.overname ? 'De vervangers nemen over en krijgen nu de meldingen.' : (r.op_dienst || []).length ? 'Op dienst: ' + r.op_dienst.join(', ') + '.' : 'Niemand anders staat nu op dienst.'));
    return r;
  }
  async function terug() { const r = await window.WISE.rpc('swift_terug', {}); return r; }
  // korte tekst + knoppen voor in een band (Klaarzetten / startscherm)
  function html(m) {
    if (!m || !m.team) return '';
    let t = '';
    if (m.mijn_weg_tot) t += '⏸️ <b>Je bent even weg tot ' + UUR(m.mijn_weg_tot) + '.</b> <button type="button" data-weg="terug">▶️ Ik ben terug</button> <button type="button" data-weg="weg">⏱️ Ander uur</button>';
    // ook helpers/vervangers: wie even weg is, krijgt bij een overname geen meldingen (die gaan naar de anderen)
    else if (m.mijn_in_uren || m.ik_ontvanger || m.magazijn_open) t += '<button type="button" data-weg="weg">⏸️ Even weg</button>' + (m.mijn_in_uren ? '' : ' <span style="opacity:.75;font-size:.9em">dan neem je niet over als de uitgevers weg zijn</span>');
    const a = (m.weg || []).map(x => e(x.naam) + ' tot ' + UUR(x.tot));
    if (a.length) t += (t ? '<br>' : '') + '⏸️ Even weg: ' + a.join(', ') + '.';
    if (m.overname && m.ik_ontvanger) t += (t ? '<br>' : '') + '🙋 <b>Jij neemt over</b>: de uitgevers zijn even weg.';
    return t;
  }
  // klikken in een container afhandelen; na afloop herlaad()
  function koppel(el, herlaad) {
    if (!el || el._weg) return; el._weg = true;
    el.addEventListener('click', async ev => {
      const b = ev.target.closest('button[data-weg]'); if (!b) return;
      b.disabled = true;
      try { if (b.dataset.weg === 'terug') await terug(); else await weg(); } catch (x) { alert('Niet gelukt: ' + x.message); }
      b.disabled = false; if (herlaad) herlaad();
    });
  }
  return { kies, weg, terug, html, koppel };
})();

// 3/12: onbekend artikel → voorstel om aan te maken in Exact. Foto of bestand (leverbon, factuur, etiket) → AI leest
// (n8n-flow "AI-zoeken, etiket lezen", modus nieuw) → WISE kijkt of het al bestaat → voorstel komt bij Exact voorstellen.
// WISE schrijft niets in Exact: iemand maakt het artikel zelf aan; het voorstel verdwijnt vanzelf na de volgende Exact-stand.
window.wiseMagNieuw = ik => !!(ik && (ik.is_beheerder || ik.mag_uitgeven || ik.mag_afboeken || ik.mag_inkoop || ik.mag_ontvangen));
window.wiseNieuwArtikel = function (opt) {
  opt = opt || {};
  const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const K = (() => { let k = ''; try { k = localStorage.getItem('wopa_k') || ''; } catch (x) {} if (k && k.length === 23 && !k.endsWith('_')) k += '_'; return k; })();
  const o = document.createElement('div');
  o.style.cssText = 'position:fixed;inset:0;z-index:130;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:12px;overflow:auto';
  const doos = 'background:light-dark(#fff,#1d2140);color:inherit;border-radius:18px;padding:16px;max-width:560px;width:100%;margin:auto 0;font:16px "Hanken Grotesk",system-ui,sans-serif';
  const knop = 'padding:13px 14px;border-radius:12px;border:0;background:#2a347c;color:#fff;font:700 16px inherit;cursor:pointer';
  const grijs = 'padding:12px 14px;border-radius:12px;border:1px solid #888;background:none;color:inherit;font:16px inherit;cursor:pointer';
  document.body.appendChild(o);
  const dicht = () => o.remove();
  function start() {
    o.innerHTML = '<div style="' + doos + '"><h3 style="margin:0 0 4px">🆕 Nieuw artikel voorstellen</h3>' +
      '<p style="margin:0 0 12px;opacity:.85">Trek een foto van de leverbon, factuur, het etiket of de doos – of kies een bestand (foto of PDF). WISE leest het, kijkt of het al in Exact staat en stelt voor hoe je het aanmaakt. Exact zelf wordt niet aangepast.</p>' +
      '<div style="display:grid;gap:8px"><button type="button" data-n="cam" style="' + knop + '">📷 Foto trekken</button><button type="button" data-n="file" style="' + knop + ';background:#4a5578">📄 Bestand kiezen</button><button type="button" data-n="weg" style="' + grijs + '">Annuleren</button></div>' +
      '<input type="file" accept="image/*" capture="environment" data-i="cam" hidden><input type="file" accept="image/*,application/pdf" data-i="file" hidden></div>';
  }
  async function klein(f) {
    if (f.type === 'application/pdf') { if (f.size > 6e6) throw new Error('PDF te groot (max 6 MB)'); return { b64: await new Promise((ok, nok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = nok; r.readAsDataURL(f); }), mime: 'application/pdf' }; }
    const url = URL.createObjectURL(f);
    try {
      const img = await new Promise((ok, nok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nok; i.src = url; });
      const sc = Math.min(1, 2200 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return { b64: c.toDataURL('image/jpeg', 0.88).split(',')[1], mime: 'image/jpeg' };
    } finally { URL.revokeObjectURL(url); }
  }
  async function lees(f) {
    o.innerHTML = '<div style="' + doos + '"><h3 style="margin:0 0 8px">🧠 WISE leest het document…</h3><p style="margin:0;opacity:.85">Dit duurt meestal 10 à 40 seconden. Laat dit scherm open.</p></div>';
    try {
      const { b64, mime } = await klein(f);
      let d;
      if (window.__wiseNieuwMock) d = await window.__wiseNieuwMock(); else {
        const r = await fetch('https://wopariemst1.app.n8n.cloud/webhook/magazijn-foto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: K, modus: 'nieuw', foto: b64, mime }) });
        if (!r.ok) throw new Error('server gaf fout ' + r.status); d = await r.json();
      }
      if (!d.regels || !d.regels.length) throw new Error(d.fout || 'geen artikels herkend');
      const c = await window.WISE.rpc('swift_nieuw_artikel_check', { p_regels: d.regels });
      if (!c || !c.ok) throw new Error(c && c.reden === 'geen_recht' ? 'je hebt geen recht om artikels voor te stellen' : 'controle lukte niet');
      // lijkt het op iets dat al in Exact staat (andere naam)? Dan tonen, zodat er geen dubbel artikel komt.
      await Promise.all(c.regels.filter(x => !x.bestaat).map(async x => { try { const z = await window.WISE.rpc('swift_zoek', { p_q: String(x.omschrijving || '').slice(0, 80) }); x.lijkt = ((z && z.resultaten) || []).slice(0, 2); } catch (y) {} }));
      toon(c.regels, d.gelezen || '');
    } catch (x) {
      o.innerHTML = '<div style="' + doos + '"><h3 style="margin:0 0 8px">Lukte niet</h3><p>' + e(x.message) + '</p><div style="display:grid;gap:8px"><button type="button" data-n="opnieuw" style="' + knop + '">Opnieuw</button><button type="button" data-n="weg" style="' + grijs + '">Sluiten</button></div></div>';
    }
  }
  const VELD = [['code', 'Code'], ['omschrijving', 'Omschrijving'], ['artikelgroep', 'Artikelgroep'], ['eenheid', 'Eenheid'], ['kostprijs', 'Kostprijs (€)'], ['leverancier', 'Leverancier'], ['leverancierscode', 'Leverancierscode'], ['ean', 'Barcode (EAN)']];
  let regels = [], gelezen = '';
  function toon(r, g) {
    regels = r; gelezen = g;
    const n = r.filter(x => !x.bestaat && !x.al_voorgesteld).length;
    o.innerHTML = '<div style="' + doos + '"><h3 style="margin:0 0 4px">🆕 ' + r.length + ' artikel(s) gelezen</h3>' + (g ? '<p style="margin:0 0 10px;opacity:.8">' + e(g) + '</p>' : '') +
      '<p style="margin:0 0 10px;font-size:14px;opacity:.85">Kijk de voorstellen na en pas aan waar nodig. Aangevinkte regels komen bij <b>Exact voorstellen → 🆕 Nieuwe artikels</b>.</p>' +
      r.map((x, i) => {
        const al = x.bestaat ? '<div style="color:#2b8a3e;font-weight:700">✓ Bestaat al in Exact: ' + e(x.bestaat.code) + ' – ' + e(x.bestaat.omschrijving) + ' <span style="font-weight:400">(herkend op ' + e(x.bestaat.via) + ')</span></div>'
          : x.al_voorgesteld ? '<div style="color:#b35c00;font-weight:700">Al voorgesteld als ' + e(x.al_voorgesteld.code) + ' door ' + e(x.al_voorgesteld.door || '?') + '</div>' : '';
        const aan = !x.bestaat && !x.al_voorgesteld;
        const lijkt = aan && x.lijkt && x.lijkt.length ? '<div style="font-size:14px;margin-top:6px;color:#b35c00">⚠️ Lijkt op: ' + x.lijkt.map(z => '<b>' + e(z.code) + '</b> ' + e(z.omschrijving)).join(' · ') + '. Is het hetzelfde? Vink dan uit.</div>' : '';
        return '<div style="border:1px solid #8884;border-radius:14px;padding:10px 12px;margin:0 0 10px' + (aan ? '' : ';opacity:.7') + '">' +
          '<label style="display:flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" data-v="' + i + '"' + (aan ? ' checked' : ' disabled') + ' style="width:22px;height:22px">' + e(x.omschrijving) + (x.aantal ? ' <span style="font-weight:400;opacity:.7">× ' + e(x.aantal) + '</span>' : '') + '</label>' + al + lijkt +
          (aan ? '<div style="display:grid;grid-template-columns:auto 1fr;gap:4px 8px;align-items:center;margin-top:8px;font-size:14px">' + VELD.map(v => '<span style="opacity:.75">' + v[1] + '</span><input data-r="' + i + '" data-k="' + v[0] + '" value="' + e(x[v[0]] ?? '') + '" style="padding:8px;border-radius:8px;border:1px solid #8886;font:15px inherit;min-width:0">').join('') + '</div>' +
            (x.uitleg ? '<div style="font-size:13px;opacity:.75;margin-top:6px">🧠 ' + e(x.uitleg) + '</div>' : '') : '') + '</div>';
      }).join('') +
      '<div style="display:grid;gap:8px;position:sticky;bottom:0;background:inherit;padding-top:6px"><button type="button" data-n="bewaar" style="' + knop + '"' + (n ? '' : ' disabled') + '>Voorstellen (' + n + ')</button><button type="button" data-n="weg" style="' + grijs + '">' + (n ? 'Annuleren' : 'Sluiten') + '</button></div></div>';
  }
  async function bewaar(b) {
    const kies = [...o.querySelectorAll('input[data-v]:checked')].map(c => +c.dataset.v);
    if (!kies.length) { alert('Vink minstens één artikel aan.'); return; }
    const uit = kies.map(i => { const x = Object.assign({}, regels[i]); o.querySelectorAll('input[data-r="' + i + '"]').forEach(inp => { x[inp.dataset.k] = inp.value.trim() || null; }); if (x.kostprijs != null) x.kostprijs = String(x.kostprijs).replace(',', '.'); delete x.bestaat; delete x.al_voorgesteld; return x; });
    if (uit.some(x => !x.code || !x.omschrijving)) { alert('Elke aangevinkte regel heeft een code en een omschrijving nodig.'); return; }
    b.disabled = true;
    try {
      const d = await window.WISE.rpc('swift_nieuw_artikel_bewaar', { p_regels: uit, p_gelezen: gelezen || null, p_aanvraag_regel: opt.aanvraagRegel || null });
      if (!d || !d.ok) throw new Error('bewaren lukte niet');
      o.innerHTML = '<div style="' + doos + '"><h3 style="margin:0 0 8px">✓ ' + d.aantal + ' voorstel(len) klaar</h3><p>Ze staan bij <b>Exact voorstellen → 🆕 Nieuwe artikels</b>. Wie Exact bijhoudt, maakt ze daar aan.' + (d.overgeslagen ? ' ' + d.overgeslagen + ' regel(s) overgeslagen: bestaan al of zijn al voorgesteld.' : '') + '</p><button type="button" data-n="weg" style="' + knop + ';width:100%">OK</button></div>';
      if (opt.naKlaar) opt.naKlaar(d);
    } catch (x) { alert('Niet gelukt: ' + x.message); b.disabled = false; }
  }
  o.addEventListener('click', ev => {
    const b = ev.target.closest('button[data-n]'); if (!b) { if (ev.target === o && !o.querySelector('[data-n="bewaar"]')) dicht(); return; }
    const n = b.dataset.n;
    if (n === 'weg') dicht(); else if (n === 'opnieuw') start(); else if (n === 'bewaar') bewaar(b);
    else o.querySelector('input[data-i="' + n + '"]').click();
  });
  o.addEventListener('change', ev => {
    const i = ev.target.closest('input[data-i]'); if (i && i.files && i.files[0]) { lees(i.files[0]); return; }
    const v = ev.target.closest('input[data-v]'); if (v) { const k = o.querySelector('[data-n="bewaar"]'); const n = o.querySelectorAll('input[data-v]:checked').length; k.textContent = 'Voorstellen (' + n + ')'; k.disabled = !n; }
  });
  start();
};

// 1/12: locatie ingeven voor een artikel zonder locatie in Exact. Komt meteen in WISE en op de lijst "Te boeken" → "Locaties in Exact zetten".
// Kardex = K + lade (2 cijfers) + rij (2 cijfers), rek = letter + 3 cijfers (bv. A211). Geeft {locatie, tekst} terug of null.
window.wiseLocatie = function (art) {
  return new Promise(async klaar => {
    if (!window.WISE) { klaar(null); return; }
    let lijst = [], magK = true, inWise = null;
    try { const d = await window.WISE.rpc('swift_locaties', {}); if (!d.ok) { alert('Je mag geen locaties ingeven.'); klaar(null); return; } lijst = d.locaties || []; magK = d.mag_kardex !== false;
      try { const w = await window.WISE.rpc('swift_locatie_wise', { p_ids: [art.exact_id] }); inWise = (w || {})[art.exact_id] || null; } catch (e) {} } catch (e) { alert('Laden lukte niet: ' + e.message); klaar(null); return; }
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const tekst = c => /^K\d{4}$/.test(c) ? 'Kardex · lade ' + (+c.substr(1, 2)) + ' · rij ' + (+c.substr(3, 2)) : c ? 'Rek ' + c : '';
    const rekken = lijst.filter(l => !/^K\d{4}$/.test(l.code));
    const opt = (n, m) => Array.from({ length: m }, (_, i) => '<option value="' + String(i + 1).padStart(2, '0') + '">' + (i + 1) + '</option>').join('');
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Hanken Grotesk",system-ui,sans-serif';
    const ip = 'min-height:46px;border:1px solid #d0d5dd;border-radius:10px;padding:0 10px;font:inherit;font-size:17px;background:#fff;color:#14181f;width:100%';
    d.innerHTML = '<div role="dialog" aria-label="Locatie ingeven" style="background:#fff;color:#14181f;border-radius:16px;max-width:400px;width:100%;max-height:92vh;overflow:auto;padding:18px;display:flex;flex-direction:column;gap:10px">' +
      '<h2 style="margin:0;font-size:20px;color:#2a347c">📍 Waar ligt het?</h2>' +
      '<div style="font-weight:700;line-height:1.25">' + esc(art.omschrijving || art.code) + '</div><div style="font-size:13px;color:#5b6472;margin-top:-6px">' + esc(art.code) + '</div>' +
      (inWise ? '<div style="background:#fff4d6;color:#6b4c00;border-radius:10px;padding:8px 10px;font-size:14px">In WISE: <b>' + esc(tekst(inWise.locatie)) + '</b><br>In Exact: <b>' + esc(inWise.exact_was_tekst || 'geen') + '</b> (Exact blijft de baas: verandert Exact, dan volgt WISE)<button type="button" data-s="terug" style="display:block;margin-top:6px;min-height:38px;border:1px solid #6b4c00;border-radius:9px;background:transparent;color:#6b4c00;font:inherit;font-weight:700;cursor:pointer;padding:0 10px">↩︎ Terug naar Exact</button></div>'
        : art.locatie ? '<div style="font-size:14px;color:#5b6472">Nu in Exact: <b style="color:#14181f">' + esc(art.locatie) + '</b>. Een wijziging komt op de lijst om in Exact te zetten; Exact blijft de baas.</div>' : '') +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button type="button" data-s="k"' + (magK ? '' : ' disabled title="Kardex is vergrendeld"') + ' style="min-height:44px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer">🗄️ Kardex' + (magK ? '' : ' 🔒') + '</button><button type="button" data-s="r" style="min-height:44px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer">🧱 Rek</button></div>' +
      '<div id="wl-k" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><label style="font-size:13px;font-weight:700;color:#5b6472">Lade<select id="wl-lade" style="' + ip + '">' + opt(0, 30) + '</select></label><label style="font-size:13px;font-weight:700;color:#5b6472">Rij<select id="wl-rij" style="' + ip + '">' + opt(0, 20) + '</select></label></div>' +
      '<div id="wl-r" style="display:none"><label style="font-size:13px;font-weight:700;color:#5b6472">Rekcode (letter + 3 cijfers, bv. A211)<input id="wl-code" list="wl-dl" autocomplete="off" autocapitalize="characters" maxlength="6" style="' + ip + ';text-transform:uppercase"></label><datalist id="wl-dl">' + rekken.map(l => '<option value="' + esc(l.code) + '">' + esc(l.n + ' artikel(s)') + '</option>').join('') + '</datalist></div>' +
      '<div id="wl-vw" style="background:#e8ebf7;color:#2a347c;border-radius:10px;padding:10px 12px;font-weight:700"></div>' +
      '<p style="margin:0;font-size:13px;color:#5b6472">Exact wordt niet aangepast. De locatie komt op de lijst "Te boeken" zodat ze in Exact gezet wordt.</p>' +
      '<div style="display:flex;gap:8px"><button type="button" data-s="weg" style="flex:1;min-height:48px;border:0;border-radius:12px;background:#eef0f4;color:#14181f;font:inherit;font-weight:700;cursor:pointer">Annuleren</button><button type="button" data-s="ok" style="flex:2;min-height:48px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-weight:800;cursor:pointer">📍 Bewaren</button></div></div>';
    document.body.appendChild(d);
    let soort = magK ? 'k' : 'r';
    const q = s => d.querySelector(s);
    // huidige locatie voorinvullen
    const huidig = inWise ? inWise.locatie : (() => { const t = String(art.locatie || ''), m = t.match(/lade (\d+) · rij (\d+)/); if (m) return 'K' + m[1].padStart(2, '0') + m[2].padStart(2, '0'); const r = t.match(/^Rek ([A-Z]\d{3})$/); return r ? r[1] : ''; })();
    if (/^K\d{4}$/.test(huidig)) { q('#wl-lade').value = huidig.substr(1, 2); q('#wl-rij').value = huidig.substr(3, 2); if (magK) soort = 'k'; }
    else if (/^[A-Z]\d{3}$/.test(huidig)) { q('#wl-code').value = huidig; soort = 'r'; }
    const code = () => soort === 'k' ? 'K' + q('#wl-lade').value + q('#wl-rij').value : q('#wl-code').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const toon = () => {
      d.querySelectorAll('[data-s="k"],[data-s="r"]').forEach(b => { const aan = b.dataset.s === soort; b.style.background = aan ? '#2a347c' : '#fff'; b.style.color = aan ? '#fff' : '#14181f'; b.style.border = '1px solid ' + (aan ? '#2a347c' : '#d0d5dd'); });
      q('#wl-k').style.display = soort === 'k' ? 'grid' : 'none'; q('#wl-r').style.display = soort === 'r' ? 'block' : 'none';
      const c = code(), goed = /^(K\d{4}|[A-Z]\d{3})$/.test(c), bestaat = lijst.some(l => l.code === c);
      q('#wl-vw').innerHTML = goed ? esc(c) + ' = ' + esc(tekst(c)) + (bestaat ? '' : '<div style="font-size:13px;font-weight:600;color:#7a2e05;margin-top:2px">Nieuwe locatie: bestaat nog niet in Exact.</div>') : '<span style="color:#7a2e05">Vul een geldige code in (bv. A211).</span>';
      q('[data-s="ok"]').disabled = !goed; q('[data-s="ok"]').style.opacity = goed ? '1' : '.5';
    };
    const sluit = v => { d.remove(); klaar(v); };
    d.addEventListener('change', toon); d.addEventListener('input', toon);
    d.addEventListener('click', async e => {
      if (e.target === d) { sluit(null); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.s === 'k' || b.dataset.s === 'r') { if (b.dataset.s === 'k' && !magK) return; soort = b.dataset.s; toon(); if (soort === 'r') q('#wl-code').focus(); return; }
      if (b.dataset.s === 'weg') { sluit(null); return; }
      if (b.dataset.s === 'terug') {
        if (!confirm('De WISE-locatie wissen en terug de locatie van Exact gebruiken?')) return;
        b.disabled = true;
        try { const r = await window.WISE.rpc('swift_locatie_zet', { p_exact_id: art.exact_id, p_locatie: '' }); if (!r.ok) throw new Error(r.reden === 'kardex_slot' ? 'de Kardex is vergrendeld (enkel beheerders)' : r.reden); sluit({ locatie: r.locatie || '', tekst: r.tekst || '', terug: true }); }
        catch (er) { b.disabled = false; alert('Lukte niet: ' + er.message); }
        return;
      }
      if (b.dataset.s === 'ok') {
        b.disabled = true;
        try {
          const r = await window.WISE.rpc('swift_locatie_zet', { p_exact_id: art.exact_id, p_locatie: code() });
          if (!r.ok) { b.disabled = false; alert(r.reden === 'heeft_locatie' ? 'Dit artikel heeft in Exact al een locatie: ' + r.locatie + '.' : r.reden === 'vorm' ? 'Die code klopt niet. Kardex: kies lade en rij. Rek: letter + 3 cijfers, bv. A211.' : r.reden === 'kardex_slot' ? 'De Kardex is vergrendeld: enkel een beheerder mag een Kardex-locatie ingeven.' : r.reden === 'geen_recht' ? 'Je mag geen locaties ingeven.' : 'Niet bewaard (' + r.reden + ').'); return; }
          if (r.zelfde) { sluit(null); alert('Dat is al de locatie in Exact. Er is niets veranderd.'); return; }
          sluit({ locatie: r.locatie, tekst: r.tekst, nieuw: r.nieuw_in_exact, gewijzigd: !!r.exact_was });
        } catch (er) { b.disabled = false; alert('Bewaren lukte niet: ' + er.message); }
      }
    });
    toon();
  });
};

// 2/12 (rust): de uitlegtekst bovenaan een pagina is handig de eerste keer, daarna ruis.
// Eerste keer: tekst + "Begrepen ✓". Daarna ingeklapt tot een klein "ℹ️ Uitleg". 5/12: vanaf het 3e bezoek vanzelf ingeklapt.
(function () {
  const pag = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const sleutel = 'wise_uitleg_' + pag;
  function doe() {
    const p = document.querySelector('main > p.sub'); if (!p || p.dataset.uitleg) return;
    p.dataset.uitleg = '1';
    const st = document.createElement('style');
    st.textContent = '.uitlegknop{border:1px solid var(--line,#e3e6ea);background:transparent;color:var(--mute,#5b6472);border-radius:99px;padding:2px 10px;font:inherit;font-size:13px;cursor:pointer;margin:0 0 10px}.uitlegok{border:0;background:none;color:var(--blauw,#2a347c);font:inherit;font-size:13px;font-weight:700;cursor:pointer;padding:0 0 0 6px;text-decoration:underline}';
    document.head.appendChild(st);
    const knop = document.createElement('button'); knop.type = 'button'; knop.className = 'uitlegknop'; knop.textContent = 'ℹ️ Uitleg';
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'uitlegok'; ok.textContent = 'Begrepen ✓';
    p.appendChild(ok); p.parentNode.insertBefore(knop, p.nextSibling);
    let weg = false; try { const v = localStorage.getItem(sleutel); weg = v === 'weg'; if (!weg && v !== 'open') { const n = (+localStorage.getItem(sleutel + '_n') || 0) + 1; localStorage.setItem(sleutel + '_n', n); if (n >= 3) { weg = true; localStorage.setItem(sleutel, 'weg'); } } } catch (e) {}
    const zet = w => { p.style.display = w ? 'none' : ''; knop.style.display = w ? '' : 'none'; };
    zet(weg);
    ok.addEventListener('click', () => { try { localStorage.setItem(sleutel, 'weg'); } catch (e) {} zet(true); });
    knop.addEventListener('click', () => { try { localStorage.setItem(sleutel, 'open'); } catch (e) {} zet(false); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', doe); else doe();
})();
// 8/12: WISE-logo in het midden van elke QR-code (foutcorrectie H, logo ±22 % → blijft scanbaar)
window.wiseQrLogo = (function () {
  const url = new URL('icon-192.png', location.href).href; let data = null;
  try { fetch(url).then(r => r.blob()).then(b => { const f = new FileReader(); f.onload = () => { data = f.result; }; f.readAsDataURL(b); }).catch(() => {}); } catch (e) {}
  return function (svg) {
    const m = String(svg).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/); if (!m) return svg;
    const n = +m[1], z = n * 0.22, x = (n - z) / 2, p = z * 0.12;
    return svg.replace('</svg>', '<rect x="' + (x - p) + '" y="' + (x - p) + '" width="' + (z + 2 * p) + '" height="' + (z + 2 * p) + '" rx="' + (z * 0.25) + '" fill="#fff"/><image href="' + (data || url) + '" x="' + x + '" y="' + x + '" width="' + z + '" height="' + z + '"/></svg>');
  };
})();
// 3/12: QR-code als SVG (ophaal-QR op bestellen, bonnen, ...). Laadt de kleine QR-bibliotheek pas als het nodig is.
window.wiseQrSvg = function (tekst, cel) {
  const maak = () => { const q = qrcode(0, 'H'); q.addData(String(tekst)); q.make(); return window.wiseQrLogo(q.createSvgTag({ cellSize: cel || 6, margin: 2, scalable: true })); };
  if (window.qrcode) return Promise.resolve(maak());
  return new Promise((ok, nok) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.min.js'; s.onload = () => ok(maak()); s.onerror = () => nok(new Error('QR-code kon niet laden (internet?)')); document.head.appendChild(s); });
};
window.wiseOphaalTekst = a => a && a.ophaalcode ? 'WISE-OPHAAL:' + a.nr + ':' + a.ophaalcode : '';
// 3/12: ❓ Hulp per scherm – rond knopje linksonder, kort uitleg in gewone taal (3 à 5 lijnen per scherm).
(function () {
  const HULP = {
    'index.html': ['🔍 Zoeken in de voorraad', 'Typ een stukje van de naam, de code of scan een barcode met 📷.', 'Je ziet hoeveel er in het magazijn ligt en waar het ligt.', 'Bovenaan in de balk vind je de schermen die jij gebruikt. ☰ Meer toont de rest.'],
    'bestellen.html': ['🧰 Materiaal bestellen', 'Kies de werf en zoek het materiaal: typ, spreek in met 🎤 of scan de barcode met ▥. Tik + Toevoegen.', 'Tik 📨 Bestelling versturen. Het magazijn zet het klaar en je krijgt een melding als het klaar staat.', 'Staat je bestelling op "Klaar"? Tik 📱 Toon ophaal-QR en laat het magazijn scannen. Zonder QR kan ook: zeg gewoon je naam.', 'Onder "Mijn bestellingen" volg je alles op en bevestig je dat je het ontvangen hebt.', 'Geen bereik? Bestel gewoon: WISE vraagt of je bestelling tijdelijk op je gsm bewaard mag worden en verstuurt ze vanzelf zodra je verbinding hebt.'],
    'aanvragen.html': ['📦 Picking', 'Tik een order open en tik ▶ Start picking, zodat de collega\'s weten dat jij ermee bezig bent.', 'Duid per artikel aan wat er klaarligt (of niet, of deels). Tik daarna ✅ Klaar voor afhaling: de technieker krijgt een melding.', 'Komt hij het halen? Scan zijn ophaal-QR met 📷 Scan ophaal-QR, of tik 📦 Meegeven. De bon komt dan op Te boeken.', 'Moet je overdag even weg? Tik ⏸️ Even weg en kies tot wanneer. Is er dan geen andere uitgever, dan nemen de vervangers meteen over. Op je terug-uur sta je vanzelf terug op dienst. Ook helpers kunnen ⏸️ Even weg tikken: dan nemen zij niet over en gaan de meldingen naar de andere helpers.', 'Muziek in het magazijn? Tik 📻 Radio bovenaan: kies een zender en tik ▶️ Aan. De tv zet de muziek vanzelf zachter bij elke bestelling.'],
    'uitgifte.html': ['🧾 Uitgifte aan de toog', 'Voor materiaal dat iemand meeneemt zonder bestelling. Kies wie het meeneemt, scan of zoek de artikels en tik Bewaar.', 'Brengt iemand iets terug? Kies bovenaan ↩️ Retour. Het komt dan bij Te boeken om terug op voorraad te zetten in Exact.', 'Elke bon kan je afdrukken op de bonprinter van het magazijn of op A4.'],
    'ontvangen.html': ['🚚 Levering binnen', 'Zoek de leverancier of scan een artikel van de levering.', 'Vink af wat er binnen is en tik Bewaar. Het komt bij Te boeken zodat het in Exact ingeboekt wordt.'],
    'telling.html': ['🔢 Voorraad tellen', 'Scan of zoek een artikel en typ hoeveel er echt ligt.', 'Verschillen met Exact zie je meteen. De telbon komt bij Te boeken.', 'Een verschil kan ook komen door iets dat sinds de telling uitgeboekt werd in Exact.'],
    'teboeken.html': ['📋 Te boeken in Exact', 'Hier staat alles wat nog in Exact Online moet: uitgiftes, retours, tellingen en ontvangsten.', 'Tik 📋 Kopieer, boek het in Exact en tik daarna ✓ zodat de bonnen op slot gaan.', 'WISE past Exact zelf nooit aan: dat doe jij.'],
    'inkoop.html': ['🛍️ Inkoop', 'Inkoopvragen van het magazijn (het digitale gele briefje), en – als lage voorraad aanstaat – wat onder het minimum zit.', 'Maak een inkoopbon, druk hem af of kopieer hem naar Exact. Met 📄 Orderbevestiging inlezen zet je het papier van de leverancier meteen op de inkoopbon.'],
    'verlof.html': ['🌴 Verlof', 'Vraag verlof aan (loondienst) of geef het door (onderaannemer). Halve dagen kunnen: kies dan één dag en voor- of namiddag.', 'Je krijgt een melding als je verlof goed- of afgekeurd is. Intrekken kan alleen via een goedkeurder.', 'Goedkeurders zien bovenaan wat op hen wacht, geven ziekte in en zien wie de komende 3 weken afwezig is.'],
    'exact.html': ['🔗 Exact verbeteren', 'Alles wat WISE beter weet dan Exact, als takenlijst: locaties, barcodes, leveranciers, kostprijzen, TODO-artikels, dubbels en nieuwe artikels.', 'Pas het zelf aan in Exact en vink het af. WISE schrijft zelf niets in Exact.', 'Staat een artikel nog niet in Exact? Tik 🆕 Nieuw artikel via foto of bon: WISE leest de bon en stelt code, omschrijving, groep, prijs en leverancier voor. Jij maakt het aan in Exact; het voorstel verdwijnt vanzelf.'],
    'steekproef.html': ['🔍 Steekproef', 'Elke werkdag kiest WISE een paar artikels om te tellen. Ga naar de plaats die erbij staat, tel wat er echt ligt en vul het aantal in.', 'Je ziet bewust niet hoeveel er zou moeten liggen. Klopt jouw telling niet, dan telt je collega het blind na. Pas als ook die niet klopt, krijgt de beheerder een melding.', 'Ligt het artikel ook op een andere plaats? Tel dat er dan bij.'],
    'bakken.html': ['🗃️ Vrije bakken', 'Wat in een vrije bak ligt, mag je zo nemen en afknippen. Staat er een QR-code op de bak? Scan ze en tik bij ✋ Ik neem aan wat je meeneemt (5 seconden). Zonder QR-code hoef je niets in te geven.', 'Bijna leeg? Tik 🙋 Bijna leeg: het magazijn krijgt een melding.', 'Magazijn: ➕ Uitboeken in deze bak maakt een gewone bon op Te boeken (zo gaat het in Exact uit de voorraad). 🔁 Bijvullen zet dezelfde artikels klaar. ➕ Nieuwe bak en ✎ om bakken te beheren.'],
    'eenheden.html': ['📏 Eenheden', 'Voor kabels, goten, kapjes, rollen en dozen beslis je één keer hoe het in Exact telt, hoe we het meegeven en hoe we het bestellen.', 'WISE stelt voor (groen labeltje) en waarschuwt (oranje) waar Exact niet klopt. Kies, vul de rollengte of doosinhoud in en tik ✓ Klopt – bewaren.', 'Begin bij 💡 Voorstel klaar, daarna ⚠️ Nakijken. 🖨️ Eenhedenlijst voor aan de toog = één A4 om op te hangen.'],
    'etiketten.html': ['🏷️ WISE-etiketten', 'Kies een rek, zoek artikels of neem de artikels op voorraad zonder barcode.', 'Vink aan wat je wil, kies A4-stickervel of bonprinter en druk op Printen.', 'Kleef het etiket aan het rek of op de doos. Wie het scant met 📷 in WISE, vindt meteen het juiste artikel.'],
    'documenten.html': ['📄 Documenten', 'Factuur, leverbon of artikellijst van een leverancier? Laad ze op of trek een foto.', 'Ze komen in de juiste map en WISE leest ze \'s nachts in om artikels beter te herkennen.', 'Iets dat nog niet in Exact staat? Tik 🆕 Voorstel nieuw artikel: het komt bij Exact voorstellen.'],
    'werklijst.html': ['📝 Werklijst', 'Wat nog nagekeken moet worden: categorieën, productfoto\'s en andere voorstellen.', 'Open een groep, haal het vinkje weg bij wat niet klopt en bevestig. In Exact verandert niets.'],
    'ronde.html': ['🧠 Fotoronde', 'Loop door het magazijn en trek foto\'s van etiketten, zoveel je wil (ook zonder netwerk).', 'Daarna tik je per foto het juiste artikel aan.'],
    'scanronde.html': ['📷 Barcodes scannen', 'Scan de barcode op een artikel en koppel ze aan het juiste artikel. Daarna vindt iedereen het met de camera.'],
    'koppelen.html': ['🔗 Koppelen', 'Foto\'s van de fotoronde aan het juiste artikel koppelen.', 'Ze dienen alleen om artikels te leren herkennen.'],
    'fotos.html': ['📸 Foto\'s', 'Neem een foto van een artikel zodat techniekers zien wat ze bestellen.'],
    'beheer.html': ['⚙️ Beheer', 'Vier delen: 👥 Mensen, 📦 Magazijn, 📺 Toestellen en 🧹 Systeem. Tik bovenaan op een deel om ernaartoe te springen.', 'Nieuwe mensen: 🚀 Uitrol en uitnodigen → 📨 Uitnodigen → laat de QR scannen.', 'Belletjes op de tv kies je bij 📺 Toestellen. Met ▶️ luister je voor.', 'Voor de echte start: 🧹 Schone start zet alle testbestellingen en bonnen terug op 0.']
  };
  const p = (location.pathname.split('/').pop() || 'index.html');
  const h = HULP[p]; if (!h) return;
  const st = document.createElement('style');
  // 3/12: ❓ als klein knopje rechtsboven onder de balk (scrollt mee weg, bedekt nooit knoppen of inhoud onderaan)
  st.textContent = '#swhulp{position:relative;float:right;margin:8px 0 6px 10px;z-index:5;height:30px;padding:0 10px;border-radius:999px;border:1px solid rgba(42,52,124,.25);background:light-dark(#fff,#1a1e26);color:light-dark(#2a347c,#c9d0ff);font:800 13px/1 "Hanken Grotesk",system-ui,sans-serif;cursor:pointer;opacity:.9}' +
    '#swhulp:hover{opacity:1}@media print{#swhulp,#swhulp-pan{display:none!important}}' +
    '#swhulp-pan{position:fixed;inset:0;z-index:74;background:rgba(0,0,0,.45);display:none;align-items:flex-end;justify-content:center;padding:12px;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swhulp-pan>div{background:light-dark(#fff,#1a1e26);color:light-dark(#14181f,#eef1f5);border-radius:16px;max-width:460px;width:100%;padding:16px 16px 12px;box-sizing:border-box;max-height:85vh;overflow:auto}' +
    '#swhulp-pan h3{margin:0 0 8px;color:light-dark(#2a347c,#c9d0ff);font-size:19px}#swhulp-pan ul{margin:0;padding-left:20px;font-size:15.5px;line-height:1.45}#swhulp-pan li{margin:0 0 6px}' +
    '#swhulp-pan button{margin-top:8px;width:100%;min-height:46px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-size:16px;font-weight:700;cursor:pointer}';
  document.head.appendChild(st);
  const b = document.createElement('button'); b.type = 'button'; b.id = 'swhulp'; b.textContent = '❓ Uitleg'; b.title = 'Hulp bij dit scherm'; b.setAttribute('aria-label', 'Hulp bij dit scherm');
  const pan = document.createElement('div'); pan.id = 'swhulp-pan';
  // 3/12: uitleg volgens de rol (een technieker ziet geen voorraad of locatie)
  const TECH = { 'index.html': ['🔍 Artikel zoeken', 'Typ een stukje van de naam of de code, spreek in met 🎤 of scan de barcode.', 'Je ziet de naam, de code en, als die er is, een foto. Hoeveel er in het magazijn ligt, zie je als technieker niet: daar zorgt het magazijn voor.', 'Iets nodig? Tik bovenaan op 🛒 Bestellen.'] };
  const tekst = () => { const ik = window.WISE && window.WISE.ik && window.WISE.ik(); const tech = ik && ik.is_technieker && !ik.mag_uitgeven && !ik.is_beheerder; return (tech && TECH[p]) || h; };
  const vul = () => { const t = tekst(); pan.innerHTML = '<div role="dialog" aria-label="Hulp"><h3>' + t[0] + '</h3><ul>' + t.slice(1).map(x => '<li>' + x.replace(/[<>&]/g, '') + '</li>').join('') + '</ul><button type="button">Begrepen</button>' +
    (window.WISE ? '<button type="button" class="swmeldk" style="background:transparent;color:inherit;border:1px solid rgba(127,127,127,.35)">💬 Iets melden of een idee geven</button>' : '') + '</div>';
    // 6/12: 🤖 WISE-hulp zit hier (geen zwevende knop meer die over andere knoppen ligt)
    const ik = window.WISE && window.WISE.ik && window.WISE.ik();
    if (ik && ik.ai_hulp && document.getElementById('aiknop')) pan.firstChild.querySelector('h3').insertAdjacentHTML('afterend', '<button type="button" class="swaik" style="margin:0 0 10px;background:#079455">🤖 Vraag het aan WISE-hulp</button>'); };
  vul();
  pan.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('.swmeldk')) { pan.style.display = 'none'; if (window.wiseMeld) window.wiseMeld(); return; }
    if (e.target.closest && e.target.closest('.swaik')) { pan.style.display = 'none'; const a = document.getElementById('aiknop'); if (a) a.click(); return; }
    if (e.target === pan || e.target.tagName === 'BUTTON') pan.style.display = 'none';
  });
  b.addEventListener('click', () => { vul(); pan.style.display = 'flex'; });
  // 6/12: in de pagina zelf (float rechts bovenaan), zodat titels en knoppen er netjes omheen lopen en er nooit iets onder verdwijnt (ook niet na scrollen)
  const plaats = () => {};
  const zet = () => { const m = document.querySelector('main') || document.body; m.insertBefore(b, m.firstChild); document.body.appendChild(pan); };
  if (document.body) zet(); else document.addEventListener('DOMContentLoaded', zet);
})();
// 3/12: de oude n8n-adressen die gewoon databankwerk zijn, gaan nu rechtstreeks naar WISE (met de eigen login).
// Alleen AI-werk (Gemini: zoeken, etiket lezen, kader, online zoeken, tellen, spraak-reserve) en Drive-uploads blijven via n8n.
(function () {
  if (!window.WISE) return;
  const FOTOS = 'artikel-fotos';
  const naarBlob = b64 => { const s = atob(String(b64).replace(/^data:[^,]*,/, '')); const a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }); };
  async function teken(paden) {
    const p = [...new Set(paden.filter(Boolean))]; if (!p.length) return {};
    await WISE.klaar(); const { data, error } = await WISE.client().storage.from(FOTOS).createSignedUrls(p, 3600);
    if (error) return {}; const m = {}; (data || []).forEach(x => { if (x.signedUrl) m[x.path] = x.signedUrl; }); return m;
  }
  async function oplaad(pad, b64) {
    await WISE.klaar(); const { error } = await WISE.client().storage.from(FOTOS).upload(pad, naarBlob(b64), { contentType: 'image/jpeg', upsert: false });
    if (error) throw new Error('foto opladen lukte niet: ' + error.message);
  }
  const rnd = () => Date.now() + '-' + Math.random().toString(36).slice(2, 6);
  const R = (fn, a) => WISE.rpc(fn, a);
  const DIRECT = {
    'magazijn-werklijst': () => R('swift_werklijst'),
    'magazijn-werklijst-actie': b => R('swift_werklijst_actie', { p_actie: b.actie, p_ids: (b.ids || []).map(Number), p_categorie_id: b.categorie_id ? Number(b.categorie_id) : null, p_nieuwe_naam: b.nieuwe_naam || null, p_ouder_id: b.ouder_id ? Number(b.ouder_id) : null }),
    'magazijn-categorie-inhoud': b => R('swift_categorie_inhoud', { p_actie: b.actie || 'lijst', p_categorie_id: Number(b.categorie_id), p_exact_ids: b.exact_ids || null, p_naar_id: b.naar_id ? Number(b.naar_id) : null, p_nieuwe_naam: b.nieuwe_naam || null, p_ouder_id: b.ouder_id ? Number(b.ouder_id) : null }),
    'magazijn-stockfoto-lijst': async () => { const d = await R('swift_stockfoto_lijst'); const u = await teken((d.items || []).map(i => i.pad)); d.items = (d.items || []).map(i => Object.assign({}, i, { url: u[i.pad] || null })); return d; },
    'magazijn-stockfoto-actie': b => R('swift_stockfoto_actie', { p_id: Number(b.id), p_status: b.status }),
    'magazijn-fotos-lijst': async b => { const d = await R('swift_fotos_lijst', { p_exact_id: b.exact_id }); const u = await teken((d.fotos || []).map(f => f.pad)); d.fotos = (d.fotos || []).map(f => { const x = Object.assign({}, f, { url: u[f.pad] || null }); delete x.pad; return x; }); return d; },
    'magazijn-foto-actie': async b => { const d = await R('swift_foto_actie', { p_id: Number(b.id), p_actie: b.actie }); if (d.ok && d.pad) { try { await WISE.client().storage.from(FOTOS).remove([d.pad]); } catch (e) {} } return d; },
    'magazijn-foto-toevoegen': async b => {
      const soort = b.soort === 'catalogus' ? 'catalogus' : 'etiket', pad = b.exact_id + '/' + soort + '-' + rnd() + '.jpg';
      if (String(b.foto || '').length < 1000) throw new Error('geen foto');
      await oplaad(pad, b.foto);
      return R('swift_foto_inschrijven', { p_exact_id: b.exact_id, p_pad: pad, p_soort: soort, p_voorstel_id: b.voorstel_id ? Number(b.voorstel_id) : null });
    },
    'magazijn-artikel-info': b => R('swift_artikel_info', { p_exact_id: b.exact_id }),
    'magazijn-kennis-actie': b => R('swift_kennis_actie', { p_actie: b.actie, p_exact_id: b.exact_id || null, p_id: b.id ? Number(b.id) : null, p_soort: b.soort || null, p_waarde: b.waarde || null, p_leverancier: b.leverancier || null }),
    'magazijn-categorie-actie': b => R('swift_categorie_actie', { p_actie: b.actie, p_exact_id: b.exact_id || null, p_categorie_id: b.categorie_id != null ? Number(b.categorie_id) : null, p_naam_categorie: b.naam_categorie || null, p_ouder_id: b.ouder_id ? Number(b.ouder_id) : null }),
    'magazijn-bevestig': async b => {
      let pad = null;
      if (b.exact_id && String(b.foto || '').length > 1000) { pad = b.exact_id + '/' + rnd() + '.jpg'; try { await oplaad(pad, b.foto); } catch (e) { pad = null; } }
      return R('swift_bevestig', { p_q: b.q || '', p_zoek_id: Number.isFinite(Number(b.zoek_id)) && b.zoek_id != null ? Number(b.zoek_id) : null, p_exact_id: b.exact_id || null, p_leren: b.leren !== false, p_pad: pad, p_gelezen: b.gelezen || null, p_soort: b.soort || null });
    },
    'magazijn-ean-reeks': b => R('swift_ean_reeks', { p_items: b.items || [] }),
    // 6/12: foto's lezen via de database (Gemini via pg_net), geen n8n meer
    'magazijn-foto': async b => {
      const d = await window.wiseFotoLees(b.foto, b.mime);
      if (b.zoek && d.tekst) { try { const z = await R('swift_zoek', { p_q: d.tekst }); if (z) { d.q = z.q || d.tekst; d.zoek_id = z.zoek_id; d.resultaten = z.resultaten || []; } } catch (e) {} }
      return d;
    }
  };
  // foto kleiner maken tot hij door de database mag (max ~230 000 tekens base64)
  async function krimp(b64) {
    if (String(b64).length <= 230000) return b64;
    const img = await new Promise((ok, nok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => nok(new Error('foto onleesbaar')); i.src = 'data:image/jpeg;base64,' + b64; });
    let max = 1400, q = 0.8, uit = b64;
    for (let n = 0; n < 6 && uit.length > 230000; n++) {
      const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      uit = c.toDataURL('image/jpeg', q).split(',')[1]; max = Math.round(max * 0.8); q = Math.max(0.6, q - 0.05);
    }
    if (uit.length > 230000) throw new Error('foto te groot');
    return uit;
  }
  const FOUT = { leeg: 'geen foto ontvangen', te_groot: 'foto te groot', te_veel: 'te veel foto\'s dit uur, probeer straks opnieuw', geen_recht: 'je hebt geen recht', niet_ingelogd: 'je bent niet aangemeld', geen_sleutel: 'AI-sleutel ontbreekt in de database' };
  window.wiseFotoLees = async (foto, mime) => {
    const b64 = await krimp(foto);
    const s = await R('swift_foto_lees', { p_data: b64, p_mime: mime || 'image/jpeg' });
    if (!s || !s.ok) throw new Error(FOUT[s && s.reden] || (s && s.reden) || 'foto lezen lukte niet');
    const t0 = Date.now();
    while (Date.now() - t0 < 80000) {
      await new Promise(r => setTimeout(r, Date.now() - t0 < 6000 ? 1200 : 2000));
      const a = await R('swift_foto_antwoord', { p_id: s.id });
      if (!a || a.ok === false || a.fout) throw new Error(FOUT[a && (a.reden || a.fout)] || (a && (a.fout || a.reden)) || 'foto lezen lukte niet');
      if (a.klaar) { const r = a.resultaat || {}; return { tekst: r.tekst || '', wat: r.wat === 'onbekend' ? '' : (r.wat || ''), gelezen: r.gelezen || '' }; }
    }
    throw new Error('foto lezen duurde te lang');
  };
  window.wiseDirect = (path, body) => DIRECT[path] ? DIRECT[path](body || {}) : null;
})();
// 3/12: in donkere modus waren de titels (donkerblauw) bijna onleesbaar → lichtblauw in het donker, gewoon blauw in het licht
(function () { const s = document.createElement('style'); s.textContent = 'main h1,main .kop>b{color:light-dark(#2a347c,#c9d0ff)!important}'; document.head.appendChild(s); })();

// 3/12 laat: voorraadkleur voor techniekers (enkel de stand, nooit een aantal)
window.wiseVz = function (vz, verwacht) {
  const T = { ruim: ['🟢', 'Op voorraad', '#1b7f3b'], beperkt: ['🟡', 'Beperkt', '#8a6a00'], bijna_op: ['🟠', 'Bijna op', '#b45309'], geen: ['🔴', 'Niet op voorraad', '#b91c1c'] };
  const t = T[vz]; if (!t) return '';
  // 4/12: staat het besteld bij de leverancier (open inkooporder in Exact, alleen gelezen)? Dan ook wanneer het verwacht wordt.
  let w = '';
  if (verwacht && (vz === 'geen' || vz === 'bijna_op')) {
    let d = null; try { if (verwacht.datum && verwacht.datum >= new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Brussels' })) d = new Intl.DateTimeFormat('nl-BE', { weekday: 'short', day: 'numeric', month: 'numeric', timeZone: 'Europe/Brussels' }).format(new Date(verwacht.datum + 'T12:00:00')); } catch (e) {}
    w = '<span class="wvw" style="display:block;font-size:12px;font-weight:600;color:var(--mute,#5b6472);white-space:normal">🚚 Besteld bij de leverancier' + (d ? ', verwacht ' + d : '') + '</span>';
  }
  return '<span class="wvz" style="display:inline-block;font-size:12px;font-weight:700;color:' + t[2] + ';white-space:nowrap">' + t[0] + ' ' + t[1] + '</span>' + w;
};

// 4/12: WISE spreekt terug (stem van het toestel zelf, Nederlands; geen n8n). Geeft een belofte die klaar is als de zin uit is.
window.wisePraat = function (tekst) {
  return new Promise(ok => {
    try {
      const ss = window.speechSynthesis; if (!ss || !window.SpeechSynthesisUtterance) return ok(false);
      ss.cancel();
      const u = new SpeechSynthesisUtterance(String(tekst || ''));
      const stemmen = ss.getVoices() || [];
      u.voice = stemmen.find(v => /nl[-_]BE/i.test(v.lang)) || stemmen.find(v => /^nl/i.test(v.lang)) || null;
      u.lang = u.voice ? u.voice.lang : 'nl-BE'; u.rate = 1.02;
      let klaar = false; const af = () => { if (!klaar) { klaar = true; ok(true); } };
      u.onend = af; u.onerror = af; setTimeout(af, Math.min(60000, 1500 + String(tekst).length * 90));
      ss.speak(u);
    } catch (e) { ok(false); }
  });
};
try { if (window.speechSynthesis) { window.speechSynthesis.getVoices(); window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices(); } } catch (e) {}

// 4/12: uitgifte-eenheden – wat is "1 stuk" in Exact? Drie soorten:
//   pak  = 1 stuk in Exact is een rol/doos/set met `per` meter of stuks (de meeste artikels: "koelleiding rol 20 meter")
//   knip = Exact telt per meter, het magazijn knipt af
//   heel = Exact telt per meter, maar alleen hele rollen van `per` meter gaan mee
// Is er niets ingesteld, dan leidt WISE het voorzichtig af uit de omschrijving (afgeleid: true) – alleen om te waarschuwen en om te tonen.
window.wiseEh = (function () {
  const MV = { rol: 'rollen', doos: 'dozen', zak: 'zakken', set: 'sets', pak: 'pakken', haspel: 'haspels', ring: 'ringen', verpakking: 'verpakkingen' };
  const mv = (n, vp) => Number(n) === 1 ? vp : (MV[vp] || vp + 's');
  const g = n => { const v = Number(n); return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', ','); };
  const num = s => Number(String(s).replace(',', '.'));
  function afleiden(oms) {
    const o = String(oms || '');
    if (/per\s*(?:lopende\s*)?meter\b|\/\s*m\b|\bper\s*m\b|\bper\s*mtr\b/i.test(o)) return { soort: 'knip', eenheid: 'm', afgeleid: true };
    let m = o.match(/\b(rol|haspel|ring)\s*(?:van\s*)?(\d+(?:[.,]\d+)?)\s*(?:m|meter|mtr)\b/i);
    if (m) return { soort: 'pak', eenheid: 'm', per: num(m[2]), verpakking: m[1].toLowerCase(), afgeleid: true };
    m = o.match(/\b(\d+(?:[.,]\d+)?)\s*(?:m|meter|mtr)\s*(?:op\s*)?(rol|haspel|ring)\b/i);
    if (m) return { soort: 'pak', eenheid: 'm', per: num(m[1]), verpakking: m[2].toLowerCase(), afgeleid: true };
    m = o.match(/\b(\d+(?:[.,]\d+)?)\s*m(?:eter|tr)?\.?\s*$/i);
    if (m && /kabel|vobs|xvb|xgb|exvb|draad|slang|leiding|buis|tape|koord/i.test(o) && num(m[1]) >= 5) return { soort: 'pak', eenheid: 'm', per: num(m[1]), verpakking: 'rol', afgeleid: true };
    m = o.match(/\b(?:per|set\s*van|zak\s*van|doos\s*van|pak\s*van|pak)\s*(\d+)\s*(?:stuks?|st)?\b/i);
    if (m && num(m[1]) > 1) return { soort: 'pak', eenheid: 'st', per: num(m[1]), verpakking: /set/i.test(o) ? 'set' : /zak/i.test(o) ? 'zak' : /doos/i.test(o) ? 'doos' : 'pak', afgeleid: true };
    return null;
  }
  const eenheidWoord = (e, n) => e === 'm' ? (n === 1 ? 'meter' : 'meter') : e === 'st' ? (Number(n) === 1 ? 'stuk' : 'stuks') : e;
  // korte uitleg bij een aantal (in de eenheid van Exact)
  function tekst(e, aantal, gevraagd) {
    if (!e) return '';
    const a = Number(aantal), vp = e.verpakking || (e.eenheid === 'm' ? 'rol' : 'pak'), q = e.afgeleid ? ' (uit de omschrijving)' : '';
    if (e.soort === 'pak' && e.per > 0) return (gevraagd ? g(gevraagd) + ' ' + e.eenheid + ' → ' : '') + '📦 ' + g(a) + ' ' + mv(a, vp) + ' van ' + g(e.per) + ' ' + e.eenheid + ' = ' + g(a * e.per) + ' ' + e.eenheid + q;
    if (e.soort === 'heel' && e.per > 0) { const st = Math.ceil(a / e.per); return (gevraagd && gevraagd !== a ? g(gevraagd) + ' ' + e.eenheid + ' → ' : '') + '📦 ' + st + ' ' + mv(st, vp) + ' van ' + g(e.per) + ' ' + e.eenheid + ' = ' + g(st * e.per) + ' ' + e.eenheid + q; }
    if (e.soort === 'knip') return '✂️ ' + g(a) + ' ' + (e.eenheid || 'm') + ' (afknippen)' + q;
    if (e.soort === 'stuk' && e.per > 1 && a >= e.per) { const d = Math.floor(a / e.per), r = a - d * e.per; return '📦 ' + g(a) + ' stuks = ' + d + ' ' + mv(d, e.verpakking || 'doos') + ' van ' + g(e.per) + (r ? ' + ' + g(r) + ' los' : ''); }
    return '';
  }
  // hetzelfde, om voor te lezen
  function zin(e, aantal, gevraagd) {
    if (!e) return '';
    const a = Number(aantal), vp = e.verpakking || (e.eenheid === 'm' ? 'rol' : 'pak'), w = eenheidWoord(e.eenheid, 2);
    if (e.soort === 'pak' && e.per > 0) return g(a) + ' ' + mv(a, vp) + ' van ' + g(e.per) + ' ' + w + (gevraagd ? ', samen ' + g(a * e.per) + ' ' + w : '');
    if (e.soort === 'heel' && e.per > 0) { const st = Math.ceil(a / e.per); return st + ' ' + mv(st, vp) + ' van ' + g(e.per) + ' ' + w + ', samen ' + g(st * e.per) + ' ' + w; }
    return '';
  }
  // ongewoon veel? (bv. 20 rollen koelleiding = 400 m) → vragen of het meters/stuks waren
  function verdacht(e, aantal) {
    if (!e || e.soort !== 'pak' || !(e.per > 1)) return false;
    const a = Number(aantal);
    return e.eenheid === 'm' ? a >= 4 && a * e.per >= 60 : a >= 5 && a * e.per >= 25;
  }
  // x meter/stuks gevraagd → aantal verpakkingen (naar boven)
  const naarPak = (e, n) => Math.max(1, Math.ceil(Number(n) / e.per));
  return { afleiden, tekst, zin, verdacht, naarPak, mv, g, eenheidWoord };
})();

// 4/12: 🤖 WISE-hulp – AI-assistent, alleen voor wie het recht ai_hulp heeft (standaard enkel de eigenaar).
// De vraag gaat via de databank naar Gemini (0 n8n). De hulp leest alleen; een voorstel wordt pas uitgevoerd na ✓, via de gewone functies.
(function () {
  if (!window.WISE) return;
  const st = document.createElement('style');
  st.textContent = '#aiknop{position:fixed;right:14px;bottom:84px;z-index:70;width:56px;height:56px;border-radius:50%;border:0;background:#2a347c;color:#fff;font-size:28px;box-shadow:0 6px 18px rgba(0,0,0,.25);cursor:pointer;display:none}' +
    '#aipan{position:fixed;inset:0;z-index:85;background:rgba(0,0,0,.5);display:none;align-items:flex-end;justify-content:center;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#aipan>div{background:#fff;color:#14181f;width:100%;max-width:560px;height:86vh;border-radius:18px 18px 0 0;display:flex;flex-direction:column}' +
    '#aipan .kop{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #e4e7ec}#aipan .kop b{flex:1;color:#2a347c!important;font-size:18px}#aipan .kop button{border:0;background:#eef0f4;color:#2a347c!important;border-radius:10px;min-height:40px;padding:0 12px;font:inherit;font-weight:700;cursor:pointer}' +
    '#aipan .log{flex:1;overflow:auto;padding:12px 14px;display:flex;flex-direction:column;gap:10px}#aipan .m{max-width:88%;padding:10px 12px;border-radius:14px;font-size:15px;line-height:1.4;white-space:pre-wrap}' +
    '#aipan .ik{align-self:flex-end;background:#2a347c;color:#fff;border-bottom-right-radius:4px}#aipan .hulp{align-self:flex-start;background:#f1f3f7;border-bottom-left-radius:4px}#aipan .mf{background:#fef3f2;color:#b42318}' +
    '#aipan .kn{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#aipan .kn button{min-height:38px;border:1px solid #2a347c;background:#fff;color:#2a347c;border-radius:10px;font:inherit;font-weight:700;padding:0 10px;cursor:pointer}#aipan .kn button.ja{background:#079455;border-color:#079455;color:#fff}' +
    '#aipan .oo{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:6px;font-size:13px;color:#5b6472}#aipan .oo button{min-height:34px;border:1px solid #d0d5dd;background:#fff;color:#14181f;border-radius:10px;font:inherit;font-size:14px;padding:0 10px;cursor:pointer}' +
    '#aipan .vs{margin-top:8px;padding:8px;border:1px dashed #079455;border-radius:10px;background:#f6fef9}' +
    '#aipan form{display:flex;gap:6px;padding:10px;border-top:1px solid #e4e7ec}#aipan input{flex:1;min-height:48px;border:1px solid #d0d5dd;background:#fff!important;color:#14181f!important;border-radius:12px;padding:0 12px;font:inherit;font-size:16px}#aipan form button{min-width:48px;min-height:48px;border:0;border-radius:12px;background:#2a347c;color:#fff;font-size:20px;cursor:pointer}#aipan form button.mic{background:#f79009}#aipan form button.mic.on{animation:aip 1s infinite}@keyframes aip{50%{opacity:.5}}' +
    '#aipan .tips{display:flex;flex-wrap:wrap;gap:6px}#aipan .tips button{border:1px solid #d0d5dd;background:#fff;color:#14181f!important;text-align:left;border-radius:999px;min-height:36px;padding:0 12px;font:inherit;font-size:14px;cursor:pointer}';
  document.head.appendChild(st);
  const knop = document.createElement('button'); knop.id = 'aiknop'; knop.type = 'button'; knop.title = 'WISE-hulp'; knop.textContent = '🤖'; document.body.appendChild(knop);
  const pan = document.createElement('div'); pan.id = 'aipan';
  pan.innerHTML = '<div role="dialog" aria-label="WISE-hulp"><div class="kop"><b>🤖 WISE-hulp</b><button type="button" data-a="wis">Nieuw</button><button type="button" data-a="dicht">✕</button></div><div class="log"></div>' +
    '<form><input placeholder="Vraag iets… (bv. wat moet ik nog doen?)" maxlength="1000" enterkeyhint="send"><button type="button" class="mic" title="Inspreken">🎤</button><button title="Versturen">➤</button></form></div>';
  document.body.appendChild(pan);
  const log = pan.querySelector('.log'), inp = pan.querySelector('input');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let gesprek = []; try { gesprek = JSON.parse(sessionStorage.getItem('wise_ai') || '[]') || []; } catch (e) {}
  const bewaar = () => { try { sessionStorage.setItem('wise_ai', JSON.stringify(gesprek.slice(-20))); } catch (e) {} };
  // 4/12: WISE-hulp per rol (aan/uit per persoon in Beheer). Voorbeelden volgens wie het gebruikt.
  const rol = () => { const ik = window.WISE && WISE.ik && WISE.ik(); return !ik ? 'technieker' : ik.is_beheerder ? 'beheer' : (ik.mag_uitgeven || ik.mag_ontvangen || ik.mag_tellen) ? 'magazijn' : 'technieker'; };
  const TIPSR = {
    beheer: ['Wat moet ik nog doen voor 4/1?', 'Welke techniekers hebben nog geen meldingen?', 'Hoe stel ik de koelleidingen in als rol?', 'Waarom staat er een bestelling ter goedkeuring?'],
    magazijn: ['Wat moet ik nu doen?', 'Wat doe ik als iets niet op voorraad is?', 'Hoe werkt een backorder?', 'Hoe geef ik een retour in?'],
    technieker: ['Staat mijn bestelling al klaar?', 'Hoe haal ik mijn order af met de pickbon?', 'Hoe bestel ik kabel per meter?', 'Hoe bestel ik zonder bereik?']
  };
  const TIPS = { map: f => (TIPSR[rol()] || TIPSR.technieker).map(f) };
  // 10/12: alle blokken van Beheer (de databank laat alleen toe wat deze persoon mag)
  const GROEPEN = ['v-mensen', 'v-opvolging', 'v-magazijn', 'v-toestellen', 'v-systeem', 'klaargroep', 'nieuwgroep', 'uitgroep', 'tfgroep', 'rgroep', 'mpgroep', 'vlgroep', 'adoptgroep', 'dvgroep', 'nieuwsgroep', 'medgroep',
    'bpgroep', 'mrgroep', 'gvgroep', 'vlotgroep', 'aitgroep', 'loggroep', 'instgroep', 'vzgroep', 'sgroep', 'pjgroep', 'spgroep', 'etgroep', 'tgroep', 'geluidgroep', 'pgroep', 'lampgroep', 'vkgroep', 'meldgroep', 'systeemgroep', 'schoongroep'];
  function teken() {
    log.innerHTML = (gesprek.length ? '' : '<div class="m hulp">Dag! Ik ken WISE en kijk mee naar de stand van vandaag. Vraag gerust iets, of tik op een voorbeeld. ' + (rol() === 'beheer' ? 'Ik verander zelf niets: een voorstel voer je zelf uit met ✓.' : 'Ik verander zelf niets.') + '</div><div class="tips">' + TIPS.map(t => '<button type="button" data-tip="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>') +
      gesprek.map((g, i) => '<div class="m ' + (g.rol === 'ik' ? 'ik' : g.fout ? 'hulp mf' : 'hulp') + '">' + esc(String(g.tekst == null ? '' : g.tekst).replace(/\*\*/g, '')) +
        ((g.ga_naar || []).length ? '<div class="kn">' + g.ga_naar.map(x => '<button type="button" data-ga="' + esc(x.doel) + '">➜ ' + esc(x.titel) + '</button>').join('') + '</div>' : '') +
        (g.voorstel || []).map((v, j) => '<div class="vs">💡 ' + esc(v.uitleg) + (v.gedaan ? '<br><b>' + esc(v.gedaan) + '</b>' : '<div class="kn"><button type="button" class="ja" data-vs="' + i + ':' + j + '">✓ Doe het</button></div>') + '</div>').join('') +
        // 10/12: 👍/👎 per antwoord; niet zeker of 👎 → snel via Iets melden (zo ziet de beheerder wat WISE-hulp nog moet leren)
        (g.rol === 'hulp' && g.id && !g.fout ? '<div class="oo">' + (g.zeker === false ? '<span>Niet helemaal zeker.</span> ' : '') +
          (g.oordeel ? '<span>' + (g.oordeel > 0 ? '👍 Bedankt!' : '👎 Genoteerd.') + '</span>' : '<span>Geholpen?</span><button type="button" data-oo="' + i + ':1">👍</button><button type="button" data-oo="' + i + ':-1">👎</button>') +
          ((g.zeker === false || g.oordeel < 0) ? '<button type="button" data-meld="1">💬 Vraag het aan een collega</button>' : '') + '</div>' : '') + '</div>').join('');
    log.scrollTop = log.scrollHeight;
  }
  function gaNaar(d) {
    if (d === 'ik') { pan.style.display = 'none'; const ik = document.getElementById('swik'); if (ik) ik.click(); return; }
    if (GROEPEN.includes(d)) { if (/beheer\.html/.test(location.pathname)) { pan.style.display = 'none'; const el = document.getElementById(d); if (el) { if (window.beheerToonVan) window.beheerToonVan(el); if (el.tagName === 'DETAILS') el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; } location.href = 'beheer.html#' + d; return; }
    if (/^[a-z]+\.html(#[a-z]+)?$/.test(d)) location.href = d;
  }
  async function uitvoeren(v) {
    const a = v.args || {};
    if (v.actie === 'vakken_maken') { let n = 0; for (const naam of (a.namen || []).slice(0, 50)) { const r = await WISE.rpc('swift_ophaalvak_zet', { p_id: null, p_zone: a.zone || '', p_naam: String(naam) }); if (r && r.ok) n++; } return n + ' vak(ken) aangemaakt.'; }
    if (v.actie === 'instelling') { const r = await WISE.rpc('swift_instelling_zet', { p_sleutel: String(a.sleutel), p_waarde: String(a.waarde) }); if (!r || !r.ok) throw new Error('niet gelukt'); return 'Ingesteld: ' + a.sleutel + ' = ' + a.waarde; }
    if (v.actie === 'recht') { const r = await WISE.rpc('swift_recht_zet', { p_id: a.gebruiker_id, p_recht: String(a.recht), p_aan: !!a.aan }); if (!r || !r.ok) throw new Error('niet gelukt'); return 'Recht ' + a.recht + (a.aan ? ' aangezet.' : ' uitgezet.'); }
    throw new Error('onbekend voorstel');
  }
  const wacht = ms => new Promise(r => setTimeout(r, ms));
  let bezig = false;
  async function vraag(t) {
    t = String(t || '').trim(); if (t.length < 2 || bezig) return;
    bezig = true; gesprek.push({ rol: 'ik', tekst: t }); gesprek.push({ rol: 'hulp', tekst: '… even denken' }); teken(); inp.value = '';
    const plek = gesprek.length - 1;
    try {
      const r = await WISE.rpc('swift_ai_vraag', { p_vraag: t, p_eerder: gesprek.slice(0, -2).filter(g => !g.fout).map(g => ({ rol: g.rol, tekst: g.tekst })), p_scherm: (location.pathname.split('/').pop() || 'index.html') });
      if (!r || !r.ok) throw new Error(r && r.reden === 'geen_sleutel' ? (rol() === 'beheer' ? 'Nog niet gekoppeld: zet de Gemini-sleutel in de Supabase Vault (naam gemini_api_key).' : 'WISE-hulp is nog niet gekoppeld. Vraag het aan de beheerder.') : r && r.reden === 'te_veel' ? 'Even rustig: maximaal 60 vragen per uur.' : 'Dat lukte niet (' + ((r && r.reden) || 'onbekend') + ').');
      let a = null;
      for (let i = 0; i < 60; i++) { await wacht(i < 5 ? 800 : 1500); a = await WISE.rpc('swift_ai_antwoord', { p_id: r.id }); if (a && a.klaar) break; }
      if (!a || !a.klaar) throw new Error('Geen antwoord gekregen. Probeer opnieuw.');
      if (a.status === 'fout') throw new Error(a.fout || 'De AI antwoordde niet goed.');
      const d = a.antwoord || {};
      gesprek[plek] = { rol: 'hulp', id: r.id, zeker: d.zeker !== false, tekst: d.antwoord || '(geen antwoord)', ga_naar: d.ga_naar || [], voorstel: d.voorstel || [] };
    } catch (e) { gesprek[plek] = { rol: 'hulp', tekst: e.message, fout: true }; }
    finally { bezig = false; bewaar(); teken(); }
  }
  knop.addEventListener('click', () => { pan.style.display = 'flex'; teken(); setTimeout(() => inp.focus(), 50); });
  // 10/12: op Start een duidelijke knop naar WISE-hulp (zelf antwoorden vinden in plaats van iemand te moeten vragen)
  (function startKnop() {
    if (!/(^|\/)(index\.html)?$/.test(location.pathname)) return;
    let n = 0; const t = setInterval(() => { const ik = WISE.ik && WISE.ik(), f = document.getElementById('f');
      if ((ik && f) || ++n > 50) { clearInterval(t); if (!ik || !ik.ai_hulp || !f || document.getElementById('aistart')) return;
        const c = document.createElement('button'); c.type = 'button'; c.id = 'aistart'; c.textContent = '🤖 Hoe werkt iets? Vraag het aan WISE-hulp';
        c.style.cssText = 'display:block;width:100%;margin:8px 0 4px;min-height:44px;border:1px dashed #2a347c;border-radius:12px;background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer';
        c.onclick = () => knop.click(); f.insertAdjacentElement('afterend', c); } }, 100);
  })();
  pan.querySelector('form').addEventListener('submit', e => { e.preventDefault(); vraag(inp.value); });
  pan.addEventListener('click', async e => {
    if (e.target === pan) { pan.style.display = 'none'; return; }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'dicht') { pan.style.display = 'none'; return; }
    if (b.dataset.a === 'wis') { gesprek = []; bewaar(); teken(); return; }
    if (b.dataset.tip) return vraag(b.dataset.tip);
    if (b.dataset.meld) { pan.style.display = 'none'; if (window.wiseMeld) window.wiseMeld(); return; }
    if (b.dataset.oo) { const [i, w] = b.dataset.oo.split(':').map(Number), g = gesprek[i]; if (!g) return; g.oordeel = w; bewaar(); teken();
      try { await WISE.rpc('swift_ai_oordeel', { p_id: g.id, p_goed: w > 0 }); } catch (e) {} return; }
    if (b.dataset.ga) return gaNaar(b.dataset.ga);
    if (b.classList.contains('mic')) { if (!window.wiseSpreek || !window.wiseSpreek({ knop: b, doorlopend: true, stilte: 2000, luister: () => { inp.placeholder = 'Ik luister…'; }, tussen: t => { inp.value = t; }, klaar: (t, ruw) => { inp.placeholder = 'Vraag iets…'; vraag(ruw || t); }, niets: m => { inp.placeholder = m; } })) alert('Inspreken werkt niet in deze browser.'); return; }
    if (b.dataset.vs) {
      const [i, j] = b.dataset.vs.split(':').map(Number), v = gesprek[i] && gesprek[i].voorstel && gesprek[i].voorstel[j]; if (!v) return;
      if (!confirm('Uitvoeren?\n\n' + v.uitleg)) return;
      b.disabled = true;
      try { v.gedaan = '✓ ' + await uitvoeren(v); } catch (er) { v.gedaan = '✕ Lukte niet: ' + er.message; }
      bewaar(); teken();
    }
  });
  // 6/12: de zwevende 🤖-knop blijft verborgen; WISE-hulp opent via ❓ Uitleg → 🤖 (lag anders over knoppen)
  const toonKnop = () => { knop.style.display = 'none'; };
  document.addEventListener('swift-ik', e => toonKnop(e.detail));
  try { toonKnop(WISE.ik && WISE.ik()); } catch (e) {}
})();
// ---- 4/12: offline bestellen – wachtrij op deze gsm ----
// Een bestelling zonder verbinding blijft (met toestemming van de technieker) op de gsm staan en vertrekt vanzelf
// zodra er weer verbinding is, op eender welke WISE-pagina. Elke bestelling heeft een vaste sleutel: dubbel versturen kan niet.
(function () {
  const K = 'wise_wachtrij';
  const lees = () => { try { const l = JSON.parse(localStorage.getItem(K) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } };
  const schrijf = l => { try { if (l.length) localStorage.setItem(K, JSON.stringify(l)); else localStorage.removeItem(K); } catch (e) {} teken(); document.dispatchEvent(new CustomEvent('wise-wachtrij', { detail: l })); };
  const st = document.createElement('style');
  st.textContent = '#swwacht{position:fixed;left:8px;right:8px;bottom:8px;z-index:60;max-width:520px;margin:0 auto;border-radius:12px;padding:10px 12px;font:600 14px/1.35 "Hanken Grotesk",system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.25);display:none}' +
    '#swwacht.w{background:#fff4d6;color:#5a3d00}#swwacht.f{background:#fde2e1;color:#7a1410}#swwacht a{color:inherit;text-decoration:underline;margin-left:6px}';
  document.head.appendChild(st);
  let bal = null;
  function teken() {
    const l = lees(); if (!document.body) return;
    if (!bal) { bal = document.createElement('div'); bal.id = 'swwacht'; bal.setAttribute('role', 'status'); document.body.appendChild(bal); }
    const fout = l.filter(x => x.fout), ophier = /bestellen\.html$/i.test(location.pathname);
    if (!l.length || ophier) { bal.style.display = 'none'; return; } // op Bestellen staat het al bovenaan de pagina
    bal.className = fout.length ? 'f' : 'w'; bal.style.display = 'block';
    bal.innerHTML = fout.length
      ? '⚠️ ' + (fout.length === 1 ? 'Een offline bestelling kon niet vertrekken' : fout.length + ' offline bestellingen konden niet vertrekken') + ': ' + esc(fout[0].fout) + (ophier ? '' : '<a href="bestellen.html">Bekijk</a>')
      : '📴 ' + (l.length === 1 ? '1 bestelling' : l.length + ' bestellingen') + ' (' + esc(l.map(x => x.werf).join(', ')) + ') ' + (l.length === 1 ? 'staat' : 'staan') + ' op je gsm en ' + (l.length === 1 ? 'vertrekt' : 'vertrekken') + ' vanzelf zodra je verbinding hebt' + (l.some(x => x.dicht) ? ' en bestellen open is' : '') + '.';
  }
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let bezig = false;
  async function stuur() {
    if (bezig || !navigator.onLine || !window.WISE) return; const l = lees(); if (!l.some(x => !x.fout)) return;
    bezig = true;
    try {
      const ik = await WISE.klaar().catch(() => null); if (!ik || ik.offline) return;
      for (const x of lees()) {
        if (x.fout) continue;
        if (x.van && x.van !== ik.id) continue; // bestelling van iemand anders op dit toestel: niet onder deze naam versturen
        let d;
        try { d = await WISE.rpc('swift_aanvraag_nieuw', x.args); }
        catch (e) { if (WISE.netFout(e)) break; const n = lees(); const y = n.find(z => z.sleutel === x.sleutel); if (y) { y.fout = e.message; schrijf(n); } continue; }
        const n = lees(), i = n.findIndex(z => z.sleutel === x.sleutel); if (i < 0) continue;
        if (d && d.ok) {
          n.splice(i, 1); schrijf(n);
          const t = '📨 Je offline bestelling voor ' + x.werf + ' is verstuurd (#' + d.nr + ').';
          if (window.toast) window.toast(t); try { navigator.vibrate && navigator.vibrate(120); } catch (e) {}
        } else if (d && d.reden === 'dicht') { if (!n[i].dicht) { n[i].dicht = true; schrijf(n); } }
        else { n[i].fout = d && d.reden === 'project' ? 'geen werf gekozen' : 'niet aanvaard (' + ((d && d.reden) || 'onbekend') + ')'; schrijf(n); }
      }
    } finally { bezig = false; }
  }
  window.wiseWachtrij = {
    lijst: lees,
    zet(x) { const l = lees(); if (!l.find(z => z.sleutel === x.sleutel)) l.push(x); schrijf(l); },
    weg(sleutel) { schrijf(lees().filter(z => z.sleutel !== sleutel)); },
    stuur
  };
  const start = () => { teken(); if (lees().length) setTimeout(stuur, 1500); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  addEventListener('online', () => setTimeout(stuur, 1500));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') stuur(); });
  setInterval(() => { if (lees().some(x => !x.fout)) stuur(); }, 60000);
})();

// 5/12: 💬 Iets melden – vanuit elk scherm (❓ Uitleg → Iets melden). Gaat naar de beheerders (lijst in Beheer), met het scherm, het toestel en de versie erbij.
window.wiseMeld = function (open) {
  if (!window.WISE) return;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pagina = (location.pathname.split('/').pop() || 'index.html');
  const versie = (() => { const s = [...document.scripts].map(x => x.src).find(x => /nav\.js\?v=/.test(x)); return s ? s.split('v=')[1] : ''; })();
  const toestel = (() => { const u = navigator.userAgent; const os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : 'ander';
    const br = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Safari\//.test(u) ? 'Safari' : /Firefox\//.test(u) ? 'Firefox' : 'browser';
    return os + ' · ' + br + ' · ' + innerWidth + '×' + innerHeight + (matchMedia('(display-mode: standalone)').matches ? ' · app' : ''); })();
  if (!document.getElementById('swmeld-stijl')) {
    const st = document.createElement('style'); st.id = 'swmeld-stijl';
    st.textContent = '#swmeld{position:fixed;inset:0;z-index:76;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;padding:12px;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
      '#swmeld>div{background:light-dark(#fff,#1a1e26);color:light-dark(#14181f,#eef1f5);border-radius:16px;max-width:480px;width:100%;padding:16px;box-sizing:border-box;max-height:90vh;overflow:auto}' +
      '#swmeld h3{margin:0 0 4px;color:light-dark(#2a347c,#c9d0ff);font-size:20px}#swmeld p{margin:0 0 10px;font-size:14.5px;opacity:.85}' +
      '#swmeld .srt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}#swmeld .srt button{min-height:46px;border:1px solid rgba(127,127,127,.35);border-radius:12px;background:transparent;color:inherit;font:inherit;font-weight:700;font-size:15px;cursor:pointer}' +
      '#swmeld .srt button.aan{background:#2a347c;color:#fff;border-color:#2a347c}' +
      '#swmeld textarea{width:100%;box-sizing:border-box;min-height:110px;border:1px solid rgba(127,127,127,.45);border-radius:12px;padding:10px;font:inherit;font-size:16px;background:transparent;color:inherit}' +
      '#swmeld .knop{margin-top:8px;width:100%;min-height:50px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}#swmeld .knop.lc{background:transparent;color:inherit;font-weight:600}' +
      '#swmeld .mm{border-top:1px solid rgba(127,127,127,.3);margin-top:12px;padding-top:8px;font-size:14.5px}#swmeld .mm div{padding:6px 0;border-bottom:1px solid rgba(127,127,127,.15)}#swmeld .mm small{opacity:.75}#swmeld .mm .ant{display:block;margin-top:3px;padding:6px 8px;border-radius:8px;background:light-dark(#eef7e6,#1f2a18)}' +
      '#swmeld .ctx{font-size:12.5px;opacity:.7;margin-top:6px}';
    document.head.appendChild(st);
  }
  const d = document.createElement('div'); d.id = 'swmeld';
  let soort = 'probleem';
  d.innerHTML = '<div role="dialog" aria-label="Iets melden"><h3>💬 Iets melden</h3><p>Loopt er iets mis, mis je iets of heb je een idee? Schrijf het hier. De beheerders krijgen het meteen te zien.</p>' +
    '<div class="srt"><button type="button" data-s="probleem" class="aan">⚠️ Probleem</button><button type="button" data-s="idee">💡 Idee</button><button type="button" data-s="vraag">❓ Vraag</button></div>' +
    '<textarea maxlength="2000" placeholder="Wat gebeurde er? Wat wou je doen?"></textarea>' +
    '<div class="ctx">Gaat mee: scherm <b>' + esc(pagina) + '</b> · ' + esc(toestel) + (versie ? ' · versie ' + esc(versie) : '') + '</div>' +
    '<button type="button" class="knop stuur">Versturen</button><button type="button" class="knop lc sluit">Sluiten</button><div class="mm"></div></div>';
  document.body.appendChild(d);
  const ta = d.querySelector('textarea'), mm = d.querySelector('.mm');
  const ST = { nieuw: '🆕 nieuw', bezig: '🔧 wordt bekeken', klaar: '✅ afgehandeld', niet: 'ℹ️ beantwoord' };
  const lijst = async () => {
    try { const l = await WISE.rpc('swift_meldingen_mijn'); if (!l || !l.length) { mm.innerHTML = ''; return; }
      mm.innerHTML = '<b>Jouw meldingen</b>' + l.slice(0, 8).map(m => '<div><small>' + new Date(m.gemaakt).toLocaleDateString('nl-BE', { day: 'numeric', month: 'numeric' }) + ' · ' + (ST[m.status] || esc(m.status)) + '</small><br>' + esc(m.tekst.length > 140 ? m.tekst.slice(0, 140) + '…' : m.tekst) +
        (m.antwoord ? '<span class="ant">↪ ' + esc(m.antwoord) + '</span>' : '') + '</div>').join('');
    } catch (e) {}
  };
  lijst();
  d.addEventListener('click', async e => {
    if (e.target === d || e.target.closest('.sluit')) { d.remove(); return; }
    const s = e.target.closest('button[data-s]'); if (s) { soort = s.dataset.s; d.querySelectorAll('.srt button').forEach(b => b.classList.toggle('aan', b === s)); ta.placeholder = soort === 'idee' ? 'Wat zou je handig vinden?' : soort === 'vraag' ? 'Wat wil je weten?' : 'Wat gebeurde er? Wat wou je doen?'; return; }
    const k = e.target.closest('.stuur'); if (!k) return;
    const t = ta.value.trim(); if (t.length < 3) { ta.focus(); return; }
    k.disabled = true; k.textContent = 'Versturen…';
    try {
      const r = await WISE.rpc('swift_melding_maak', { p_soort: soort, p_tekst: t, p_pagina: pagina, p_toestel: toestel, p_versie: versie });
      if (!r || !r.ok) throw new Error(r && r.reden === 'te_veel' ? 'Je stuurde vandaag al veel meldingen. Probeer morgen opnieuw of bel het magazijn.' : 'Versturen lukte niet.');
      ta.value = ''; k.textContent = '✅ Verstuurd – bedankt!'; setTimeout(() => { k.disabled = false; k.textContent = 'Versturen'; }, 2500); lijst();
    } catch (er) { k.disabled = false; k.textContent = 'Versturen'; alert(WISE.netFout && WISE.netFout(er) ? 'Geen verbinding. Probeer opnieuw als je terug verbinding hebt.' : er.message); }
  });
  setTimeout(() => ta.focus(), 60);
};
if (location.hash === '#mijnmeldingen' && window.WISE) { const go = () => setTimeout(() => window.wiseMeld(), 400); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); }
// 5/12: 🆕 Wat is nieuw – na een update ziet iedereen het bericht voor zijn groep één keer (beheer zet het in Beheer → 🆕 Wat is nieuw).
(function () {
  if (!window.WISE || /tv\.html|printstation\.html|kastje/.test(location.pathname)) return;
  let gedaan = false;
  const toon = async () => {
    if (gedaan) return; gedaan = true;
    try { if (sessionStorage.getItem('wise_nieuws_t') && Date.now() - Number(sessionStorage.getItem('wise_nieuws_t')) < 30 * 60e3) return; } catch (e) {}
    if (WISE.offline && WISE.offline()) return;
    let l; try { l = await WISE.rpc('swift_nieuws_open'); } catch (e) { return; }
    try { sessionStorage.setItem('wise_nieuws_t', String(Date.now())); } catch (e) {}
    if (!l || !l.length) return;
    const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const d = document.createElement('div'); d.id = 'swnieuws';
    d.style.cssText = 'position:fixed;inset:0;z-index:78;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:14px;font-family:"Hanken Grotesk",system-ui,sans-serif';
    d.innerHTML = '<div role="dialog" aria-label="Wat is nieuw" style="background:light-dark(#fff,#1a1e26);color:light-dark(#14181f,#eef1f5);border-radius:18px;max-width:460px;width:100%;max-height:85vh;overflow:auto;padding:18px;box-sizing:border-box">' +
      '<div style="font-size:13px;font-weight:800;letter-spacing:1.5px;color:#93c03f">WISE · NIEUW</div>' +
      l.map(x => '<h3 style="margin:8px 0 4px;font-size:19px;color:light-dark(#2a347c,#c9d0ff)">🆕 ' + esc(x.titel) + '</h3><div style="white-space:pre-wrap;font-size:15.5px;line-height:1.45">' + esc(x.tekst) + '</div>').join('') +
      '<button type="button" style="margin-top:14px;width:100%;min-height:50px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer">Begrepen 👍</button></div>';
    d.querySelector('button').onclick = () => { d.remove(); WISE.rpc('swift_nieuws_gezien', { p_ids: l.map(x => x.id) }).catch(() => {}); };
    document.body.appendChild(d);
  };
  document.addEventListener('swift-ik', e => { if (e.detail && e.detail.id) setTimeout(toon, 1200); });
  WISE.klaar().then(ik => { if (ik && ik.id) setTimeout(toon, 1200); }).catch(() => {});
})();
// 5/12: 📻 Radio op de magazijn-tv. Alleen uitgevers (en beheerders) kiezen de zender en zetten hem aan of uit (0 n8n).
// De tv speelt de stream zelf en zet hem even zachter bij elke bestelling die binnenkomt, aangenomen wordt, klaarstaat of meegaat.
// Zenders zoeken gebeurt rechtstreeks op dit toestel via radio-browser.info (vrije zenderlijst); alleen https-streams.
window.wiseRadio = async function () {
  if (!window.WISE) return;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RB = ['https://de1.api.radio-browser.info', 'https://de2.api.radio-browser.info', 'https://fi1.api.radio-browser.info', 'https://all.api.radio-browser.info'];
  async function rbZoek(pad) {
    for (const s of RB) {
      try {
        const c = new AbortController(), t = setTimeout(() => c.abort(), 7000);
        const r = await fetch(s + pad, { signal: c.signal }); clearTimeout(t);
        if (r.ok) { const l = await r.json(); return (Array.isArray(l) ? l : []).filter(x => /^https:\/\//.test(x.url_resolved || '') && x.lastcheckok !== 0); }
      } catch (e) {}
    }
    throw new Error('De zenderlijst is nu niet bereikbaar. Je kan ook zelf een link plakken.');
  }
  if (!document.getElementById('swradio-stijl')) {
    const st = document.createElement('style'); st.id = 'swradio-stijl';
    st.textContent = '#swradio{position:fixed;inset:0;z-index:77;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;padding:10px;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
      '#swradio>div{background:light-dark(#fff,#1a1e26);color:light-dark(#14181f,#eef1f5);border-radius:18px;max-width:520px;width:100%;padding:16px;box-sizing:border-box;max-height:92vh;overflow:auto}' +
      '#swradio *{box-sizing:border-box}#swradio h3{margin:0;color:light-dark(#2a347c,#c9d0ff);font-size:21px}#swradio h4{margin:16px 0 6px;font-size:15px;letter-spacing:.5px;text-transform:uppercase;opacity:.75}' +
      '#swradio p,#swradio .uitl{margin:4px 0;font-size:14px;opacity:.8;line-height:1.4}' +
      '#swradio .nu{display:flex;align-items:center;gap:12px;margin:12px 0;padding:12px;border-radius:14px;background:light-dark(#eef0fb,#232a45)}' +
      '#swradio .lg{width:52px;height:52px;border-radius:50%;background:#fff;flex:none;display:flex;align-items:center;justify-content:center;font-size:26px;overflow:hidden;border:1px solid rgba(127,127,127,.25)}#swradio .lg img{width:100%;height:100%;object-fit:contain}' +
      '#swradio .nu b{display:block;font-size:18px}#swradio .nu small{font-size:13.5px;opacity:.8}' +
      '#swradio .aanuit{display:grid;grid-template-columns:1fr 1fr;gap:8px}#swradio .aanuit button{min-height:56px;border-radius:14px;border:2px solid rgba(127,127,127,.35);background:transparent;color:inherit;font:inherit;font-size:18px;font-weight:900;cursor:pointer}' +
      '#swradio .aanuit button.aan[data-a="1"]{background:#93c03f;border-color:#93c03f;color:#14181f}#swradio .aanuit button.aan[data-a="0"]{background:#5b6472;border-color:#5b6472;color:#fff}' +
      '#swradio .zl{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}' +
      '#swradio .z{position:relative;display:flex;align-items:center;gap:8px;min-height:56px;padding:6px 8px;border-radius:12px;border:2px solid rgba(127,127,127,.3);background:transparent;color:inherit;font:inherit;font-weight:800;font-size:14.5px;text-align:left;cursor:pointer;width:100%}' +
      '#swradio .z .lg{width:36px;height:36px;font-size:18px}#swradio .z.kies{border-color:#2a347c;background:light-dark(#e6e9fb,#2a347c)}#swradio .z .weg{position:absolute;right:-6px;top:-6px;width:26px;height:26px;border-radius:50%;border:0;background:#fde7d9;color:#7a2e05;font-size:13px;cursor:pointer;display:none}#swradio.bewerk .z:not(.kies) .weg{display:block}' +
      '#swradio input[type=range]{width:100%;accent-color:#2a347c;height:32px}#swradio .rij{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700;font-size:15px}' +
      '#swradio input[type=search],#swradio input[type=text],#swradio input[type=url],#swradio input[type=time]{width:100%;min-height:46px;border:1px solid rgba(127,127,127,.45);border-radius:12px;padding:8px 10px;font:inherit;font-size:16px;background:transparent;color:inherit}' +
      '#swradio .knop{width:100%;min-height:48px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;margin-top:8px}#swradio .knop.lc{background:transparent;color:inherit;border:1px solid rgba(127,127,127,.4);font-weight:700}' +
      '#swradio .res{display:flex;flex-direction:column;gap:6px;margin-top:8px}#swradio .res div{display:flex;align-items:center;gap:8px;padding:6px;border-radius:12px;border:1px solid rgba(127,127,127,.25)}#swradio .res .lg{width:36px;height:36px;font-size:16px}#swradio .res .n{flex:1;min-width:0}#swradio .res .n b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#swradio .res .n small{opacity:.7;font-size:12.5px}' +
      '#swradio .res button{min-height:40px;min-width:44px;border-radius:10px;border:1px solid rgba(127,127,127,.4);background:transparent;color:inherit;font:inherit;font-weight:800;cursor:pointer;padding:0 10px}#swradio .res button.plus{background:#2a347c;color:#fff;border-color:#2a347c}' +
      '#swradio .uren{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}#swradio label.ck{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:700;font-size:15px}#swradio label.ck input{width:22px;height:22px;accent-color:#2a347c}' +
      '#swradio details{margin-top:6px}#swradio summary{cursor:pointer;font-weight:800;min-height:44px;display:flex;align-items:center}#swradio .fout{color:#c0392b;font-weight:700}';
    document.head.appendChild(st);
  }
  const d = document.createElement('div'); d.id = 'swradio';
  d.innerHTML = '<div role="dialog" aria-label="Radio in het magazijn"><h3>📻 Radio in het magazijn</h3><p>Speelt op de tv in het magazijn. Bij elke bestelling die binnenkomt, aangenomen wordt, klaarstaat of meegaat, zet de tv de muziek even zachter.</p><div class="in">Laden…</div>' +
    '<button type="button" class="knop lc sluit">Sluiten</button></div>';
  document.body.appendChild(d);
  const binnen = d.querySelector('.in');
  let s = null, voor = null; // voor = voorluister-audio op dit toestel
  const stopVoor = () => { if (voor) { try { voor.pause(); } catch (e) {} voor = null; d.querySelectorAll('[data-voor]').forEach(b => b.textContent = '▶️'); } };
  const sluit = () => { stopVoor(); d.remove(); document.dispatchEvent(new CustomEvent('swift-radio')); };
  const fout = r => ({ geen_recht: 'Alleen uitgevers kunnen de radio bedienen.', zender_onbekend: 'Die zender bestaat niet meer.', speelt_nu: 'Deze zender speelt nu. Kies eerst een andere.', te_veel: 'Er staan al 60 zenders in de lijst. Verwijder er eerst een paar.', geen_https: 'Die link werkt niet op de tv (moet met https:// beginnen).', uren_omgekeerd: 'Het einduur moet na het beginuur liggen.', uur: 'Geef een uur als 07:30.' })[r && r.reden] || 'Dat lukte niet' + (r && r.reden ? ' (' + r.reden + ')' : '') + '.';
  const logo = (u, t) => u && /^https:\/\//.test(u) ? '<span class="lg"><img alt="" referrerpolicy="no-referrer" src="' + esc(u) + '" onerror="this.parentNode.textContent=\'📻\'"></span>' : '<span class="lg">' + (t || '📻') + '</span>';
  async function zet(p) {
    try { const r = await WISE.rpc('swift_radio_zet', { p }); if (!r || !r.ok) { alert(fout(r)); return; } s = r; teken(); }
    catch (e) { alert(WISE.netFout && WISE.netFout(e) ? 'Geen verbinding. Probeer opnieuw.' : e.message); }
  }
  const tijd = t => t ? new Date(t).toLocaleString('nl-BE', { weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '';
  function teken() {
    const c = s.conf, nu = s.nu || {}, z = s.zenders.find(x => x.id === c.zender_id);
    const staat = !z ? 'Nog geen zender gekozen' : !c.aan ? '⏸️ Staat uit' : nu.reden === 'buiten_uren' ? '🌙 Aan, maar speelt pas van ' + esc(c.van) + ' tot ' + esc(c.tot) + (c.weekend ? '' : ' (weekdagen)') : '🔊 Speelt nu op de tv';
    binnen.innerHTML =
      '<div class="nu">' + logo(z && z.logo) + '<div><b>' + esc(z ? z.naam : 'Geen zender') + '</b><small>' + staat + (s.door ? '<br>Laatst ingesteld door ' + esc(s.door) + ' · ' + esc(tijd(s.gewijzigd)) : '') + '</small></div></div>' +
      '<div class="aanuit"><button type="button" data-a="1" class="' + (c.aan ? 'aan' : '') + '"' + (z ? '' : ' disabled') + '>▶️ Aan</button><button type="button" data-a="0" class="' + (c.aan ? '' : 'aan') + '">⏸️ Uit</button></div>' +
      '<h4>Zender kiezen</h4>' + (s.zenders.length ? '<div class="zl">' + s.zenders.map(x => '<button type="button" class="z' + (x.id === c.zender_id ? ' kies' : '') + '" data-z="' + x.id + '">' + logo(x.logo) + '<span>' + esc(x.naam) + '</span><span class="weg" data-weg="' + x.id + '" role="button" aria-label="Verwijder ' + esc(x.naam) + '">✕</span></button>').join('') + '</div>' +
        '<button type="button" class="knop lc bew">' + (d.classList.contains('bewerk') ? '✓ Klaar met verwijderen' : '🗑️ Zenders verwijderen') + '</button>' : '<p>Nog geen zenders. Zoek er hieronder een.</p>') +
      '<h4>Volume op de tv</h4><div class="rij"><span>🔈</span><input type="range" min="5" max="100" step="5" value="' + c.volume + '" data-v="volume" aria-label="Volume"><span class="vv">' + c.volume + '%</span></div>' +
      '<div class="rij"><span style="font-weight:600;font-size:14px">Bij een bestelling even zachter tot</span><b class="zv">' + c.zacht + '%</b></div><input type="range" min="0" max="60" step="5" value="' + c.zacht + '" data-v="zacht" aria-label="Zachter bij een bestelling">' +
      '<h4>➕ Zender toevoegen</h4><input type="search" placeholder="Zoek op naam: Qmusic, Joe, Nostalgie…" class="zk" enterkeyhint="search"><div class="rij" style="margin-top:6px;gap:6px"><button type="button" class="knop zoek" style="margin:0">🔎 Zoeken</button><button type="button" class="knop lc pop" style="margin:0">🇧🇪 Populair in België</button></div><div class="res"></div>' +
      '<details><summary>🔗 Eigen link plakken</summary><input type="text" class="eNaam" placeholder="Naam van de zender" maxlength="80" style="margin-bottom:6px"><input type="url" class="eUrl" placeholder="https://…/stream.mp3"><button type="button" class="knop lc eigen">Toevoegen</button></details>' +
      '<details><summary>🕖 Speeluren</summary><div class="uren"><input type="time" class="van" value="' + esc(c.van) + '" aria-label="Van"><span>tot</span><input type="time" class="tot" value="' + esc(c.tot) + '" aria-label="Tot"></div><label class="ck"><input type="checkbox" class="wk"' + (c.weekend ? ' checked' : '') + '> Ook op zaterdag en zondag</label><button type="button" class="knop lc uur">Uren bewaren</button><p class="uitl">Buiten deze uren zwijgt de radio vanzelf. Elke werkdag om 05:45 gaat hij vanzelf aan. Zet je hem buiten de uren met de hand aan (bv. op zaterdag), dan speelt hij die dag toch.</p></details>' +
      '<details><summary>📺 Speelt op</summary>' + (s.tvs.length ? s.tvs.map(t => '<label class="ck"><input type="checkbox" class="sp" value="' + t.id + '"' + ((c.spelers || []).includes(t.id) ? ' checked' : '') + '> ' + esc(t.naam) + (t.online ? '' : ' <small style="opacity:.6">(nu niet online)</small>') + '</label>').join('') : '<p>Nog geen tv gekoppeld (Beheer → Toestellen).</p>') +
        '<p class="uitl">Niets aangevinkt = op elke tv. Later muziek via een versterker en speakers? Sluit de geluidsuitgang van de tv aan op de versterker, of zet een apart toestel met een eigen schermcode aan de versterker en vink alleen dat hier aan.</p><button type="button" class="knop lc spb">Bewaren</button></details>';
  }
  function toonRes(l) {
    const r = d.querySelector('.res');
    if (!l.length) { r.innerHTML = '<p>Niets gevonden met een stream die op de tv werkt.</p>'; return; }
    r._l = l.slice(0, 25);
    r.innerHTML = r._l.map((x, i) => '<div>' + logo(x.favicon) + '<span class="n"><b>' + esc(x.name.trim()) + '</b><small>' + esc([x.country, (x.tags || '').split(',').slice(0, 2).join(', '), x.bitrate ? x.bitrate + ' kbps' : ''].filter(Boolean).join(' · ')) + '</small></span><button type="button" data-voor="' + i + '" aria-label="Voorluisteren op deze gsm">▶️</button><button type="button" class="plus" data-plus="' + i + '">+ Kies</button></div>').join('');
  }
  async function zoekRb(pad) {
    const r = d.querySelector('.res'); r.innerHTML = '<p>Zoeken…</p>';
    try { toonRes(await rbZoek(pad)); } catch (e) { r.innerHTML = '<p class="fout">' + esc(e.message) + '</p>'; }
  }
  async function voegToe(x) {
    stopVoor();
    try {
      const r = await WISE.rpc('swift_radio_zender', { p_actie: 'nieuw', p_naam: x.naam, p_url: x.url, p_logo: x.logo || null, p_uuid: x.uuid || null, p_info: x.info || null });
      if (!r || !r.ok) { alert(fout(r)); return; }
      d.querySelector('.res') && (d.querySelector('.res').innerHTML = '');
      await zet({ zender_id: r.id });
    } catch (e) { alert(e.message); }
  }
  d.addEventListener('input', e => {
    const v = e.target.dataset && e.target.dataset.v; if (!v) return;
    d.querySelector(v === 'volume' ? '.vv' : '.zv').textContent = e.target.value + '%';
  });
  d.addEventListener('change', e => { const v = e.target.dataset && e.target.dataset.v; if (v) zet({ [v]: Number(e.target.value) }); });
  d.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('zk')) { e.preventDefault(); d.querySelector('.zoek').click(); } });
  d.addEventListener('click', async e => {
    const t = e.target;
    if (t === d || t.closest('.sluit')) { sluit(); return; }
    const a = t.closest('[data-a]'); if (a) { if (!a.disabled) zet({ aan: a.dataset.a === '1' }); return; }
    const w = t.closest('[data-weg]'); if (w) { e.stopPropagation(); const x = s.zenders.find(z => String(z.id) === w.dataset.weg); if (x && confirm(x.naam + ' uit de lijst halen?')) { const r = await WISE.rpc('swift_radio_zender', { p_actie: 'weg', p_id: x.id }); if (!r || !r.ok) alert(fout(r)); else { s = await WISE.rpc('swift_radio'); teken(); } } return; }
    const z = t.closest('[data-z]'); if (z) { if (!d.classList.contains('bewerk')) zet({ zender_id: Number(z.dataset.z) }); return; }
    if (t.closest('.bew')) { d.classList.toggle('bewerk'); teken(); return; }
    if (t.closest('.zoek')) { const q = d.querySelector('.zk').value.trim(); if (q.length < 2) { d.querySelector('.zk').focus(); return; } zoekRb('/json/stations/search?name=' + encodeURIComponent(q) + '&hidebroken=true&order=clickcount&reverse=true&limit=40'); return; }
    if (t.closest('.pop')) { zoekRb('/json/stations/search?countrycode=BE&hidebroken=true&order=clickcount&reverse=true&limit=60'); return; }
    const vb = t.closest('[data-voor]'); if (vb) {
      const x = d.querySelector('.res')._l[Number(vb.dataset.voor)]; const was = vb.textContent === '⏹️'; stopVoor(); if (was) return;
      voor = new Audio(x.url_resolved); voor.volume = .6; vb.textContent = '⏹️'; voor.play().catch(() => { vb.textContent = '⚠️'; }); return;
    }
    const pl = t.closest('[data-plus]'); if (pl) { const x = d.querySelector('.res')._l[Number(pl.dataset.plus)]; voegToe({ naam: x.name.trim(), url: x.url_resolved, logo: /^https:\/\//.test(x.favicon || '') ? x.favicon : null, uuid: x.stationuuid, info: [x.country, x.bitrate ? x.bitrate + ' kbps' : ''].filter(Boolean).join(' · ') }); return; }
    if (t.closest('.eigen')) { const n = d.querySelector('.eNaam').value.trim(), u = d.querySelector('.eUrl').value.trim(); if (!/^https:\/\//.test(u)) { alert('De link moet met https:// beginnen (anders speelt de tv hem niet).'); return; } voegToe({ naam: n || 'Zender', url: u }); return; }
    if (t.closest('.uur')) { zet({ van: d.querySelector('.van').value, tot: d.querySelector('.tot').value, weekend: d.querySelector('.wk').checked }); return; }
    if (t.closest('.spb')) { zet({ spelers: [...d.querySelectorAll('.sp:checked')].map(x => Number(x.value)) }); return; }
  });
  try { s = await WISE.rpc('swift_radio'); if (!s || !s.ok) { binnen.innerHTML = '<p class="fout">' + esc(fout(s)) + '</p>'; return; } teken(); }
  catch (e) { binnen.innerHTML = '<p class="fout">Laden lukte niet: ' + esc(e.message) + '</p>'; }
};
// 📻-balkje bovenaan Klaarzetten en Uitgifte, alleen voor uitgevers
(function () {
  if (!window.WISE || !/aanvragen\.html|uitgifte\.html/.test(location.pathname)) return;
  let b = null;
  async function vernieuw() {
    if (!b) return;
    try {
      const s = await WISE.rpc('swift_radio'); if (!s || !s.ok) { b.remove(); b = null; return; }
      const z = s.zenders.find(x => x.id === s.conf.zender_id), nu = s.nu || {};
      b.innerHTML = '📻 <b>' + (z ? z.naam.replace(/[&<>]/g, '') : 'Radio') + '</b> <span>' + (!z ? '· kies een zender' : !s.conf.aan ? '· uit' : nu.reden === 'buiten_uren' ? '· 🌙 vanaf ' + s.conf.van : '· 🔊 speelt') + '</span>';
      b.classList.toggle('aan', !!(z && s.conf.aan && nu.speel));
    } catch (e) {}
  }
  function plaats(ik) {
    if (b || !ik || !ik.mag_uitgeven) return;
    const kop = document.querySelector('.kop'); if (!kop) return;
    const st = document.createElement('style');
    st.textContent = '.swradio-b{margin-left:auto;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:4px 12px;border-radius:99px;border:1px solid rgba(127,127,127,.35);background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kop .swradio-b b,.swradio-b b{font-size:15px;color:inherit;font-weight:800;letter-spacing:0}.kop .swradio-b span,.swradio-b span{opacity:.75;font-size:13.5px;color:inherit;font-weight:600;letter-spacing:0}.swradio-b.aan{border-color:#93c03f;background:light-dark(#eef7e6,#1f2a18)}';
    document.head.appendChild(st);
    b = document.createElement('button'); b.type = 'button'; b.className = 'swradio-b'; b.setAttribute('aria-label', 'Radio in het magazijn'); b.textContent = '📻 Radio';
    b.onclick = () => window.wiseRadio();
    kop.appendChild(b); vernieuw();
    if (location.hash === '#radio') setTimeout(() => window.wiseRadio(), 300);
  }
  document.addEventListener('swift-radio', vernieuw);
  document.addEventListener('swift-ik', e => plaats(e.detail));
  WISE.klaar().then(plaats).catch(() => {});
})();
// 5/12: 🧠 slimme wachter. Kijkt bij het bewaren of een aantal heel ongewoon is (×10 van normaal, of meters waar Exact rollen telt).
// Vraagt dan één keer "klopt dit?". Blokkeert nooit: lukt de controle niet (geen verbinding, uitgeschakeld), dan gaat alles gewoon door.
window.wiseWachter = (function () {
  const NORM = {}, EH = {};
  const g = n => { const v = Number(n); return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', ','); };
  async function laad(ids) {
    const nodig = [...new Set(ids.filter(id => id && !(id in NORM)))];
    if (!nodig.length || !window.WISE) return;
    try {
      // 6/12: swift_eenheid_wacht = ingestelde eenheid, anders een zeker voorstel uit facturen/naam
      const [n, e] = await Promise.all([WISE.rpc('swift_normaal', { p_ids: nodig.slice(0, 200) }), WISE.rpc('swift_eenheid_wacht', { p_ids: nodig.slice(0, 300) })]);
      nodig.forEach(id => { NORM[id] = (n || {})[id] || null; EH[id] = (e || {})[id] || null; });
    } catch (er) { /* niet erg: dan geen controle */ }
  }
  // modus: 'uit' (uitgeven/bestellen), 'in' (inkoop), 'telling'
  function vlag(r, modus) {
    const n = NORM[r.exact_id], a = Number(r.aantal); if (!(a > 0) && modus !== 'telling') return '';
    // 6/12: geen eenheid gekend? Dan wat de naam zegt (bv. "rol 100 m", "per 25 stuks")
    const e = EH[r.exact_id] || (window.wiseEh && window.wiseEh.afleiden(r.omschrijving)) || null;
    const naam = String(r.omschrijving || r.code || '').slice(0, 50);
    const vpw = e && (e.verpakking || (e.eenheid === 'm' ? 'rol' : 'doos')), mvv = k => window.wiseEh ? window.wiseEh.mv(k, vpw) : vpw, ew = e && (e.eenheid === 'm' ? 'meter' : 'stuks');
    if (modus === 'telling') {
      const v = Number(r.voorraad);
      // 6/12: geteld in stuks/meters bij een rol/doos-artikel (ook als de Exact-voorraad zelf al fout is)
      if (e && e.soort === 'pak' && e.per > 1 && a >= e.per && a >= 20 && a % e.per === 0) return naam + ': geteld ' + g(a) + ' – Exact telt per ' + vpw + ' van ' + g(e.per) + ' ' + (e.eenheid === 'm' ? 'm' : 'stuks') + '. Tel je ' + ew + '? ' + g(a) + ' ' + ew + ' = ' + g(a / e.per) + ' ' + mvv(a / e.per) + '.';
      if (r.voorraad != null && isFinite(v) && v > 0 && a > 0 && (a / v >= 10 || v / a >= 10) && Math.abs(a - v) >= 10) return naam + ': geteld ' + g(a) + ', Exact zegt ' + g(v) + (e && e.soort === 'pak' && e.eenheid === 'm' ? ' (Exact telt per ' + (e.verpakking || 'rol') + ' van ' + g(e.per) + ' m: tel je meters?)' : ' – rollen/dozen of stuks/meters?');
      return '';
    }
    // 6/12: rol/doos-artikel en een aantal dat op meters/stuks lijkt (500 bij een rol van 100 m, 300 bij een doos van 50)
    if (e && e.soort === 'pak' && e.per > 1 && a >= e.per && a >= 20 && (a % e.per === 0 || (n && Number(modus === 'in' ? n.in : n.uit) > 0 && a >= 10 * Number(modus === 'in' ? n.in : n.uit))))
      return naam + ': ' + g(a) + ' – in Exact is 1 = ' + vpw + ' van ' + g(e.per) + ' ' + (e.eenheid === 'm' ? 'm' : 'stuks') + '. Bedoel je ' + g(a) + ' ' + ew + ' = ' + g(Math.round(a / e.per * 100) / 100) + ' ' + mvv(a / e.per) + '?';
    // 6/12: artikel per meter en een heel klein aantal bij inkoop/ontvangst (3 = 3 rollen?)
    if (e && (e.soort === 'knip' || e.soort === 'heel') && modus === 'in' && a <= 10 && (e.rol > 0 || (n && Number(n.in) >= 50)))
      return naam + ': ' + g(a) + ' – in Exact telt dit artikel in meter' + (n && Number(n.in) >= 50 ? ' (meestal ±' + g(n.in) + ')' : '') + '. Zijn het ' + g(a) + ' rol(len)? Dan is het ' + (e.rol > 0 ? g(a * e.rol) + ' m' : 'het aantal meter op de rollen') + '.';
    const med = n && Number(modus === 'in' ? n.in : n.uit), cnt = n && Number(modus === 'in' ? n.in_n : n.uit_n);
    if (med > 0 && cnt >= 3 && a >= Math.max(10 * med, med + 20)) return naam + ': ' + g(a) + ' – meestal ±' + g(med) + '. Klopt dat, of is het een andere eenheid (rol/doos/meter)?';
    return '';
  }
  // geeft true als je mag doorgaan
  async function controle(regels, modus) {
    try {
      const l = (regels || []).filter(r => r && r.exact_id);
      if (!l.length) return true;
      await Promise.race([laad(l.map(r => r.exact_id)), new Promise(ok => setTimeout(ok, 2500))]);
      // 6/12: uitboeken kan alleen in de eenheid van Exact. Telt Exact per rol of doos (ingesteld), dan geen halve rollen/dozen.
      if (modus !== 'telling') { const half = l.filter(r => { const e = EH[r.exact_id], a = Number(r.aantal); return e && e.bron === 'ingesteld' && (e.soort === 'pak' || e.soort === 'stuk') && a > 0 && !Number.isInteger(a); });
        if (half.length) { alert('📏 Dit kan niet in Exact:\n\n• ' + half.slice(0, 6).map(r => String(r.omschrijving || r.code || '').slice(0, 50) + ': ' + g(r.aantal) + ' – Exact telt per ' + (EH[r.exact_id].soort === 'pak' ? (EH[r.exact_id].verpakking || 'rol') + ' van ' + g(EH[r.exact_id].per) + ' ' + (EH[r.exact_id].eenheid === 'm' ? 'm' : 'stuks') : 'stuk')).join('\n• ') + '\n\nGeef hele ' + (half.some(r => EH[r.exact_id].soort === 'pak') ? 'rollen/dozen' : 'stuks') + ' in.'); return false; } }
      const v = l.map(r => vlag(r, modus)).filter(Boolean);
      if (!v.length) return true;
      return confirm('🧠 Even nakijken:\n\n• ' + v.slice(0, 6).join('\n• ') + '\n\nOK = klopt zo, gewoon bewaren.\nAnnuleren = ik pas het aan.');
    } catch (e) { return true; }
  }
  return { controle, laad, vlag };
})();

// 6/12: 🛍️ Aankoophulp – hoe komt het binnen van de leverancier (per stuk, doos van x, per meter, rol van x m)
// en hoe telt Exact het? Geeft de omrekening, een prijscontrole en een tip voor Exact. Exact zelf wordt nooit aangepast.
window.wiseAankoop = (function () {
  const g = n => { const v = Number(n); return !isFinite(v) ? '?' : Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', ','); };
  const LEV = { stuk: k => [1, 'st'], doos: k => [Number(k.per), 'st'], meter: k => [1, 'm'], rol: k => [Number(k.per), 'm'] };
  const levNaam = (k, n) => k.soort === 'stuk' ? (n === 1 ? 'stuk' : 'stuks') : k.soort === 'meter' ? (n === 1 ? 'meter' : 'm') : k.soort === 'doos' ? (n === 1 ? 'doos' : 'dozen') + ' van ' + g(k.per) : (n === 1 ? 'rol' : 'rollen') + ' van ' + g(k.per) + ' m';
  const exNaam = e => !e ? '?' : e.soort === 'pak' ? (e.verpakking || (e.eenheid === 'm' ? 'rol' : 'doos')) + ' van ' + g(e.per) + ' ' + (e.eenheid === 'm' ? 'm' : 'st') : (e.soort === 'knip' || e.soort === 'heel') ? 'meter' : 'stuk';
  const exBasis = e => e.soort === 'pak' ? [Number(e.per), e.eenheid === 'm' ? 'm' : 'st'] : (e.soort === 'knip' || e.soort === 'heel') ? [1, 'm'] : [1, 'st'];
  // een goede eerste gok: onthouden > eenheid op de bon (M) > prijs gelijk aan de Exact-prijs per verpakking > per stuk
  function gok(info, leverancier, bonEenheid, bonPrijs) {
    const o = info && (info.lev || []).find(l => l.leverancier === leverancier);
    if (o) return { soort: o.soort, per: o.per, bron: 'onthouden' };
    const ex = info && info.exact, kp = info && Number(info.kp), p = Number(bonPrijs);
    if (ex && ex.soort === 'pak' && p > 0 && kp > 0 && Math.abs(p / kp - 1) < 0.25) return { soort: ex.eenheid === 'm' ? 'rol' : 'doos', per: ex.per, bron: 'gok' };
    if (/^\s*(m|mt|mtr|meter|lm)\b/i.test(String(bonEenheid || ''))) return { soort: 'meter', bron: 'gok' };
    if (ex && (ex.soort === 'knip' || ex.soort === 'heel') && !bonEenheid) return { soort: 'meter', bron: 'gok' };
    return { soort: 'stuk', bron: 'gok' };
  }
  // k = keuze leverancier; geeft { status: ok|omrekenen|onbekend|tegen, factor, tekst, tip, prijs }
  function advies(info, k, leverancier, bonPrijs) {
    if (!k || !LEV[k.soort] || ((k.soort === 'doos' || k.soort === 'rol') && !(Number(k.per) > 1))) return { status: 'kies', tekst: 'Kies hoe het binnenkomt.' };
    const ex = info && info.exact, L = LEV[k.soort](k), wie = leverancier || 'de leverancier';
    if (!ex) return { status: 'onbekend', tekst: 'WISE weet nog niet hoe Exact dit artikel telt (stuk, doos, meter of rol). Stel het in bij 📏 Eenheden, dan rekent WISE het om.', factor: null };
    const E = exBasis(ex);
    if (L[1] !== E[1]) return { status: 'tegen', tekst: wie + ' levert in ' + (L[1] === 'm' ? 'meter' : 'stuks') + ', maar Exact telt dit artikel in ' + (E[1] === 'm' ? 'meter' : 'stuks') + ' (' + exNaam(ex) + '). Is het wel hetzelfde artikel? Kijk het na.', factor: null };
    const f = L[0] / E[0], voorstel = ex.bron === 'voorstel' ? ' (de Exact-eenheid is nog een voorstel: bevestig ze in 📏 Eenheden)' : '';
    const xl = ((info && info.exact_lev) || []).find(x => x.leverancier === leverancier);
    const geenFactor = !xl || !(Number(xl.factor) > 0 && Number(xl.factor) !== 1) && /^(pc|st|stuk|stuks|pce)?$/i.test(String(xl.eenheid || '').trim());
    let prijs = '';
    const kp = info && Number(info.kp), p = Number(bonPrijs);
    if (p > 0 && kp > 0) { const verwacht = p / f; if (kp / verwacht > 1.6 || verwacht / kp > 1.6) prijs = 'Prijs op de bon € ' + g(p) + ' per ' + levNaam(k, 1) + ' → € ' + g(verwacht) + ' per ' + exNaam(ex) + ', maar in Exact € ' + g(kp) + '. Klopt de eenheid wel?'; }
    if (f === 1) return { status: 'ok', factor: 1, tekst: '✓ Zelfde als Exact: 1 ' + levNaam(k, 1) + ' bij ' + wie + ' = 1 in Exact (' + exNaam(ex) + ').' + voorstel, prijs };
    const tekst = f > 1 ? '1 ' + levNaam(k, 1) + ' bij ' + wie + ' = ' + g(f) + ' in Exact (Exact telt per ' + exNaam(ex) + ').'
                        : wie + ' levert per ' + levNaam(k, 1) + ', Exact telt per ' + exNaam(ex) + ': ' + g(1 / f) + ' ' + levNaam(k, 2) + ' = 1 in Exact. Bestel in veelvouden van ' + g(1 / f) + '.';
    const tip = geenFactor ? 'Tip voor Exact: zet bij ' + wie + ' (artikel → leveranciers) de aankoopeenheid op "' + (k.soort === 'meter' ? 'meter' : k.soort === 'stuk' ? 'stuk' : k.soort) + '" met de omrekening "' + (f > 1 ? '1 ' + levNaam(k, 1) + ' = ' + g(f) + ' × ' + exNaam(ex) : g(1 / f) + ' ' + levNaam(k, 2) + ' = 1 ' + exNaam(ex)) + '". Dan rekent Exact zelf om bij inkoop en ontvangst. Twijfel je over de richting van de factor, kijk het na met je Exact-partner.' : '';
    return { status: 'omrekenen', factor: f, tekst: tekst + voorstel, tip, prijs };
  }
  // aantal bij de leverancier ↔ aantal in Exact
  const naarExact = (n, f) => Math.round(Number(n) * f * 1000) / 1000;
  const naarLev = (n, f) => Math.round(Number(n) / f * 1000) / 1000;
  return { gok, advies, naarExact, naarLev, levNaam, exNaam, g };
})();
// 6/12: 🎄 feestsfeer per periode + groet op de feestdag zelf. Volledig in de app (geen databank, geen n8n).
// Per toestel te kiezen in ⚙️ Ik: aan / enkel groeten / uit. Testen of tonen: ?feestdatum=2026-12-25
(function () {
  const lees = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const schrijf = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const vandaag = (() => { try { const p = new URLSearchParams(location.search).get('feestdatum'); if (p && /^\d{4}-\d{2}-\d{2}$/.test(p)) { const [y, m, d] = p.split('-').map(Number); return new Date(y, m - 1, d, 12); } } catch (e) {} return new Date(); })();
  const Y = vandaag.getFullYear();
  const dag = (m, d, y) => new Date(y || Y, m - 1, d, 12);
  const plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const zelfde = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const tussen = (d, a, b) => d >= new Date(a.getFullYear(), a.getMonth(), a.getDate()) && d <= new Date(b.getFullYear(), b.getMonth(), b.getDate(), 23, 59);
  function pasen(y) { // Meeus/Jones/Butcher
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1, 12);
  }
  const P = pasen(Y);
  // sfeer: slinger + wat er even valt
  const SFEER = {
    kerst: { naam: '🎄 Eindejaarssfeer', logo: '🎄', lichtjes: ['#e03131', '#2f9e44', '#f5b301', '#1c7ed6', '#e03131', '#f5b301'], val: ['❄', '❅', '❆'], valKleur: '#8fb3e6' },
    nieuwjaar: { naam: '✨ Nieuwjaarssfeer', logo: '✨', lichtjes: ['#f5b301', '#ffd43b', '#e9ecef', '#f5b301', '#fab005'], val: ['✦', '✧', '•'], valKleur: '#e0a800' },
    winter: { naam: '❄️ Winter', logo: '❄️', slinger: '❄️', val: ['❄', '❅'], valKleur: '#8fb3e6', weinig: true },
    valentijn: { naam: '💚 Valentijn', logo: '💚', slinger: '💚', val: ['💚', '🤍'], weinig: true },
    lente: { naam: '🌷 Lente', logo: '🌷', slinger: '🌷🌼' },
    pasen: { naam: '🐣 Paassfeer', logo: '🐣', slinger: '🥚🐣🌷', val: ['🥚'], weinig: true },
    zomer: { naam: '☀️ Zomer', logo: '☀️', slinger: '' },
    belgie: { naam: '🇧🇪 Nationale feestdag', logo: '🇧🇪', vlag: true },
    herfst: { naam: '🍂 Herfst', logo: '🍂', slinger: '🍂🍁', val: ['🍂', '🍁'], weinig: true },
    halloween: { naam: '🎃 Halloween', logo: '🎃', slinger: '🎃🦇', val: ['🦇'], weinig: true }
  };
  function sfeer(d) {
    if (tussen(d, dag(12, 28), dag(12, 31)) || tussen(d, dag(1, 1), dag(1, 6))) return 'nieuwjaar';
    if (tussen(d, dag(12, 1), dag(12, 27))) return 'kerst';
    if (tussen(d, dag(2, 13), dag(2, 14))) return 'valentijn';
    if (tussen(d, plus(P, -7), plus(P, 1))) return 'pasen';
    if (tussen(d, dag(7, 20), dag(7, 21))) return 'belgie';
    if (tussen(d, dag(10, 24), dag(10, 31))) return 'halloween';
    if (tussen(d, dag(1, 7), dag(2, 28))) return 'winter';
    if (tussen(d, dag(3, 20), dag(5, 10))) return 'lente';
    if (tussen(d, dag(6, 21), dag(8, 31))) return 'zomer';
    if (tussen(d, dag(9, 22), dag(11, 20))) return 'herfst';
    return '';
  }
  // groeten op de dag zelf ({n} = voornaam)
  function groet(d) {
    const G = [
      [dag(1, 1), '🎆', 'Gelukkig nieuwjaar, {n}!', 'Een gezond, warm en sterk ' + Y + ' gewenst, van heel het WOPA-team.', 'vuurwerk'],
      [dag(2, 14), '💚', 'Fijne Valentijn, {n}!', 'Vandaag mag het wat liever. Ook voor de collega\'s. 😉'],
      [plus(P, -2), '🐣', 'Fijne Goede Vrijdag, {n}!', 'Het paasweekend komt eraan. Geniet ervan!'],
      [P, '🐣', 'Zalig Pasen, {n}!', 'Veel paaseitjes en een fijne dag gewenst.'],
      [plus(P, 1), '🐣', 'Fijne Paasmaandag, {n}!', 'Geniet van de vrije dag.'],
      [dag(5, 1), '🛠️', 'Fijne Dag van de Arbeid, {n}!', 'Vandaag mag het werk even rusten.'],
      [plus(P, 39), '☁️', 'Fijne Hemelvaartsdag, {n}!', 'Geniet van de brugdag-sfeer.'],
      [plus(P, 49), '🕊️', 'Fijn Pinksteren, {n}!', 'Een fijn lang weekend gewenst.'],
      [plus(P, 50), '🕊️', 'Fijne Pinkstermaandag, {n}!', 'Geniet nog van de vrije dag.'],
      [dag(7, 21), '🇧🇪', 'Fijne nationale feestdag, {n}!', 'Leve België! 🎉'],
      [dag(8, 15), '☀️', 'Fijne feestdag, {n}!', 'Hopelijk met een zonnetje.'],
      [dag(10, 31), '🎃', 'Happy Halloween, {n}!', 'Pas op voor spoken in het magazijn… 👻'],
      [dag(12, 6), '🎁', 'Fijne Sinterklaas, {n}!', 'Was je braaf dit jaar? 😉'],
      [dag(12, 24), '🎄', 'Fijne kerstavond, {n}!', 'Een gezellige avond gewenst, van heel het WOPA-team.', 'sneeuw'],
      [dag(12, 25), '🎄', 'Zalig kerstfeest, {n}!', 'Warme kerstdagen gewenst, van heel het WOPA-team.', 'sneeuw'],
      [dag(12, 26), '🎄', 'Fijne tweede kerstdag, {n}!', 'Geniet nog na van de feestdagen.', 'sneeuw'],
      [dag(12, 31), '🥂', 'Fijne oudejaarsavond, {n}!', 'Bedankt voor dit jaar. Tot in ' + (Y + 1) + '!', 'vuurwerk']
    ];
    const g = G.find(x => zelfde(x[0], d));
    return g ? { emoji: g[1], titel: g[2], tekst: g[3], effect: g[4] || '' } : null;
  }
  window.wiseFeest = { sfeer: () => sfeer(vandaag), naam: () => { const s = sfeer(vandaag); return s ? SFEER[s].naam : ''; }, groet: () => groet(vandaag) };

  const st = document.createElement('style');
  st.textContent = '#swnav.feest{padding-bottom:13px}#swfeest{position:absolute;left:0;right:0;bottom:1px;height:12px;pointer-events:none;overflow:hidden;display:flex;justify-content:space-around;align-items:flex-start;z-index:2}' +
    '#swfeest i{font-style:normal;font-size:11px;line-height:12px;flex:0 0 auto}' +
    '#swfeest .lj{width:7px;height:9px;border-radius:50% 50% 45% 45%;margin-top:3px;box-shadow:0 0 6px currentColor;background:currentColor;animation:swfl 2.4s ease-in-out infinite}' +
    '#swfeest .lj:nth-child(3n){animation-delay:.8s}#swfeest .lj:nth-child(3n+1){animation-delay:1.6s}' +
    '#swfeest::before{content:"";position:absolute;left:0;right:0;top:2px;height:1px;background:rgba(120,120,120,.5)}' +
    '@keyframes swfl{0%,100%{opacity:1}50%{opacity:.35}}' +
    '#swfeest.vlag{bottom:0;height:6px;background:linear-gradient(90deg,#111 0 33.3%,#fdda24 33.3% 66.6%,#ef3340 66.6%)}#swfeest.vlag::before{display:none}' +
    '#swnav .swfl{margin-left:6px;font-size:14px}' +
    '.swval{position:fixed;top:-30px;z-index:45;pointer-events:none;user-select:none;animation:swval linear forwards;will-change:transform}' +
    '@keyframes swval{to{transform:translate(var(--dx),105vh) rotate(var(--r));opacity:.15}}' +
    '#swgroet{position:fixed;inset:0;z-index:96;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,14,40,.45);animation:swgin .35s ease-out;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swgroet>div{background:#fff;color:#14181f;border-radius:20px;max-width:380px;width:100%;padding:22px 20px 18px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:swgpop .45s cubic-bezier(.2,1.4,.4,1)}' +
    '#swgroet .e{font-size:64px;line-height:1.1}#swgroet h2{margin:8px 0 6px;font-size:23px;color:#2a347c}#swgroet p{margin:0 0 14px;font-size:16px;color:#4a5570;line-height:1.45}' +
    '#swgroet button{min-height:46px;border:0;border-radius:12px;background:#2a347c;color:#fff;font:inherit;font-size:16px;font-weight:700;padding:0 22px;cursor:pointer}' +
    '@keyframes swgin{from{opacity:0}}@keyframes swgpop{from{transform:scale(.7);opacity:0}}' +
    '@media(prefers-reduced-motion:reduce){.swval{display:none}#swfeest .lj{animation:none}#swgroet,#swgroet>div{animation:none}}' +
    '@media print{#swfeest,.swval,#swgroet,#swnav .swfl{display:none!important}}';
  document.head.appendChild(st);

  const modus = () => lees('wise_feest', 'aan'); // aan | groet | uit
  const stil = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function laatVallen(s, aantal, ms) {
    const S = SFEER[s]; if (!S || !S.val || stil() || document.hidden) return;
    const n = aantal || (S.weinig ? 10 : 26), duur = ms || 9000;
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span'); el.className = 'swval'; el.setAttribute('aria-hidden', 'true');
      el.textContent = S.val[i % S.val.length];
      const t = 5 + Math.random() * 5;
      el.style.cssText = 'left:' + (Math.random() * 100) + 'vw;font-size:' + (10 + Math.random() * 12) + 'px;color:' + (S.valKleur || 'inherit') + ';opacity:' + (.55 + Math.random() * .4) +
        ';animation-duration:' + t + 's;animation-delay:' + (Math.random() * (duur / 1000 - t > 0 ? duur / 1000 - t : 2)) + 's;--dx:' + (Math.random() * 80 - 40) + 'px;--r:' + (Math.random() * 360 - 180) + 'deg';
      el.addEventListener('animationend', () => el.remove());
      document.body.appendChild(el);
    }
  }
  function vuurwerk() {
    if (stil()) return;
    const kl = ['#f5b301', '#e03131', '#2f9e44', '#1c7ed6', '#ae3ec9', '#ffd43b'];
    for (let i = 0; i < 70; i++) {
      const el = document.createElement('span'); el.className = 'swval'; el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'left:' + (Math.random() * 100) + 'vw;width:' + (6 + Math.random() * 6) + 'px;height:' + (8 + Math.random() * 8) + 'px;background:' + kl[i % kl.length] + ';border-radius:2px;' +
        'animation-duration:' + (3 + Math.random() * 3) + 's;animation-delay:' + (Math.random() * 1.5) + 's;--dx:' + (Math.random() * 160 - 80) + 'px;--r:' + (Math.random() * 720 - 360) + 'deg';
      el.addEventListener('animationend', () => el.remove());
      document.body.appendChild(el);
    }
  }
  function pas() {
    const nav = document.getElementById('swnav'); if (!nav) return;
    const oud = document.getElementById('swfeest'); if (oud) oud.remove(); nav.classList.remove('feest');
    const ol = nav.querySelector('.swfl'); if (ol) ol.remove();
    document.querySelectorAll('.swval').forEach(e => e.remove());
    const s = sfeer(vandaag);
    if (modus() !== 'aan' || !s) return;
    const S = SFEER[s];
    const b = nav.querySelector('b'); if (b && S.logo) b.insertAdjacentHTML('beforeend', '<span class="swfl" aria-hidden="true" title="' + S.naam + '">' + S.logo + '</span>');
    if (getComputedStyle(nav).position === 'static') nav.style.position = 'relative';
    const sl = document.createElement('div'); sl.id = 'swfeest'; sl.setAttribute('aria-hidden', 'true');
    if (S.vlag) sl.className = 'vlag';
    else if (S.lichtjes) { const n = Math.max(12, Math.round(innerWidth / 34)); sl.innerHTML = Array.from({ length: n }, (_, i) => '<i class="lj" style="color:' + S.lichtjes[i % S.lichtjes.length] + '"></i>').join(''); }
    else if (S.slinger) { const t = Array.from(S.slinger.match(/\p{Extended_Pictographic}️?/gu) || []); const n = Math.max(8, Math.round(innerWidth / 46)); sl.innerHTML = Array.from({ length: n }, (_, i) => '<i>' + t[i % t.length] + '</i>').join(''); }
    else return;
    nav.appendChild(sl); nav.classList.add('feest');
    // even laten vallen: 1 keer per pagina, enkel de eerste seconden
    setTimeout(() => laatVallen(s), 400);
  }
  window.wiseFeestPas = pas;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pas); else pas();

  // groet: 1 keer per dag per persoon, enkel wie aangemeld is
  let getoond = false;
  function toonGroet(ik) {
    if (getoond || modus() === 'uit' || !ik || !ik.naam) return;
    const g = groet(vandaag); if (!g) return;
    const d = vandaag.toISOString().slice(0, 10), sleutel = 'wise_groet_' + d + '_' + String(ik.id || ik.naam);
    if (lees(sleutel, '') && !/feestdatum=/.test(location.search)) return;
    getoond = true; schrijf(sleutel, '1');
    const vn = String(ik.naam).trim().split(/\s+/)[0];
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const w = document.createElement('div'); w.id = 'swgroet'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Feestgroet');
    w.innerHTML = '<div><div class="e">' + g.emoji + '</div><h2>' + esc(g.titel.replace('{n}', vn)) + '</h2><p>' + esc(g.tekst) + '</p><button type="button">Dank je! 😊</button></div>';
    const weg = () => { w.remove(); clearTimeout(tm); };
    w.addEventListener('click', e => { if (e.target === w || e.target.tagName === 'BUTTON') weg(); });
    const tm = setTimeout(weg, 12000);
    setTimeout(async () => { for (let i = 0; i < 40 && document.getElementById('badgefeest'); i++) await new Promise(r => setTimeout(r, 500)); document.body.appendChild(w); if (g.effect === 'vuurwerk') vuurwerk(); else if (g.effect === 'sneeuw') laatVallen('kerst', 34, 7000); }, 900);
  }
  document.addEventListener('swift-ik', e => toonGroet(e.detail));
  try { if (window.WISE && WISE.ik && WISE.ik()) toonGroet(WISE.ik()); } catch (e) {}
})();
// 6/12: 😄 mop van de dag (startscherm) en 💬 gevoelsmeter (begin en einde van de dag, anoniem, enkel situaties).
(function () {
  const lees = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  const schrijf = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const st = document.createElement('style');
  st.textContent = '#swmop{margin:12px 0;padding:14px 16px;border-radius:16px;background:var(--card,#fff);border:1px solid var(--line,#e3e7ee);color:var(--ink,#14181f)}' +
    '#swmop .t{font-size:12px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:var(--mute,#5b6472);margin-bottom:6px}' +
    '#swmop .v{font-size:17px;font-weight:700;line-height:1.35}#swmop .c{font-size:17px;line-height:1.35;margin-top:8px;color:#2a347c;font-weight:700}' +
    'html[data-thema=nacht] #swmop .c,html[data-thema=donker] #swmop .c{color:#c9d0ff}' +
    '#swmop .r{display:flex;gap:8px;margin-top:10px;align-items:center;flex-wrap:wrap}#swmop button{min-height:40px;border:1px solid var(--line,#d0d5dd);border-radius:10px;background:transparent;color:inherit;font:inherit;font-weight:700;padding:0 12px;cursor:pointer}' +
    '#swmop button.aan{background:#2a347c;color:#fff;border-color:#2a347c}#swmop .zt{color:var(--mute,#5b6472);font-size:13px}' +
    '#swgv{position:fixed;left:0;right:0;bottom:0;z-index:92;display:flex;justify-content:center;padding:10px;pointer-events:none;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swgv>div{pointer-events:auto;background:#fff;color:#14181f;border-radius:18px;max-width:460px;width:100%;padding:16px;max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px);overflow-y:auto;overscroll-behavior:contain;box-shadow:0 -6px 30px rgba(0,0,0,.25);animation:swgvin .3s ease-out}' +
    '@keyframes swgvin{from{transform:translateY(40px);opacity:0}}#swgv h3{margin:0 0 10px;font-size:18px;color:#2a347c}' +
    '#swgv .sc{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#swgv .sc button{min-height:58px;font-size:30px;border:2px solid #e3e7ee;border-radius:14px;background:#fff;cursor:pointer}' +
    '#swgv .sc button.aan{border-color:#2a347c;background:#eef0fb}#swgv .ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}' +
    '#swgv .ch button{min-height:38px;border:1px solid #d0d5dd;border-radius:99px;background:#fff;color:#14181f;font:inherit;font-size:14px;font-weight:600;padding:0 12px;cursor:pointer}' +
    '#swgv .ch button.aan{background:#2a347c;color:#fff;border-color:#2a347c}#swgv .r{display:flex;gap:8px;margin-top:12px}' +
    '#swgv .r button{flex:1;min-height:46px;border:0;border-radius:12px;font:inherit;font-weight:700;cursor:pointer}#swgv .ok{background:#2a347c;color:#fff}#swgv .ok:disabled{opacity:.4}#swgv .nee{background:#eef0f4;color:#14181f}' +
    '#swgv small{display:block;margin-top:10px;color:#5b6472;font-size:12.5px;line-height:1.4}@media print{#swmop,#swgv{display:none!important}}';
  document.head.appendChild(st);

  // ---------- mop van de dag ----------
  const MS = [['vak', '🔧 Vak en werf'], ['algemeen', '😄 Algemeen'], ['pikant', '🌶️ Pikant (18+)'], ['blondjes', '👱‍♀️ Blondjes'], ['mannen_vrouwen', '👫 Mannen en vrouwen']];
  window.wiseMopSoorten = MS;
  function kiesSoorten(anker, uid) {
    if (document.getElementById('swmop')) return;
    const kies = new Set(['vak', 'algemeen']);
    const d = document.createElement('section'); d.id = 'swmop'; d.setAttribute('aria-label', 'Kies je moppen');
    const teken = () => { d.innerHTML = '<div class="t">😄 Mop van de dag</div><div class="v">Welke moppen wil je zien?</div><p class="zt" style="margin:4px 0 0">Elke dag één mop uit wat je kiest. Je kunt het later aanpassen in ⚙️ Ik.</p>' +
      '<div class="r">' + MS.map(([k, t]) => '<button type="button" data-ms="' + k + '"' + (kies.has(k) ? ' class="aan"' : '') + '>' + t + '</button>').join('') + '</div>' +
      '<div class="r"><button type="button" data-ms="bewaar" class="aan">Bewaren</button><button type="button" data-ms="geen">Geen moppen</button></div>'; };
    teken();
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.ms;
      if (k === 'bewaar' || k === 'geen') { schrijf('wise_mopsoorten_' + uid, JSON.stringify(k === 'geen' ? [] : [...kies])); if (k === 'geen') schrijf('wise_mop', 'uit'); if (window.wiseVkZet) { wiseVkZet('wise_mopsoorten', JSON.stringify(k === 'geen' ? [] : [...kies])); if (k === 'geen') wiseVkZet('wise_mop', 'uit'); } d.remove(); mopBezig = false; mop(); return; }
      kies.has(k) ? kies.delete(k) : kies.add(k); teken(); });
    anker.insertAdjacentElement('afterend', d);
  }
  const pag = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  let mopBezig = false;
  async function mop() {
    if (pag !== 'index.html' && pag !== '') return;
    if (mopBezig) return; mopBezig = true;
    if (lees('wise_mop', 'aan') !== 'aan' || !window.WISE || !WISE.rpc) return;
    const anker = document.getElementById('zoekblok') || document.getElementById('kaarten'); /* 9/12: mop onder het zoeken */ if (!anker || document.getElementById('swmop')) return;
    const uid = (WISE.ik && WISE.ik() && (WISE.ik().id || WISE.ik().naam)) || 'x';
    let soorten = null; try { soorten = JSON.parse(lees('wise_mopsoorten_' + uid, 'null')); } catch (e) {}
    if (!Array.isArray(soorten)) { kiesSoorten(anker, uid); return; }
    if (!soorten.length) return;
    let m; try { m = await WISE.rpc('swift_mop_vandaag', { p_soorten: soorten }); } catch (e) { return; }
    if (!m || !m.ok || m.geen || !m.vraag) return;
    const d = document.createElement('section'); d.id = 'swmop'; d.setAttribute('aria-label', 'Mop van de dag');
    const toon = (open) => {
      d.innerHTML = '<div class="t">' + ((MS.find(x => x[0] === m.soort) || [0, '😄'])[1].split(' ')[0]) + ' Mop van de dag</div><div class="v">' + esc(m.vraag) + '</div>' +
        (m.clou ? (open ? '<div class="c">' + esc(m.clou) + '</div>' : '<div class="r"><button type="button" data-m="clou">👀 Toon de clou</button></div>') : '') +
        ((open || !m.clou) ? '<div class="r"><button type="button" data-m="1"' + (m.mijn === 1 ? ' class="aan"' : '') + '>😂 ' + (m.op || '') + '</button><button type="button" data-m="-1"' + (m.mijn === -1 ? ' class="aan"' : '') + '>🙄 ' + (m.neer || '') + '</button>' +
          (m.beheerder ? '<button type="button" data-m="0" title="Deze mop nooit meer tonen">🗑️</button>' : '') + '<span class="zt">elke dag een nieuwe</span></div>' : '');
    };
    toon(false);
    d.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m === 'clou') { toon(true); return; }
      const s = Number(b.dataset.m);
      if (s === 0 && !confirm('Deze mop weghalen? Ze komt nooit meer terug.')) return;
      try { const r = await WISE.rpc('swift_mop_stem', { p_id: m.id, p_stem: s }); if (r && r.weg) { d.remove(); return; } if (r && r.ok) { m.mijn = s; m.op = r.op; m.neer = r.neer; toon(true); if (window.wiseTril) wiseTril(20); } } catch (er) {}
    });
    anker.insertAdjacentElement('afterend', d);
  }

  // ---------- gevoelsmeter ----------
  const LABEL = { zin_in_de_dag: '💪 Zin in de dag', drukke_planning: '📅 Drukke planning', rustige_dag: '😌 Rustige dag', materiaal_lag_klaar: '📦 Materiaal lag klaar', materiaal_ontbrak: '❓ Materiaal ontbrak',
    planning_wijzigde: '🔀 Planning wijzigde', planning_klopte: '✅ Planning klopte', werkdruk_hoog: '⏱️ Werkdruk hoog', vlot_gewerkt: '🚀 Vlot gewerkt', technisch_probleem: '🔧 Technisch probleem',
    klus_gelukt: '🏆 Klus gelukt', tevreden_klant: '😊 Tevreden klant', lastige_situatie_klant: '😬 Lastige situatie bij klant', goed_samengewerkt: '🤝 Goed samengewerkt',
    communicatie_liep_mis: '📞 Communicatie liep mis', gereedschap_of_bus: '🚐 Gereedschap of bus', weer: '🌧️ Het weer', verkeer: '🚗 Verkeer', veel_administratie: '📝 Veel papierwerk',
    iets_geleerd: '💡 Iets geleerd', wise_hielp: '📱 WISE hielp', wise_werkte_tegen: '📵 WISE werkte tegen' };
  const GOED = ['zin_in_de_dag', 'rustige_dag', 'materiaal_lag_klaar', 'planning_klopte', 'vlot_gewerkt', 'klus_gelukt', 'tevreden_klant', 'goed_samengewerkt', 'iets_geleerd', 'wise_hielp'];
  const START = ['zin_in_de_dag', 'drukke_planning', 'rustige_dag', 'planning_klopte', 'planning_wijzigde', 'materiaal_lag_klaar', 'werkdruk_hoog', 'gereedschap_of_bus', 'weer', 'verkeer'];
  const NIET_EINDE = ['zin_in_de_dag']; // 9/12: 's avonds vraag je niet meer of iemand zin heeft in de dag
  let bezig = false;
  async function gevoel(ik) {
    if (bezig || !ik || !ik.naam || !window.WISE || !WISE.rpc || document.getElementById('swgv')) return;
    const dag = new Date().toISOString().slice(0, 10);
    const laatst = Number(lees('wise_gv_check', '0'));
    if (Date.now() - laatst < 20 * 60000 && !/gevoeltest/.test(location.search)) return; // hooguit om de 20 minuten navragen
    bezig = true; schrijf('wise_gv_check', String(Date.now()));
    let v; try { v = await WISE.rpc('swift_gevoel_vraag', {}); } catch (e) { bezig = false; return; }
    if (!v || !v.ok || !v.vraag) { bezig = false; return; }
    const m = v.vraag, later = lees('wise_gv_later_' + dag + '_' + m, '');
    if (later && Date.now() - Number(later) < 90 * 60000) { bezig = false; return; }
    // niet tegelijk met de feestgroet of het badge-scherm
    for (let i = 0; i < 40 && (document.getElementById('swgroet') || document.getElementById('badgefeest')); i++) await new Promise(r => setTimeout(r, 500));
    const sit = (v.situaties || Object.keys(LABEL)).filter(s => LABEL[s] && (m === 'einde' ? !NIET_EINDE.includes(s) : START.includes(s)));
    const vn = String(ik.naam).trim().split(/\s+/)[0];
    const w = document.createElement('div'); w.id = 'swgv'; let score = 0, extra = false; const keuze = new Set();
    // 7/12: bij een blij gezicht eerst wat goed ging, bij een triest gezicht eerst wat tegenzat; de andere kant kan nog met één tik
    const knop = s => '<button type="button" data-k="' + s + '"' + (keuze.has(s) ? ' class="aan"' : '') + '>' + LABEL[s] + '</button>';
    const kop = t => '<div style="width:100%;font-size:13px;font-weight:700;color:#5b6472;margin:4px 0 0">' + t + '</div>';
    const chips = () => {
      const pos = sit.filter(s => GOED.includes(s)), neg = sit.filter(s => !GOED.includes(s));
      if (score === 3) return '<div class="ch">' + kop('Wat ging goed?') + pos.map(knop).join('') + kop('Wat zat tegen?') + neg.map(knop).join('') + '</div>';
      const [eerst, ander, t1, t2] = score >= 4 ? [pos, neg, 'Wat maakte het goed?', '＋ Toch iets dat tegenzat?'] : [neg, pos, 'Wat zat tegen?', '＋ Toch iets goeds?'];
      const toon = extra ? ander : ander.filter(s => keuze.has(s));
      return '<div class="ch">' + kop(t1) + eerst.map(knop).join('') + (toon.length ? kop(t2.replace('＋ ', '')) + toon.map(knop).join('') : '') +
        (extra || !ander.length ? '' : '<button type="button" data-x="1" style="border:0;background:none;color:#2a347c;text-decoration:underline;padding:0 4px">' + t2 + '</button>') + '</div>';
    };
    const teken = () => {
      w.innerHTML = '<div role="dialog" aria-label="Hoe voel je je?"><h3>' + (m === 'start' ? (new Date().getHours() < 12 ? 'Goeiemorgen ' : 'Hallo ') + esc(vn) + '! Hoe begin je aan de dag?' : 'Hoe was je dag, ' + esc(vn) + '?') + '</h3>' +
        '<div class="sc">' + ['😣', '😕', '😐', '🙂', '😄'].map((e, i) => '<button type="button" data-s="' + (i + 1) + '"' + (score === i + 1 ? ' class="aan"' : '') + ' aria-label="' + ['heel slecht', 'niet zo goed', 'gaat wel', 'goed', 'heel goed'][i] + '">' + e + '</button>').join('') + '</div>' +
        (score ? chips() : '') +
        '<div class="r"><button type="button" class="nee" data-a="later">Later</button><button type="button" class="ok" data-a="ok"' + (score ? '' : ' disabled') + '>Bewaren</button></div>' +
        '<small>🔒 Anoniem: WISE bewaart niet wie dit invult. Het management ziet enkel totalen per team, en pas vanaf 3 antwoorden. Kies wat er speelde, nooit wie. <a href="#" data-a="nooit" style="color:#5b6472">Liever niet vandaag</a></small></div>';
    };
    teken();
    w.addEventListener('click', async e => {
      const b = e.target.closest('button,a'); if (!b) return; e.preventDefault();
      if (b.dataset.s) { score = Number(b.dataset.s); extra = false; teken(); return; }
      if (b.dataset.x) { extra = true; teken(); return; }
      if (b.dataset.k) { keuze.has(b.dataset.k) ? keuze.delete(b.dataset.k) : (keuze.size < 6 && keuze.add(b.dataset.k)); teken(); return; }
      if (b.dataset.a === 'later') { schrijf('wise_gv_later_' + dag + '_' + m, String(Date.now())); w.remove(); bezig = false; return; }
      if (b.dataset.a === 'nooit' || b.dataset.a === 'ok') {
        try { await WISE.rpc('swift_gevoel_zet', { p_moment: m, p_score: b.dataset.a === 'ok' ? score : null, p_situaties: b.dataset.a === 'ok' ? [...keuze] : [] }); } catch (er) {}
        w.innerHTML = '<div><h3>' + (b.dataset.a === 'ok' ? 'Bedankt! 🙏' : 'Oké, geen probleem.') + '</h3></div>'; if (window.wiseTril) wiseTril(20);
        setTimeout(() => { w.remove(); bezig = false; }, 1400);
      }
    });
    document.body.appendChild(w);
  }
  document.addEventListener('swift-ik', e => { mop(); setTimeout(() => gevoel(e.detail), 3500); });
  try { if (window.WISE && WISE.ik && WISE.ik()) { mop(); setTimeout(() => gevoel(WISE.ik()), 3500); } } catch (e) {}
})();

// 7/12: testtabblad (…?tab=1): een duidelijk label onderaan met wie in dit tabblad aangemeld is
(function () {
  let tab = false; try { tab = sessionStorage.getItem('wise_tab') === '1' || /[?&]tab=1\b/.test(location.search); } catch (e) {}
  if (!tab) return;
  const toon = ik => {
    let b = document.getElementById('swtab'); if (!b) { b = document.createElement('div'); b.id = 'swtab'; document.body.appendChild(b); }
    b.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:95;background:#e8590c;color:#fff;font:700 13px/1 system-ui,sans-serif;padding:7px 10px;border-radius:99px;box-shadow:0 2px 10px rgba(0,0,0,.25);pointer-events:none';
    b.textContent = '🧪 Testtabblad · ' + ((ik && ik.naam) || 'niet aangemeld');
    try { document.title = '🧪 ' + ((ik && ik.naam) || 'WISE'); } catch (e) {}
  };
  document.addEventListener('swift-ik', e => toon(e.detail));
  const start = () => { try { toon(window.WISE && WISE.ik && WISE.ik()); } catch (e) { toon(null); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// 8/12: extra opslaglocaties (naast de hoofdlocatie uit Exact). Elk element met data-xloc="<exact_id>" krijgt vanzelf "+ Z-12 (reserve)".
(function () {
  const C = {}; let wacht = null;
  function vul() {
    wacht = null; if (!window.WISE || !WISE.rpc || !WISE.ik || !WISE.ik()) return;
    const els = [...document.querySelectorAll('[data-xloc]:not([data-xok])')]; if (!els.length) return;
    const nodig = [...new Set(els.map(e => e.dataset.xloc).filter(id => id && !(id in C)))];
    const zet = () => els.forEach(e => { const l = C[e.dataset.xloc] || []; e.dataset.xok = '1'; e.textContent = l.length ? ' + ' + l.map(x => x.locatie + (x.opmerking ? ' (' + x.opmerking + ')' : '')).join(', ') : ''; });
    if (!nodig.length) return zet();
    WISE.rpc('swift_extra_locaties', { p_ids: nodig.slice(0, 500) }).then(d => { nodig.forEach(id => { C[id] = (d || {})[id] || []; }); setTimeout(() => nodig.forEach(id => delete C[id]), 60000); zet(); }).catch(() => {});
  }
  window.wiseXlocVergeet = id => { delete C[id]; document.querySelectorAll('[data-xloc="' + id + '"]').forEach(e => e.removeAttribute('data-xok')); vul(); };
  const start = () => new MutationObserver(() => { if (!wacht) wacht = setTimeout(vul, 300); }).observe(document.body, { childList: true, subtree: true });
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
// 9/12: 📍 projecten (klant + adres) – zoekveld voor de werf. Adres/gsm alleen voor wie uitgeeft of beheert.
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = '.wpj{position:relative;min-width:0;width:100%}.wpj>input{width:100%;box-sizing:border-box}.wpj-l{position:absolute;left:0;right:0;top:100%;z-index:60;background:#fff;border:1px solid #d0d5dd;border-radius:12px;box-shadow:0 8px 24px rgba(16,24,40,.15);max-height:320px;overflow:auto;margin-top:4px}' +
    '.wpj-l button{display:block;width:100%;text-align:left;border:0;border-bottom:1px solid #eef0f3;background:#fff;padding:10px 12px;font:inherit;color:#101828;cursor:pointer;min-height:0;margin:0}.wpj-l button:hover,.wpj-l button:focus{background:#f2f4f7}' +
    '.wpj-l small{display:block;color:#5b6472;font-size:13px;margin-top:2px}.wpj-l .nw{color:#2a347c;font-weight:700}' +
    '.wpj-k[hidden]{display:none!important}.wpj-k{min-width:0;margin-top:2px;padding:8px 10px;border-radius:10px;background:#eef2ff;color:#1d2a6b;font-size:14px;line-height:1.4;display:flex;gap:8px;align-items:flex-start}.wpj-k div{flex:1;min-width:0}.wpj-k a{color:#1d2a6b}' +
    '.wpj-k button{flex:none;width:auto;min-height:34px;padding:0 10px;margin:0;border:1px solid #2a347c;border-radius:10px;background:#fff;color:#2a347c;font:inherit;font-size:13px;font-weight:700;cursor:pointer}' +
    '#wpjf{position:fixed;inset:0;z-index:9999;background:rgba(16,24,40,.45);display:flex;align-items:flex-end;justify-content:center}#wpjf form{background:#fff;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:16px;display:grid !important;grid-template-columns:minmax(0,1fr) !important;gap:8px;max-height:92vh;overflow:auto;margin:0;box-sizing:border-box}' +
    '#wpjf h3{margin:0 0 4px;font-size:19px}#wpjf label{display:grid;grid-template-columns:minmax(0,1fr);gap:3px;margin:0;font-size:13px;font-weight:700;color:#5b6472}#wpjf input,#wpjf textarea{width:100%;box-sizing:border-box;min-width:0;font:inherit;font-size:16px;padding:10px;border:1px solid #d0d5dd;border-radius:10px;color:#101828}' +
    '#wpjf .rij{display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px}#wpjf .kn{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}#wpjf .kn button{min-height:48px;border-radius:12px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #2a347c;background:#fff;color:#2a347c}#wpjf .kn .ok{background:#2a347c;color:#fff}' +
    '#wpjf .mat{font-size:14px;border-top:1px solid #eef0f3;padding-top:8px}#wpjf .mat table{width:100%;border-collapse:collapse}#wpjf .mat td{padding:3px 4px;border-bottom:1px solid #f2f4f7;vertical-align:top}';
  let stijl = false;
  const adres = p => [p.straat, [p.postcode, p.gemeente].filter(Boolean).join(' ')].filter(Boolean).join(', ');
  const kaart = p => '<div>📍 <b>' + esc(p.label) + '</b>' + (p.actief === false ? ' <i>(afgesloten)</i>' : '') + (adres(p) ? '<br>' + esc(adres(p)) : '') +
    (p.gsm ? '<br>📞 <a href="tel:' + esc(String(p.gsm).replace(/[^\d+]/g, '')) + '">' + esc(p.gsm) + '</a>' : '') + (p.opusflow ? '<br>OpusFlow: ' + esc(p.opusflow) : '') + (p.opmerking ? '<br><i>' + esc(p.opmerking) + '</i>' : '') + '</div>';

  // Formulier: nieuw (p = {naam}) of wijzigen (p met id). Geeft het bewaarde label terug, of null.
  window.wiseProjectForm = function (p) {
    return new Promise(klaar => {
      document.getElementById('wpjf')?.remove();
      const w = document.createElement('div'); w.id = 'wpjf';
      const v = k => esc(p[k] || '');
      w.innerHTML = '<form autocomplete="off"><h3>' + (p.id ? '✎ Project wijzigen' : '＋ Nieuw project') + '</h3>' +
        '<label>Klant (naam)<input name="naam" required maxlength="80" value="' + v('naam') + '" placeholder="bv. Peeters Jan"></label>' +
        '<label>Straat en nummer<input name="straat" maxlength="120" value="' + v('straat') + '"></label>' +
        '<div class="rij"><label>Postcode<input name="postcode" maxlength="10" inputmode="numeric" value="' + v('postcode') + '"></label><label>Gemeente<input name="gemeente" maxlength="60" value="' + v('gemeente') + '"></label></div>' +
        '<label>Gsm van de klant<input name="gsm" maxlength="30" inputmode="tel" value="' + v('gsm') + '"></label>' +
        '<label>OpusFlow-nummer (mag leeg)<input name="opusflow" maxlength="40" value="' + v('opusflow') + '"></label>' +
        '<label>Opmerking (mag leeg)<textarea name="opmerking" rows="2" maxlength="300">' + v('opmerking') + '</textarea></label>' +
        (p.id ? '<label style="display:flex;gap:8px;align-items:center;font-size:15px;color:#101828"><input type="checkbox" name="af"' + (p.actief === false ? ' checked' : '') + ' style="width:22px;height:22px"> Project afgesloten (verdwijnt uit de lijst, gegevens blijven)</label><div class="mat" id="wpjm">Materiaal laden…</div>' : '') +
        '<div id="wpjl"></div><div class="kn"><button type="button" data-x="1">Annuleren</button><button class="ok">Bewaren</button></div></form>';
      document.body.appendChild(w);
      const f = w.querySelector('form'), dicht = r => { w.remove(); klaar(r); };
      let toch = false;
      w.addEventListener('click', e => { if (e.target === w || e.target.dataset.x) dicht(null);
        const k = e.target.closest('button[data-neem]'); if (k) dicht(k.dataset.neem);
        if (e.target.closest('button[data-toch]')) { toch = true; f.requestSubmit(); } });
      if (p.id) WISE.rpc('swift_project_materiaal', { p_id: p.id }).then(m => {
        const el = document.getElementById('wpjm'); if (!el) return;
        const a = (m && m.artikels || []).filter(x => Number(x.aantal) !== 0);
        el.innerHTML = '<b>📦 Materiaal naar dit project</b> (' + (m.bonnen || []).length + ' bon' + ((m.bonnen || []).length === 1 ? '' : 'nen') + ')' +
          (a.length ? '<table>' + a.map(x => '<tr><td style="text-align:right;font-weight:700">' + esc(String(x.aantal).replace('.', ',')) + '</td><td>' + esc(x.code) + '<br><small>' + esc(x.omschrijving) + '</small></td></tr>').join('') + '</table>' : '<br>Nog niets uitgegeven.');
      }).catch(() => { const el = document.getElementById('wpjm'); if (el) el.textContent = ''; });
      setTimeout(() => f.naam.focus(), 50);
      f.addEventListener('submit', async e => {
        e.preventDefault(); const b = f.querySelector('.ok'); b.disabled = true;
        try {
          const r = await WISE.rpc('swift_project_zet', { p_id: p.id || null, p_naam: f.naam.value, p_straat: f.straat.value, p_postcode: f.postcode.value, p_gemeente: f.gemeente.value,
            p_gsm: f.gsm.value, p_opusflow: f.opusflow.value, p_opmerking: f.opmerking.value, p_actief: !(f.af && f.af.checked), p_toch: toch });
          if (!r.ok && r.lijkt) { b.disabled = false; const el = w.querySelector('#wpjl');
            el.innerHTML = '<div style="background:#fff8e1;border-radius:12px;padding:10px;color:#6b4e00"><b>Bestaat dit project al?</b> Kies het bestaande, dan komen alle bonnen samen.' +
              r.lijkt.map(x => '<button type="button" data-neem="' + esc(x.label) + '" style="display:block;width:100%;margin-top:6px;min-height:44px;border-radius:10px;border:1px solid #2a347c;background:#fff;color:#2a347c;font:inherit;font-weight:700;cursor:pointer">✓ ' + esc(x.label) + '</button>').join('') +
              '<button type="button" data-toch="1" style="display:block;width:100%;margin-top:6px;min-height:40px;border:0;background:none;color:#5b6472;text-decoration:underline;font:inherit;cursor:pointer">Nee, het is een ander project: toch nieuw</button></div>';
            el.scrollIntoView({ block: 'nearest' }); return; }
          if (!r.ok) throw new Error(r.reden || 'niet gelukt');
          dicht(r.label);
        } catch (er) { b.disabled = false; alert('Bewaren lukte niet: ' + er.message); }
      });
    });
  };

  // Maakt van een gewoon tekstveld een projectzoeker. Vrije tekst blijft altijd mogelijk.
  window.wiseProjectVeld = function (inp) {
    if (!inp || inp.dataset.wpj || !window.WISE || !WISE.rpc) return;
    inp.dataset.wpj = '1';
    if (!stijl) { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); stijl = true; }
    inp.removeAttribute('list');
    const doos = document.createElement('div'); doos.className = 'wpj'; inp.parentNode.insertBefore(doos, inp); doos.appendChild(inp);
    const lijst = document.createElement('div'); lijst.className = 'wpj-l'; lijst.hidden = true; doos.appendChild(lijst);
    const k = document.createElement('div'); k.className = 'wpj-k'; k.hidden = true; doos.after(k);
    let res = [], mag = false, t = null, nr = 0, gekozen = null;
    let stil = false;
    const zet = label => { inp.value = label; stil = true; ['input', 'change'].forEach(ev => inp.dispatchEvent(new Event(ev, { bubbles: true }))); stil = false; lijst.hidden = true; inp.blur(); };
    const toonKaart = () => {
      const p = gekozen && gekozen.label.toLowerCase() === inp.value.trim().toLowerCase() ? gekozen : null;
      k.hidden = !p; if (!p) return;
      k.innerHTML = kaart(p) + (mag ? '<button type="button" data-w="1">✎</button>' : '');
    };
    const zoek = async (q, toon) => {
      const mijn = ++nr; let d;
      try { d = await WISE.rpc('swift_project_zoek', { p_q: q }); } catch (e) { return; }
      if (mijn !== nr || !d || !d.ok) return;
      res = d.projecten || []; mag = !!d.mag;
      const exact = res.find(p => p.label.toLowerCase() === inp.value.trim().toLowerCase());
      if (exact) gekozen = exact; toonKaart();
      if (!toon) return;
      const nieuw = mag && q.trim() && !exact;
      lijst.innerHTML = res.map((p, i) => '<button type="button" data-i="' + i + '">' + esc(p.label) + (p.actief === false ? ' <i>(afgesloten)</i>' : '') + (adres(p) ? '<small>' + esc(adres(p)) + '</small>' : '') + '</button>').join('') +
        (nieuw ? '<button type="button" class="nw" data-n="1">＋ Nieuw project „' + esc(q.trim()) + '”' + '<small>Klant, adres en gsm ingeven</small></button>' : '') +
        (!res.length && !nieuw ? '<button type="button" disabled><small>' + (q.trim() ? 'Geen project gevonden. Je mag gewoon vrije tekst laten staan.' : 'Nog geen projecten.') + '</small></button>' : '');
      lijst.hidden = document.activeElement !== inp && !lijst.matches(':hover');
    };
    inp.addEventListener('input', () => { if (stil) { toonKaart(); return; } clearTimeout(t); t = setTimeout(() => zoek(inp.value, true), 250); toonKaart(); });
    inp.addEventListener('focus', () => zoek(inp.value, true));
    inp.addEventListener('blur', () => setTimeout(() => { lijst.hidden = true; }, 200));
    inp.addEventListener('keydown', e => { if (e.key === 'Escape') lijst.hidden = true; });
    lijst.addEventListener('mousedown', e => e.preventDefault());
    lijst.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      lijst.hidden = true;
      if (b.dataset.i != null) { gekozen = res[+b.dataset.i]; zet(gekozen.label); toonKaart(); return; }
      if (b.dataset.n) { const l = await window.wiseProjectForm({ naam: inp.value.trim() }); if (l) { zet(l); zoek(l, false); } }
    });
    k.addEventListener('click', async e => {
      if (!e.target.closest('button[data-w]') || !gekozen) return;
      const l = await window.wiseProjectForm(gekozen); if (l) { zet(l); zoek(l, false); }
    });
    if (inp.value.trim()) zoek(inp.value, false);
  };
})();
// 9/12: ⚙️ opbergvak – instellingen en extra's die je zelden nodig hebt, dicht onder de titel, zodat het werk meteen bovenaan staat.
window.wiseOpberg = function (naNa, items, titel) {
  const main = document.querySelector('main'); if (!main) return null;
  let d = document.getElementById('swopberg');
  if (!d) {
    if (!document.getElementById('swopb-stijl')) { const st = document.createElement('style'); st.id = 'swopb-stijl';
      st.textContent = '#swopberg{margin:4px 0 10px;border:1px solid var(--line,#e4e7ec);border-radius:14px;padding:0 12px;background:var(--card,transparent)}#swopberg>summary{list-style:none;min-height:44px;display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px;color:var(--blauw,#2a347c);cursor:pointer}#swopberg>summary::-webkit-details-marker{display:none}#swopberg>summary::after{content:"▸";margin-left:auto;transition:transform .2s}#swopberg[open]>summary::after{transform:rotate(90deg)}#swopberg .swopb-in{display:flex;flex-direction:column;gap:10px;padding:2px 0 12px}#swopberg .swopb-in>*{margin:0!important}#swopberg .swopb-in>button{align-self:flex-start;min-height:40px;border:1px solid var(--line,#d0d5dd);border-radius:10px;padding:0 12px;font:inherit;font-weight:700;background:var(--bg,#fff);color:var(--ink,#14181f);cursor:pointer}';
      document.head.appendChild(st); }
    d = document.createElement('details'); d.id = 'swopberg';
    d.innerHTML = '<summary>' + (titel || '⚙️ Instellingen en extra') + '</summary><div class="swopb-in"></div>';
    const ank = typeof naNa === 'string' ? main.querySelector(naNa) : naNa;
    if (ank && ank.parentNode) ank.parentNode.insertBefore(d, ank.nextSibling); else main.prepend(d);
  }
  const bin = d.querySelector('.swopb-in');
  const verhuis = () => { let alle = true; items.forEach(sel => { const el = typeof sel === 'string' ? document.querySelector(sel) : sel; if (!el) { alle = false; return; } if (el.parentNode !== bin) bin.appendChild(el); }); return alle; };
  if (!verhuis()) { const mo = new MutationObserver(() => { if (verhuis()) mo.disconnect(); }); mo.observe(main, { childList: true, subtree: true }); setTimeout(() => mo.disconnect(), 15000); }
  return bin;
};
// 9/12: foutmeldingen in gewone taal. Technische teksten uit de databank of het netwerk worden vertaald op het moment dat ze
// in de melding (#toast) verschijnen: wat er gebeurde + wat je nu doet. De werking zelf verandert niet.
(function () {
  const REGELS = [
    [/(TypeError: )?(Failed to fetch|NetworkError[^.]*|Load failed|Network request failed|ERR_INTERNET[A-Z_]*)\.?/i, 'geen verbinding. Kijk je wifi of mobiele data na en probeer opnieuw'],
    [/(JWT expired|invalid JWT|not authenticated|Auth session missing!?)/i, 'je bent afgemeld. Meld opnieuw aan en probeer opnieuw'],
    [/permission denied for [a-z]+ [a-z_.]+/i, 'dit mag je niet met jouw rechten. Vraag het aan een beheerder'],
    [/(^|: )geen (toegang|rechten|recht)\.?$/i, '$1dit mag je niet met jouw rechten. Vraag het aan een beheerder'],
    [/(: )alleen voor (beheerders|het magazijn[^.]*)\.?$/i, '$1dit is alleen voor $2. Vraag het aan een beheerder'],
    [/duplicate key value violates unique constraint "?[a-z_]*"?/i, 'dit bestaat al'],
    [/(violates (check|not-null|foreign key) constraint "?[a-z_]*"?|invalid input syntax for type [a-z ]+: "?[^"]*"?)/i, 'er klopt iets niet in wat je ingaf. Kijk het na en probeer opnieuw'],
    [/(canceling statement due to statement timeout|statement timeout)/i, 'het duurde te lang. Probeer het zo opnieuw'],
    [/^(Lukte niet|Niet bewaard|Bewaren lukte niet|Versturen lukte niet): niet gelukt\.?$/i, 'Dat lukte niet. Probeer opnieuw; lukt het weer niet, meld het via ❓ Uitleg → Iets melden.'],
    [/\bniet bewaard op de server\b/i, 'niet bewaard. Probeer opnieuw'],
    [/^Niet bewaard\.$/, 'Niet bewaard. Probeer opnieuw; lukt het weer niet, meld het via ❓ Uitleg → Iets melden.']
  ];
  const vertaal = t => { let u = String(t || ''); REGELS.forEach(([re, n]) => { u = u.replace(re, n); }); return u.replace(/: (geen verbinding|je bent afgemeld|dit mag je niet|dit bestaat al|er klopt iets niet|het duurde te lang|niet bewaard)/, (m, a) => ': ' + a); };
  window.wiseVertaalFout = vertaal;
  let bezig = false;
  const kijk = el => { if (!el || el.dataset.swvert) return; el.dataset.swvert = '1';
    new MutationObserver(() => { if (bezig) return; const t = el.textContent, u = vertaal(t); if (u !== t) { bezig = true; el.textContent = u; bezig = false; } }).observe(el, { childList: true, characterData: true, subtree: true }); };
  const zoek = () => kijk(document.getElementById('toast'));
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zoek); else zoek();
})();

// 10/12: 🖐️ kassastand – een touchscreen-toestel dat via Beheer → Toestellen als kassa gekoppeld is (localStorage wise_kassa).
// Alleen Uitgifte, Retour, Picking, Vrije bak en Bestellen; geen menu; na 2 minuten niets aanraken vanzelf afgemeld; schermtoetsenbord.
(function () {
  let code = null; try { code = localStorage.getItem('wise_kassa'); } catch (e) {}
  if (!code) return;
  const pag = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const MAG = ['kassa.html', 'uitgifte.html', 'aanvragen.html', 'bakken.html', 'bestellen.html'];
  if (!MAG.includes(pag)) { location.replace('kassa.html'); return; }
  document.documentElement.classList.add('kassa');
  const st = document.createElement('style');
  st.textContent = 'html.kassa{zoom:1.18}html.kassa #swnav>*:not(#swkassa){display:none!important}html.kassa #swnav{justify-content:space-between}' +
    '#swkassa{display:flex!important;gap:10px;align-items:center;width:100%}#swkassa a,#swkassa button{display:flex;align-items:center;gap:8px;min-height:52px;padding:0 20px;border-radius:14px;border:0;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:19px;font-weight:800;text-decoration:none;cursor:pointer}' +
    '#swkassa .wie{margin-left:auto;color:#fff;font-weight:700;font-size:17px;opacity:.9}#swkassa .af{background:#b3261e}' +
    '#swafteller{position:fixed;inset:0;z-index:95;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.55);font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swafteller div{background:#fff;color:#14181f;border-radius:24px;padding:34px 44px;text-align:center;font-size:26px;font-weight:800;max-width:90vw}#swafteller b{font-size:64px;display:block;color:#b3261e}' +
    '#swtoets{position:fixed;left:0;right:0;bottom:0;z-index:90;display:none;background:#d7dbe2;padding:8px 8px 12px;box-shadow:0 -6px 24px rgba(0,0,0,.25);font-family:"Hanken Grotesk",system-ui,sans-serif;user-select:none}' +
    '#swtoets .r{display:flex;gap:6px;justify-content:center;margin:6px 0}#swtoets button{flex:0 0 auto;min-width:64px;height:62px;border:0;border-radius:12px;background:#fff;color:#14181f;font:inherit;font-size:26px;font-weight:700;box-shadow:0 2px 0 #a9afba;cursor:pointer}' +
    '#swtoets button:active{background:#c9d2ff}#swtoets .br{min-width:150px}#swtoets .sp{min-width:420px}#swtoets .ok{background:#2a347c;color:#fff;min-width:150px}#swtoets .aan{background:#93c03f}' +
    'html.kassa body.toets{padding-bottom:360px}';
  document.head.appendChild(st);

  // eigen balk: 🏠 Kassa · naam · Afmelden
  const zetBalk = () => {
    const nav = document.getElementById('swnav'); if (!nav || document.getElementById('swkassa')) return;
    const b = document.createElement('div'); b.id = 'swkassa';
    b.innerHTML = '<a href="kassa.html">🏠 Kassa</a><span class="wie"></span><button type="button" class="af">🚪 Afmelden</button>';
    nav.appendChild(b); b.querySelector('.af').onclick = () => af();
    naam();
  };
  const naam = () => { const w = document.querySelector('#swkassa .wie'); const ik = window.WISE && WISE.ik && WISE.ik(); if (w) w.textContent = ik && ik.naam ? '👤 ' + ik.naam : ''; const a = document.querySelector('#swkassa .af'); if (a) a.style.display = ik ? '' : 'none'; };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', zetBalk); else zetBalk();
  setTimeout(zetBalk, 400);
  document.addEventListener('swift-ik', naam);
  // op een kassa: de aanmeldtekst klopt niet ("één keer per toestel")
  new MutationObserver(() => { const p = document.querySelector('#swlogin form p'); if (p && !p.dataset.kassa) { p.dataset.kassa = '1'; p.textContent = 'Kassa: meld je aan met je gebruikersnaam en wachtwoord. Na 2 minuten niets aanraken word je vanzelf afgemeld.'; } }).observe(document.documentElement, { childList: true, subtree: true });

  // afmelden na 2 minuten zonder aanraking (laatste 15 s aftellen)
  const MAX = 120000, WAARSCHUW = 15000;
  let laatst = Date.now(), bezig = false;
  ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { laatst = Date.now(); const o = document.getElementById('swafteller'); if (o) o.style.display = 'none'; }, true));
  const ov = document.createElement('div'); ov.id = 'swafteller'; ov.innerHTML = '<div>Nog iemand bezig?<b>15</b>Tik ergens om verder te werken.</div>';
  const plaats = () => { if (!document.getElementById('swafteller') && document.body) document.body.appendChild(ov); };
  if (document.body) plaats(); else document.addEventListener('DOMContentLoaded', plaats);
  async function af() {
    if (bezig) return; bezig = true;
    try { localStorage.removeItem('wise_wachtrij'); } catch (e) {}
    try { if (window.WISE && WISE.afmelden) await WISE.afmelden(); } catch (e) {}
    location.href = 'kassa.html';
  }
  window.wiseKassaAf = af;
  setInterval(() => {
    const ik = window.WISE && WISE.ik && WISE.ik(); if (!ik || bezig) return;
    const rust = Date.now() - laatst;
    if (rust >= MAX) { af(); return; }
    if (rust >= MAX - WAARSCHUW) { ov.style.display = 'flex'; ov.querySelector('b').textContent = Math.ceil((MAX - rust) / 1000); }
  }, 500);

  // schermtoetsenbord (AZERTY / cijfers) – een kastje met touchscreen heeft geen toetsenbord
  const RIJEN = [['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'], ['a', 'z', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'], ['q', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm'], ['⇧', 'w', 'x', 'c', 'v', 'b', 'n', ',', '.', '-', '⌫'], ['@', '/', '␣', '✓', '⌨︎']];
  const CIJF = [['7', '8', '9'], ['4', '5', '6'], ['1', '2', '3'], [',', '0', '⌫'], ['✓', '⌨︎']];
  const kb = document.createElement('div'); kb.id = 'swtoets';
  let veld = null, hoofd = false;
  const teken = cijfers => {
    kb.innerHTML = (cijfers ? CIJF : RIJEN).map(r => '<div class="r">' + r.map(k => '<button type="button" data-k="' + k + '" class="' + (k === '␣' ? 'sp' : k === '✓' ? 'ok' : (k === '⇧' && hoofd) ? 'aan' : ['⇧', '⌫', '⌨︎', '@', '/'].includes(k) ? 'br' : '') + '">' +
      (k === '␣' ? 'spatie' : k === '✓' ? '✓ OK' : (hoofd && k.length === 1 && /[a-z]/.test(k) ? k.toUpperCase() : k)) + '</button>').join('') + '</div>').join('');
  };
  const isVeld = el => el && ((el.tagName === 'INPUT' && /^(text|search|password|email|number|tel|url|)$/.test(el.type || '') && !el.readOnly && !el.disabled) || el.tagName === 'TEXTAREA');
  const zet = (el, waarde) => { const p = Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype, 'value'); p.set.call(el, waarde); el.dispatchEvent(new Event('input', { bubbles: true })); };
  const typ = ch => {
    if (!veld) return;
    let s = null, e = null; try { s = veld.selectionStart; e = veld.selectionEnd; } catch (x) {}
    if (s == null) { zet(veld, veld.value + ch); return; }
    const v = veld.value; zet(veld, v.slice(0, s) + ch + v.slice(e)); try { veld.setSelectionRange(s + ch.length, s + ch.length); } catch (x) {}
  };
  const wis = () => {
    if (!veld) return; let s = null, e = null; try { s = veld.selectionStart; e = veld.selectionEnd; } catch (x) {}
    const v = veld.value; if (s == null) { zet(veld, v.slice(0, -1)); return; }
    if (s === e && s > 0) s--; zet(veld, v.slice(0, s) + v.slice(e)); try { veld.setSelectionRange(s, s); } catch (x) {}
  };
  const toon = el => { veld = el; teken(el.type === 'number' || el.inputMode === 'numeric' || el.inputMode === 'decimal'); kb.style.display = 'block'; document.body.classList.add('toets'); setTimeout(() => el.scrollIntoView({ block: 'center' }), 50); };
  const verberg = () => { kb.style.display = 'none'; document.body.classList.remove('toets'); veld = null; };
  kb.addEventListener('pointerdown', e => {
    e.preventDefault(); // focus blijft in het invulveld
    const b = e.target.closest('button[data-k]'); if (!b || !veld) return; const k = b.dataset.k;
    if (k === '⌫') wis();
    else if (k === '⇧') { hoofd = !hoofd; teken(false); }
    else if (k === '⌨︎') { const v = veld; verberg(); v.blur(); }
    else if (k === '✓') {
      const v = veld; const ev = new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true });
      const door = v.dispatchEvent(ev); v.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
      if (door && v.form && v.tagName !== 'TEXTAREA') { try { v.form.requestSubmit(); } catch (x) {} }
      if (v.tagName !== 'TEXTAREA') { verberg(); v.blur(); } else typ('\n');
    }
    else if (k === '␣') typ(' ');
    else { typ(hoofd && /[a-z]/.test(k) ? k.toUpperCase() : k); if (hoofd) { hoofd = false; teken(false); } }
  });
  const plaatsKb = () => { if (document.body && !document.getElementById('swtoets')) document.body.appendChild(kb); };
  if (document.body) plaatsKb(); else document.addEventListener('DOMContentLoaded', plaatsKb);
  document.addEventListener('focusin', e => { if (isVeld(e.target)) toon(e.target); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!isVeld(document.activeElement)) verberg(); }, 150));
})();

// 12/12: foutenverklikker – een fout op een scherm wordt stil gemeld (max 5 per pagina-bezoek), de gebruiker merkt niets
(function () {
  if (window._wiseFout) return; window._wiseFout = true;
  const pag = (location.pathname.split('/').pop() || 'index.html').replace('.html', ''); let n = 0; const gezien = new Set();
  const ver = ((document.querySelector('script[src*="nav.js"]') || {}).src || '').split('v=')[1] || '';
  const meld = (bericht, bron) => {
    try {
      bericht = String(bericht || '').slice(0, 400); if (bericht.length < 3 || gezien.has(bericht) || n >= 5) return;
      if (/ResizeObserver loop|Script error\.?$|NetworkError|Failed to fetch|Load failed|AbortError|The operation was aborted/i.test(bericht)) return;
      gezien.add(bericht); n++;
      if (window.WISE && WISE.rpc) WISE.rpc('swift_fout_log', { p_pagina: pag, p_bericht: bericht, p_bron: String(bron || '').slice(0, 200), p_versie: ver, p_toestel: navigator.userAgent.slice(0, 120) }).catch(() => {});
    } catch (e) {}
  };
  window.addEventListener('error', e => { if (e && e.message) meld(e.message, (e.filename || '').split('/').pop() + ':' + (e.lineno || '')); });
  window.addEventListener('unhandledrejection', e => { const r = e && e.reason; meld(r && (r.message || r) || 'onbekende fout', 'promise'); });
  window.wiseFout = meld;
})();

// 17/12: 🍟 verborgen: 5x snel tikken op "WISE" bovenaan het menu (pc) of op de grote titel van een pagina (gsm) opent Frituur Steegen (alleen voor de eigenaar; de databank beslist).
(function () {
  let tik = 0, t0 = 0;
  document.addEventListener('click', async e => {
    const b = e.target.closest && e.target.closest('#swnav > b, main h1');
    if (!b) return;
    const nu = Date.now(); if (nu - t0 > 2500) tik = 0; t0 = nu; tik++;
    if (tik < 5) return; tik = 0;
    const ik = window.WISE && window.WISE.ik && window.WISE.ik();
    if (!ik || !ik.is_beheerder) return;
    try { const s = await window.WISE.rpc('swift_frituur_status'); if (s && s.mag) location.href = 'frituur.html'; } catch (er) {}
  });
})();
