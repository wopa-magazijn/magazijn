// 3/12: elke bon in WOPA-stijl, op de ticketprinter (80 mm) of op A4.
// Bovenaan de pagina staat een keuze "Afdrukken op: Ticket | A4" (onthouden per scherm op dit toestel).
// Gebruik: WISEBON.druk() i.p.v. window.print(). De pagina maakt zelf de inhoud van #bon.
(function () {
  const pagina = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
  const STANDAARD = { telling: 'a4' };            // tellingen standaard op A4, de rest op de ticketprinter
  const ALLEEN_A4 = { inkoop: 1 };                // inkoopbon is een lijst per leverancier: altijd A4
  const sleutel = 'wise_bon_' + pagina;
  const lees = () => { if (ALLEEN_A4[pagina]) return 'a4'; try { return localStorage.getItem(sleutel) || STANDAARD[pagina] || 'ticket'; } catch (e) { return STANDAARD[pagina] || 'ticket'; } };
  const zet = v => { try { localStorage.setItem(sleutel, v); } catch (e) {} };

  // A4-opmaak bovenop de ticket-opmaak van elke pagina
  const css = document.createElement('style');
  css.textContent = `
#bonkeuze{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0 12px;font-size:14px;color:var(--mute,#5b6472)}
#bonkeuze .sg{display:inline-flex;border:1px solid var(--line,#d6dae1);border-radius:10px;overflow:hidden}
#bonkeuze button{min-height:40px;padding:0 14px;border:0;background:var(--card,#fff);color:var(--ink,#1b1d21);font:inherit;font-weight:700;cursor:pointer}
#bonkeuze button.aan{background:#2a347c;color:#fff}
@media print{
  #bonkeuze{display:none!important}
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

  function keuze() {
    if (ALLEEN_A4[pagina]) return;
    if (document.getElementById('bonkeuze')) return;
    const main = document.querySelector('main'); if (!main) return;
    const d = document.createElement('div'); d.id = 'bonkeuze';
    d.innerHTML = '🖨️ Afdrukken op: <span class="sg" role="group" aria-label="Formaat van de bon"><button type="button" data-f="ticket">🧾 Ticket</button><button type="button" data-f="a4">📄 A4</button></span>';
    const kop = main.querySelector('.kop'); (kop && kop.nextSibling) ? main.insertBefore(d, kop.nextSibling) : main.prepend(d);
    const toon = () => d.querySelectorAll('button').forEach(b => { const aan = b.dataset.f === lees(); b.classList.toggle('aan', aan); b.setAttribute('aria-pressed', aan); });
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; zet(b.dataset.f); toon(); });
    toon();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', keuze); else keuze();

  window.WISEBON = {
    formaat: lees,
    druk(f) {
      f = f || lees();
      document.body.classList.toggle('bon-a4', f === 'a4');
      document.body.classList.toggle('bon-ticket', f !== 'a4');
      if (pageCss) pageCss.remove();
      pageCss = document.createElement('style');
      pageCss.textContent = f === 'a4' ? '@media print{@page{size:A4;margin:14mm 12mm}}' : '@media print{@page{size:80mm auto;margin:3mm}}';
      document.head.appendChild(pageCss);
      // 3/12: wacht tot het WOPA-logo (en andere beelden op de bon) geladen is, anders print de browser een lege plek
      const imgs = [...document.querySelectorAll('#bon img, #print img')].filter(i => !i.complete || !i.naturalWidth);
      if (!imgs.length) { window.print(); return; }
      let klaar = false; const go = () => { if (klaar) return; klaar = true; window.print(); };
      let n = imgs.length; imgs.forEach(i => { const f = () => { if (--n <= 0) go(); }; i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true }); });
      setTimeout(go, 2500);
    }
  };
})();
