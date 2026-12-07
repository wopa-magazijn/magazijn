#!/usr/bin/env python3
# WISE – opstartscherm op het kastje (7/12). Zet /opt/wise/bootscherm.png op de framebuffer zolang Chromium nog niet draait.
# Wordt vroeg in de opstart gestart door wise-bootscherm.service. Lukt het niet (geen /dev/fb0), dan gebeurt er niets.
import os, sys
from PIL import Image

FB = '/dev/fb0'
BEELD = sys.argv[1] if len(sys.argv) > 1 else '/opt/wise/bootscherm.png'

def lees(p, std=None):
    try: return open(p).read().strip()
    except OSError: return std

def main():
    if not os.path.exists(FB) or not os.path.exists(BEELD): return
    b, h = (int(x) for x in lees('/sys/class/graphics/fb0/virtual_size', '1920,1080').split(','))
    bpp = int(lees('/sys/class/graphics/fb0/bits_per_pixel', '32'))
    stride = int(lees('/sys/class/graphics/fb0/stride', '0') or 0) or b * bpp // 8
    h = min(h, int(lees('/sys/class/graphics/fb0/virtual_size', '1920,1080').split(',')[1]))
    im = Image.open(BEELD).convert('RGB')
    # zichtbaar deel = schermgrootte (virtual_size kan dubbel zo hoog zijn voor dubbel buffer)
    zb, zh = b, h
    modes = lees('/sys/class/graphics/fb0/modes', '')
    if modes and ':' in modes:
        try: zb, zh = (int(x) for x in modes.split(':')[1].split('p')[0].split('i')[0].split('x'))
        except ValueError: pass
    im = im.resize((zb, zh), Image.LANCZOS)
    if bpp == 32: data = im.convert('RGBA').tobytes('raw', 'BGRA')
    elif bpp == 16: data = im.tobytes('raw', 'BGR;16')
    else: return
    rij = zb * bpp // 8
    with open(FB, 'r+b', buffering=0) as f:
        for y in range(zh):
            f.seek(y * stride); f.write(data[y * rij:(y + 1) * rij])
    # knipperende cursor van de console weg
    try: open('/sys/class/graphics/fbcon/cursor_blink', 'w').write('0')
    except OSError: pass

if __name__ == '__main__':
    import time
    for _ in range(30):                       # wacht tot het scherm (framebuffer) er is, max 15 s
        if os.path.exists(FB): break
        time.sleep(.5)
    for wacht in (0, 3, 5, 8):                # een paar keer opnieuw: de console kan het beeld tussendoor wissen
        time.sleep(wacht)
        try: main()
        except Exception as e: print('bootscherm:', e); break
