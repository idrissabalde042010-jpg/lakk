#!/usr/bin/env python3
"""
Prépare le logo Lakk : rend le fond noir transparent, recadre le carré
orange arrondi, le recentre sur un canevas 1024x1024 transparent avec
4% de marge. Adoucit les bords et décontamine les pixels de bord
(pas de liseré noir sur les coins arrondis).
"""
import sys
from collections import deque
from PIL import Image, ImageFilter

SRC = 'assets/logo-source.jpeg'
OUT = 'assets/logo-1024.png'
CANVAS = 1024
MARGE_PCT = 0.04  # 4% de marge
BLACK_THRESH = 40  # somme RGB max pour considérer un pixel comme "fond noir"
BLUR_RADIUS = 1.5  # px de flou sur le masque alpha pour adoucir les bords


def flood_fill_bg(is_black, w, h):
    """
    is_black[y][x] = True si le pixel est du fond noir très sombre.
    Fait un flood fill depuis les 4 coins/bords pour ne garder comme fond
    que le noir connecté aux bords.
    Retourne une grille boolean : True = fond à rendre transparent.
    """
    bg = [[False] * w for _ in range(h)]
    q = deque()

    def add(x, y):
        if 0 <= x < w and 0 <= y < h and is_black[y][x] and not bg[y][x]:
            bg[y][x] = True
            q.append((x, y))

    for x in range(w):
        add(x, 0)
        add(x, h - 1)
    for y in range(h):
        add(0, y)
        add(w - 1, y)

    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and is_black[ny][nx] and not bg[ny][nx]:
                bg[ny][nx] = True
                q.append((nx, ny))
    return bg


def main():
    img = Image.open(SRC).convert('RGB')
    w, h = img.size
    assert (w, h) == (CANVAS, CANVAS), f"Attendu {CANVAS}x{CANVAS}, obtenu {w}x{h}"

    px = img.load()

    # 1. Masque du fond noir (pixels très sombres)
    is_black = [[False] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if r + g + b <= BLACK_THRESH:
                is_black[y][x] = True

    bg = flood_fill_bg(is_black, w, h)
    nb_bg = sum(sum(1 for v in row if v) for row in bg)
    print(f"Fond détecté : {nb_bg} px ({nb_bg/(w*h)*100:.1f}%)")

    # 2. Construire RGBA : alpha=0 sur le fond, 255 sur le contenu
    rgba = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                rgba.putpixel((x, y), (0, 0, 0, 0))
            else:
                r, g, b = px[x, y]
                rgba.putpixel((x, y), (r, g, b, 255))

    # 3. Adoucir les bords : flou gaussien sur le canal alpha
    alpha = rgba.getchannel('A')
    alpha_blur = alpha.filter(ImageFilter.GaussianBlur(radius=BLUR_RADIUS))
    rgba.putalpha(alpha_blur)

    # 4. Décontamination des pixels de bord : tirer la couleur vers
    #    l'orange moyen du carré pour éviter le liseré sombre.
    data = list(rgba.getdata())
    total_r = total_g = total_b = count = 0
    for r, g, b, a in data:
        if a > 240:
            total_r += r
            total_g += g
            total_b += b
            count += 1
    if count == 0:
        print("ERREUR : aucun contenu plein détecté.", file=sys.stderr)
        sys.exit(1)
    ref_r = total_r // count
    ref_g = total_g // count
    ref_b = total_b // count
    print(f"Couleur de référence du carré : RGB({ref_r},{ref_g},{ref_b}) sur {count} px")

    new_data = []
    for r, g, b, a in data:
        if 8 < a < 255:  # pixel de bord semi-transparent
            t = 1.0 - a / 255.0  # plus transparent -> plus on tire vers la ref
            nr = int(r * (1 - t * 0.6) + ref_r * t * 0.6)
            ng = int(g * (1 - t * 0.6) + ref_g * t * 0.6)
            nb = int(b * (1 - t * 0.6) + ref_b * t * 0.6)
            new_data.append((nr, ng, nb, a))
        else:
            new_data.append((r, g, b, a))
    rgba.putdata(new_data)

    # 5. Recadrer à la bounding box du contenu (alpha > seuil)
    alpha_final = rgba.getchannel('A')
    a_px = alpha_final.load()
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
        print("ERREUR : bounding box vide.", file=sys.stderr)
        sys.exit(1)

    crop = rgba.crop((min_x, min_y, max_x + 1, max_y + 1))
    cw, ch = crop.size
    print(f"Bounding box du contenu : {cw}x{ch}")

    # 6. Recentrer sur canevas 1024x1024 transparent avec 4% de marge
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
    print(f"Sauvegardé : {OUT} ({CANVAS}x{CANVAS}, transparent, marge {MARGE_PCT*100:.0f}%)")


if __name__ == '__main__':
    main()
