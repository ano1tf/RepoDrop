#!/usr/bin/env python3
"""
Génère les icônes rasters de RepoDrop (favicon iOS + icônes PWA).

Pourquoi un script et pas des binaires retouchés à la main : les PNG
versionnés étaient des aplats bleu/rouge/magenta sans rapport avec la
marque — ils avaient survécu à toutes les refontes parce que personne ne
les regarde dans un diff. Les redessiner ici garde `app/icon.svg` comme
source de vérité, et une retouche de la charte se propage en une commande.

Aucune dépendance : encodeur PNG minimal (zlib + struct), tracé par
distance signée pour la caisse, la flèche et le trait, avec anticrénelage.

    python3 scripts/make-icons.py
"""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Jetons de `app/globals.css` (équivalents sRGB).
PAPER = (0x0F, 0x1A, 0x14)  # --color-ink
RULE = (0x33, 0x45, 0x3A)  # --color-edge
LIME = (0xC8, 0xF1, 0x35)  # --color-go

# Les icônes sont vues à 16 px autant qu'à 512 : le tracé est resserré.
GLYPH_ZOOM = 1.06


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def segment_distance(
    px: float, py: float, ax: float, ay: float, bx: float, by: float
) -> float:
    """Distance d'un point au segment AB."""
    vx, vy = bx - ax, by - ay
    wx, wy = px - ax, py - ay
    length2 = vx * vx + vy * vy
    t = 0.0 if length2 == 0 else max(0.0, min(1.0, (wx * vx + wy * vy) / length2))
    cx, cy = ax + t * vx, ay + t * vy
    return ((px - cx) ** 2 + (py - cy) ** 2) ** 0.5


def arc_distance(
    px: float, py: float, cx: float, cy: float, r: float, start: float, end: float
) -> float:
    """Distance d'un point à un arc d'ouvert [start, end] (angles en degrés)."""
    import math

    angle = math.degrees(math.atan2(py - cy, px - cx)) % 360
    start %= 360
    end %= 360
    inside = (start <= angle <= end) if start <= end else (angle >= start or angle <= end)
    if inside:
        return abs(((px - cx) ** 2 + (py - cy) ** 2) ** 0.5 - r)
    a0 = math.radians(start)
    a1 = math.radians(end)
    d0 = ((px - (cx + r * math.cos(a0))) ** 2 + (py - (cy + r * math.sin(a0))) ** 2) ** 0.5
    d1 = ((px - (cx + r * math.cos(a1))) ** 2 + (py - (cy + r * math.sin(a1))) ** 2) ** 0.5
    return min(d0, d1)


def rounded_square_distance(px, py, cx, cy, half, radius) -> float:
    """Distance signée au bord d'un carré à coins arrondis (négatif dedans)."""
    dx = abs(px - cx) - (half - radius)
    dy = abs(py - cy) - (half - radius)
    outside = (max(dx, 0.0) ** 2 + max(dy, 0.0) ** 2) ** 0.5
    inside = min(max(dx, dy), 0.0)
    return outside + inside - radius


def glyph_distance(x: float, y: float, scale: float, offset: float) -> float:
    """
    Distance au tracé de la marque, dans la grille 24 × 24 du SVG.

    Le tracé reprend `LogoMark` : la caisse ouverte (deux montants + un fond
    arrondi), la flèche qui y entre, et le trait de fond qui donne le poids.
    """
    # Léger zoom autour du centre : à 16 px dans un onglet, un glyphe qui touche
    # la grille de bout en bout se lit mieux qu'un glyphe rétracté.
    u = (x - offset) / (scale * GLYPH_ZOOM) + 12 * (1 - 1 / GLYPH_ZOOM)
    v = (y - offset) / (scale * GLYPH_ZOOM) + 12 * (1 - 1 / GLYPH_ZOOM)
    half_stroke = 1.3  # demi-épaisseur du trait (stroke-width 2.6 sur 24)

    # La caisse, telle que `LogoMark` la dessine : deux montants qui montent à
    # mi-hauteur, un fond arrondi qui les joint.
    tray = min(
        segment_distance(u, v, 3.5, 13.5, 3.5, 18.5),
        segment_distance(u, v, 20.5, 13.5, 20.5, 18.5),
        segment_distance(u, v, 5.5, 20.5, 18.5, 20.5),
        arc_distance(u, v, 5.5, 18.5, 2.0, 90, 180),
        arc_distance(u, v, 18.5, 18.5, 2.0, 0, 90),
    )
    # La flèche qui y entre.
    arrow = min(
        segment_distance(u, v, 12, 3, 12, 13),
        segment_distance(u, v, 8, 9, 12, 13),
        segment_distance(u, v, 16, 9, 12, 13),
    )
    # Le trait de fond, seul détail plein : c'est lui qui donne le poids.
    bar = segment_distance(u, v, 7, 17.2, 17, 17.2)
    return min(tray, arrow, bar) - half_stroke


def render(size: int, *, margin: float, radius_ratio: float, ring: bool) -> bytes:
    """
    Rend une icône carrée.

    `margin` : fraction de la largeur laissée vide autour du glyphe (0,125 pour
    une icône *maskable*, qui doit survivre au rognage Android).
    """
    # `scale` : pixels par unité de la grille 24 × 24 du SVG.
    scale = size * (1 - 2 * margin) / 24
    offset = size * margin
    corner = size * radius_ratio
    half = size / 2

    pixels = bytearray()
    for y in range(size):
        for x in range(size):
            px, py = x + 0.5, y + 0.5

            # Fond : le pin, avec un filet intérieur sur les icônes non rognées.
            inner = rounded_square_distance(px, py, half, half, half - 0.5, corner)
            bg = PAPER if inner <= 0 else None
            if bg and ring:
                ring_band = abs(inner - (size * 0.015)) - size * 0.008
                if ring_band <= 0.75:
                    bg = tuple(round(lerp(bg[i], RULE[i], 0.75)) for i in range(3))

            # Glyphe, anticrénelé sur un pixel.
            d = glyph_distance(px, py, scale, offset)  # en unités de grille
            # Anticrénelage : un demi-pixel d'image, ramené en unités de grille.
            unit_per_px = 24 / (size * (1 - 2 * margin))
            coverage = max(0.0, min(1.0, 0.5 - d / unit_per_px))
            if bg is None:
                # Hors du carré arrondi : transparent (coins des icônes PWA).
                if coverage > 0:
                    pixels += bytes(
                        (round(lerp(0, LIME[i], coverage)) for i in range(3))
                    ) + bytes((round(255 * coverage),))
                else:
                    pixels += b"\x00\x00\x00\x00"
            else:
                color = tuple(
                    round(lerp(bg[i], LIME[i], coverage)) for i in range(3)
                )
                pixels += bytes(color) + b"\xff"

    raw = bytearray()
    stride = size * 4
    for y in range(size):
        raw += b"\x00"  # filtre « none »
        raw += pixels[y * stride : (y + 1) * stride]
    return encode_png(size, size, bytes(raw))


def encode_png(width: int, height: int, raw: bytes) -> bytes:
    """PNG RGBA 8 bits minimal."""

    def chunk(kind: bytes, data: bytes) -> bytes:
        return (
            struct.pack(">I", len(data))
            + kind
            + data
            + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
        )

    header = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )


def main() -> None:
    targets = [
        # (chemin, taille, marge, rayon des coins, filet intérieur)
        (ROOT / "public/icons/icon-192.png", 192, 0.0, 0.22, True),
        (ROOT / "public/icons/icon-512.png", 512, 0.0, 0.22, True),
        # Maskable : 12,5 % de marge, pas de coins (le système les applique).
        (ROOT / "public/icons/icon-maskable-512.png", 512, 0.125, 0.0, False),
        # iOS arrondit lui-même : fond plein bord à bord, pas de filet.
        (ROOT / "app/apple-icon.png", 180, 0.09, 0.0, False),
    ]
    for path, size, margin, radius, ring in targets:
        path.write_bytes(render(size, margin=margin, radius_ratio=radius, ring=ring))
        print(f"{path.relative_to(ROOT)}  {size}×{size}  {path.stat().st_size} o")


if __name__ == "__main__":
    main()
