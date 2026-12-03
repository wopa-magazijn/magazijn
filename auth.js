// WISE-login: één keer aanmelden per toestel; daarna praat de app rechtstreeks met de database (geen n8n).
// De publieke (anon/publishable) sleutel mag hier staan; de beveiliging zit in de database (login + rechten).
// Eigen weergave (⚙️ Ik) zo vroeg mogelijk toepassen, zodat elke pagina meteen in het gekozen thema en de gekozen tekstgrootte opent.
try { const th = localStorage.getItem('wise_thema') || 'auto', tx = localStorage.getItem('wise_tekst') || '1'; const h = document.documentElement;
  h.style.colorScheme = th === 'licht' ? 'light' : th === 'donker' ? 'dark' : ''; h.dataset.thema = th; if (tx !== '1') h.style.zoom = tx; } catch (e) {}
(function () {
  const SB_URL = 'https://huixfplyxwxwwluxjsdu.supabase.co';
  const SB_KEY = 'sb_publishable_Mjad2893nbrxQ-4mn_UcTw_0ZGILPxC';
  let sb = null, ik = null, klaarBelofte = null;
  const wachters = [];

  function laadLib() {
    if (window.supabase) return Promise.resolve();
    return new Promise((ok, nok) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = ok; s.onerror = () => nok(new Error('login kon niet laden (internet?)')); document.head.appendChild(s); });
  }
  // gebruikersnaam (zonder @) = login <naam>@wise.wopa.be; een echt e-mailadres blijft zoals het is
  const mail = v => { v = String(v || '').trim().toLowerCase(); return v.includes('@') ? v : v + '@wise.wopa.be'; };
  // uitnodiging (QR uit Beheer → Uitrol): index.html#welkom=<login>&c=<code>
  function welkom() { const h = new URLSearchParams((location.hash || '').replace(/^#/, '')); const w = h.get('welkom'); return w ? { login: w, code: (h.get('c') || '').replace(/\D/g, '') } : null; }
  function toonWelkom(w) {
    const o = scherm(); o.style.display = 'flex'; o.classList.add('h');
    const f = o.querySelector('form.herstel'); f.querySelector('h2').textContent = '👋 Welkom bij WISE';
    f.querySelector('p.hu').innerHTML = 'Kies hieronder je eigen wachtwoord (minstens 10 tekens). Je gebruikersnaam en code staan al ingevuld. Daarna meld je je één keer aan en blijf je aangemeld.';
    f.m.value = w.login.replace(/@wise\.wopa\.be$/i, ''); f.c.value = w.code; f.querySelector('button').textContent = 'Wachtwoord kiezen';
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    setTimeout(() => f.n.focus(), 50);
  }
  function scherm() {
    let o = document.getElementById('swlogin'); if (o) return o;
    const st = document.createElement('style');
    // Eigen, afgeschermde stijl: de pagina's hebben algemene regels voor form/input/button die hier niet mogen doorwerken.
    st.textContent = '#swlogin{position:fixed;inset:0;z-index:80;background:rgba(10,14,30,.75);display:none;align-items:center;justify-content:center;padding:16px;box-sizing:border-box;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
      '#swlogin *{box-sizing:border-box}' +
      '#swlogin form{background:#fff!important;color:#14181f;border-radius:16px;max-width:360px!important;width:100%!important;margin:0!important;padding:18px!important;display:flex!important;flex-direction:column!important;gap:10px!important;grid-template-columns:none!important}' +
      '#swlogin h2{margin:0!important;color:#2a347c;font-size:20px!important;display:block!important;text-align:left}#swlogin p{margin:0!important;font-size:14px!important;color:#5b6472!important;text-align:left!important}' +
      '#swlogin input{display:block!important;width:100%!important;height:auto!important;font:inherit;font-size:16px!important;font-weight:400!important;text-align:left!important;padding:10px 12px!important;border:1px solid #d0d5dd!important;border-radius:10px!important;min-height:46px!important;background:#fff!important;color:#14181f!important}' +
      '#swlogin button{display:block!important;width:100%!important;height:auto!important;font:inherit;font-size:17px!important;font-weight:700!important;min-height:48px!important;padding:0 16px!important;border:0!important;border-radius:12px!important;background:#2a347c!important;color:#fff!important;cursor:pointer}' +
      '#swlogin .f{color:#b3261e;font-weight:600;font-size:14px;min-height:18px}#swlogin .ok{color:#3f7d1c}' +
      '#swlogin a{color:#2a347c;font-size:14px;font-weight:700;text-align:center;text-decoration:underline;cursor:pointer}#swlogin form.herstel{display:none!important}#swlogin.h form{display:none!important}#swlogin.h form.herstel{display:flex!important}';
    document.head.appendChild(st);
    o = document.createElement('div'); o.id = 'swlogin';
    o.innerHTML = '<form><h2>🔐 Aanmelden bij WISE</h2><p>Eén keer per toestel. Daarna blijf je aangemeld.</p>' +
      '<input type="text" name="m" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Gebruikersnaam of e-mailadres" required>' +
      '<input type="password" name="p" autocomplete="current-password" placeholder="Wachtwoord" required>' +
      '<button>Aanmelden</button><div class="f"></div><a data-h="1">Wachtwoord vergeten?</a></form>' +
      // wachtwoord vergeten ZONDER mail: een beheerder geeft je een herstelcode van 6 cijfers (30 min geldig)
      '<form class="herstel"><h2>🔑 Nieuw wachtwoord</h2><p class="hu">Vraag een beheerder om een <b>herstelcode</b>. Die maken ze in Beheer → Gebruikers. De code is 30 minuten geldig.</p>' +
      '<input type="text" name="m" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="Gebruikersnaam of e-mailadres" required>' +
      '<input type="text" name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="7" placeholder="Herstelcode (6 cijfers)" required>' +
      '<input type="password" name="n" autocomplete="new-password" placeholder="Nieuw wachtwoord (min. 10 tekens)" required>' +
      '<input type="password" name="n2" autocomplete="new-password" placeholder="Nieuw wachtwoord nog eens" required>' +
      '<button>Wachtwoord instellen</button><div class="f"></div><a data-h="0">← Terug naar aanmelden</a></form>';
    document.body.appendChild(o);
    o.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'), fout = f.querySelector('.f');
      b.disabled = true; fout.textContent = '';
      try {
        const { error } = await sb.auth.signInWithPassword({ email: mail(f.m.value), password: f.p.value });
        if (error) throw new Error(error.message === 'Invalid login credentials' ? 'gebruikersnaam of wachtwoord klopt niet' : error.message);
        f.p.value = '';
        const r = await rpcRuw('swift_ik');
        if (!r || !r.ok) { await sb.auth.signOut(); throw new Error((r && r.fout) || 'geen toegang'); }
        ik = r; o.style.display = 'none'; wachters.splice(0).forEach(w => w(ik)); toonNaam();
      } catch (err) { fout.textContent = 'Aanmelden lukte niet: ' + err.message; }
      finally { b.disabled = false; }
    });
    o.addEventListener('click', e => { const l = e.target.closest('a[data-h]'); if (!l) return; e.preventDefault(); o.classList.toggle('h', l.dataset.h === '1'); const m = o.querySelector(l.dataset.h === '1' ? 'form.herstel input[name=m]' : 'form input[name=m]'); const v = o.querySelector(l.dataset.h === '1' ? 'form input[name=m]' : 'form.herstel input[name=m]').value; if (v && !m.value) m.value = v; m.focus(); });
    o.querySelector('form.herstel').addEventListener('submit', async e => {
      e.preventDefault(); e.stopPropagation(); const f = e.target, b = f.querySelector('button'), fout = f.querySelector('.f');
      fout.className = 'f'; fout.textContent = '';
      if (f.n.value.length < 10) { fout.textContent = 'Kies een wachtwoord van minstens 10 tekens.'; return; }
      if (f.n.value !== f.n2.value) { fout.textContent = 'De twee wachtwoorden zijn niet gelijk.'; return; }
      b.disabled = true;
      try {
        const r = await rpcRuw('swift_wachtwoord_herstel', { p_email: mail(f.m.value), p_code: f.c.value.replace(/\D/g, ''), p_nieuw: f.n.value });
        if (!r || !r.ok) throw new Error(r && r.reden === 'te_veel' ? 'te veel pogingen. Wacht 15 minuten en vraag een nieuwe code.' : r && r.reden === 'kort' ? 'wachtwoord te kort (min. 10 tekens).' : 'gebruikersnaam of code klopt niet (of de code is verlopen).');
        const lm = o.querySelector('form:not(.herstel)'); lm.m.value = f.m.value; f.reset(); o.classList.remove('h');
        const lf = lm.querySelector('.f'); lf.className = 'f ok'; lf.textContent = '✓ Wachtwoord ingesteld. Meld je nu aan met je nieuwe wachtwoord.'; lm.p.focus();
      } catch (err) { fout.textContent = 'Lukte niet: ' + err.message; }
      finally { b.disabled = false; }
    });
    return o;
  }
  function toonLogin(msg) { const o = scherm(); o.classList.remove('h'); const ff = o.querySelector('.f'); ff.className = 'f'; ff.textContent = msg || ''; o.style.display = 'flex'; setTimeout(() => { const i = o.querySelector('input'); if (i) i.focus(); }, 50); }
  // 3/12: zoekresultaten krijgen hun goedgekeurde productfoto (de databank geeft het pad, de foto-opslag een tijdelijke link)
  const FOTO = {};
  async function metFotos(d) {
    try {
      const alle = [].concat(d.resultaten || [], d.buiten_profiel || []).filter(r => r && r.exact_id && !r.foto);
      const nodig = [...new Set(alle.map(r => r.exact_id))].filter(id => !(id in FOTO)).slice(0, 60);
      if (nodig.length) {
        const pad = await rpcRuw('swift_hoofdfotos', { p_ids: nodig }) || {};
        nodig.forEach(id => { FOTO[id] = null; });
        const paden = Object.values(pad);
        if (paden.length) {
          const { data } = await sb.storage.from('artikel-fotos').createSignedUrls(paden, 6 * 3600);
          const url = {}; (data || []).forEach(x => { if (x && x.signedUrl && !x.error) url[x.path] = x.signedUrl; });
          Object.keys(pad).forEach(id => { FOTO[id] = url[pad[id]] || null; });
        }
      }
      alle.forEach(r => { if (FOTO[r.exact_id]) r.foto = FOTO[r.exact_id]; });
    } catch (e) { /* zonder foto gewoon verder */ }
  }
  async function rpcRuw(fn, args) { const { data, error } = await sb.rpc(fn, args || {}); if (error) throw new Error(error.message); return data; }
  function toonNaam() { document.querySelectorAll('[data-swift-naam]').forEach(el => el.textContent = ik ? ik.naam : ''); document.dispatchEvent(new CustomEvent('swift-ik', { detail: ik })); if (ik) kZorg(); }
  // Oude n8n-pagina's (werklijst, fotos, ronde, ...) hebben de team-code nodig. Ingelogd? Dan haalt WISE die zelf op,
  // zodat je op een nieuwe pc/gsm niets moet invullen. De code staat nergens in de app-code; alleen een actieve gebruiker krijgt ze.
  const OUD = /(^|\/)(index\.html)?$|werklijst|fotos|ronde|scanronde|telling|uitgifte|documenten|teboeken/;
  async function kZorg() {
    let heb = ''; try { heb = localStorage.getItem('wopa_k') || ''; } catch (e) { return; }
    if (heb) return;
    try {
      const k = await rpcRuw('swift_k'); if (!k) return;
      localStorage.setItem('wopa_k', k);
      if (OUD.test(location.pathname) && !new URLSearchParams(location.search).get('k') && !sessionStorage.getItem('wopa_k_herlaad')) { sessionStorage.setItem('wopa_k_herlaad', '1'); location.reload(); }
    } catch (e) {}
  }

  function klaar() {
    if (klaarBelofte) return klaarBelofte;
    klaarBelofte = (async () => {
      await laadLib();
      if (SB_KEY.startsWith('__')) throw new Error('WISE-login is nog niet ingesteld');
      sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
      const { data } = await sb.auth.getSession();
      const wk = welkom();
      if (wk && data.session && !confirm('Op dit toestel is al iemand aangemeld bij WISE.\n\nAfmelden en verdergaan als nieuwe gebruiker (' + wk.login.replace(/@wise\.wopa\.be$/i, '') + ')?')) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
      else if (wk) {
        if (data.session) await sb.auth.signOut();
        try { localStorage.removeItem('wopa_k'); } catch (e) {}
        toonWelkom(wk); return new Promise(res => wachters.push(res));
      }
      if (data.session) {
        try { const r = await rpcRuw('swift_ik'); if (r && r.ok) { ik = r; toonNaam(); return ik; } await sb.auth.signOut(); toonLogin(r && r.fout); }
        catch (e) { toonLogin('Opnieuw aanmelden a.u.b.'); }
      } else toonLogin();
      return new Promise(res => wachters.push(res));
    })();
    klaarBelofte.catch(() => { klaarBelofte = null; });
    return klaarBelofte;
  }

  window.WISE = {
    klaar,
    ik: () => ik,
    client: () => sb,
    async rpc(fn, args) {
      await klaar();
      try { const d = await rpcRuw(fn, args); if (fn === 'swift_zoek' && d) await metFotos(d); return d; }
      catch (e) { if (/JWT|token|geen toegang/i.test(e.message)) { ik = null; klaarBelofte = null; toonLogin('Je sessie is verlopen. Meld je opnieuw aan.'); } throw e; }
    },
    async afmelden() { try { await klaar(); await sb.auth.signOut(); } catch (e) {} ik = null; klaarBelofte = null; try { localStorage.removeItem('wopa_k'); sessionStorage.removeItem('wopa_k_herlaad'); } catch (e) {} toonNaam(); toonLogin('Je bent afgemeld.'); }
  };
  // geen team-code op dit toestel? meteen aanmelden/ophalen
  try { if (!localStorage.getItem('wopa_k') || /welkom=/.test(location.hash)) { const go = () => klaar().catch(() => {}); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); } } catch (e) {}
})();
