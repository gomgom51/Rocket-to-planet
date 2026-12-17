#!/usr/bin/env python3
"""Textures of the extra moons: Io, Ganymede, Callisto, Enceladus, Triton, Charon.

Usage:
    python3 tools/make_moon_textures.py <astraeus_data_textures_dir> <output_dir>

Sources (see the NOTICE file of the npm package `astraeus-data`):
  * Io, Ganymede, Callisto: USGS Astrogeology Science Center, NASA/JPL Galileo
    and Voyager missions (public domain)
  * Enceladus: NASA/JPL-Caltech/Space Science Institute/Lunar and Planetary
    Institute (credit required)
  * Triton: NASA/JPL-Caltech/Lunar & Planetary Institute (credit required)
  * Charon: New Horizons team; NASA, JHUAPL, SwRI, LPI; USGS Astrogeology 2017

Areas that were never photographed (black polar regions of the Triton and
Charon maps) are filled by stretching the nearest photographed colours
towards the pole, then softened. Ganymede and Callisto maps are black and
white: they are tinted with their real brownish-grey colours.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
from make_bonus_textures import load, save  # noqa: E402
from make_textures import Noise3, sphere_grid  # noqa: E402

# file, black threshold (None: nothing to fill), tint (dark colour, light colour)
MOONS = {
    'io': ('io-2k.jpg', None, None),
    'ganymede': ('ganymede-2k.jpg', None, ((78, 66, 54), (226, 218, 204))),
    'callisto': ('callisto-2k.jpg', 14, ((52, 44, 36), (214, 204, 186))),
    'enceladus': ('enceladus-4k.jpg', 14, None),
    'triton': ('triton-4k.jpg', 10, None),
    'charon': ('charon-2k.jpg', 10, None),
}


def fill_poles(a, threshold, seed=7):
    """Fill unmapped (black) pixels with the colours found at the edge of the
    map, smoothed around the moon and given a little noisy relief."""
    mask = a.mean(axis=2) < threshold
    # the edge of the photographed area is often dark: leave it out too
    mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(25)), dtype=np.uint8) > 0
    h, w = mask.shape
    rows = np.arange(h)[:, None]
    mapped = ~mask
    any_mapped = mapped.any(axis=0)
    first = np.where(any_mapped, mapped.argmax(axis=0), 0)
    last = np.where(any_mapped, h - 1 - mapped[::-1].argmax(axis=0), h - 1)
    cols = np.arange(w)
    top = np.mean([a[np.clip(first + k, 0, h - 1), cols] for k in range(4, 40, 3)], axis=0)
    bottom = np.mean([a[np.clip(last - k, 0, h - 1), cols] for k in range(4, 40, 3)], axis=0)

    def smooth_around(c, sigma=w / 20):
        # gaussian blur along the longitude, wrapping around
        k = np.exp(-0.5 * (np.arange(-3 * int(sigma), 3 * int(sigma) + 1) / sigma) ** 2)
        k /= k.sum()
        padded = np.concatenate([c[-len(k):], c, c[:len(k)]])
        return np.stack([np.convolve(padded[:, i], k, mode='same')[len(k):-len(k)] for i in range(3)], axis=1)

    # half the edge colour, half the moon's average colour
    mean = a[~mask].mean(axis=0)
    top, bottom = 0.5 * smooth_around(top) + 0.5 * mean, 0.5 * smooth_around(bottom) + 0.5 * mean
    fill = np.where((rows < first[None])[..., None], top[None], bottom[None])
    x, y, z, lat, lon = sphere_grid(w, h)
    relief = Noise3(seed).fbm(x * 6, y * 6, z * 6, 5)
    fill = fill * (0.82 + 0.36 * relief[..., None])
    m = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(10)), dtype=np.float32)[..., None] / 255
    return a * (1 - m) + fill * m


def tint(a, dark, light):
    lum = a.mean(axis=2, keepdims=True)
    lo, hi = np.percentile(lum, 1), np.percentile(lum, 99.5)
    lum = np.clip((lum - lo) / (hi - lo), 0, 1)
    return np.array(dark, np.float32) * (1 - lum) + np.array(light, np.float32) * lum


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    src, out = sys.argv[1:]
    small = os.path.join(out, 'small')
    os.makedirs(small, exist_ok=True)
    for name, (file, black, colours) in MOONS.items():
        a = load(os.path.join(src, file))
        if black is not None:
            a = fill_poles(a, black)
        if colours:
            a = tint(a, *colours)
        save(a, os.path.join(out, name + '.jpg'))
        im = Image.open(os.path.join(out, name + '.jpg')).resize((512, 256), Image.LANCZOS)
        im.save(os.path.join(small, name + '.jpg'), quality=88, optimize=True)
    print('done')


if __name__ == '__main__':
    main()
