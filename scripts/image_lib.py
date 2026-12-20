#!/usr/bin/env python3
"""CC0 photo pipeline: search Openverse, crop, warm-grade, encode WebP.

Run: python scripts/image_lib.py fetch   -> downloads candidates + previews
     python scripts/image_lib.py film    -> encodes chosen picks to WebP
"""
import io
import json
import sys
import time
import urllib.parse
import urllib.request

import numpy as np
from PIL import Image, ImageOps

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images"
RAW = ROOT / ".image-cache" / "raw"
PREVIEW = ROOT / ".image-cache" / "preview"
CREDITS = ROOT / "scripts" / "image-credits.json"

UA = {"User-Agent": "TheGiftSiteBuilder/1.0 (personal gift site)"}

# key: (w, h, candidates_to_fetch, [queries])
SLOTS = {
    "intro-cover":   (800, 1000, 4, ["roses petals cream paper", "dried flowers beige paper", "rose still life window light"]),
    "hero-portrait": (900, 1200, 8, ["amber bokeh lights evening", "warm bokeh lights dusk", "golden bokeh evening lights"]),
    "hero-detail":   (640, 640, 4, ["rose petals white paper", "pink rose petals close up"]),
    "story-1":       (1000, 750, 6, ["two coffee cups cafe table", "cappuccino cup wooden table", "coffee cups morning light"]),
    "story-2":       (760, 1000, 6, ["winding road sunset", "country road orange sky", "road trip sunset"]),
    "story-3":       (900, 900, 5, ["window lights winter night snow", "warm window light snow evening"]),
    "story-4":       (1000, 700, 6, ["cafe table by window", "cafe window seat table", "table window daylight"]),
    "story-5":       (800, 1000, 6, ["arched doorway old town", "stone archway warm light"]),
    "story-6":       (1000, 750, 6, ["birds flying dusk sky", "birds silhouette sunset"]),
    "gallery-1":     (800, 1000, 5, ["warm bokeh night lights", "candle bokeh night"]),
    "gallery-2":     (1000, 700, 6, ["coastline sunset golden", "sea sunset golden hour"]),
    "gallery-3":     (800, 800, 4, ["rose petals paper", "pink rose petals close up"]),
    "gallery-4":     (800, 1000, 5, ["linen bed sheets morning light", "white linen fabric folds"]),
    "gallery-5":     (1000, 750, 6, ["foggy hills morning mist", "misty hills sunrise"]),
    "gallery-6":     (800, 1000, 5, ["rainy window drops lights", "rain on window evening"]),
    "gallery-7":     (1000, 700, 6, ["road sunset sky clouds", "pink orange evening sky clouds"]),
    "gallery-8":     (800, 1000, 6, ["arched doorway old house", "old wooden door archway"]),
    "gallery-9":     (800, 800, 5, ["confetti celebration", "party confetti gold"]),
    "final-1":       (900, 675, 6, ["sea sunset warm", "ocean horizon golden hour"]),
    "final-2":       (900, 675, 4, ["rose petals paper", "dried flowers paper"]),
    "music-cover":   (480, 480, 6, ["vinyl record player warm", "turntable record player"]),
}


def _get(url, timeout=40):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def search(query, page_size=10):
    qs = urllib.parse.urlencode({"q": query, "license": "cc0,pdm", "page_size": page_size})
    data = json.loads(_get(f"https://api.openverse.org/v1/images/?{qs}"))
    return data.get("results", [])


def score(r, target_ratio):
    w, h = r.get("width") or 0, r.get("height") or 0
    if w < 640 or h < 480:
        return -1
    return 3.0 - abs(np.log((w / h) / target_ratio)) * 2.2 + min(1.0, (w * h) / 4e6) * 0.6


def crop(im, ratio):
    w, h = im.size
    if w / h > ratio:
        nw = int(h * ratio)
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = int(w / ratio)
    y = (h - nh) // 2
    return im.crop((0, y, w, y + nh))


def warm_grade(im):
    """One shared cinematic grade: soft contrast, warm highlights, matte blacks."""
    a = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    a = a * a * (3 - 2 * a) * 0.35 + a * 0.65
    lum = a.mean(axis=2, keepdims=True)
    tint = np.array([1.03, 0.99, 1.01], np.float32) * (1 - lum) + np.array([1.035, 1.005, 0.955], np.float32) * lum
    a = a * (0.87 + 0.13 * tint)
    a = np.clip(a * 0.94 + 0.05, 0, 1)
    return Image.fromarray((a * 255).astype(np.uint8), "RGB")


def process(raw_bytes, w, h, preview=None):
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw_bytes))).convert("RGB")
    im = warm_grade(crop(im, w / h).resize((w, h), Image.LANCZOS))
    if preview:
        preview.parent.mkdir(parents=True, exist_ok=True)
        im.save(preview, "JPEG", quality=80)
    return im


def fetch_all():
    RAW.mkdir(parents=True, exist_ok=True)
    for key, (w, h, n, queries) in SLOTS.items():
        ratio = w / h
        pool, seen = [], set()
        for q in queries:
            try:
                for r in search(q):
                    if r["id"] in seen:
                        continue
                    seen.add(r["id"])
                    s = score(r, ratio)
                    if s > 0:
                        pool.append((s, r))
            except Exception as e:  # noqa: BLE001
                print("search fail", q, e)
        pool.sort(key=lambda x: -x[0])
        print(f"\n== {key} ({w}x{h}) ==")
        for i, (s, r) in enumerate(pool[:n]):
            out = RAW / f"{key}__{i}.jpg"
            if not out.exists():
                try:
                    out.write_bytes(_get(r["url"]))
                    time.sleep(0.3)
                except Exception as e:  # noqa: BLE001
                    print("  dl fail", e)
                    continue
            meta = {k: r.get(k) for k in ("title", "creator", "license", "url", "foreign_landing_url", "width", "height")}
            (RAW / f"{key}__{i}.json").write_text(json.dumps(meta, ensure_ascii=False))
            try:
                process(out.read_bytes(), 480, int(480 * h / w), PREVIEW / f"{key}__{i}.jpg")
                print(f"  [{i}] {s:.2f} {r.get('width')}x{r.get('height')} {r.get('title')!r} by {r.get('creator')}")
            except Exception as e:  # noqa: BLE001
                print("  process fail", e)


def film(names):
    credits = json.loads(CREDITS.read_text()) if CREDITS.exists() else {}
    for key in names or list(SLOTS):
        pick = RAW / f"{key}.pick"
        if not pick.exists():
            print("skip (no pick):", key)
            continue
        i = pick.read_text().strip()
        w, h = SLOTS[key][0], SLOTS[key][1]
        im = process((RAW / f"{key}__{i}.jpg").read_bytes(), w, h, PREVIEW / f"{key}__final.jpg")
        dst = OUT / f"{key}.webp"
        im.save(dst, "WEBP", quality=80, method=6)
        meta = json.loads((RAW / f"{key}__{i}.json").read_text())
        credits[key] = {k: meta[k] for k in ("title", "creator", "license", "foreign_landing_url")}
        print(f"{key}: {dst.name} {dst.stat().st_size // 1024} KB <- {meta['title']}")
    CREDITS.write_text(json.dumps(credits, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "fetch"
    if cmd == "fetch":
        fetch_all()
    elif cmd == "film":
        film(sys.argv[2:])
