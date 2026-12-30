"""Rebuild stickers-web/ from stickers/: web-sized copies the game loads.

PNG stickers: longest side 720 px, 256-colour palette with alpha.
Photos (JPG): longest side 1200 px, quality 82, EXIF rotation applied.
Run from the repo root: python3 qa/make-web-stickers.py
"""
import os
from PIL import Image, ImageOps

SRC, DST = 'stickers', 'stickers-web'
for root, _, files in os.walk(SRC):
    for f in files:
        sp = os.path.join(root, f)
        dp = os.path.join(DST, os.path.relpath(sp, SRC))
        os.makedirs(os.path.dirname(dp), exist_ok=True)
        im = Image.open(sp)
        if f.lower().endswith('.png'):
            im = im.convert('RGBA')
            im.thumbnail((720, 720), Image.LANCZOS)
            im.quantize(colors=256, method=Image.FASTOCTREE, dither=Image.FLOYDSTEINBERG).save(dp, optimize=True)
        else:
            im = ImageOps.exif_transpose(im).convert('RGB')
            im.thumbnail((1200, 1200), Image.LANCZOS)
            im.save(dp, quality=82, optimize=True)
