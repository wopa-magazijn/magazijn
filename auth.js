// WISE-login: één keer aanmelden per toestel; daarna praat de app rechtstreeks met de database (geen n8n).
// De publieke (anon/publishable) sleutel mag hier staan; de beveiliging zit in de database (login + rechten).
(function () {
  const SB_URL = 'https://huixfplyxwxwwluxjsdu.supabase.co';
  const SB_KEY = 'sb_publishable_Mjad2893nbrxQ-4mn_UcTw_0ZGILPxC';
  let sb = null, ik = null, klaarBelofte = null;
  const wachters = [];

  function laadLib() {
    if (window.supabase) return Promise.resolve();
    return new Promise((ok, nok) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'; s.onload = ok; s.onerror = () => nok(new Error('login kon niet laden (internet?)')); document.head.appendChild(s); });
  }
  function scherm() {
    let o = document.getElementById('swlogin'); if (o) return o;
    const st = document.createElement('style');
    st.textContent = '#swlogin{position:fixed;inset:0;z-index:80;background:rgba(10,14,30,.75);display:none;align-items:center;justify-content:center;padding:16px;font-family:"Hanken Grotesk",system-ui,sans-serif}' +
      '#swlogin form{background:#fff;color:#14181f;border-radius:16px;max-width:400px;width:100%;padding:20px;display:grid;gap:10px}' +
      '#swlogin h2{margin:0;color:#2a347c;font-size:22px}#swlogin p{margin:0;font-size:14px;color:#5b6472}' +
      '#swlogin input{font:inherit;font-size:17px;padding:12px;border:1px solid #d0d5dd;border-radius:10px;min-height:48px}' +
      '#swlogin button{font:inherit;font-size:18px;font-weight:700;min-height:52px;border:0;border-radius:12px;background:#2a347c;color:#fff;cursor:pointer}' +
      '#swlogin .f{color:#b3261e;font-weight:600;font-size:14px;min-height:18px}';
    document.head.appendChild(st);
    o = document.createElement('div'); o.id = 'swlogin';
    o.innerHTML = '<form><h2>🔐 Aanmelden bij WISE</h2><p>Eén keer per toestel. Daarna blijf je aangemeld.</p>' +
      '<input type="email" name="m" autocomplete="username" placeholder="E-mailadres" required>' +
      '<input type="password" name="p" autocomplete="current-password" placeholder="Wachtwoord" required>' +
      '<button>Aanmelden</button><div class="f"></div></form>';
    document.body.appendChild(o);
    o.querySelector('form').addEventListener('submit', async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'), fout = f.querySelector('.f');
      b.disabled = true; fout.textContent = '';
      try {
        const { error } = await sb.auth.signInWithPassword({ email: f.m.value.trim(), password: f.p.value });
        if (error) throw new Error(error.message === 'Invalid login credentials' ? 'e-mail of wachtwoord klopt niet' : error.message);
        f.p.value = '';
        const r = await rpcRuw('swift_ik');
        if (!r || !r.ok) { await sb.auth.signOut(); throw new Error((r && r.fout) || 'geen toegang'); }
        ik = r; o.style.display = 'none'; wachters.splice(0).forEach(w => w(ik)); toonNaam();
      } catch (err) { fout.textContent = 'Aanmelden lukte niet: ' + err.message; }
      finally { b.disabled = false; }
    });
    return o;
  }
  function toonLogin(msg) { const o = scherm(); o.querySelector('.f').textContent = msg || ''; o.style.display = 'flex'; setTimeout(() => { const i = o.querySelector('input'); if (i) i.focus(); }, 50); }
  async function rpcRuw(fn, args) { const { data, error } = await sb.rpc(fn, args || {}); if (error) throw new Error(error.message); return data; }
  function toonNaam() { document.querySelectorAll('[data-swift-naam]').forEach(el => el.textContent = ik ? ik.naam : ''); document.dispatchEvent(new CustomEvent('swift-ik', { detail: ik })); }

  function klaar() {
    if (klaarBelofte) return klaarBelofte;
    klaarBelofte = (async () => {
      await laadLib();
      if (SB_KEY.startsWith('__')) throw new Error('WISE-login is nog niet ingesteld');
      sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
      const { data } = await sb.auth.getSession();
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
      try { return await rpcRuw(fn, args); }
      catch (e) { if (/JWT|token|geen toegang/i.test(e.message)) { ik = null; klaarBelofte = null; toonLogin('Je sessie is verlopen. Meld je opnieuw aan.'); } throw e; }
    },
    async afmelden() { try { await klaar(); await sb.auth.signOut(); } catch (e) {} ik = null; klaarBelofte = null; toonNaam(); toonLogin('Je bent afgemeld.'); }
  };
})();
