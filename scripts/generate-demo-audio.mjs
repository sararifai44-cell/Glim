// Generates a gentle, seamless ambient piano-pad loop as public/audio/our-song.mp3? No —
// as a WAV (universally playable) named our-song.wav, then copies data path.
// Run with: node scripts/generate-demo-audio.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'audio')
mkdirSync(OUT, { recursive: true })

const SR = 44100
const DUR = 32
const N = SR * DUR
const L = new Float32Array(N)
const R = new Float32Array(N)

// Chord progression in A-flat major-ish, slow and warm (40 BPM feel)
const chords = [
  [233.08, 349.23, 440.0, 523.25], // Bb maj
  [207.65, 311.13, 392.0, 466.16], // Ab maj
  [174.61, 261.63, 349.23, 440.0], // F min
  [155.56, 233.08, 311.13, 392.0], // Eb maj
]
const chordLen = 8 // seconds

function addTone(buf, start, len, freq, amp, pan) {
  const s0 = Math.floor(start * SR)
  const s1 = Math.min(N, Math.floor((start + len) * SR))
  const l = pan < 0 ? 1 : 1 - pan * 0.35
  const r = pan > 0 ? 1 : 1 + pan * 0.35
  for (let i = s0; i < s1; i++) {
    const t = (i - s0) / SR
    const attack = Math.min(1, t / 1.4)
    const release = Math.min(1, (len - t) / 2.2)
    const env = attack * attack * Math.max(0, release)
    // soft pad: fundamental + soft octave + slight detune shimmer
    const v =
      Math.sin(2 * Math.PI * freq * t) * 0.6 +
      Math.sin(2 * Math.PI * freq * 2.001 * t) * 0.14 +
      Math.sin(2 * Math.PI * freq * 1.003 * t) * 0.22
    const s = v * amp * env
    buf.l[i] += s * l
    buf.r[i] += s * r
  }
}
const buf = { l: L, r: R }

chords.forEach((ch, c) => {
  const t0 = c * chordLen
  ch.forEach((f, i) => addTone(buf, t0 + i * 0.35, chordLen + 2.4, f, 0.12, (i - 1.5) * 0.5))
  // gentle high sparkle
  addTone(buf, t0 + 2.2, 3.2, ch[2] * 2, 0.045, 0.6)
  addTone(buf, t0 + 4.6, 3.0, ch[3] * 2, 0.04, -0.6)
})
// second pass for overlap warmth (wraps seamlessly since later notes fade before end)
chords.slice(0, 2).forEach((ch, c) => {
  const t0 = c * chordLen + 1.8
  ch.forEach((f, i) => addTone(buf, t0 + i * 0.4, chordLen, f * 0.5, 0.06, (i - 1.5) * -0.4))
})

// master: soft limiter + fade in/out for seamless loop edges
let peak = 0
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, i / (SR * 1.5), (N - i) / (SR * 1.5))
  L[i] = Math.tanh(L[i] * fade * 1.2)
  R[i] = Math.tanh(R[i] * fade * 1.2)
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
}
const norm = 0.82 / peak
const data = Buffer.alloc(44 + N * 4)
data.write('RIFF', 0); data.writeUInt32LE(36 + N * 4, 4); data.write('WAVE', 8)
data.write('fmt ', 12); data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22)
data.writeUInt32LE(SR, 24); data.writeUInt32LE(SR * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34)
data.write('data', 36); data.writeUInt32LE(N * 4, 40)
for (let i = 0; i < N; i++) {
  data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * norm * 32767))), 44 + i * 4)
  data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * norm * 32767))), 46 + i * 4)
}
writeFileSync(resolve(OUT, 'our-song.wav'), data)
console.log('wrote', 'our-song.wav', (data.length / 1024 / 1024).toFixed(2), 'MB')
