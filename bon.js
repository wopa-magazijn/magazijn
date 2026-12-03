// 3/12: elke bon in WOPA-stijl, op de ticketprinter (80 mm) of op A4.
// Bovenaan de pagina staat een keuze "Afdrukken op: Ticket | A4" (onthouden per scherm op dit toestel).
// Gebruik: WISEBON.druk() i.p.v. window.print(). De pagina maakt zelf de inhoud van #bon.
// 3/12 (later): ⚙️ ticketinstellingen per toestel (rol 80/58 mm, marge, grotere letters, testbon) en
// keuze '🖨️ Magazijnprinter': de bon gaat als tekst naar de printstation-wachtrij (print_opdracht, soort 'bon');
// de printstation (pc/RawBT of de Raspberry Pi aan de bonprinter) drukt hem af. Is die offline, dan gewoon via deze browser.
(function () {
  const pagina = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  const STANDAARD = { telling: 'a4' };            // tellingen standaard op A4, de rest op de ticketprinter
  const ALLEEN_A4 = { inkoop: 1 };                // inkoopbon is een lijst per leverancier: altijd A4
  const sleutel = 'wise_bon_' + pagina;
  // 3/12: standaard naar de bonprinter in het magazijn (is die offline, dan drukt dit toestel zelf af)
  const lees = () => { if (ALLEEN_A4[pagina]) return 'a4'; try { return localStorage.getItem(sleutel) || STANDAARD[pagina] || 'magazijn'; } catch (e) { return STANDAARD[pagina] || 'magazijn'; } };
  const zet = v => { try { localStorage.setItem(sleutel, v); } catch (e) {} };

  // A4-opmaak bovenop de ticket-opmaak van elke pagina
  const css = document.createElement('style');
  css.textContent = `
#bonkeuze{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 12px;font-size:14px;color:var(--mute,#5b6472)}
#bonkeuze .sg{display:inline-flex;border:1px solid var(--line,#d6dae1);border-radius:10px;overflow:hidden}
#bonkeuze button{min-height:40px;padding:0 14px;border:0;background:var(--card,#fff);color:var(--ink,#1b1d21);font:inherit;font-weight:700;cursor:pointer}
#bonkeuze button.aan{background:#2a347c;color:#fff}
#bonkeuze .tw{min-width:40px;padding:0 10px;border:1px solid var(--line,#d6dae1);border-radius:10px}
#boninst{display:none;flex-basis:100%;border:1px solid var(--line,#d6dae1);border-radius:12px;padding:10px 12px;background:var(--card,#f7f8fa);color:var(--ink,#1b1d21);font-size:14px}
#boninst.open{display:block}#boninst .r{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0}#boninst .r>b{min-width:110px}
#boninst select{min-height:36px;border:1px solid var(--line,#d6dae1);border-radius:8px;padding:0 8px;font:inherit;background:var(--bg,#fff);color:inherit}
#boninst .uitleg{color:var(--mute,#5b6472);font-size:12.5px;margin-top:6px}
@media print{
  #bonkeuze,#bontoast{display:none!important}
  body.bon-a4{font:10.5pt/1.4 "Hanken Grotesk",Arial,sans-serif!important}
  body.bon-a4 #bon{display:block!important;width:auto!important;max-width:186mm;margin:0 auto!important}
  body.bon-a4 #bon .logo{width:58mm!important;margin:0 0 4mm!important}
  body.bon-a4 #bon .titel{text-align:left!important;font-size:18pt!important;letter-spacing:4px!important;padding:2.5mm 0!important;margin:0 0 4mm!important}
  body.bon-a4 #bon .nr b{font-size:16pt!important}
  body.bon-a4 #bon .nr span{font-size:10pt!important}
  body.bon-a4 #bon .info td.l{width:38mm!important;font-size:9pt!important}
  body.bon-a4 #bon .info td.big{font-size:13pt!important}
  body.bon-a4 #bon .regels th{font-size:9pt!important;padding:1.5mm 2mm!important;background:#e8ebf7;border-bottom:2px solid #2a347c!important}
  body.bon-a4 #bon .regels td{padding:2mm!important;font-size:10.5pt}
  body.bon-a4 #bon .regels td.a{font-size:12pt!important;width:20mm!important}
  body.bon-a4 #bon .regels tr{break-inside:avoid}
  body.bon-a4 #bon .regels .loc{font-size:9pt!important}
  body.bon-a4 #bon .lijn{font-size:10pt!important;margin-top:6mm!important}
  body.bon-a4 #bon .lijn span{height:9mm!important}
  body.bon-a4 #bon .voet{font-size:8.5pt!important;margin-top:8mm!important;text-align:left!important}
  body.bon-a4 #bon .a4{display:block!important}
  body.bon-a4 #bon td.a4,body.bon-a4 #bon th.a4{display:table-cell!important}
  body.bon-a4 #bon .tk{display:none!important}
  body.bon-ticket #bon .a4{display:none!important}
}`;
  document.head.appendChild(css);
  // logo vooraf laden zodat het meteen op de bon staat
  ['wopa-logo-zw.png'].forEach(src => { const i = new Image(); i.src = src; });
  let pageCss = null;

  // ⚙️ ticketinstellingen (per toestel, want elke printer is anders)
  const INST0 = { rol: '80', marge: '3', groot: 'nee' };
  const inst = () => { try { return Object.assign({}, INST0, JSON.parse(localStorage.getItem('wise_bon_inst') || '{}')); } catch (e) { return Object.assign({}, INST0); } };
  const zetInst = o => { try { localStorage.setItem('wise_bon_inst', JSON.stringify(o)); } catch (e) {} };

  function keuze() {
    if (ALLEEN_A4[pagina]) return;
    if (document.getElementById('bonkeuze')) return;
    const main = document.querySelector('main'); if (!main) return;
    const d = document.createElement('div'); d.id = 'bonkeuze';
    d.innerHTML = 'Afdrukken op: <span class="sg" role="group" aria-label="Waar afdrukken"><button type="button" data-f="magazijn" title="Naar de bonprinter in het magazijn">🖨️ Bonprinter magazijn</button><button type="button" data-f="a4">📄 A4</button><button type="button" data-f="ticket" class="tk" title="Bonprinter die aan dit toestel hangt">🧾 Ticket hier</button></span>' +
      '<button type="button" class="tw" data-inst="1" aria-label="Ticketinstellingen" title="Ticketinstellingen">⚙️</button>' +
      '<div id="boninst" role="group" aria-label="Ticketinstellingen"><div class="r"><b>Papierrol</b><select data-k="rol"><option value="80">80 mm (standaard)</option><option value="58">58 mm (smalle rol)</option></select></div>' +
      '<div class="r"><b>Witrand</b><select data-k="marge"><option value="0">geen</option><option value="1">1 mm</option><option value="2">2 mm</option><option value="3">3 mm (standaard)</option><option value="4">4 mm</option><option value="6">6 mm</option></select></div>' +
      '<div class="r"><b>Letters</b><select data-k="groot"><option value="nee">normaal</option><option value="ja">groter</option></select></div>' +
      '<div class="r"><b>Bonprinter aan dit toestel?</b><button type="button" class="tw" data-f="ticket">🧾 Ja, druk hier af (ticket)</button></div>' +
      '<div class="r"><button type="button" class="tw" data-test="1">🧪 Testbon afdrukken</button></div>' +
      '<div class="uitleg">Alleen nodig als er een bonprinter rechtstreeks aan dit toestel (bv. een pc) hangt. Normaal kies je 🖨️ Bonprinter magazijn. Geldt voor 🧾 Ticket op dit toestel. Zet in het afdrukvenster van de browser "kop- en voetteksten" uit en marges op "geen". De rol in de printer (bv. 80 × 60 mm) maakt niets uit: enkel de breedte telt.</div></div>';
    const kop = main.querySelector('.kop'); (kop && kop.nextSibling) ? main.insertBefore(d, kop.nextSibling) : main.prepend(d);
    const toon = () => { d.querySelectorAll('.sg [data-f]').forEach(b => { const aan = b.dataset.f === lees(); b.classList.toggle('aan', aan); b.setAttribute('aria-pressed', aan); }); const tk = d.querySelector('.sg .tk'); if (tk) tk.style.display = lees() === 'ticket' ? '' : 'none'; };
    const vul = () => { const o = inst(); d.querySelectorAll('#boninst select').forEach(x => { x.value = o[x.dataset.k]; }); };
    d.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.inst) { d.querySelector('#boninst').classList.toggle('open'); vul(); return; }
      if (b.dataset.test) { testbon(); return; }
      if (b.dataset.f) { zet(b.dataset.f); toon(); }
    });
    d.addEventListener('change', e => { const x = e.target.closest('#boninst select'); if (!x) return; const o = inst(); o[x.dataset.k] = x.value; zetInst(o); });
    toon();
  }
  function testbon() {
    const bon = document.getElementById('bon'); if (!bon) return;
    const o = inst();
    bon.innerHTML = '<img class="logo" src="wopa-logo-zw.png" alt="WOPA"><div class="titel">TESTBON</div><div class="nr"><b>Nr. 0</b><span>' + new Date().toLocaleString('nl-BE') + '</span></div>' +
      '<table class="info"><tr><td class="l">Rol</td><td class="w">' + o.rol + ' mm · witrand ' + o.marge + ' mm · letters ' + (o.groot === 'ja' ? 'groter' : 'normaal') + '</td></tr></table>' +
      '<table class="regels"><tr><th class="a">Aantal</th><th>Artikel</th></tr><tr><td class="a">12</td><td><div class="c">ABCDEFGHIJ-1234567890</div><div>Staat deze regel volledig op het papier, links én rechts?</div></td></tr><tr><td class="a">1</td><td><div class="c">é ë ç € ½ – ✓</div><div>Speciale tekens</div></td></tr></table>' +
      '<div class="tot"><span>2 regels</span><span>Totaal 13</span></div><div class="lijn">Handtekening <span></span></div><div class="voet">WOPA · Biesenakkers 15 · 3770 Riemst<br>Gemaakt met WISE by WOPA</div>';
    druk('ticket');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', keuze); else keuze();

  // ---------- bon → tekstgegevens voor de printstation (soort 'bon') ----------
  const tekst = el => { if (!el) return ''; const c = el.cloneNode(true); c.querySelectorAll('.a4,img,button').forEach(x => x.remove()); c.querySelectorAll('br').forEach(x => x.replaceWith('\n')); c.querySelectorAll('div').forEach(x => x.insertAdjacentText('afterend', '\n')); return c.textContent.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim(); };
  function bonJson() {
    const b = document.getElementById('bon'); if (!b) return null;
    const q = s => b.querySelector(s), qa = s => [...b.querySelectorAll(s)];
    const tabel = qa('table.regels')[0];
    const rijen = tabel ? [...tabel.rows] : [];
    const kop = rijen.length && rijen[0].querySelector('th') ? [...rijen[0].cells].filter(c => !c.classList.contains('a4')).map(c => tekst(c)) : [];
    return {
      versie: 1,
      titel: tekst(q('.titel')),
      nr: tekst(q('.nr b')), tijd: tekst(q('.nr span')),
      info: qa('table.info tr').map(tr => [...tr.cells].map(tekst)).filter(r => r.join('')),
      kolommen: kop,
      regels: rijen.filter(r => !r.querySelector('th')).map(r => [...r.cells].filter(c => !c.classList.contains('a4')).map(tekst)),
      totaal: qa('.tot span').map(tekst),
      vakken: qa('#bon > .exact').map(tekst),
      handtekening: qa('#bon > .lijn').map(x => tekst(x)),
      voet: tekst(q('.voet')),
      qr: (q('.qr[data-qr]') && q('.qr[data-qr]').dataset.qr) || ''
    };
  }
  function toast(t) {
    let el = document.getElementById('bontoast');
    if (!el) { el = document.createElement('div'); el.id = 'bontoast'; el.setAttribute('role', 'status'); el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:90;max-width:92vw;background:#14181f;color:#fff;padding:12px 16px;border-radius:12px;font:600 15px/1.35 "Hanken Grotesk",system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.3)'; document.body.appendChild(el); }
    el.textContent = t; el.style.display = 'block'; clearTimeout(el._t); el._t = setTimeout(() => { el.style.display = 'none'; }, 5000);
  }
  async function naarMagazijn() {
    const j = bonJson();
    if (!j || !window.WISE || !window.WISE.rpc) { toast('Bonprinter magazijn niet beschikbaar op deze pagina – gewoon afgedrukt.'); return druk('ticket'); }
    try {
      const nr = parseInt(String(j.nr).replace(/\D/g, ''), 10) || null;
      const d = await window.WISE.rpc('wise_bon_naar_printer', { p_inhoud: j, p_soort: pagina, p_nr: nr });
      if (!d || !d.ok) {
        const r = d && d.reden;
        toast(r === 'printer_offline' ? '🖨️ De bonprinter in het magazijn is nu niet bereikbaar – de bon wordt via dit toestel afgedrukt.' : r === 'geen_recht' ? 'Je mag niet naar de bonprinter in het magazijn sturen – afgedrukt via dit toestel.' : r === 'te_veel' ? 'Te veel bonnen na elkaar. Even wachten.' : 'Naar de bonprinter in het magazijn lukte niet – afgedrukt via dit toestel.');
        if (r !== 'te_veel') druk('ticket');
        return;
      }
      toast('🖨️ Bon naar de bonprinter in het magazijn gestuurd…');
      // even opvolgen: afgedrukt of niet?
      for (let i = 0; i < 12; i++) {
        await new Promise(ok => setTimeout(ok, 2500));
        const s = await window.WISE.rpc('wise_bon_print_status', { p_id: d.id }).catch(() => null);
        if (s && s.status === 'geprint') { toast('🖨️ ✓ Afgedrukt in het magazijn.'); return; }
        if (s && s.status === 'fout') { toast('🖨️ Fout op de bonprinter (' + (s.fout || 'onbekend') + ') – kijk de printer na.'); return; }
      }
      toast('🖨️ De bon staat nog in de wachtrij. Kijk of de bonprinter in het magazijn aan staat en papier heeft.');
    } catch (e) { toast('Naar de bonprinter in het magazijn lukte niet (' + e.message + ') – afgedrukt via dit toestel.'); druk('ticket'); }
  }

  function druk(f) {
    f = f || lees();
    if (f === 'magazijn') { naarMagazijn(); return; }
    const o = inst();
    document.body.classList.toggle('bon-a4', f === 'a4');
    document.body.classList.toggle('bon-ticket', f !== 'a4');
    if (pageCss) pageCss.remove();
    pageCss = document.createElement('style');
    if (f === 'a4') pageCss.textContent = '@media print{@page{size:A4;margin:14mm 12mm}}';
    else {
      // de bon is ontworpen op 74 mm breed; voor een andere rol of witrand wordt hij geschaald
      const rol = o.rol === '58' ? 58 : 80, marge = Math.max(0, Math.min(8, +o.marge || 0));
      const nuttig = rol - 2 * marge, schaal = (nuttig / 74) * (o.groot === 'ja' ? 1 : 1);
      pageCss.textContent = '@media print{@page{size:' + rol + 'mm auto;margin:' + marge + 'mm}' +
        'body.bon-ticket #bon{width:' + (o.groot === 'ja' ? 66 : 74) + 'mm!important;margin:0!important;zoom:' + (o.groot === 'ja' ? (nuttig / 66).toFixed(3) : schaal.toFixed(3)) + '}}';
    }
    document.head.appendChild(pageCss);
    // 3/12: wacht tot het WOPA-logo (en andere beelden op de bon) geladen is, anders print de browser een lege plek
    const imgs = [...document.querySelectorAll('#bon img, #print img')].filter(i => !i.complete || !i.naturalWidth);
    if (!imgs.length) { window.print(); return; }
    let klaar = false; const go = () => { if (klaar) return; klaar = true; window.print(); };
    let n = imgs.length; imgs.forEach(i => { const f = () => { if (--n <= 0) go(); }; i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true }); });
    setTimeout(go, 2500);
  }

  window.WISEBON = { formaat: lees, instellingen: inst, bonJson, druk };
})();
