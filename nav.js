// Vaste menubalk bovenaan elke pagina (ook in de app-weergave zonder terugknop van de browser)
(function () {
  let k = '';
  try { k = new URLSearchParams(location.search).get('k') || localStorage.getItem('wopa_k') || ''; } catch (e) {}
  const q = k ? '?k=' + encodeURIComponent(k) : '';
  const hier = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const items = [['index.html', '🔎', 'Zoeken'], ['uitgifte.html', '🧾', 'Uitgifte'], ['werklijst.html', '✅', 'Werklijst'], ['ronde.html', '📸', 'Fotoronde'], ['koppelen.html', '🔗', 'Koppelen']];
  const st = document.createElement('style');
  st.textContent = '#swnav{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:4px;padding:6px 8px;background:#2a347c;color:#fff;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
    '#swnav b{font-size:15px;letter-spacing:.5px;margin-right:auto;padding-left:4px}#swnav b span{color:#93c03f}' +
    '#swnav a{display:flex;flex-direction:column;align-items:center;min-width:58px;padding:4px 6px;border-radius:10px;color:#fff;text-decoration:none;font-size:11px;font-weight:700;line-height:1.1}' +
    '#swnav a i{font-style:normal;font-size:20px;line-height:1.2}#swnav a.hier{background:rgba(147,192,63,.28)}' +
    '@media(max-width:460px){#swnav b span{display:none}#swnav a{min-width:0;flex:1;padding:4px 2px}}@media(max-width:400px){#swnav b{display:none}}@media print{#swnav{display:none!important}}';
  document.head.appendChild(st);
  const n = document.createElement('nav'); n.id = 'swnav'; n.setAttribute('aria-label', 'Menu');
  n.innerHTML = '<b>SWIFT <span>by WOPA</span></b>' + items.map(([f, i, t]) => '<a href="' + f + q + '"' + ((hier === f || (hier === '' && f === 'index.html')) ? ' class="hier" aria-current="page"' : '') + '><i>' + i + '</i>' + t + '</a>').join('');
  document.body.insertBefore(n, document.body.firstChild);
})();
