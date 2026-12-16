"""Icons and images for the app stores and the iOS app, from the Android icon.

Writes:
  ios/FuseePlanetes/Assets.xcassets/AppIcon.appiconset/icon-1024.png
      iOS app icon (1024 px, no transparency: iOS rounds the corners itself)
  ios/FuseePlanetes/Assets.xcassets/LaunchIcon.imageset/launch-icon@{1,2,3}x.png
      the rocket shown on the iOS launch screen (120 pt)
  store/google-play/icon-512.png
      Google Play store icon (512 px; Play rounds the corners itself)
  store/google-play/feature-graphic.png
      Google Play feature graphic (1024 x 500, no transparency), and
      store/google-play/feature-graphic-en.png for the English listing

Same drawing as tools/make_web_icons.py (starry background + rocket rendered
at 768 px by `SIZE=768 node tools/make_icon.js`).
Usage (from the repository root): pip install pillow fonttools brotli
                                   python3 tools/make_store_icons.py
"""
import io
import random
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from make_web_icons import FOREGROUND, N, background, visible_icon  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
IOS_ASSETS = ROOT / 'ios' / 'FuseePlanetes' / 'Assets.xcassets'
PLAY = ROOT / 'store' / 'google-play'


def nunito(size, weight=900):
    """The game's font (woff2 in web/fonts), opened with Pillow."""
    from fontTools.ttLib import TTFont
    font = TTFont(ROOT / 'web' / 'fonts' / f'nunito-latin-{weight}-normal.woff2')
    font.flavor = None
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def rocket_only():
    """The rocket without the background, cropped to the visible 72dp."""
    m = round(N * 18 / 108)
    return FOREGROUND.crop((m, m, N - m, N - m))


def feature_graphic(title='Fusée Planètes', subtitle='Voyage dans le système solaire'):
    w, h = 1024, 500
    img = Image.new('RGB', (w, h))
    px = img.load()
    inner, outer = (0x1C, 0x32, 0x70), (0x02, 0x03, 0x0A)
    cx, cy, r = 300, 210, 760
    for y in range(h):
        for x in range(w):
            t = min(1.0, ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / r)
            px[x, y] = tuple(round(a + (b - a) * t) for a, b in zip(inner, outer))
    rnd = random.Random(7)
    d = ImageDraw.Draw(img, 'RGBA')
    for _ in range(140):
        x, y, s = rnd.uniform(0, w), rnd.uniform(0, h), rnd.uniform(0.6, 2.2)
        d.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255, rnd.randint(90, 230)))

    rocket = rocket_only().resize((430, 430), Image.LANCZOS)
    glow = Image.new('RGBA', (w, h))
    glow.paste(rocket, (40, 35), rocket)
    glow = glow.filter(ImageFilter.GaussianBlur(18))
    img.paste((255, 200, 120), (0, 0), glow.split()[3].point(lambda a: a // 3))
    img.paste(rocket, (40, 35), rocket)

    d = ImageDraw.Draw(img)
    x0, room = 470, w - 470 - 36
    size = 78
    while d.textlength(title, font=nunito(size, 900)) > room:
        size -= 2
    big = nunito(size, 900)
    size = 34
    while d.textlength(subtitle, font=nunito(size, 800)) > room:
        size -= 1
    small = nunito(size, 800)
    d.text((x0, 168), title, font=big, fill=(255, 211, 77), stroke_width=3, stroke_fill=(20, 24, 60))
    d.text((x0 + 4, 270), subtitle, font=small, fill=(235, 240, 255))
    return img


def main():
    visible = visible_icon()

    icon_dir = IOS_ASSETS / 'AppIcon.appiconset'
    icon_dir.mkdir(parents=True, exist_ok=True)
    visible.resize((1024, 1024), Image.LANCZOS).convert('RGB').save(icon_dir / 'icon-1024.png')

    launch_dir = IOS_ASSETS / 'LaunchIcon.imageset'
    launch_dir.mkdir(parents=True, exist_ok=True)
    rocket = rocket_only()
    for scale in (1, 2, 3):
        rocket.resize((120 * scale, 120 * scale), Image.LANCZOS).save(launch_dir / f'launch-icon@{scale}x.png')

    PLAY.mkdir(parents=True, exist_ok=True)
    visible.resize((512, 512), Image.LANCZOS).convert('RGB').save(PLAY / 'icon-512.png')
    feature_graphic().save(PLAY / 'feature-graphic.png')
    feature_graphic('Planet Rocket', 'A trip through the solar system').save(PLAY / 'feature-graphic-en.png')
    print('wrote icons for iOS and Google Play')


if __name__ == '__main__':
    main()
