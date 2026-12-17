#!/usr/bin/env python3
"""WISE printstation voor de Raspberry Pi (3/12).

Haalt bonnen op uit de WISE-wachtrij (dezelfde wachtrij als printstation.html) en drukt ze rechtstreeks af
op een ESC/POS-bonprinter, bv. de Unykach POS5: via USB (printer=usb → /dev/usb/lp0) of via het netwerk (printer=<ip>, poort 9100).

Veiligheid
- Enkel uitgaande verbindingen: naar Supabase (https) en naar de printer in het lokale netwerk. Geen open poorten.
- De printstation-sleutel staat in /etc/wise/printstation.conf (alleen leesbaar voor root en de dienst).
  In de database staat enkel een sha256 van die sleutel. Een beheerder maakt een nieuwe sleutel in WISE → Beheer;
  de oude werkt dan meteen niet meer.
- Met de sleutel kan dit toestel alleen: bonnen ophalen, ze afmelden en een levensteken geven. Niets anders.

Geen extra Python-pakketten nodig behalve Pillow (voor het WOPA-logo).
"""
import json
import os
import socket
import sys
import time
import unicodedata
import urllib.request
from datetime import datetime
try:
    from zoneinfo import ZoneInfo
    BXL = ZoneInfo('Europe/Brussels')
except Exception:
    BXL = None

CONF = os.environ.get('WISE_CONF', '/etc/wise/printstation.conf')
SB_URL = 'https://huixfplyxwxwwluxjsdu.supabase.co'
SB_KEY = 'sb_publishable_Mjad2893nbrxQ-4mn_UcTw_0ZGILPxC'  # publieke sleutel (staat ook in de website), geen geheim
LOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wopa-logo-zw.png')


def lees_conf():
    c = {'sleutel': '', 'printer': 'usb', 'poort': '9100', 'breedte': '80', 'logo': 'ja', 'snijden': 'ja', 'tekens': 'cp858', 'interval': '3'}
    with open(CONF, encoding='utf-8') as f:
        for regel in f:
            regel = regel.strip()
            if regel and not regel.startswith('#') and '=' in regel:
                k, v = regel.split('=', 1)
                c[k.strip()] = v.strip()
    if len(c['sleutel']) < 20:
        sys.exit('Configuratie onvolledig in ' + CONF + ' (printstation-sleutel nodig).')
    return c


def rpc(fn, args):
    req = urllib.request.Request(SB_URL + '/rest/v1/rpc/' + fn, data=json.dumps(args).encode(), method='POST',
                                 headers={'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read().decode() or 'null')


# ---------------- ESC/POS ----------------
ESC, GS = b'\x1b', b'\x1d'
# tekentabel: in WISE in te stellen (Beheer → Bonprinter); standaard PC858 (met €)
CODEPAGES = {'cp858': 19, 'cp850': 2, 'cp437': 0, 'ascii': 0}
CP = 'cp858'
SNIJDEN = True


def init():
    return ESC + b'@' + ESC + b't' + bytes([CODEPAGES.get(CP, 19)])
VET, NIETVET = ESC + b'E\x01', ESC + b'E\x00'
GROOT, KLEIN, MIDDEL = GS + b'!\x11', GS + b'!\x00', GS + b'!\x01'
LINKS, MIDDEN, RECHTS = ESC + b'a\x00', ESC + b'a\x01', ESC + b'a\x02'
def qr_bytes(data, grootte=6):
    """3/12: ophaal-QR (ESC/POS GS ( k, model 2, foutcorrectie M), gecentreerd. Leeg = niets."""
    if not data:
        return b''
    d = str(data).encode('ascii', 'replace')[:300]
    n = len(d) + 3
    return (MIDDEN + GS + b'(k\x04\x001A2\x00' + GS + b'(k\x03\x001C' + bytes([grootte]) + GS + b'(k\x03\x001E1'
            + GS + b'(k' + bytes([n & 255, n >> 8]) + b'1P0' + d + GS + b'(k\x03\x001Q0' + b'\n' + LINKS)


def ophaal_tekst(a):
    return 'WISE-OPHAAL:%s:%s' % (a.get('nr'), a['ophaalcode']) if a.get('ophaalcode') else ''


def snij():
    # papier iets doorvoeren en gedeeltelijk afsnijden (of enkel doorvoeren als de printer geen mes heeft)
    return GS + b'V\x42\x03' if SNIJDEN else b'\n\n\n\n'


VERVANG = (('·', '-'), ('•', '-'), ('–', '-'), ('—', '-'), ('‘', "'"), ('’', "'"), ('“', '"'), ('”', '"'), ('☐', '[ ]'), ('✓', 'v'), ('✅', 'v'), ('↔', '<>'))


def norm(t):
    t = str(t or '')
    for a, b in VERVANG:
        t = t.replace(a, b)
    return t


def tekst(t):
    t = norm(t)
    for a, b in (('·', '-'), ('•', '-'), ('–', '-'), ('—', '-'), ('‘', "'"), ('’', "'"), ('“', '"'), ('”', '"'), ('☐', '[ ]'), ('✓', 'v'), ('✅', 'v'), ('↔', '<>')):
        t = t.replace(a, b)
    cp = 'ascii' if CP == 'ascii' else CP
    if CP != 'cp858':
        t = t.replace('€', 'EUR')   # 17/12: PC850/PC437 hebben geen €-teken
    try:
        return t.encode(cp)
    except UnicodeEncodeError:
        uit = b''
        for ch in t:
            try:
                uit += ch.encode(cp)
            except UnicodeEncodeError:
                n = unicodedata.normalize('NFD', ch)[0]
                uit += n.encode(cp, 'replace') if n.isascii() else b'?'
        return uit


def knip(t, n):
    uit = []
    for deel in norm(t).split('\n'):
        s = deel
        while len(s) > n:
            i = s.rfind(' ', 0, n)
            if i < n * 0.5:
                i = n
            uit.append(s[:i])
            s = s[i:].strip()
        if s:
            uit.append(s)
    return uit


_logo_cache = {}


def logo_bytes(breedte_dots):
    if breedte_dots in _logo_cache:
        return _logo_cache[breedte_dots]
    try:
        from PIL import Image
        im = Image.open(LOGO).convert('L')
        w = int(breedte_dots * 0.62) // 8 * 8
        h = max(1, int(im.height * w / im.width))
        im = im.resize((w, h)).point(lambda p: 0 if p < 140 else 255, '1')
        px = im.load()
        data = bytearray()
        for y in range(h):
            for xb in range(w // 8):
                b = 0
                for bit in range(8):
                    if px[xb * 8 + bit, y] == 0:
                        b |= 0x80 >> bit
                data.append(b)
        r = MIDDEN + GS + b'v0\x00' + bytes([(w // 8) & 255, (w // 8) >> 8, h & 255, h >> 8]) + bytes(data) + b'\n' + LINKS
    except Exception:
        r = MIDDEN + GROOT + VET + b'WOPA\n' + KLEIN + NIETVET + LINKS
    _logo_cache[breedte_dots] = r
    return r


def logo_uit_bon(b64, breedte_dots):
    """17/12: een eigen logo dat met de bon zelf meekomt (base64-PNG, bv. Frituur Steegen). Lukt het niet: niets."""
    try:
        import base64
        import io
        from PIL import Image
        ruw = base64.b64decode(b64)
        if len(ruw) > 60000:
            return b''
        im = Image.open(io.BytesIO(ruw)).convert('L')
        w = int(breedte_dots * 0.8) // 8 * 8
        h = min(400, max(1, int(im.height * w / im.width)))
        im = im.resize((w, h)).point(lambda p: 0 if p < 140 else 255, '1')
        px = im.load()
        data = bytearray()
        for y in range(h):
            for xb in range(w // 8):
                b = 0
                for bit in range(8):
                    if px[xb * 8 + bit, y] == 0:
                        b |= 0x80 >> bit
                data.append(b)
        return MIDDEN + GS + b'v0\x00' + bytes([(w // 8) & 255, (w // 8) >> 8, h & 255, h >> 8]) + bytes(data) + b'\n' + LINKS
    except Exception:
        return b''


DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']


def tijd(t):
    """3/12: ISO-tijd uit de databank -> 'do 4/12 07:40' (Belgische tijd)."""
    if not t:
        return ''
    try:
        d = datetime.fromisoformat(str(t).replace('Z', '+00:00'))
        if BXL and d.tzinfo:
            d = d.astimezone(BXL)
        return '%s %d/%d %02d:%02d' % (DAGEN[d.weekday()], d.day, d.month, d.hour, d.minute)
    except Exception:
        return ''


def bon_bestelling(o, w, logo):
    """Bestelbon (automatisch na een bestelling via de app), net als printstation.html."""
    a = o.get('bestelling') or {}
    k = max(1, min(3, int(o.get('kopieen') or 1)))
    labels = {1: [''], 2: ['MAGAZIJN', 'TECHNIEKER'], 3: ['MAGAZIJN', 'TECHNIEKER', 'EXTRA']}[k]
    uit = b''
    for lab in labels:
        b = init() + (logo if logo else b'')
        b += MIDDEN + VET + tekst('PICKBON') + b'\n' + GROOT + tekst('#' + str(a.get('nr') or (o.get('inhoud') or {}).get('nr') or '?')) + b'\n' + KLEIN + NIETVET
        if lab:
            b += tekst('[ ' + lab + ' ]') + b'\n'
        b += LINKS
        if a.get('nalevering_van'):
            b += VET + tekst('NALEVERING VAN #' + str(a['nalevering_van'])) + NIETVET + b'\n'
        b += MIDDEL + VET + tekst(a.get('technieker') or (o.get('inhoud') or {}).get('technieker') or '') + b'\n' + KLEIN + NIETVET
        for t in knip(a.get('project') or (o.get('inhoud') or {}).get('project') or '', w):
            b += tekst(t) + b'\n'
        if tijd(a.get('gemaakt')):
            b += tekst('Besteld: ' + tijd(a.get('gemaakt'))) + b'\n'
        if tijd(a.get('vroegst_klaar')):
            b += VET + tekst('Ten vroegste klaar: ' + tijd(a.get('vroegst_klaar'))) + NIETVET + b'\n'
        if a.get('opmerking'):
            for t in knip('Opm: ' + a['opmerking'], w):
                b += tekst(t) + b'\n'
        b += tekst('-' * w) + b'\n'
        regels = a.get('regels') or []
        for r in regels:
            q = ('%g' % float(r.get('aantal') or 0)).rjust(4)
            b += VET + tekst('[ ] ' + q + ' x ' + ('NIET IN EXACT' if r.get('vrij') else str(r.get('code') or ''))) + NIETVET + b'\n'
            for t in knip(r.get('omschrijving'), w - 11):
                b += tekst(' ' * 11 + t) + b'\n'
            plaats = ' - '.join(x for x in [r.get('locatie') or '', ('WERF ' + r['werf'].upper()) if r.get('werf') else 'VOOR DE BUS (geen werf)' if r.get('bus') else ''] if x)
            if plaats:   # 17/12: afbreken i.p.v. van het papier lopen ("VOOR DE B")
                for t in knip('> ' + plaats, w - 11):
                    b += tekst(' ' * 11 + t) + b'\n'
            if r.get('opmerking'):
                for t in knip(r['opmerking'], w - 11):
                    b += tekst(' ' * 11 + t) + b'\n'
        b += tekst('-' * w) + b'\n' + tekst(str(len(regels)) + ' regel(s) - afgedrukt ' + datetime.now().strftime('%d/%m %H:%M')) + b'\n'
        if lab != 'MAGAZIJN' and ophaal_tekst(a):
            b += b'\n' + qr_bytes(ophaal_tekst(a)) + MIDDEN + tekst('Scan deze QR bij het ophalen') + b'\n' + LINKS
        b += MIDDEN + tekst('WOPA - Biesenakkers 15 - 3770 Riemst') + b'\n' + LINKS + b'\n\n' + snij()
        uit += b
    return uit


def bon_los(o, w, logo):
    """Losse bon uit WISE (uitgifte, telbon, …) met de opbouw van bon.js (WISEBON.bonJson)."""
    j = o.get('inhoud') or {}
    if j.get('logo_png'):  # 17/12: bon met een eigen logo (in plaats van het WOPA-logo)
        logo = logo_uit_bon(j['logo_png'], 576 if w >= 48 else 384)
    b = init() + (logo if logo else b'')
    b += MIDDEN + VET + MIDDEL + tekst(j.get('titel') or 'BON') + b'\n' + KLEIN + GROOT + tekst(j.get('nr') or '') + b'\n' + KLEIN + NIETVET
    b += tekst(j.get('tijd') or '') + b'\n' + LINKS + tekst('=' * w) + b'\n'
    for r in j.get('info') or []:
        for t in knip(str(r[0]) + ': ' + ' '.join(r[1:]), w):
            b += tekst(t) + b'\n'
    b += tekst('-' * w) + b'\n'
    kol = j.get('kolommen') or []
    for r in j.get('regels') or []:
        a = r[0] if r and str(r[0]).replace(',', '').replace('.', '').isdigit() else ''
        off = 1 if a else 0
        delen = knip(r[off] if len(r) > off else '', w - 7)
        b += VET + tekst((a.rjust(4) + ' x ' if a else '') + (delen[0] if delen else '')) + NIETVET + b'\n'
        for t in delen[1:]:
            b += tekst(' ' * 7 + t) + b'\n'
        extra = '   '.join(((kol[off + 1 + i] + ' ') if off + 1 + i < len(kol) else '') + str(c) for i, c in enumerate(r[off + 1:]))
        if extra:
            b += RECHTS + VET + tekst(extra) + NIETVET + b'\n' + LINKS
        b += b'\n'
    b += tekst('-' * w) + b'\n'
    if j.get('totaal'):
        b += VET + tekst(' - '.join(j['totaal'])) + NIETVET + b'\n'
    for v in j.get('vakken') or []:
        b += b'\n' + tekst('+' + '-' * (w - 2) + '+') + b'\n'
        for t in knip(v, w - 4):
            b += tekst('| ' + t.ljust(w - 4) + ' |') + b'\n'
        b += tekst('+' + '-' * (w - 2) + '+') + b'\n'
    for v in j.get('handtekening') or []:
        b += b'\n\n' + tekst(v + ' ' + '_' * max(4, w - len(v) - 1)) + b'\n'
    if j.get('qr'):
        b += b'\n' + qr_bytes(j['qr']) + MIDDEN + tekst('Scan deze QR bij het ophalen') + b'\n' + LINKS
    b += b'\n' + MIDDEN
    for t in knip(j.get('voet') or 'WOPA - Biesenakkers 15 - 3770 Riemst', w):
        b += tekst(t) + b'\n'
    return b + LINKS + b'\n\n' + snij()


def usb_pad(c):
    return c.get('usb_pad') or '/dev/usb/lp0'


def stuur(c, data):
    if c['printer'] == 'usb':
        with open(usb_pad(c), 'wb', buffering=0) as f:
            for i in range(0, len(data), 4096):
                f.write(data[i:i + 4096])
        return
    with socket.create_connection((c['printer'], int(c['poort'])), timeout=8) as s:
        s.sendall(data)


def printer_bereikbaar(c):
    if c['printer'] == 'usb':
        return os.path.exists(usb_pad(c)) and os.access(usb_pad(c), os.W_OK)
    try:
        with socket.create_connection((c['printer'], int(c['poort'])), timeout=4):
            return True
    except OSError:
        return False


def pas_toe(c, p):
    """Instellingen uit WISE (Beheer → Bonprinter) overnemen. Geeft True terug als er iets veranderde."""
    global CP, SNIJDEN
    if not isinstance(p, dict):
        return False
    nieuw = dict(c)
    if p.get('aansluiting') == 'usb':
        nieuw['printer'] = 'usb'
    elif p.get('aansluiting') == 'netwerk' and p.get('ip'):
        nieuw['printer'] = str(p['ip'])
    nieuw['poort'] = str(p.get('poort') or c.get('poort') or 9100)
    nieuw['breedte'] = '58' if str(p.get('breedte')) == '58' else '80'
    nieuw['logo'] = 'nee' if p.get('logo') == 'nee' else 'ja'
    nieuw['snijden'] = 'nee' if p.get('snijden') == 'nee' else 'ja'
    nieuw['tekens'] = p.get('tekens') if p.get('tekens') in CODEPAGES else 'cp858'
    veranderd = any(nieuw.get(k) != c.get(k) for k in ('printer', 'poort', 'breedte', 'logo', 'snijden', 'tekens'))
    c.update(nieuw)
    CP = c['tekens']
    SNIJDEN = c['snijden'] == 'ja'
    return veranderd


def log(*a):
    print(datetime.now().strftime('%d/%m %H:%M:%S'), *a, flush=True)



# ---- 6/12: signaallamp (USB-toren met rood/geel/groen + zoemer, bv. Adafruit 5125) ----
# Rood knippert zolang een nieuwe bestelling niet aangenomen is, geel even bij "Ik zet deze klaar",
# groen even bij "Staat klaar". Alleen als het magazijn open is (WISE beslist). Aan/uit en zoemer: WISE → Beheer → Signaallamp.
class Lamp:
    CMD = {'rood': (0x11, 0x21, 0x41), 'geel': (0x12, 0x22, 0x42), 'groen': (0x14, 0x24, 0x44), 'zoemer': (0x18, 0x28, 0x48)}  # aan, uit, knipper

    def __init__(self, c):
        self.c = c; self.s = None; self.poort = None; self.stand = {}
        self.prev_bezig = None; self.prev_klaar = None; self.prev_nieuw = 0
        self.geel_tot = 0; self.groen_tot = 0; self.piep_tot = 0; self.test_gezien = None; self.status_gemeld = (None, 0)
        self.rood_sinds = None  # 6/12: sinds wanneer rood knippert (voor de limiet)

    def _open(self):
        if self.s:
            return True
        try:
            import glob, serial
        except ImportError:
            self._meld('python3-serial ontbreekt'); return False
        kand = [self.c['lamp_poort']] if self.c.get('lamp_poort') else sorted(glob.glob('/dev/ttyUSB*')) + sorted(glob.glob('/dev/ttyACM*'))
        for p in kand:
            try:
                self.s = serial.Serial(p, 9600, timeout=1); self.poort = p; self.stand = {}; time.sleep(0.5)
                log('Signaallamp gevonden op', p); self._meld('verbonden (' + p + ')', True); return True
            except Exception:
                continue
        self._meld('niet gevonden'); return False

    def _meld(self, tekst, nu=False):
        laatst, t = self.status_gemeld
        if nu or laatst != tekst or time.time() - t > 600:
            try:
                rpc('swift_ps_lamp_status', {'p_sleutel': self.c['sleutel'], 'p_status': tekst})
            except Exception:
                pass
            self.status_gemeld = (tekst, time.time())

    def _zet(self, kleur, toestand):  # toestand 0 = aan, 1 = uit, 2 = knipperen
        if self.stand.get(kleur) == toestand:
            return
        try:
            self.s.write(bytes([self.CMD[kleur][toestand]])); self.stand[kleur] = toestand
        except Exception as e:
            log('Signaallamp weg:', e); self.s = None; self.stand = {}

    def alles_uit(self):
        if self.s:
            for k in self.CMD:
                self._zet(k, 1)

    def test(self):
        for k in ('rood', 'geel', 'groen'):
            self.alles_uit(); self._zet(k, 2); time.sleep(2.5)
        self._zet('zoemer', 0); time.sleep(0.2); self._zet('zoemer', 1); self.alles_uit()

    def werk(self):
        r = rpc('swift_ps_lamp', {'p_sleutel': self.c['sleutel']}) or {}
        if not r.get('ok'):
            return
        conf = r.get('conf') or {}
        nieuwe_test = r.get('test') and r['test'] != self.test_gezien
        if conf.get('aan') != 'ja' and not nieuwe_test:
            self.alles_uit(); self.prev_bezig = None; return
        if not self._open():
            return
        if nieuwe_test:
            self.test_gezien = r['test']; self.test()
        bezig, klaar, nieuw = set(r.get('bezig') or []), set(r.get('klaar') or []), int(r.get('nieuw') or 0)
        nu = time.time()
        if self.prev_bezig is not None:
            if bezig - self.prev_bezig:
                self.geel_tot = nu + int(conf.get('geel') or 3)
            if klaar - self.prev_klaar:
                self.groen_tot = nu + int(conf.get('groen') or 5)
            if nieuw > self.prev_nieuw and conf.get('zoemer') == 'kort':
                self.piep_tot = nu + 0.4
        # rode limiet: knipperen start (opnieuw) bij een nieuwe bestelling, en stopt na rood_max minuten
        if nieuw <= 0:
            self.rood_sinds = None
        elif self.rood_sinds is None or nieuw > self.prev_nieuw:
            self.rood_sinds = nu
        self.prev_bezig, self.prev_klaar, self.prev_nieuw = bezig, klaar, nieuw
        if conf.get('aan') != 'ja' or not r.get('open'):
            self.alles_uit(); return
        try:
            rmax = int(conf.get('rood_max') or 0)
        except (TypeError, ValueError):
            rmax = 0
        knip = nieuw > 0 and not (rmax > 0 and self.rood_sinds is not None and nu - self.rood_sinds > rmax * 60)
        self._zet('rood', 2 if knip else (0 if nieuw > 0 and conf.get('rood_na') != 'uit' else 1))
        self._zet('geel', 2 if nu < self.geel_tot else 1)
        self._zet('groen', 2 if nu < self.groen_tot else 1)
        if conf.get('zoemer') == 'mee':
            self._zet('zoemer', 2 if knip else 1)
        elif nu < self.piep_tot:
            self._zet('zoemer', 0); time.sleep(max(0, self.piep_tot - time.time())); self._zet('zoemer', 1); self.piep_tot = 0
        else:
            self._zet('zoemer', 1)

    def veilig(self):
        try:
            self.werk()
        except Exception as e:
            log('Signaallamp:', e)

def main():
    c = lees_conf()
    interval = max(2, int(c.get('interval') or 3))

    def opmaak():
        return (32 if c['breedte'] == '58' else 48), (logo_bytes(384 if c['breedte'] == '58' else 576) if c.get('logo', 'ja') == 'ja' else b'')
    # eerst de instellingen uit WISE ophalen (de printer zelf stel je in WISE in, niet op dit kastje)
    try:
        pas_toe(c, (rpc('swift_ps_hartslag', {'p_sleutel': c['sleutel'], 'p_status': 'ok'}) or {}).get('printer'))
    except Exception as e:
        log('Instellingen uit WISE nog niet opgehaald:', e)
    w, logo = opmaak()
    log('WISE printstation gestart, printer', c['printer'] + ('' if c['printer'] == 'usb' else ':' + c['poort']), 'breedte', c['breedte'], 'mm')
    probleem_was = None
    fouten = 0
    lamp = Lamp(c)
    while True:
        lamp.veilig()  # de lamp werkt ook als de printer uit staat
        try:
            if not printer_bereikbaar(c):
                if probleem_was != 'printer uit / geen verbinding':
                    log('Printer niet bereikbaar')
                probleem_was = 'printer uit / geen verbinding'
                h = rpc('swift_ps_hartslag', {'p_sleutel': c['sleutel'], 'p_status': probleem_was}) or {}
                if pas_toe(c, h.get('printer')):
                    w, logo = opmaak()
                    log('Nieuwe printerinstellingen uit WISE:', c['printer'], c['breedte'], 'mm')
                for _ in range(5):
                    time.sleep(3); lamp.veilig()
                continue
            if probleem_was:
                log('Printer weer bereikbaar')
                probleem_was = None
            r = rpc('swift_ps_ophalen', {'p_sleutel': c['sleutel'], 'p_status': 'ok'}) or {}
            if not r.get('ok'):
                log('Sleutel geweigerd of fout:', r)
                time.sleep(60)
                continue
            fouten = 0
            if pas_toe(c, r.get('printer')):
                w, logo = opmaak()
                log('Nieuwe printerinstellingen uit WISE:', c['printer'], c['breedte'], 'mm')
            for o in r.get('opdrachten') or []:
                try:
                    data = bon_los(o, w, logo) if o.get('soort') == 'bon' else bon_bestelling(o, w, logo)
                    stuur(c, data)
                    rpc('swift_ps_klaar', {'p_sleutel': c['sleutel'], 'p_id': o['id'], 'p_ok': True, 'p_fout': None})
                    log('Afgedrukt:', o.get('soort'), o.get('id'))
                except Exception as e:  # printer viel weg tijdens het afdrukken
                    log('Afdrukken mislukt:', e)
                    rpc('swift_ps_klaar', {'p_sleutel': c['sleutel'], 'p_id': o['id'], 'p_ok': False, 'p_fout': str(e)[:150]})
        except Exception as e:
            fouten += 1
            if fouten in (1, 10) or fouten % 100 == 0:
                log('Geen verbinding met WISE (' + str(fouten) + 'x):', e)
            time.sleep(min(60, interval * fouten))
            continue
        time.sleep(interval)


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'test':
        c = lees_conf()
        try:
            pas_toe(c, (rpc('swift_ps_hartslag', {'p_sleutel': c['sleutel'], 'p_status': 'ok'}) or {}).get('printer'))
        except Exception as e:
            print('Instellingen uit WISE niet opgehaald (', e, ') – lokale instellingen gebruikt')
        w = 32 if c['breedte'] == '58' else 48
        logo = logo_bytes(384 if c['breedte'] == '58' else 576) if c.get('logo', 'ja') == 'ja' else b''
        testbon = {'soort': 'bon', 'inhoud': {'titel': 'TESTBON', 'nr': 'Nr. 0', 'tijd': datetime.now().strftime('%d/%m/%Y %H:%M'),
                   'info': [['Printer', c['printer']], ['Rol', c['breedte'] + ' mm']], 'kolommen': ['Aantal', 'Artikel'],
                   'regels': [['12', 'ABCDEFGHIJ-1234567890\nStaat deze regel volledig op het papier?'], ['1', 'é ë ç € ½\nSpeciale tekens']],
                   'totaal': ['2 regels', 'Totaal 13'], 'vakken': ['[ ] Test geslaagd'], 'handtekening': ['Handtekening'], 'voet': 'WOPA - Biesenakkers 15 - 3770 Riemst\nGemaakt met WISE'}}
        stuur(c, bon_los(testbon, w, logo))
        print('Testbon verstuurd naar', c['printer'])
    else:
        main()
