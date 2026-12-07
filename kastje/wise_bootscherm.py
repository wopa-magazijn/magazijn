#!/usr/bin/env python3
# WISE – opstartscherm op het kastje (7/12). Toont het WISE-scherm op de framebuffer en laat het uiltje rustig
# oplichten en uitdoven (zoals Windows vroeger) tot Chromium het scherm overneemt (of max. 2 minuten).
# Wordt vroeg in de opstart gestart door wise-bootscherm.service. Lukt iets niet (geen /dev/fb0), dan gebeurt er niets.
import os, sys, time, math, subprocess
from PIL import Image, ImageDraw, ImageFilter

FB = '/dev/fb0'
MAP = os.path.dirname(os.path.abspath(__file__))
ACHTER = os.path.join(MAP, 'bootscherm_achter.png')   # achtergrond met tekst, zonder uil
UIL = os.path.join(MAP, 'bootscherm_uil.png')         # het WISE-icoon (300×300)
VAST = os.path.join(MAP, 'bootscherm.png')            # reserve: alles in één stilstaand beeld
GELUID = os.path.join(MAP, 'bootgeluid.wav')          # korte WISE-jingle (niet 's nachts)
GROEN = (147, 192, 63)

def lees(p, std=None):
    try: return open(p).read().strip()
    except OSError: return std

def scherm():
    vb, vh = (int(x) for x in lees('/sys/class/graphics/fb0/virtual_size', '1920,1080').split(','))
    bpp = int(lees('/sys/class/graphics/fb0/bits_per_pixel', '32'))
    stride = int(lees('/sys/class/graphics/fb0/stride', '0') or 0) or vb * bpp // 8
    zb, zh = vb, vh
    modes = lees('/sys/class/graphics/fb0/modes', '')
    if modes and ':' in modes:
        try: zb, zh = (int(x) for x in modes.split(':')[1].split('p')[0].split('i')[0].split('x'))
        except ValueError: pass
    return zb, min(zh, vh), bpp, stride

def naar_bytes(im, bpp):
    if bpp == 32: return im.convert('RGBA').tobytes('raw', 'BGRA')
    if bpp == 16: return im.convert('RGB').tobytes('raw', 'BGR;16')
    raise ValueError('onbekende kleurdiepte %d' % bpp)

def schrijf(f, data, x, y, b, h, bpp, stride):
    rij = b * bpp // 8
    for r in range(h):
        f.seek((y + r) * stride + x * bpp // 8); f.write(data[r * rij:(r + 1) * rij])

def x_draait():
    for p in os.listdir('/proc'):
        if p.isdigit():
            n = lees('/proc/%s/comm' % p, '') or ''
            if n in ('Xorg', 'X', 'chromium', 'chromium-browse', 'chromium-browser'): return True
    return False

def frames(achter, uil, s, n=24):
    """Vooraf de beelden van het oplichten berekenen (alleen het vak rond de uil)."""
    vak = int(620 * s); cx, cy = int(960 * s), int(400 * s)
    x0, y0 = cx - vak // 2, cy - vak // 2
    basis = achter.crop((x0, y0, x0 + vak, y0 + vak)).convert('RGBA')
    u = uil.resize((int(300 * s), int(300 * s)), Image.LANCZOS)
    ux, uy = (vak - u.width) // 2, (vak - u.height) // 2
    halo = Image.new('L', (vak, vak), 0)
    ImageDraw.Draw(halo).ellipse((vak * .16, vak * .16, vak * .84, vak * .84), fill=255)
    halo = halo.filter(ImageFilter.GaussianBlur(vak * .09))
    uit = []
    for k in range(n):
        lv = (1 - math.cos(2 * math.pi * k / n)) / 2                      # 0 → 1 → 0, zacht
        im = basis.copy()
        gl = Image.new('RGBA', (vak, vak), GROEN + (0,)); gl.putalpha(halo.point(lambda v: int(v * .55 * lv)))
        im = Image.alpha_composite(im, gl)
        a = u.copy(); a.putalpha(a.getchannel('A').point(lambda v: int(v * (.35 + .65 * lv))))
        im.alpha_composite(a, (ux, uy))
        uit.append(im)
    return uit, x0, y0, vak

def stippen(achter, s, n=24):
    """Drie laadbolletjes onder de tekst die om beurt oplichten."""
    b, h = int(150 * s), int(30 * s); x0, y0 = int(960 * s) - b // 2, int(925 * s)
    basis = achter.crop((x0, y0, x0 + b, y0 + h)).convert('RGBA'); uit = []
    for k in range(n):
        im = basis.copy(); d = ImageDraw.Draw(im)
        for i in range(3):
            lv = max(0.0, math.cos(2 * math.pi * (k / n - i / 6)))      # golf van links naar rechts
            r = (5 + 3 * lv) * s; cx = b / 2 + (i - 1) * 34 * s; cy = h / 2
            kl = (int(80 + 67 * lv), int(95 + 97 * lv), int(170 - 107 * lv), int(120 + 135 * lv))
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=kl)
        uit.append(im)
    return uit, x0, y0, b, h

def speel_geluid():
    uur = time.localtime().tm_hour
    if os.path.exists(GELUID) and 6 <= uur < 22:          # 's nachts (bv. de herstart van 03:30) blijft het stil
        # 7/12: rechtstreeks naar de HDMI-kaart (niet via dmix): vroeg in het opstarten is dmix soms nog niet klaar
        dev = 'plughw:0,0'
        try:
            import re; t = open('/etc/asound.conf').read(); m = re.search(r'hw:(\d+),(\d+)', t)
            if m: dev = 'plughw:%s,%s' % m.groups()
        except OSError: pass
        try: subprocess.Popen(['aplay', '-q', '-D', dev, GELUID], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except OSError: pass

def main():
    for _ in range(30):                                   # wacht tot het scherm (framebuffer) er is, max 15 s
        if os.path.exists(FB): break
        time.sleep(.5)
    if not os.path.exists(FB): return
    zb, zh, bpp, stride = scherm(); s = zb / 1920
    try: open('/sys/class/graphics/fbcon/cursor_blink', 'w').write('0')
    except OSError: pass
    with open(FB, 'r+b', buffering=0) as f:
        if not (os.path.exists(ACHTER) and os.path.exists(UIL)):   # oude installatie: stilstaand beeld
            if os.path.exists(VAST):
                schrijf(f, naar_bytes(Image.open(VAST).convert('RGB').resize((zb, zh), Image.LANCZOS), bpp), 0, 0, zb, zh, bpp, stride)
            return
        achter = Image.open(ACHTER).convert('RGB').resize((zb, zh), Image.LANCZOS)
        uil = Image.open(UIL).convert('RGBA')
        reeks, x0, y0, vak = frames(achter, uil, s)
        data = [naar_bytes(im, bpp) for im in reeks]
        sreeks, sx, sy, sb, sh = stippen(achter, s)
        sdata = [naar_bytes(im, bpp) for im in sreeks]
        geluid_gespeeld = False
        vol = naar_bytes(achter, bpp)
        einde = time.time() + 120; k = 0; volgende_vol = 0
        while time.time() < einde:
            if k % 8 == 0 and x_draait():                      # Chromium neemt over: stoppen
                # 7/12: framebuffer leegmaken en verbergen – op de ODROID-C5 ligt fb0 soms als laag BOVEN het beeld van Chromium
                time.sleep(4)
                try: f.seek(0); f.write(b'\0' * (stride * zh))
                except OSError: pass
                try: open('/sys/class/graphics/fb0/blank', 'w').write('1')
                except OSError: pass
                return
            if k % len(data) == 0 and time.time() >= volgende_vol:   # af en toe het hele beeld opnieuw (de console kan wissen),
                schrijf(f, vol, 0, 0, zb, zh, bpp, stride); volgende_vol = time.time() + 6   # op het donkerste moment: geen flits
            schrijf(f, data[k % len(data)], x0, y0, vak, vak, bpp, stride)
            schrijf(f, sdata[k % len(sdata)], sx, sy, sb, sh, bpp, stride)
            if not geluid_gespeeld and k >= 6 and k % 6 == 0 and (os.path.exists('/proc/asound/card0') or k > 240):   # zodra het HDMI-geluid er is
                speel_geluid(); geluid_gespeeld = True
            k += 1; time.sleep(1 / 12)                          # 24 beelden aan 12/s = één keer oplichten per 2 s

if __name__ == '__main__':
    try: main()
    except Exception as e: print('bootscherm:', e)
