#!/usr/bin/env python3
"""
Génère les icônes web/PWA pour Lakk à partir de assets/logo-1024.png :
- public/static/favicon-32x32.png
- public/static/apple-touch-icon-180x180.png
- public/static/icon-192x192.png
- public/static/icon-512x512.png
- public/static/maskable-icon-512x512.png (fond orange plein, marge 10%)
"""
import os
from PIL import Image, ImageOps

SRC = 'assets/logo-1024.png'
OUT_DIR = 'public/static'
ORANGE = (255, 106, 43)  # #ff6a2b, couleur thème Lakk

os.makedirs(OUT_DIR, exist_ok=True)

logo = Image.open(SRC).convert('RGBA')
w, h = logo.size


def fit_contain(im, target_w, target_h, bg=(0, 0, 0, 0)):
    """Redimensionne pour tenir dans (target_w, target_h) en gardant le ratio, centré sur fond bg."""
    ratio = min(target_w / im.width, target_h / im.height)
    new_w = max(1, int(im.width * ratio))
    new_h = max(1, int(im.height * ratio))
    resized = im.resize((new_w, new_h), Image.LANCZOS)
    canvas = Image.new('RGBA', (target_w, target_h), bg)
    canvas.paste(resized, ((target_w - new_w) // 2, (target_h - new_h) // 2), resized)
    return canvas


def fit_maskable(im, size, bg=ORANGE, margin_pct=0.10):
    """Icône maskable : fond plein, logo centré avec marge de sécurité."""
    inner = int(size * (1 - 2 * margin_pct))
    content = fit_contain(im, inner, inner, bg=(0, 0, 0, 0))
    canvas = Image.new('RGBA', (size, size), bg + (255,))
    offset = (size - content.width) // 2
    canvas.paste(content, (offset, offset), content)
    return canvas


# Favicon 32x32 (transparent)
fit_contain(logo, 32, 32).save(f'{OUT_DIR}/favicon-32x32.png', 'PNG')

# Apple touch icon 180x180 (transparent)
fit_contain(logo, 180, 180).save(f'{OUT_DIR}/apple-touch-icon-180x180.png', 'PNG')

# Manifest icônes (transparent)
fit_contain(logo, 192, 192).save(f'{OUT_DIR}/icon-192x192.png', 'PNG')
fit_contain(logo, 512, 512).save(f'{OUT_DIR}/icon-512x512.png', 'PNG')

# Maskable icon 512x512 (fond orange plein, marge 10%)
fit_maskable(logo, 512, bg=ORANGE, margin_pct=0.10).save(f'{OUT_DIR}/maskable-icon-512x512.png', 'PNG')

for f in os.listdir(OUT_DIR):
    path = os.path.join(OUT_DIR, f)
    size_kb = os.path.getsize(path) / 1024
    print(f"{f} : {size_kb:.1f} Ko")

print("Terminé.")
