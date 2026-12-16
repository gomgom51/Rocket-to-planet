"""Placeholder icons for a new game: a golden star on a coloured background.

Makes the Android launcher icon (adaptive icon: background + foreground) and
the icons of the browser version (home screen, tab), so that a new game has
an icon from the first build. Replace them with the game's own drawing later
(keep the same file names and sizes).

Usage, from the game's folder (the one holding web/ and android/):
    python3 tools/make_icons.py                       # default blue
    python3 tools/make_icons.py --colors 1c6b3a 04210f  # inner, outer colour
Needs Pillow (pip install pillow).
"""
import argparse
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
RES = ROOT / 'android' / 'app' / 'src' / 'main' / 'res'
WEB = ROOT / 'web' / 'icons'

# Adaptive icons are drawn on a 108dp canvas; only the 72dp middle is
# always visible (the rest may be cut by the phone's icon shape).
CANVAS = 108
FOREGROUND_SIZES = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def star_points(cx, cy, r_out, r_in, n=5):
    pts = []
    for i in range(n * 2):
        r = r_out if i % 2 == 0 else r_in
        a = -math.pi / 2 + i * math.pi / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def foreground(size):
    """Golden star, drawn 4x larger then reduced for smooth edges."""
    big = size * 4
    s = big / CANVAS
    img = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    pts = star_points(54 * s, 56 * s, 25 * s, 11 * s)
    d.polygon([(x, y + 1.6 * s) for x, y in pts], fill=(0, 0, 0, 70))  # soft shadow
    d.polygon(pts, fill=(255, 201, 74, 255))
    d.polygon(star_points(54 * s, 56 * s, 17 * s, 7.5 * s), fill=(255, 222, 130, 255))
    return img.resize((size, size), Image.LANCZOS)


def background(size, inner, outer):
    s = size / CANVAS
    img = Image.new('RGBA', (size, size))
    px = img.load()
    for y in range(size):
        for x in range(size):
            t = min(1.0, math.hypot(x / s - 54, y / s - 44) / 78)
            px[x, y] = tuple(round(a + (b - a) * t) for a, b in zip(inner, outer)) + (255,)
    return img


def full_icon(size, inner, outer, visible=72):
    """Square icon as the launcher shows it: the middle `visible` dp of the canvas."""
    k = CANVAS / visible
    n = round(size * k)
    img = Image.alpha_composite(background(n, inner, outer), foreground(n))
    off = (n - size) // 2
    return img.crop((off, off, off + size, off + size))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--colors', nargs=2, default=['1c3270', '02030a'], metavar=('INNER', 'OUTER'))
    a = p.parse_args()
    inner, outer = hex_rgb(a.colors[0]), hex_rgb(a.colors[1])

    for dpi, size in FOREGROUND_SIZES.items():
        out = RES / f'mipmap-{dpi}' / 'ic_launcher_foreground.png'
        out.parent.mkdir(parents=True, exist_ok=True)
        foreground(size).save(out)
    (RES / 'drawable').mkdir(parents=True, exist_ok=True)
    (RES / 'drawable' / 'ic_launcher_background.xml').write_text(f'''<?xml version="1.0" encoding="utf-8"?>
<!-- Made by tools/make_icons.py -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="radial"
                android:centerX="54"
                android:centerY="44"
                android:gradientRadius="78"
                android:startColor="#FF{a.colors[0].upper()}"
                android:endColor="#FF{a.colors[1].upper()}" />
        </aapt:attr>
    </path>
</vector>
''', encoding='utf-8')

    WEB.mkdir(parents=True, exist_ok=True)
    full_icon(48, inner, outer).save(WEB / 'favicon-48.png')
    full_icon(180, inner, outer).save(WEB / 'apple-touch-icon.png')
    full_icon(192, inner, outer).save(WEB / 'icon-192.png')
    full_icon(512, inner, outer).save(WEB / 'icon-512.png')
    # maskable: the whole 108dp canvas, the phone cuts its own shape
    full_icon(512, inner, outer, visible=CANVAS).save(WEB / 'icon-maskable-512.png')
    print('Icons written in', RES, 'and', WEB)


if __name__ == '__main__':
    main()
