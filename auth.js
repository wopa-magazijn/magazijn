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
        o.style.display = 'none';
        const r = await ikMet2fa();
        if (!r || !r.ok) { o.style.display = 'flex'; await sb.auth.signOut(); throw new Error((r && r.fout) || 'geen toegang'); }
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
      // 4/12: zoeken toont tot 100 resultaten; vroeger kregen enkel de eerste 60 een foto. Nu alles, per pakket van 100.
      // Artikels zonder foto worden niet onthouden, zodat een net goedgekeurde foto bij de volgende zoekopdracht verschijnt.
      const nodig = [...new Set(alle.map(r => r.exact_id))].filter(id => !FOTO[id]).slice(0, 200);
      for (let i = 0; i < nodig.length; i += 100) {
        const deel = nodig.slice(i, i + 100);
        const pad = await rpcRuw('swift_hoofdfotos', { p_ids: deel }) || {};
        const paden = Object.values(pad);
        if (!paden.length) continue;
        const { data } = await sb.storage.from('artikel-fotos').createSignedUrls(paden, 6 * 3600);
        const url = {}; (data || []).forEach(x => { if (x && x.signedUrl && !x.error) url[x.path] = x.signedUrl; });
        Object.keys(pad).forEach(id => { if (url[pad[id]]) FOTO[id] = url[pad[id]]; });
      }
      alle.forEach(r => { if (FOTO[r.exact_id]) r.foto = FOTO[r.exact_id]; });
    } catch (e) { /* zonder foto gewoon verder */ }
  }
  // 4/12: tweestapsverificatie (authenticator-app). modus: 'code' (6 cijfers ingeven), 'instellen' (verplicht instellen),
  // 'vrijwillig' (zelf aanzetten via ⚙️ Ik) of 'extra' (reservetoestel toevoegen). Geeft true (gelukt) of false (geannuleerd).
  function tweefa(modus) {
    return new Promise(klaarTf => {
      let o = document.getElementById('swtfa');
      if (!o) {
        o = document.createElement('div'); o.id = 'swtfa';
        o.innerHTML = '<style>#swtfa{position:fixed;inset:0;z-index:2147483600;background:#eef0f4;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;overflow:auto}' +
          '#swtfa form{background:#fff;color:#14181f;border-radius:16px;max-width:380px;width:100%;padding:20px;display:flex;flex-direction:column;gap:12px;box-shadow:0 8px 30px rgba(0,0,0,.12)}' +
          '#swtfa h2{margin:0;color:#2a347c;font-size:21px}#swtfa p{margin:0;font-size:15px;color:#5b6472;line-height:1.4}#swtfa ol{margin:0;padding-left:20px;font-size:15px;color:#14181f;line-height:1.5}' +
          '#swtfa img{width:200px;height:200px;align-self:center;background:#fff}#swtfa code{display:block;font-size:13px;word-break:break-all;background:#f3f4f7;padding:8px;border-radius:8px;user-select:all}' +
          '#swtfa input{font-size:28px;letter-spacing:.3em;text-align:center;padding:10px;border:2px solid #d0d5dd;border-radius:12px;width:100%;box-sizing:border-box}' +
          '#swtfa button{min-height:48px;border:0;border-radius:12px;font:inherit;font-size:17px;font-weight:700;cursor:pointer}#swtfa .ja{background:#2a347c;color:#fff}#swtfa .nee{background:#eef0f4;color:#14181f}' +
          '#swtfa .f{color:#b42318;font-weight:700;font-size:15px;min-height:1em}</style><form autocomplete="off"></form>';
        document.body.appendChild(o);
      }
      const f = o.querySelector('form'); o.style.display = 'flex';
      let factorId = null;
      const codeVeld = '<input name="c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" placeholder="000000" required>';
      const knoppen = (ja, nee) => '<button class="ja">' + ja + '</button><div class="f"></div><button type="button" class="nee">' + nee + '</button>';
      const sluit = ok => { o.style.display = 'none'; f.innerHTML = ''; f.onsubmit = null; klaarTf(ok); };
      const fout = t => { const e = f.querySelector('.f'); if (e) e.textContent = t; };
      async function toonCode() {
        f.innerHTML = '<h2>🔐 Code ingeven</h2><p>Open je authenticator-app (bv. Google Authenticator of Microsoft Authenticator) en typ de 6 cijfers bij <b>WISE by WOPA</b>.</p>' + codeVeld +
          knoppen('Bevestigen', 'Afmelden') + '<p style="font-size:13px">Gsm kwijt of nieuwe gsm? Vraag een beheerder om je tweestapsverificatie terug te zetten.</p>';
        f.c.focus();
      }
      async function toonInstellen() {
        f.innerHTML = '<h2>🔐 Tweestapsverificatie</h2><p>Even geduld…</p>';
        try {
          const l = await sb.auth.mfa.listFactors();
          for (const x of ((l.data && l.data.all) || []).filter(x => x.status !== 'verified')) { try { await sb.auth.mfa.unenroll({ factorId: x.id }); } catch (e) {} }
          const n = new Date(), naam = 'WISE ' + n.toLocaleDateString('nl-BE') + ' ' + n.toTimeString().slice(0, 8);
          const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: naam, issuer: 'WISE by WOPA' });
          if (error) throw error;
          factorId = data.id;
          const titel = modus === 'extra' ? '➕ Reservetoestel toevoegen' : '🔐 Tweestapsverificatie instellen';
          const uitleg = modus === 'instellen' ? '<p>Voor jouw rol is dit <b>verplicht</b>: het beschermt de voorraad, prijzen en rechten. Het duurt 1 minuut.</p>'
            : modus === 'extra' ? '<p>Scan deze code met een <b>tweede</b> gsm of tablet. Ben je je gewone gsm kwijt, dan kan je daarmee toch nog binnen.</p>'
            : '<p>Na elke nieuwe aanmelding vraagt WISE dan ook een code van 6 cijfers uit je gsm. Zo geraakt niemand binnen met alleen je wachtwoord.</p>';
          f.innerHTML = '<h2>' + titel + '</h2>' + uitleg +
            '<ol><li>Installeer <b>Google Authenticator</b> of <b>Microsoft Authenticator</b> op je gsm (als je die nog niet hebt).</li><li>Tik daar op <b>+</b> en scan deze QR-code.</li><li>Typ de 6 cijfers die de app toont.</li></ol>' +
            '<img alt="QR-code" src="' + data.totp.qr_code + '"><p style="font-size:13px">Scannen lukt niet? Typ deze sleutel in de app:</p><code>' + String(data.totp.secret).replace(/[<>&]/g, '') + '</code>' +
            codeVeld + knoppen('Bevestigen', modus === 'instellen' ? 'Afmelden' : 'Annuleren');
        } catch (e) {
          f.innerHTML = '<h2>🔐 Tweestapsverificatie</h2><p>Dit lukte niet: ' + String(e.message || e).replace(/[<>&]/g, '') + '</p>' + knoppen('Opnieuw proberen', modus === 'instellen' ? 'Afmelden' : 'Annuleren');
          f.onsubmit = ev => { ev.preventDefault(); toonInstellen(); };
          return;
        }
        f.onsubmit = verstuur; f.c.focus();
      }
      async function verstuur(ev) {
        ev.preventDefault();
        const b = f.querySelector('button.ja'), code = (f.c.value || '').replace(/\D/g, '');
        if (code.length !== 6) { fout('Typ de 6 cijfers uit de app.'); return; }
        b.disabled = true; fout('');
        try {
          let gelukt = false, laatste = null;
          if (factorId) { const r = await sb.auth.mfa.challengeAndVerify({ factorId, code }); if (r.error) laatste = r.error; else gelukt = true; }
          else {
            const l = await sb.auth.mfa.listFactors();
            for (const x of ((l.data && l.data.totp) || []).filter(x => x.status === 'verified')) {
              const r = await sb.auth.mfa.challengeAndVerify({ factorId: x.id, code }); if (!r.error) { gelukt = true; break; } laatste = r.error;
            }
          }
          if (!gelukt) throw new Error(laatste && /invalid|expired/i.test(laatste.message) ? 'de code klopt niet (of is net verlopen). Probeer de volgende code.' : (laatste ? laatste.message : 'geen authenticator gevonden'));
          if (factorId) { try { await rpcRuw('swift_2fa_gemeld'); } catch (e) {} }
          sluit(true);
        } catch (e) { fout('Lukte niet: ' + e.message); f.c.value = ''; f.c.focus(); }
        finally { b.disabled = false; }
      }
      f.onclick = ev => { if (ev.target.closest('button.nee')) { ev.preventDefault(); if (factorId) { sb.auth.mfa.unenroll({ factorId }).catch(() => {}); } sluit(false); } };
      if (modus === 'code') { toonCode(); f.onsubmit = verstuur; } else toonInstellen();
    });
  }
  // swift_ik met 2FA: vraagt zo nodig de code of het instellen; geeft het ik-object of null (dan afgemeld)
  async function ikMet2fa() {
    let r = await rpcRuw('swift_ik');
    for (let i = 0; r && !r.ok && r.tweefa && i < 3; i++) {
      const ok = await tweefa(r.tweefa);
      if (!ok) { await sb.auth.signOut(); return { ok: false, fout: 'Afgemeld.' }; }
      r = await rpcRuw('swift_ik');
    }
    return r;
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

  // 4/12: offline – laatst gekende gebruiker op dit toestel (max. 14 dagen), alleen om de app zonder verbinding te openen
  let offline = false;
  const netFout = e => !navigator.onLine || /fetch|network|load failed|timed? ?out|ERR_INTERNET/i.test(String(e && e.message || e));
  // 7/12: bij afmelden of wisselen van gebruiker de gsm-meldingen loskoppelen van de vorige persoon (anders krijgt bv. een technieker de meldingen van de beheerder)
  async function pushLos() {
    try { if (!('serviceWorker' in navigator) || !sb) return; const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); if (!sub) return;
      try { await sb.rpc('swift_webpush_uit', { p_endpoint: sub.endpoint }); } catch (e) {} await sub.unsubscribe(); } catch (e) {}
  }
  function bewaarIk(uid, r) { try { localStorage.setItem('wise_ik_offline', JSON.stringify({ uid, t: Date.now(), ik: r })); } catch (e) {} }
  function oudIk(uid) { try { const o = JSON.parse(localStorage.getItem('wise_ik_offline') || 'null'); return o && o.uid === uid && Date.now() - o.t < 14 * 864e5 ? Object.assign({}, o.ik, { offline: true }) : null; } catch (e) { return null; } }
  function klaar() {
    if (klaarBelofte) return klaarBelofte;
    klaarBelofte = (async () => {
      await laadLib();
      if (SB_KEY.startsWith('__')) throw new Error('WISE-login is nog niet ingesteld');
      // 7/12: testtabblad – met ?tab=1 onthoudt dit tabblad zijn eigen aanmelding (sessionStorage), los van de rest van de browser.
      // Zo kan je op één pc tegelijk als jezelf, Test Technieker en Test Uitgever werken, elk in een eigen tabblad.
      let tab = false; try { if (/[?&]tab=1\b/.test(location.search)) sessionStorage.setItem('wise_tab', '1'); tab = sessionStorage.getItem('wise_tab') === '1'; } catch (e) {}
      sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: Object.assign({ persistSession: true, autoRefreshToken: true }, tab ? { storage: window.sessionStorage, storageKey: 'wise-tab-auth' } : {}) });
      const { data } = await sb.auth.getSession();
      const wk = welkom();
      if (wk && data.session && !confirm('Op dit toestel is al iemand aangemeld bij WISE.\n\nAfmelden en verdergaan als nieuwe gebruiker (' + wk.login.replace(/@wise\.wopa\.be$/i, '') + ')?')) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
      else if (wk) {
        if (data.session) { await pushLos(); await sb.auth.signOut(); }
        try { localStorage.removeItem('wopa_k'); } catch (e) {}
        toonWelkom(wk); return new Promise(res => wachters.push(res));
      }
      if (data.session) {
        try { const r = await ikMet2fa(); if (r && r.ok) { ik = r; offline = false; bewaarIk((data.session.user || {}).id, r); toonNaam(); return ik; } await sb.auth.signOut(); toonLogin(r && r.fout); }
        catch (e) {
          // 4/12: geen verbinding? Dan blijft wie al aangemeld was aangemeld (alleen om offline te bestellen; de databank controleert alles bij het versturen)
          const c = netFout(e) && oudIk((data.session.user || {}).id);
          if (c) { ik = c; offline = true; toonNaam(); return ik; }
          toonLogin(netFout(e) ? 'Geen verbinding. Probeer opnieuw zodra je bereik hebt.' : 'Opnieuw aanmelden a.u.b.');
        }
      } else toonLogin();
      return new Promise(res => wachters.push(res));
    })();
    klaarBelofte.catch(() => { klaarBelofte = null; });
    return klaarBelofte;
  }

  // 5/12: foto's voor een lijst artikels (Klaarzetten, Uitgifte): { exact_id: tijdelijke link }
  async function fotos(ids) { const d = { resultaten: [...new Set((ids || []).filter(Boolean))].map(id => ({ exact_id: id })) }; await metFotos(d); const m = {}; d.resultaten.forEach(r => { if (r.foto) m[r.exact_id] = r.foto; }); return m; }
  window.WISE = {
    klaar, fotos,
    ik: () => ik,
    offline: () => offline || !navigator.onLine,
    netFout,
    client: () => sb,
    async rpc(fn, args) {
      if (offline && navigator.onLine) { offline = false; klaarBelofte = null; }
      await klaar();
      try { const d = await rpcRuw(fn, args); if (fn === 'swift_zoek' && d) await metFotos(d); return d; }
      catch (e) {
        // 7/12: sessie onderweg weggevallen (bv. verlopen of in een ander venster vernieuwd) → de vraag gaat dan anoniem en geeft 'permission denied'.
        // Eerst stil vernieuwen; lukt dat niet, dan netjes het aanmeldscherm en daarna dezelfde vraag opnieuw.
        if (/permission denied|JWT|token|geen toegang/i.test(e.message)) {
          let s = null; try { s = (await sb.auth.getSession()).data.session; if (!s) s = (await sb.auth.refreshSession()).data.session; } catch (x) {}
          if (s && !/permission denied/i.test(e.message)) { ik = null; klaarBelofte = null; }
          if (!s) { ik = null; klaarBelofte = null; try { await sb.auth.signOut({ scope: 'local' }); } catch (x) {} toonLogin('Je sessie was verlopen. Meld je opnieuw aan, dan gaat WISE verder waar je was.'); }
          if (!s || !/permission denied/i.test(e.message)) { await klaar(); const d = await rpcRuw(fn, args); if (fn === 'swift_zoek' && d) await metFotos(d); return d; }
        }
        throw e;
      }
    },
    async tweefa(modus) { await klaar(); const ok = await tweefa(modus); if (ok) { try { const r = await rpcRuw('swift_ik'); if (r && r.ok) { ik = r; toonNaam(); } } catch (e) {} } return ok; },
    async afmelden() {
      let wacht = 0; try { wacht = (JSON.parse(localStorage.getItem('wise_wachtrij') || '[]') || []).length; } catch (e) {}
      if (wacht && !confirm('Er wacht nog ' + wacht + (wacht === 1 ? ' bestelling' : ' bestellingen') + ' op verbinding. Afmelden wist die van deze gsm.\n\nToch afmelden?')) return;
      await pushLos();
      try { await klaar(); await sb.auth.signOut(); } catch (e) {} ik = null; klaarBelofte = null; try { localStorage.removeItem('wopa_k'); sessionStorage.removeItem('wopa_k_herlaad'); ['wise_ik_offline', 'wise_cat', 'wise_wachtrij'].forEach(k => localStorage.removeItem(k)); } catch (e) {} toonNaam(); toonLogin('Je bent afgemeld.'); }
  };
  // geen team-code op dit toestel? meteen aanmelden/ophalen
  try { if (!localStorage.getItem('wopa_k') || /welkom=/.test(location.hash)) { const go = () => klaar().catch(() => {}); if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); } } catch (e) {}
})();
