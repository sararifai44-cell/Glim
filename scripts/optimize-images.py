"""Generate optimally-sized WebP versions of the images the app renders.

Originals are untouched; each output is written next to its source with a
`.webp` extension. Run from the repo root:

    python scripts/optimize-images.py
"""
from __future__ import annotations

import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "images")

# (source, output, max width in px, quality)
# Widths are chosen from the largest rendered size x device pixel ratio,
# capped at the original so we never upscale.
JOBS = [
    # Hero: full-bleed cover in a max-w-1700 box, and 3:4 gallery card.
    # A 720w variant feeds phones (390 CSS px @2x), the full one desktop.
    ("Sunset Overlook Together.png", "sunset-overlook-720.webp", 720, 82),
    ("Sunset Overlook Together.png", "sunset-overlook.webp", 1600, 84),
    # Music vinyl cover (max 23rem ~ 368 CSS px -> 2x)
    ("Gemini_Generated_Image_1fda523d96cf4599.jpeg", "music-cover.webp", 768, 82),
    # Final polaroids (2-col grid in max-w-2xl ~ 304 CSS px -> 2x)
    ("Gemini_Generated_Image_6fe10e17cfac6740.jpeg", "final-1.webp", 800, 82),
    ("Gemini_Generated_Image_48640fd0dfc37939.jpeg", "final-2.webp", 800, 82),
    # Gallery cards (aspect 3/4 ~ 300 CSS px -> 2x; lightbox shows 66vh)
    ("02-birthday-cake.jpg", "gallery-cake.webp", 800, 82),
    ("06-for-you-flowers.jpg", "gallery-flowers.webp", 800, 82),
    # Small decorative cats (112 / 110 / 120 / 144 CSS px -> up to 3x)
    ("intro-cat.png", "intro-cat.webp", 360, 90),
    ("letter-cat.png", "letter-cat.webp", 360, 90),
    ("quiz-cat.png", "quiz-cat.webp", 360, 90),
    ("counter-cat.webp", "counter-cat-opt.webp", 480, 90),
    # Cake certificate (max-w 520 CSS px -> 2x)
    ("Vintage Cat Celebration Certificate.png", "certificate.webp", 1200, 82),
]


def main() -> None:
    total_before = total_after = 0
    for src_name, dst_name, max_w, quality in JOBS:
        src = os.path.join(ROOT, src_name)
        dst = os.path.join(ROOT, dst_name)
        im = Image.open(src)
        w, h = im.size
        if w > max_w:
            nh = round(h * max_w / w)
            im = im.resize((max_w, nh), Image.LANCZOS)
        if im.mode in ("RGBA", "LA", "P"):
            # Keep transparency; WebP supports alpha directly.
            im = im.convert("RGBA")
        else:
            im = im.convert("RGB")
        im.save(dst, "WEBP", quality=quality, method=6)
        before = os.path.getsize(src)
        after = os.path.getsize(dst)
        total_before += before
        total_after += after
        print(f"{src_name:46s} {before/1024:8.0f} KB -> {dst_name:22s} {after/1024:6.0f} KB  ({im.size[0]}x{im.size[1]})")
    print(f"{'TOTAL':46s} {total_before/1024:8.0f} KB -> {'':22s} {total_after/1024:6.0f} KB")


if __name__ == "__main__":
    main()
