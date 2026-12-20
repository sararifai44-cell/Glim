// Generates editorial demo artwork (PNG) so the template works fully offline.
// Run with: node scripts/generate-demo-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { encodePNG, clamp, mulberry } from "./png-lib.mjs";
import P from "./scenes.mjs";

const OUT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "images",
);
mkdirSync(OUT, { recursive: true });

const jobs = [
  ["intro-cover.png", 900, 1200, "still", 11],
  ["Cute Chibi Ilustration.png", 900, 1200, "bokeh", 21],
  ["Cute Chibi Ilustration.png", 700, 700, "still", 22],
  ["story-1.png", 1000, 750, "coast", 1],
  ["story-2.png", 760, 1000, "still", 2],
  ["story-3.png", 900, 900, "hills", 3],
  ["story-4.png", 1000, 700, "window", 4],
  ["story-5.png", 800, 1000, "arch", 5],
  ["story-6.png", 1000, 750, "sky", 6],
  ["gallery-1.png", 900, 1200, "bokeh", 31],
  ["gallery-2.png", 1000, 700, "coast", 32],
  ["gallery-3.png", 800, 800, "still", 33],
  ["gallery-4.png", 800, 1100, "linen", 34],
  ["gallery-5.png", 1000, 750, "hills", 35],
  ["gallery-6.png", 800, 1000, "window", 36],
  ["gallery-7.png", 1000, 700, "sky", 37],
  ["gallery-8.png", 800, 1000, "arch", 38],
  ["gallery-9.png", 900, 900, "confetti", 39],
  ["final-1.png", 1000, 800, "coast", 41],
  [
    "file_000000005f045230b8a045e9f320cd0d_conversation_id=67e9a569-0fc4-8009-9e.webp",
    700,
    900,
    "still",
    42,
  ],
  ["music-cover.png", 400, 400, "bokeh", 51],
];

for (const [file, w, h, scene, seed] of jobs) {
  const buf = Buffer.alloc(w * h * 4);
  const rnd = mulberry(seed * 7919);
  const grainSeed = mulberry(seed * 104729);
  const fn = P[scene];
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const [r, g, b] = fn(x / (w - 1), v, rnd);
      const grain = (grainSeed() - 0.5) * 15;
      const i = (y * w + x) * 4;
      buf[i] = clamp(r + grain, 0, 255);
      buf[i + 1] = clamp(g + grain, 0, 255);
      buf[i + 2] = clamp(b + grain, 0, 255);
      buf[i + 3] = 255;
    }
  }
  writeFileSync(resolve(OUT, file), encodePNG(w, h, buf));
  console.log("wrote", file);
}
