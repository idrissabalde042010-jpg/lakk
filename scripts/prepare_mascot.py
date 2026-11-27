#!/usr/bin/env python3
"""
Prépare assets/mascot-1024.png à partir de assets/mascot.png (500x500 RGBA,
fond transparent, mascotte baobab seul sans carré orange).
- Recadre au contenu visible (bounding box de l'alpha > 10).
- Recentre sur un canevas carré transparent 1024x1024 avec marge ~6%.
- Redimensionnement LANCZOS (pas de flou excessif).
"""
import os
from PIL import Image

SRC = 'assets/mascot.png'
OUT = 'assets/mascot-1024.png'
CANVAS = 1024
MARGE_PCT = 0.06  # 6% de marge


def main():
    img = Image.open(SRC).convert('RGBA')
    w, h = img.size
    alpha = img.getchannel('A')
    a_px = alpha.load()

    # Bounding box du contenu visible (alpha > 10)
    min_x, min_y = w, h
    max_x, max_y = 0, 0
    for y in range(h):
        for x in range(w):
            if a_px[x, y] > 10:
                min_x = min(min_x, x)
                max_x = max(max_x, x)
                min_y = min(min_y, y)
                max_y = max(max_y, y)

    if max_x <= min_x or max_y <= min_y:
        raise SystemExit('ERREUR : aucun contenu alpha détecté.')

    crop = img.crop((min_x, min_y, max_x + 1, max_y + 1))
    cw, ch = crop.size
    print(f"Bounding box mascotte : {cw}x{ch} (x[{min_x},{max_x}], y[{min_y},{max_y}])")

    # Canevas 1024x1024 transparent avec 6% de marge
    marge = int(CANVAS * MARGE_PCT)
    content_size = CANVAS - 2 * marge
    ratio = min(content_size / cw, content_size / ch)
    new_w = max(1, int(cw * ratio))
    new_h = max(1, int(ch * ratio))
    content = crop.resize((new_w, new_h), Image.LANCZOS)

    canvas = Image.new('RGBA', (CANVAS, CANVAS), (0, 0, 0, 0))
    offset_x = (CANVAS - new_w) // 2
    offset_y = (CANVAS - new_h) // 2
    canvas.paste(content, (offset_x, offset_y), content)

    canvas.save(OUT, 'PNG')
    size_kb = os.path.getsize(OUT) / 1024
    print(f"Sauvegardé : {OUT} ({CANVAS}x{CANVAS}, transparent, {size_kb:.1f} Ko)")


if __name__ == '__main__':
    main()
