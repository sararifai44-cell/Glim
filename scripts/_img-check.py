"""Throwaway: tune WebP quality for the RGBA cat images that lost detail."""
import os
from PIL import Image, ImageChops, ImageStat
import math

ROOT = os.path.join(os.path.dirname(__file__), "..", "public", "images")


def compare(a, b):
    src = Image.open(os.path.join(ROOT, a)).convert("RGBA")
    opt = Image.open(os.path.join(ROOT, b)).convert("RGBA")
    ref = src.resize(opt.size, Image.LANCZOS)
    bg = Image.new("RGBA", opt.size, (255, 255, 255, 255))
    ref = Image.alpha_composite(bg, ref).convert("RGB")
    opt_rgb = Image.alpha_composite(bg, opt).convert("RGB")
    stat = ImageStat.Stat(ImageChops.difference(ref, opt_rgb))
    mse = sum(s ** 2 for s in stat.rms) / 3
    return sum(stat.mean) / 3, 10 * math.log10(255 ** 2 / mse) if mse else 99


for name in ("quiz-cat", "letter-cat", "intro-cat"):
    src = Image.open(os.path.join(ROOT, name + ".png")).convert("RGBA")
    w, h = src.size
    nw = 360
    im = src.resize((nw, round(h * nw / w)), Image.LANCZOS)
    for q in (86, 90, 94, 97):
        out = os.path.join(ROOT, f"_t_{name}_{q}.webp")
        im.save(out, "WEBP", quality=q, method=6)
        mae, psnr = compare(name + ".png", f"_t_{name}_{q}.webp")
        print(f"{name:12s} q={q}  {os.path.getsize(out)/1024:5.1f} KB  MAE={mae:4.2f} PSNR={psnr:5.1f}")
        os.remove(out)
